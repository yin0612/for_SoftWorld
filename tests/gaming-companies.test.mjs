import assert from 'node:assert/strict';
import test from 'node:test';
import watchlist from '../js/gaming-companies.js';

test('the company filter includes Taiwanese publishers and selected overseas peers', () => {
    const companies = watchlist.groups.flatMap(([, group]) => group);
    assert.deepEqual(watchlist.groups.map(([label, group]) => [label, group.length]), [['海外股價重點', 10], ['台灣', 20]]);
    assert.equal(new Set(companies.map(company => company.name)).size, 30);
    assert.equal(companies.flatMap(company => company.tickers).length, 33);
    for (const [name, ticker] of [['樂意傳播', '7584'], ['宏碁遊戲', '6908'], ['KAKAO Games', '293490']]) {
        assert.deepEqual(companies.find(company => company.name === name)?.tickers, [ticker], name);
    }
    for (const name of ['數字', '新浪微博', 'NAVER', '搜狐', 'Capcom', 'Netmarble']) {
        assert.ok(!companies.some(company => company.name === name), name);
    }
    assert.deepEqual(watchlist.focus.map(company => company.name), [
        '網易', '騰訊', '嗶哩嗶哩', 'KAKAO', 'NC Soft', 'Neowiz Holdings', 'KAKAO Games', 'Nexon', 'Gravity'
    ]);
    assert.deepEqual(companies.find(company => company.name === '騰訊').tickers, ['TCEHY', '0700']);
    assert.deepEqual(companies.find(company => company.name === 'Neowiz Holdings').tickers, ['042420']);
    assert.equal(companies.find(company => company.name === 'Nexon').region, '日本');
    assert.equal(companies.find(company => company.name === 'Gravity').region, '韓國');
    assert.equal(watchlist.focus.find(company => company.name === 'Gravity').region, '韓國');
    assert.equal(watchlist.focus.find(company => company.name === 'KAKAO').quotes[0].label, '韓國 KOSPI 035720');
    assert.deepEqual(watchlist.focus[8].quotes, [{
        label: 'NASDAQ GRVY', url: 'https://www.google.com/finance/quote/GRVY:NASDAQ?hl=zh-TW'
    }]);
});

test('specific aliases keep similar companies and ordinary words separate', () => {
    const cases = [
        ['Kakao Games 與 Com2uS Holdings 公布財報', ['KAKAO Games']],
        ['카카오게임즈 股價與 Kakao Corp 財報', ['KAKAO Games', 'KAKAO']],
        ['網龍在線（0777）宣布推出新作', []],
        ['網龍網絡公告營收', []],
        ['中華網龍推出新作，股價回升', ['網龍']],
        ['數字上升，玩家尋找傳奇辣椒道具', []],
        ['光聚晶電（原大宇資訊）公告', ['光聚晶電']],
        ['NCSoft 與 NEXON 開發新遊', ['NC Soft', 'Nexon']],
        ['Capcom（9697）和 Netmarble（251270）公告推出遊戲', []],
        ['GRAVITY公開新 H5 平台「AIWAN」', ['Gravity']],
        ['Gravity and the laws of physics', []],
        ['地心引力股份有限公司（3629）公告', []],
        ['PChome Online（8044）、創業家兄弟（8477）與美賣科技（6473）發布財報', []],
        ['獵豹移動（CMCM）發布公告', []],
        ['天剛資訊（5310）、數字科技（5287）與霹靂國際多媒體（8450）發表財報', []],
        ['新浪微博（WB）、NAVER（035420）與 Kakao Corp（035720）發布公告', ['KAKAO']],
        ['樂意傳播宣布取得《天上碑K》台港澳代理權', ['樂意傳播']],
        ['Happy Tuk 公布遊戲代理消息', ['樂意傳播']],
        ['宏碁遊戲-創（6908）公布遊戲代理計畫', ['宏碁遊戲']],
        ['91APP*-KY、綠界科技、歐付寶和悠遊卡公司發布公告', []],
        ['ECPay、OPay 與 EasyCard Corporation（6035）發布財報', []],
        ['騰訊與綠界科技公告合作', ['騰訊']],
        ['Neowiz 發布新消息', ['Neowiz']],
        ['代號 042420 發布財報，Neowiz 同步公告', ['Neowiz', 'Neowiz Holdings']],
        ['腾讯和哔哩哔哩發行新作', ['騰訊', '嗶哩嗶哩']]
    ];
    for (const [title, expected] of cases) {
        assert.deepEqual([...watchlist.mentionedCompanies({ title })], expected, title);
    }
});

test('company detection reads the official RSS lead and ignores Google fallback text', () => {
    const title = '遊戲正式上市';
    const excerpt = '網易宣布推出新作。\n\nNexon 本週另有公告。';
    assert.deepEqual([...watchlist.mentionedCompanies({ title, excerpt, sourceKind: 'official_rss' })], ['網易']);
    assert.equal(watchlist.mentionedCompanies({ title, excerpt, sourceKind: 'google_news_rss' }).size, 0);
});

test('Taiwan peer priority and supplementary businesses', () => {
    assert.deepEqual([...watchlist.priority], ['橘子','昱泉','華義','鈊象','宇峻','辣椒']);
    for (const name of ['地心引力','天剛資訊','霹靂','創業家']) {
        assert.ok(watchlist.mentionedCompanies({title:name+'宣布遊戲通路合作'}).has(name));
        assert.ok(!watchlist.mentionedCompanies({title:name+'董事會公告'}).has(name));
    }
});

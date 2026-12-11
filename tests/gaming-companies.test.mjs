import assert from 'node:assert/strict';
import test from 'node:test';
import watchlist from '../js/gaming-companies.js';

test('the watchlist groups gaming-related companies and retains their listings', () => {
    const companies = watchlist.groups.flatMap(([, group]) => group);
    assert.equal(companies.length, 75);
    assert.equal(new Set(companies.map(company => company.name)).size, 75);
    assert.equal(companies.flatMap(company => company.tickers).length, 78);
    assert.deepEqual(watchlist.focus.map(company => company.name), [
        '網易', '騰訊', '嗶哩嗶哩', 'KAKAO', 'NC Soft', 'Neowiz Holdings', 'KAKAO Games', 'Nexon', 'Gravity'
    ]);
    assert.deepEqual(watchlist.focus[1].tickers, ['TCEHY', '0700']);
    assert.deepEqual(watchlist.focus[5].tickers, ['042420']);
    assert.deepEqual(watchlist.focus[8].quotes, [{
        label: 'NASDAQ GRVY', url: 'https://www.google.com/finance/quote/GRVY:NASDAQ?hl=zh-TW'
    }]);
});

test('specific aliases keep similar companies and ordinary words separate', () => {
    const cases = [
        ['Kakao Games 與 Com2uS Holdings 公布財報', ['KAKAO Games', 'Com2uS Holdings']],
        ['카카오게임즈 股價與 Kakao Corp 財報', ['KAKAO Games', 'KAKAO']],
        ['網龍在線推出新作', ['網龍在線']],
        ['中華網龍推出新作，股價回升', ['網龍']],
        ['數字上升，玩家尋找傳奇辣椒道具', []],
        ['光聚晶電（原大宇資訊）公告', ['光聚晶電']],
        ['NCSoft 與 NEXON 開發新遊', ['NC Soft', 'Nexon']],
        ['GRAVITY公開新 H5 平台「AIWAN」', ['Gravity']],
        ['Gravity and the laws of physics', []],
        ['地心引力股份有限公司（3629）公告', []],
        ['PChome Online（8044）、創業家兄弟（8477）與美賣科技（6473）發布財報', []],
        ['獵豹移動（CMCM）發布公告', []],
        ['天剛資訊、數字科技與霹靂國際多媒體發表財報', ['天剛資訊', '數字', '霹靂']],
        ['91APP*-KY、綠界科技、歐付寶和悠遊卡公司發布公告', []],
        ['ECPay、OPay 與 EasyCard Corporation（6035）發布財報', []],
        ['騰訊與綠界科技公告合作', ['騰訊']],
        ['Neowiz 發布新消息', []],
        ['代號 042420 發布財報，Neowiz 同步公告', ['Neowiz Holdings']],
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

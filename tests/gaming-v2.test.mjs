import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import gaming from '../js/gaming.js';
import watchlist from '../js/gaming-companies.js';
import {configuredRules,evaluateRule} from '../worker/src/rule-engine.mjs';
import {backfillArticle,backfillSql} from '../scripts/reclassify_gaming.mjs';
const config=JSON.parse(fs.readFileSync(new URL('../config/monitoring_rules.json',import.meta.url),'utf8'));
const rules=configuredRules(config);
const cases=[
    ['中國9月國產遊戲版號公布，同批進口遊戲獲批','approval','domestic'],
    ['YouTube推出遊戲角落Playables，提供免下載遊戲','platform','instant'],
    ['紅心辣椒代理《無職轉生 迴響編年史》開放事前預約','competitor','new'],
    ['Gravity授權《RO仙境傳說：口袋戰記》台港澳正式上市','competitor','new'],
    ['Gravity申請《RO仙境傳說城堡》新商標','competitor','ip'],
    ['昱泉國際代理《我在三國當村長》展開公測','competitor','new'],
    ['Google與Apple因App內第三方支付限制遭韓國裁罰','platform','policy'],
    ['中國10月國產遊戲版號及進口遊戲審批公布','approval','import'],
    ['Apple宣布台灣App Store抽成由30%降至26%','platform','policy'],
    ['Nexon公開《天翼之鍊MOBILE》並於韓國開放測試報名','competitor','new'],
    ['LYTO首度公開《RO仙境傳說城堡》，預計2027年Q2推出','competitor','new'],
    ['Gravity公開RAGLAND玩家創作平台，提供免寫程式工具','platform','ugc'],
    ['Game Tech公開網頁服務RO PlayZone，預計明年試營運','platform','instant']
];
test('13 requested scenarios match the collection rules and detailed filters',()=>{
    for(const [title,parent,topic] of cases){
        const hits=rules.filter(rule=>evaluateRule({title},rule).matched).map(rule=>rule.id);
        const article={title,ruleIds:hits};
        assert.ok(hits.some(id=>gaming.allRuleIds.includes(id)),title);
        assert.ok(gaming.classify(article).parents.includes(parent),title);
        assert.ok(gaming.matches(article,{mode:parent,topic}),title);
    }
});
test('unknown games are discoverable without becoming high-grossing games; ambiguity is rejected',()=>{
    const good='全新MMORPG手遊《陌生星球》開放事前預約';
    const hit=rules.filter(rule=>evaluateRule({title:good},rule).matched).map(rule=>rule.id);
    assert.ok(hit.includes('industry-game-release'));
    assert.equal(gaming.matches({title:good,ruleIds:hit},{mode:'all',topic:'new'}),true);
    assert.equal(gaming.classify({title:good,ruleIds:hit}).parents.includes('mobile'),false);
    for(const title of ['Apple發表新手機','Apple Pay信用卡優惠','無職轉生動畫新篇公開','詭秘之主小說公開','現代坦克軍事測試','餐廳開放事前預約','無程式碼辦公工具推出','人人都在討論這款遊戲','玩家用遊戲麥克風演奏神曲','標籤: Xbox遊戲','討論牆 | YouTube遊戲角落']) {
        const hits=rules.filter(rule=>gaming.allRuleIds.includes(rule.id)&&evaluateRule({title},rule).matched);
        assert.equal(hits.length,0,title);
    }
});
test('planned launch, recruitment and geographical mentions retain their meaning',()=>{
    const result=gaming.classify({title:'Nexon公開《天翼之鍊MOBILE》韓國測試報名，預計明年正式上市',ruleIds:['competitor-game-event']});
    assert.ok(result.events.includes('recruit')); assert.ok(result.events.includes('planned')); assert.ok(!result.events.includes('launch'));
    assert.deepEqual(result.markets,['韓國']);
    const google=gaming.classify({title:'RAGLAND首次曝光',excerpt:'台灣正式上市',sourceKind:'google_news_rss'});
    assert.ok(!google.events.includes('launch')); assert.deepEqual(google.markets,[]);
    assert.ok(!google.topics.includes('new')); assert.ok(google.events.includes('serviceAnnounce'));
    const platform=gaming.classify({title:'GRAVITY公開新 H5 平台「AIWAN」',ruleIds:['competitor-game-event']});
    assert.ok(!platform.topics.includes('new')); assert.ok(platform.events.includes('serviceAnnounce'));
});
test('snapshot and D1 backfill preserve approvals, provenance and reject protection',()=>{
    const row={id:'old',title:cases[8][0],source_id:'technews',review_status:'approved',rule_ids:'industry-platform-business',folder_ids:'folder_4',published_at:'2026-10-30T00:00:00Z'};
    const source=JSON.parse(fs.readFileSync(new URL('../config/core_media_sources.json',import.meta.url),'utf8')).sources.find(s=>s.enabled&&s.auto_publish&&s.region==='TW');
    row.source_id=source.id;
    assert.ok(backfillArticle(row).rule_ids.includes('industry-game-store-policy'));
    assert.match(backfillSql([row]),/ON CONFLICT\(article_id,rule_id\) DO NOTHING/);
    assert.equal(backfillArticle({...row,review_status:'rejected'}),null);
});
test('collection retains the five modes and thematic rules',()=>{
    assert.deepEqual(Object.keys(gaming.parentRules),['softworld','competitor','mobile','platform','approval']);
    for(const definition of gaming.rules) assert.deepEqual(config.rules.find(rule=>rule.id===definition.id).required_any_groups,definition.required_any_groups);
});

test('the gaming page limits display to watchlist companies, platform policies and game approvals', () => {
    const context = vm.createContext({ document: { addEventListener() {} }, window: { GamingMonitoring: gaming, GamingCompanies: watchlist }, console });
    vm.runInContext(fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), context);
    for (const article of [
        { title: '騰訊公告董事會決議', ruleIds: ['industry-new-business'] },
        { title: '股東會日期出爐', excerpt: '智冠公告股東會將於下月召開。', sourceKind: 'official_rss' },
        { title: 'Google與Apple因App內第三方支付限制遭韓國裁罰', ruleIds: ['industry-game-store-policy'] },
        { title: 'PlayStation Store 更新開發者條款', ruleIds: ['industry-game-store-policy'] },
        { title: 'Steam 調整退款政策', mode: 'platform' },
        { title: 'Steam 加强游戏上架审核，开发者必须填写最低系统配置', mode: 'platform' },
        { title: 'iOS 開放第三方應用商店', mode: 'platform' },
        { title: 'Google Play 更新上架審核規範', mode: 'platform' },
        { title: '원스토어, 게임 수수료 인하', mode: 'platform' },
        { title: 'JustPlay 更新獎勵規則', mode: 'platform' },
        { title: 'FunOne 調整平台服務費', mode: 'platform' },
        { title: 'FunOne 發布公告', excerpt: '即日起調整開發者分潤與費率。', sourceKind: 'official_rss', mode: 'platform' },
        { title: '中國公布新一批國產遊戲版號', mode: 'approval' },
        { title: '《星際城市》遊戲審批撤銷', mode: 'approval' }
    ]) {
        assert.ok(context.isGamingMonitoringArticle(article), article.title);
        if (article.mode) assert.ok(context.gamingArticleInMode(article, article.mode), article.title);
    }
    for (const article of [
        { title: '《陌生星球》正式上市', ruleIds: ['industry-game-release'], source: '騰訊網' },
        { title: 'Steam 週末遊戲特價', ruleIds: ['industry-game-platform'] },
        { title: 'Amazon App Store 調整退款政策', ruleIds: ['industry-game-store-policy'] },
        { title: 'JustPlay 推出週末遊戲獎勵' },
        { title: 'FunOne 發布公告', excerpt: '即日起調整開發者分潤與費率。', sourceKind: 'google_news_rss' },
        { title: '綠界科技、悠遊卡、91APP 公告推動金融服務', ruleIds: ['industry-new-business'] },
        { title: 'Apple Pay信用卡優惠', ruleIds: ['international-fintech'] },
        { title: '遊戲新增內購造型，登上 App Store' },
        { title: '版号发放持续放量，游戏ETF早盘逆势上行', ruleIds: ['industry-cn-game-approval'] },
        { title: '標籤: 智冠公告' },
        { title: '意藍新增產業商情資料庫', ruleIds: ['softworld-brand'] }
    ]) assert.equal(context.isGamingMonitoringArticle(article), false, article.title);
});

test('a GNN launch headline identifies its monitored publisher without a company name', () => {
    const title = '經典街頭籃球遊戲《FreeStyle 2 Classic》上市 台灣原創角色「凌依」登場';
    const ruleIds = rules.filter(rule => evaluateRule({ title }, rule).matched).map(rule => rule.id);
    const article = { title, ruleIds, sourceKind: 'google_news_rss', date: '2026-12-10' };
    const event = gaming.weeklyEvent(article);
    assert.ok(ruleIds.includes('industry-game-product'));
    assert.deepEqual([...watchlist.mentionedCompanies(article)], ['樂意傳播']);
    assert.equal(event?.section, 'release');
    assert.equal(event?.stage, 'launch');
    assert.equal(event?.subject, 'FreeStyle 2 Classic');
    assert.ok(gaming.matches(article, { topic: 'new', event: 'launch' }));
    for (const title of ['《FreeStyle2 Classic》上市倒數 台灣角色公開', '《FreeStyle 2 Classic》上市 前夕公布新角色']) {
        assert.notEqual(gaming.weeklyEvent({ ...article, title })?.stage, 'launch', title);
    }
    assert.equal(watchlist.mentionedCompanies({ title: '經典街頭籃球遊戲《FreeStyle 2》上市' }).size, 0);
});
test('exact same-day syndicated headlines group without merging products, markets or lifecycle events',()=>{
    const rows=gaming.groupArticles([
        {title:'《RO 仙境傳說》首度公開專屬連動計畫「RO PlayZone」',date:'2026-11-07',url:'https://original.test/a',sourceKind:'official_rss',ruleIds:['industry-game-product']},
        {title:'《RO仙境傳說》首度公開專屬連動計畫「RO PlayZone」- 遊戲新聞',date:'2026-11-07',url:'https://syndication.test/a',sourceKind:'google_news_rss',ruleIds:['industry-game-instant']},
        {title:'《RO仙境傳說城堡》開放事前預約',date:'2026-11-07',url:'https://original.test/b'},
        {title:'《RO仙境傳說城堡》正式上市',date:'2026-11-07',url:'https://original.test/c'}
    ]);
    assert.equal(rows.length,3); assert.equal(rows[0].relatedReports.length,1); assert.equal(rows[0].sourceKind,'official_rss');
    assert.ok(rows[0].ruleIds.includes('industry-game-instant'));
});

test('weekly selection classifies proposal examples and skips routine coverage', () => {
    const expected = [
        ['《瑪奇Mobile》開放事前預約，確定台港澳上市日', 'release', 'date'],
        ['《仙劍奇俠傳四：重製版》公布中國上市日及預購成績', 'release', 'date'],
        ['Google Play 調整平台服務費與支付處理費', 'industry', 'policy'],
        ['《Candy Crush Saga》累計內購消費額突破 150 億美元', 'industry', 'market'],
        ['《PUBG》之父工作室破產，新作停止更新', 'industry', 'corporate']
    ];
    for (const [title, section, stage] of expected) {
        const article = { title, date: '2026-12-07', sourceKind: 'google_news_rss' };
        assert.equal(gaming.weeklyEvent(article)?.section, section, title);
        assert.equal(gaming.weeklyEvent(article)?.stage, stage, title);
    }
    assert.equal(gaming.weeklyEvent({ title: expected[3][0] }).verifyFigures, true);
    assert.ok(!gaming.classify({ title: expected[4][0] }).events.includes('announce'));
    for (const title of ['《絕區零》快閃活動、周邊公開', '皮克敏攻略', 'Steam 特價']) {
        const article = { title, ruleIds: ['mobile-game-watchlist'] };
        assert.equal(gaming.weeklyEvent(article), null, title);
        assert.ok(!gaming.classify(article).events.includes('announce'), title);
    }
});

test('weekly selection distinguishes scheduled releases, promotional leads and business exceptions', () => {
    const article = (title, excerpt = '') => ({ title, excerpt, date: '2026-12-03', sourceKind: 'official_rss', ruleIds: ['industry-game-release'] });
    for (const row of [
        article('《藍色星原：旅謠》上線紀念慶典 12/12 登場', '遊戲於 11 月 26 日正式上市。'),
        article('《釣魚發燒友》推出全新挑戰玩法', '遊戲正式推出全新挑戰玩法。'),
        article('宏碁遊戲-創自結10月合併虧損500萬元'),
        article('版号发放持续放量，游戏ETF早盘逆势上行'),
        article('《無職轉生》角色再現 Cosplay 大賞正式開放報名')
    ]) assert.equal(gaming.weeklyEvent(row), null, row.title);
    assert.equal(gaming.weeklyEvent(article('遊戲《食魂徒：青之聖殤》12 月 10 日全球同步發售')).stage, 'date');
    assert.equal(gaming.weeklyEvent(article('智冠發布例行財報', '智冠宣布事業重整，將成立新子公司。')).stage, 'corporate');
    assert.equal(gaming.weeklyEvent(article('《Candy Crush Saga》聯名活動公開', '遊戲同期簽署獨家 IP 授權交易。')).stage, 'rights');
});

test('one event groups differently worded reports and prefers the official source', () => {
    const article = (title, date, source, sourceKind, path) => ({ title, date, source, sourceKind, url: 'https://example.test/' + path });
    const rows = [
        article('《Mabinogi Mobile》正式上線', '2026-12-05', '媒體甲', 'google_news_rss', 'wire'),
        article('《瑪奇Mobile》台港澳正式上市', '2026-12-05', '瑪奇Mobile', 'official_rss', 'original'),
        article('《瑪奇Mobile》台港澳開放事前預約', '2026-12-03', '媒體乙', 'official_rss', 'preorder'),
        article('《瑪奇Mobile》日本正式上線', '2026-12-06', '媒體丙', 'official_rss', 'japan')
    ];
    const events = gaming.weeklyEvents(rows);
    assert.equal(events.length, 4, 'an unspecified market cannot join two competing regional events');
    const [local] = gaming.weeklyEvents(rows.slice(0, 3)).filter(row => row.event.stage === 'launch');
    assert.equal(local.url, 'https://example.test/original');
    assert.deepEqual(local.relatedReports.map(report => report.url), ['https://example.test/wire']);
    assert.equal(local.date, '2026-12-05');
    assert.deepEqual(gaming.weeklyEvents(rows.slice(0, 3)).map(row => row.event.stage), ['launch', 'preorder']);
});

const publicReports = [
    {
        "title": "MMORPG《ODIN Q: VALKYRIE’S CALL》於台灣、韓國及日本同步開放搶先預約",
        "url": "https://news.gamebase.com.tw/news/detail/99442361",
        "date": "2026-12-29",
        "source": "遊戲基地",
        "sourceKind": "official_rss"
    },
    {
        "title": "Kakao Games 全新 MMORPG《奧丁 Q：女武神的呼喚》於台灣、韓國及日本同步開放搶先預約",
        "url": "https://gnn.gamer.com.tw/detail.php?sn=317627",
        "date": "2026-12-29",
        "source": "巴哈姆特 GNN",
        "sourceKind": "official_rss"
    },
    {
        "title": "任天堂 Switch 2《漫威争锋》主题配件曝光，网易仍未公布 NS2 版游戏发售日期",
        "url": "https://www.ithome.com/1/047/979.htm",
        "date": "2026-12-26",
        "source": "IT之家",
        "sourceKind": "official_rss"
    },
    {
        "title": "NEXON「跑跑卡丁車」1/14展開CBT，首度開放「16人淘汰制道具賽」",
        "url": "https://news.gamebase.com.tw/news/detail/99442281",
        "date": "2026-12-17",
        "source": "遊戲基地",
        "sourceKind": "official_rss"
    },
    {
        "title": "重新出發的經典遊戲《跑跑卡丁車》明年 1 月展開封測 將首度開放「16 人淘汰制道具賽」",
        "url": "https://gnn.gamer.com.tw/detail.php?sn=316969",
        "date": "2026-12-17",
        "source": "巴哈姆特 GNN",
        "sourceKind": "official_rss"
    }
];
test('weekly selection groups bilingual reports, separates the test date and excludes accessories', () => {
    const events = gaming.weeklyEvents(publicReports);
    assert.equal(events.length, 2);
    for (const row of events) {
        assert.equal(row.relatedReports.length, 1);
        assert.equal(row.event.section, 'release');
    }
    assert.equal(events.find(row => row.event.stage === 'test').event.scheduledDay, '2027-01-14');
    assert.equal(events.find(row => row.event.stage === 'preorder').event.market, '台灣、日本、韓國');
    assert.equal(gaming.weeklyEvent(publicReports[2]), null);
    assert.equal(gaming.weeklyEvent({title:'遊戲《星星》尚未公布上市日期'}), null);
});
test('commercial changes and distinct game milestones', () => {
    for (const title of ['GASH 與 ONE Store 點數合作','會員登入改至 FunOne','PlayStation 更新開發者條款','遊戲《星星》結束營運'])
        assert.equal(gaming.weeklyEvent({title})?.section, 'industry', title);
    for (const title of ['GASH 點數促銷','Steam 遊戲折扣','Nexon 遊戲《星星》正式上市'])
        assert.equal(gaming.weeklyEvent({title}), null, title);
    const rows = ['樂意傳播取得《FreeStyle 2 Classic》台港澳代理權','《FreeStyle 2 Classic》台港澳正式上市',
        '遊戲《奧丁：神叛》台灣正式上市','遊戲《ODIN Q》台灣正式上市',
        '遊戲《三國群英傳：武魂》台灣正式上市','遊戲《三國群英傳：格鬥版》台灣正式上市'];
    assert.equal(gaming.weeklyEvents(rows.map((title,i)=>({title,date:'2026-12-21',url:String(i)}))).length,5);
});

test('uncertain dates, rejection and Taipei week boundaries', () => {
    const context = vm.createContext({document:{addEventListener(){}},window:{},console});
    vm.runInContext(fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8'),context);
    assert.equal(context.gamingReportDate('2027-01-01'),'01/01(五)');
    assert.equal(context.gamingPeriod('2027-01-01','week').from,'2026-12-28');
    assert.equal(context.gamingPeriod('2027-01-03','last').to,'2026-12-27');
    assert.equal(gaming.weeklyEvent({title:'遊戲《星星》關服提案被營運拒絕'}),null);
    const rows = ['1/14','1/16'].map(day=>({title:'《跑跑卡丁車》'+day+'展開封測',date:'2026-12-17',url:day}));
    assert.ok(gaming.weeklyEvents(rows).every(row=>row.event.reason));
    assert.ok(!gaming.weeklyEvents(rows.slice(0,1))[0].event.reason);
});

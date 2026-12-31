/* Shared, evidence-based gaming taxonomy. Run generate_gaming_rules.mjs after changing rules. */
(function (root) {
    'use strict';
    const version = '2026-11-09-gaming-v2';
    const products = [
        ['RO仙境傳說：口袋戰記', ['RO仙境傳說：口袋戰記', 'RO仙境傳說口袋戰記', 'RO 仙境傳說：口袋戰記']],
        ['RO仙境傳說城堡', ['RO仙境傳說城堡', 'RO 仙境傳說 城堡', 'RO仙境傳說：城堡', 'RAGNAROK CASTLE']],
        ['RAGLAND', ['RAGLAND']], ['RO PlayZone', ['RO PlayZone', 'RO Play Zone']],
        ['無職轉生～迴響編年史', ['無職轉生～到了異世界就拿出真本事～迴響編年史', '無職轉生 迴響編年史', '迴響編年史', '回响编年史']],
        ['我在三國當村長', ['我在三國當村長', '我在三国当村长']],
        ['FreeStyle 2 Classic', ['FreeStyle 2 Classic', 'FreeStyle2 Classic']],
        ['天翼之鍊MOBILE', ['天翼之鍊MOBILE', '天翼之鍊 MOBILE', '天翼之鏈MOBILE', 'TalesWeaver MOBILE']],
        ['源初之結', ['源初之結', '源初之结']], ['詭秘之主：愚者', ['詭秘之主：愚者', '诡秘之主：愚者']],
        ['龍之谷：覺醒', ['龍之谷：覺醒', '龙之谷：觉醒']], ['真仙錄', ['真仙錄', '真仙录']],
        ['熱血江湖：重啟', ['熱血江湖：重啟', '热血江湖：重启']], ['3對3街籃', ['3對3街籃', '3对3街篮']],
        ['不可卷卷書店', ['不可卷卷書店', '不可卷卷书店']], ['誅仙：歸來', ['誅仙：歸來', '诛仙：归来']],
        ['武林外傳之七俠重遊', ['武林外傳之七俠重遊', '武林外传之七侠重游']],
        ['拇指人領主', ['拇指人領主', '拇指人领主']], ['鬥羅大陸：第十魂環', ['鬥羅大陸：第十魂環', '斗罗大陆：第十魂环']],
        ['閒田悠悠', ['閒田悠悠', '闲田悠悠']], ['奧丁：神叛', ['奧丁：神叛', '奥丁：神叛']],
        ['美職籃瞬息', ['美職籃瞬息', '美职篮瞬息']], ['戰爭前線：突圍', ['戰爭前線：突圍', '战争前线：突围']]
    ];
    const companies = ['Gravity', 'Nexon', 'ASOBIMO', '紅心辣椒', '昱泉國際', '洲越網絡', '洲越网络', 'LYTO', 'Game Max', 'Game Tech', '字節跳動', '字节跳动', '遊戲精釀', '游戏精酿', '米哈遊', '米哈游', 'miHoYo', 'HoYoverse', '祖龍娛樂', '祖龙娱乐', '愷英網絡', '恺英网络', '暢遊', '畅游', '騰訊遊戲', '腾讯游戏', '網易遊戲', '网易游戏', 'Kakao Games', '三七互娛', '三七互娱', '游族網絡', '游族网络'];
    const gameContext = ['手機遊戲', '手机游戏', '手遊', '手游', 'MMORPG', 'RPG', '遊戲新作', '游戏新作', '遊戲平台', '游戏平台'];
    const stages = {
        announce: ['新作公開', '公開新作', '首度曝光', '首次曝光', '首次公開', '新作發表', '新作发表', '公開', '發表', '发布', '揭露', 'announce', 'reveal'],
        preorder: ['事前預約', '事前登錄', '預先註冊', '預註冊', '预约', '预注册', 'pre-registration'],
        recruit: ['測試報名', '測試招募', '測試申請', '测试报名', '测试招募'],
        test: ['封測', '內測', '封闭测试', '內部測試', 'CBT', 'beta test'],
        beta: ['公測', '公测', 'OBT'], launch: ['正式上市', '正式上線', '正式上线', '正式推出', '全平台上市', '開服', '开服', 'launch', 'release'],
        planned: ['預計', '預定', '预计', '预定', '即將', '即将', '將於', '将于'], delay: ['延期', '延後', '延后'],
        shutdown: ['停運', '停运', '結束營運', '終止營運', '终止运营', '關服', '关服'],
        license: ['代理', '授權', '授权', '發行權', '營運權', '發行合作', 'licensing', 'publishing rights'],
        trademark: ['商標', '商标', 'trademark'], ugc: ['UGC', '玩家創作', '玩家创作', '無程式碼', '免寫程式', '正版素材', '創作者工具', 'no-code'],
        fees: ['抽成', '佣金', '手續費', '手续费', '服務費', '服务费', 'commission', 'service fee'],
        payment: ['第三方支付', '替代支付', '外部付款', '外部支付', '外部連結', '外部链接', 'App內購', 'App内购', 'IAP'],
        enforcement: ['裁罰', '裁罚', '罰款', '罚款', '反壟斷', '反垄断', '改善命令', '改善要求', '上訴', '异议', '異議'],
        money: ['分潤', '分润', '收益分享', '營收分成', '獎勵式廣告', '奖励式广告', '插頁廣告', '片頭廣告', '內容販售', '虛擬禮物', '動態禮物'],
        finance: ['營收', '营收', '財報', '财报', '併購', '并购', '收購', '收购', '投資', '投资', '裁員', '裁员'],
        metrics: ['暢銷榜', '畅销榜', '暢銷排名', '排行榜', 'grossing', 'DAU', 'MAU', '觸及', '活躍用戶', '觀看時間']
    };
    const flatProducts = products.flatMap(([, terms]) => terms);
    const services = ['RAGLAND', 'RO PlayZone'];
    const gameProducts = products.filter(([label]) => !services.includes(label)).flatMap(([, terms]) => terms);
    const productEvents = [...stages.announce, ...stages.preorder, ...stages.recruit, ...stages.test, ...stages.beta, ...stages.launch, ...stages.planned, ...stages.delay, ...stages.shutdown];
    const ipContext = ['RO仙境傳說', 'RO 仙境傳說', '仙境傳說', 'Ragnarok Online', 'RO FESTA', ...flatProducts, ...companies];
    const policyPlatforms = [
        ['Steam', ['Steam', 'Steamworks'], /\bSteam(?:works)?\b/i],
        ['Apple iOS', ['App Store', 'iOS', 'App內', 'App内', '應用程式內購', '应用内支付'], /(?<!Amazon )(?<!Epic Games )\bApp\s*Store\b|\biOS\b|\bApple\b.{0,48}\bApp\s*[內内]/i],
        ['Google Play', ['Google Play', 'Play Store'], /\b(?:Google\s*Play|Play\s*Store)\b/i],
        ['ONE store', ['ONE store', 'ONEstore', '원스토어'], /\bONE\s*store\b|원스토어/i],
        ['JustPlay', ['JustPlay'], /\bJustPlay\b/i],
        ['FunOne', ['FunOne'], /\bFunOne\b/i]
    ];
    const policyTopics = [
        '退款', '退費', '退费', '上架審核', '上架审核', '上架規範', '上架规范', '上架政策', '內容審核', '内容审核', '下架規則', '下架规则',
        '開發者條款', '开发者条款', '開發者規範', '开发者规范', '開發者協議', '开发者协议', '年齡分級', '年龄分级', '年齡驗證', '年龄验证',
        '平台政策', '平台新規', '平台新规', '廣告政策', '广告政策', '獎勵規則', '奖励规则',
        '第三方應用商店', '第三方应用商店', '側載', '侧载', '替代商店', '替代應用商店', 'sideloading', 'alternative app stores',
        'refund', 'refunds', 'developer terms', 'review guidelines', 'content moderation', 'age verification',
        'advertising policy', 'reward rules', 'commission rate', 'service fees',
        '수수료', '환불', '이용약관'
    ];
    const rule = (id, label, groups, folder = 'folder_4') => ({ id, folder_id: folder, display_name: label, scope: 'title_or_lead', required_any_groups: groups, exclude_any: [] });
    const rules = [
        rule('industry-game-release', '產業新聞 市場新遊與發行', [[...gameContext.filter(term => !['遊戲平台','游戏平台'].includes(term)), ...gameProducts], productEvents]),
        rule('industry-game-product', '產業新聞 重點新遊與服務', [flatProducts]),
        rule('competitor-game-event', '競業新聞 遊戲公司事件', [companies, [...productEvents, ...stages.trademark, ...stages.license, ...stages.finance, 'RO FESTA']], 'folder_3'),
        rule('industry-game-ip', '產業新聞 遊戲IP與商標', [ipContext, [...stages.trademark, ...stages.license, 'IP延伸', 'IP新計畫', 'IP新计划', 'IP改編', 'IP改编']]),
        rule('industry-game-store-policy', '產業新聞 遊戲平台政策', [
            [...policyPlatforms.flatMap(([, terms]) => terms), '應用商店', '应用商店'],
            [...stages.fees, ...stages.payment, ...stages.enforcement, ...policyTopics]
        ]),
        rule('industry-game-instant', '產業新聞 即玩與網頁服務', [['Playables', '遊戲角落', 'RO PlayZone', 'RO Play Zone']]),
        rule('industry-game-cloud', '產業新聞 即玩與雲端遊戲', [['遊戲', '游戏'], ['免下載', '免安裝', '免下载', '免安装', 'H5', 'HTML5', '雲端遊戲', '云游戏', '網頁遊戲', '网页游戏']]),
        rule('industry-game-ugc', '產業新聞 玩家創作平台', [['遊戲', '游戏', ...ipContext], stages.ugc]),
        rule('industry-game-monetization', '產業新聞 遊戲平台變現', [['Playables', '遊戲角落', 'RAGLAND', 'RO PlayZone', '遊戲平台', '游戏平台', '遊戲直播', '游戏直播'], stages.money]),
        rule('industry-game-business', '產業新聞 遊戲市場與營運', [gameContext, [...stages.finance, ...stages.metrics]])
    ];
    const parentRules = {
        softworld: ['softworld-brand', 'softworld-games', 'softworld-ip'],
        competitor: ['competitor-tw-game', 'competitor-global-game', 'competitor-game-event'],
        mobile: ['mobile-top-grossing-games', 'mobile-game-watchlist', 'mobile-game-context-watchlist'],
        platform: ['industry-game-platform', 'industry-game-store-policy', 'industry-game-instant', 'industry-game-cloud', 'industry-game-ugc', 'industry-game-monetization'],
        approval: ['industry-cn-game-approval']
    };
    const allRuleIds = [...new Set([...Object.values(parentRules).flat(), ...rules.map(item => item.id)])];
    const topics = {
        all: [['new', '市場新遊'], ['license', '代理與授權'], ['ip', 'IP與商標'], ['policy', '商店政策'], ['business', '市場與公司營運'], ['general', '遊戲更新']],
        softworld: [['business', '集團與公司營運'], ['new', '旗下遊戲新作'], ['operation', '既有遊戲營運'], ['license', '代理與授權合作'], ['ip', 'IP延伸'], ['mycard', 'MyCard遊戲通路與服務'], ['other', '其他集團消息']],
        competitor: [['tw', '台灣遊戲同業'], ['global', '國際遊戲同業'], ['new', '新作與發行'], ['license', '代理與營運合作'], ['ip', 'IP授權與商標'], ['business', '營收與公司營運'], ['corporate', '併購投資與重大異動']],
        mobile: [['new', '新作與地區發行'], ['operation', '重大改版與營運'], ['activity', 'IP聯動與活動'], ['metrics', '榜單與商業表現'], ['shutdown', '停運與重大異動']],
        platform: [['store', '遊戲商店與發行通路'], ['console', '主機與PC平台'], ['esports', '電競聯賽與賽事'], ['instant', '即玩／網頁／雲端遊戲'], ['ugc', 'UGC與創作平台'], ['policy', '平台政策'], ['money', '廣告分潤與平台變現'], ['tech', '遊戲技術與服務']],
        approval: [['domestic', '國產遊戲新增'], ['import', '進口遊戲新增'], ['change', '審批變更'], ['revoke', '審批撤銷']]
    };
    const eventLabels = { announce: '新作公開', preorder: '事前預約', recruit: '測試招募', test: '封測／內測', beta: '公測', launch: '正式上市', planned: '預計推出', delay: '延期', shutdown: '停運', license: '代理／授權', trademark: '商標消息', ugc: '玩家創作', fees: '費率調整', payment: '支付方式', enforcement: '監管／異議', money: '平台變現', finance: '公司營運', metrics: '數據觀察' };
    function normalize(value = '') { return String(value).normalize('NFKC').toLowerCase().replace(/[\s：:～~·・]/g, ''); }
    function has(text, terms) { return terms.some(term => /^[a-z0-9]+$/i.test(term) ? new RegExp(`(^|[^a-z0-9])${term}([^a-z0-9]|$)`, 'i').test(text) : normalize(text).includes(normalize(term))); }
    function ids(article) { return Array.isArray(article.ruleIds) ? article.ruleIds : String(article.rule_ids || '').split(','); }
    function textFor(article) { return [article.title || '', article.sourceKind === 'google_news_rss' || article.source_kind === 'google_news_rss' ? '' : article.excerpt || ''].join('\n'); }
    const nonRelease = /攻略|禮包|礼包|兌換碼|兑换码|序[號号]碼?|特[價价]|折扣|快[閃闪]|周[邊边]|造型|皮[膚肤]|角色.{0,5}(?:公開|公布|登場|登场)|玩法|改版|更新|聯[名動]|联[名动]|活動|活动|展[覽览]|試玩版|试玩版|資料片|资料片|[慶庆]典|[測测]試(?:招募|報名|报名)|Cosplay|專題回顧|专题回顾|遊戲實況|游戏实况|\b(?:DLC|guide|skin|merch)\b/i;
    const shutdown = /停止(?:更新|營運|运营|開發|开发)|結束營運|结束运营|終止營運|终止运营|停[運运]|[關关]服|下架.{0,6}(?:遊戲|游戏)|(?:shut(?:s)? down|end(?:s)? (?:service|support))/i;
    const corporate = /[併并][購购]|收[購购]|(?:宣布|完成|擬|拟|將|将|達成|达成)合[併并]|合[併并](?:案|計[畫划]|協[議议])|[轉转]型計[畫划]|战略转型|策略轉型|事[業业]重[整组組]|[業业][務务]重[整组組]|[組组][織织]重[整组組]|破[產产]|解散|(?:工作室|部門|部门).{0,8}(?:裁撤|關閉|关闭)|\bacqui(?:res?|sition)\b|\bbankruptcy\b/i;
    const ipRights = /(?:售出|出售|取得|[獲获]得|[轉转][讓让]|移[轉转]|轉移|轉手|續約|续约|終止|终止|獨家|独家|簽[訂署下]|签[订署下]).{0,20}(?:IP\s*(?:授[權权]|[權权]利)|版[權权]|授[權权](?:合[約约]|交易)|改[編编][權权])|(?:IP|版[權权]|授[權权]).{0,12}(?:[轉转][讓让]|移[轉转]|轉移|轉手|終止|终止|售予|易主|交易)/i;
    const store = /App\s*Store|Google\s*Play|Steam|Epic\s*Games\s*Store|PlayStation\s*Store|Nintendo\s*eShop|Xbox\s*(?:Store|Marketplace)|ONE\s*store|원스토어|JustPlay|FunOne|應用商店|应用商店|遊戲商店|游戏商店|遊戲平台|游戏平台/i;
    const storeTerms = /抽成|分[潤润]|佣金|費率|费率|服務費|服务费|手[續续][費费]|支付[處处]理[費费]|(?:第三方|替代|外部)[支付付款]{2}|內購|内购|commission|fees?|payments?/i;
    const storeRules = /退(?:款|[費费])|(?:上架|下架|[應应]用程[式序]|[內内]容)(?:[審审]核|[規规][則则]|[規规][範范])|[開开][發发]者(?:[條条]款|[規规][範范]|[協协][議议])|年[齡龄](?:分[級级]|[驗验][證证]|查核)|平台(?:政策|新[規规])|refunds?|developer (?:terms|agreements?)|content moderation|age (?:ratings?|verification)/i;
    const policyChange = /調整|调整|調[降高升]|[調调][低涨漲]|降至|升至|降低|提高|改為|改为|放[寬宽]|[變变]更|新制|新[規规]|政策|制度|取消|裁[罰罚]|[罰罚]款|反[壟垄][斷断]|[強强]制|changes?|reduces?|rules?|polic(?:y|ies)|cuts?|개정|변경|인하/i;
    const ruleUpdate = /[更修][新訂订]|[實实]施|生效|開放|开放|允[許许]|規[範則]|规[范则]|[條条]款|[協协][議议]|加[強强]|必[須须]|[強强]制|禁止|updated?|revis(?:es?|ed|ion)|guidelines|allows?|mandatory|requires?|takes? effect/i;
    function policyPlatform(text, title = text) {
        const context = text === title ? text : title + '\n' + text;
        const platform = policyPlatforms.find(([, , pattern]) => pattern.test(context))?.[0] || (/PlayStation/i.test(context) ? 'PlayStation' : '');
        const hasFeeChange = (storeTerms.test(text) || text.includes('수수료')) && policyChange.test(text);
        const hasRuleChange = (storeRules.test(text) || has(text, policyTopics))
            && (policyChange.test(text) || ruleUpdate.test(text));
        if (platform && (hasFeeChange || hasRuleChange)) return platform;
        return '';
    }
    const marketData = /市[場场](?:規模|规模|占有率|份[額额]|[調调]查|報告|报告)|[產产][業业](?:報告|报告|[規规]模|[產产][值值])|整體消費|整体消费|消[費费]支出|玩家消[費费]|累[計计].{0,12}(?:[內内][購购]|消[費费]|[下載载]|銷量|销量|[營营]收)|lifetime\s+(?:revenue|spending|sales)/i;
    const debutData = /(?:首[日週周月]|上[線线]首|上市首|開服首|开服首|預[購购]).{0,14}(?:成[績绩]|銷量|销量|突破|超過|超过|[銷销]售|[營营]收|玩家|[下載载]|套|人)|\b(?:opening week|launch week|day one)\b/i;
    const releaseDate = /(?:上市|上[線线]|[發发]售|[發发]行|推出|登[陸陆]|[開开]服)(?:日期|日(?!本)|[時时][間间])|[定敲][檔档]|release date/i;
    const releaseAction = /上市|上[線线]|[發发]售|[發发]行|[開开]服|推出|登[陸陆]/;
    const launchDone = /(?:正式|同步|今日|即日|[現现]已|已[經经])\s*(?:(?:全球|[台臺]港澳|全平台|於?[台臺]灣|於?日本)\s*)?(?:上市|上[線线]|[發发]售|登[陸陆]|[開开]服|推出)|已(?:上市|上[線线]|[發发]售|[開开]服)|\b(?:out now|launches today|available now)\b/i;
    const headlineLaunch = /》\s*上市(?=$|[\s，,。！？!?])(?![\s，,。！？!?]+(?:前夕|[前後后]|倒[數数]|[週周]年|[滿满]|[預预]告|日期|在即|[時时]間|第[一二三四五六七八九十\d]))/;
    const inDevelopment = /[進进]入.{0,5}(?:量[產产]|正式開發|正式开发)|確認立項|确认立项|[確确]認製作|确认制作|開發完成|开发完成|[進进]入.{0,5}發行階段/;
    const preorder = /(?:[開开][放啟启]|啟動|启动|[現现]已).{0,6}(?:事前[預预][約约]|事前登[錄录]|[預预]先[註注][冊册]|[預预]購|预购|预约)|[預预][購购][開开]跑|事前[預预][約约][開开]跑|opens pre-registration/i;
    const publishingDeal = /(?:取得|[獲获]得|拿下|宣布|確定|确定|簽下|签下|獨家|独家|在地).{0,16}(?:代理|[發发]行[權权]|[營营][運运][權权])|(?:代理|[發发]行[權权]|[營营][運运][權权]).{0,8}(?:到手|[確确]定)|(?:授[權权]|代理).{0,10}(?:台港澳|臺港澳|台灣|臺灣|台湾)/i;
    const gameDevelopment = /(?:自[研製制]|重製|重制|[續续]作|正[統统][續续]篇|(?:遊戲|游戏)新作|全新手[遊游]|new game|remake|sequel)/i;
    const cache = new WeakMap();
    function classify(article) {
        if (cache.has(article)) return cache.get(article);
        const text = textFor(article), title = article.title || '', ruleIds = ids(article);
        const events = Object.keys(stages).filter(key => has(text, stages[key]));
        const weeklyStage = weeklyEvent(article)?.stage;
        if (['launch','test','beta','recruit','preorder','delay','shutdown'].includes(weeklyStage) && !events.includes(weeklyStage)) events.push(weeklyStage);
        if (events.includes('planned') && !has(title, stages.launch.filter(term => !['launch', 'release'].includes(term)))) {
            const index = events.indexOf('launch'); if (index >= 0) events.splice(index, 1);
        }
        // A projected release is never presented as completed, even if the headline says 正式上市.
        if (has(title, stages.planned) && has(title, stages.launch)) { const index = events.indexOf('launch'); if (index >= 0) events.splice(index, 1); }
        const parents = Object.keys(parentRules).filter(key => ruleIds.some(id => parentRules[key].includes(id)));
        const foundProducts = products.filter(([, aliases]) => has(text, aliases)).map(([label]) => label);
        const serviceOnly = (foundProducts.some(label => services.includes(label)) || has(text, ['Playables', '遊戲角落']) || /新.{0,10}(?:H5\s*平台|遊戲平台|游戏平台|UGC\s*平台|網頁(?:型)?服務)/i.test(title)) && !foundProducts.some(label => !services.includes(label));
        if (events.includes('announce') && (serviceOnly || nonRelease.test(title) || shutdown.test(title) || corporate.test(title))) {
            events.splice(events.indexOf('announce'), 1);
            if (serviceOnly) events.push('serviceAnnounce');
        }
        const player = has(title, ['攻略', '序號', '序号', '抽卡', '玩家趣聞', '玩家趣闻', '懷舊', '神曲', '論戰', '明信片']);
        const operation = has(text, ['改版', '更新', '聯動', '联动', '合作活動', '週年', '周年', '簽到', '儲值優惠']);
        const significant = events.some(key => !['announce', 'planned'].includes(key)) || has(title, ['新作', '全新手遊', '新遊', '新游']);
        const content = player && !events.some(key => ['shutdown', 'fees', 'payment', 'enforcement', 'trademark'].includes(key)) ? 'player' : significant ? 'industry' : operation ? 'operation' : 'unclassified';
        const tags = new Set();
        if (!serviceOnly && events.some(key => ['announce', 'preorder', 'recruit', 'test', 'beta', 'launch', 'planned', 'delay'].includes(key)) && (foundProducts.length || has(text, [...gameContext, ...companies, '新作', '新遊']))) tags.add('new');
        if (events.includes('license')) tags.add('license');
        if (events.includes('trademark') || has(text, ['IP延伸', 'IP改編', 'IP新計畫'])) tags.add('ip');
        if (weeklyStage === 'policy') tags.add('policy');
        if (store.test(text) || has(text, ['發行通路'])) tags.add('store');
        if (has(text, ['Playables', '遊戲角落', 'H5', 'HTML5', '免下載', '免安裝', '雲端遊戲', '云游戏', '網頁遊戲', '网页游戏', 'RO PlayZone', 'RO Play Zone'])) tags.add('instant');
        if (events.includes('ugc') || has(text, ['RAGLAND'])) tags.add('ugc');
        if (tags.has('ugc') || tags.has('instant') || has(text, ['新平台', '新服務', '新服务', '試營運', '试运营'])) tags.add('service');
        if (events.includes('money')) tags.add('money');
        if (events.some(key => ['finance', 'metrics', 'shutdown'].includes(key))) tags.add('business');
        if (events.includes('metrics') || events.includes('finance')) tags.add('metrics');
        if (events.includes('shutdown')) tags.add('shutdown');
        if (has(text, ['併購', '并购', '收購', '收购', '投資', '投资', '裁員', '裁员', ...stages.shutdown])) tags.add('corporate');
        if (operation) tags.add('operation');
        if (has(text, ['聯動', '联动', '活動', '活动', '週年', '周年'])) tags.add('activity');
        if (has(text, ['MyCard', 'My Card'])) tags.add('mycard');
        if (has(text, ['PS5', 'PS4', 'PlayStation', 'Xbox', 'Switch', 'Steam', '主機', '主机', 'PC平台'])) tags.add('console');
        if (has(text, ['電競', '电竞', '聯賽', '联赛', 'esports'])) tags.add('esports');
        if (has(text, ['VR', 'AR', '美術外包', '美術代工', '遊戲引擎', '游戏引擎', '遊戲技術'])) tags.add('tech');
        if (has(text, companies.filter(term => !['紅心辣椒', '昱泉國際'].includes(term))) || ruleIds.includes('competitor-global-game')) tags.add('global');
        if (has(text, ['紅心辣椒', '昱泉', '遊戲橘子', '宇峻奧汀', '網銀國際', '傳奇網路']) || ruleIds.includes('competitor-tw-game')) tags.add('tw');
        if (parents.includes('approval') || ['approval', 'approval-change'].includes(weeklyStage)) {
            if (has(text, ['國產', '国产'])) tags.add('domestic');
            if (has(text, ['進口', '进口'])) tags.add('import');
            if (has(text, ['變更', '变更'])) tags.add('change');
            if (has(text, ['撤銷', '撤销'])) tags.add('revoke');
        }
        // A version or crossover going live is not a new game launch.
        const updateHeadline = /改版|更新|新版本|版本升[級级]|資料片|资料片|[聯联][名動动乘]|(?:異業|异业|跨界|跨業|跨业|品牌|聯合|联合|限定)合作|合作(?:活動|活动|企[劃畫划画]|角色)|新[賽赛]季|\b(?:DLC|patch|crossover)\b/i.test(title);
        const crossover = /《[^》]+》/.test(title) && /攜手|携手|跨界|合作/.test(title)
            && /快[閃闪]|[聖圣][誕诞]|限定|餐[飲饮]|[門门]市|主[題题]店|[贈赠]品|合作[禮礼]|[聯联]乘|[兌兑][換换]/.test(title);
        const gameUpdate = (updateHeadline || crossover) && !serviceOnly && !shutdown.test(title)
            && !/ETF|股[價价]|[權权]重股|[漲涨]停|[財财][報报]/i.test(title)
            && !['policy', 'approval', 'approval-change', 'corporate', 'rights', 'market', 'service'].includes(weeklyStage)
            && !storeRules.test(title) && !has(title, policyTopics)
            && !/系[統统]更新|(?:韌體|固件)更新|更新(?:條款|条款|政策|規範|规范)/.test(title);
        if (gameUpdate) {
            tags.add('general');
            if (!/新作|新[遊游](?:戲|戏)?首次|正式上市|事前[預预][約约]|公[測测]|封[測测]/.test(title)) tags.delete('new');
        } else if (!updateHeadline && (content === 'player' || content === 'operation')) {
            tags.add('general');
        }
        if (!tags.size) tags.add('other');
        const markets = [['台港澳', ['台港澳', '臺港澳']], ['台灣', ['台灣', '臺灣', '台湾']], ['日本', ['日本']], ['韓國', ['韓國', '韩国']], ['中國', ['中國', '中国']], ['東南亞', ['東南亞', '东南亚', '泰國', '印尼']], ['全球', ['全球']]].filter(([, aliases]) => has(text, aliases)).map(([label]) => label);
        const platforms = [['手機', ['手遊', '手游', '手機', '手机', 'MOBILE', 'iOS', 'Android']], ['PC', ['PC', '端遊', '端游', '客戶端', '客户端']], ['主機', ['主機', '主机', 'PS5', 'Xbox', 'Switch']], ['網頁', ['網頁', '网页', 'H5', 'HTML5', 'PlayZone']], ['跨平台', ['跨平台', '全平台']]].filter(([, aliases]) => has(text, aliases)).map(([label]) => label);
        const result = { parents, topics: [...tags], events, products: foundProducts, markets, platforms, content };
        cache.set(article, result); return result;
    }
    function matches(article, filter = {}) {
        const item = classify(article);
        return (!filter.mode || filter.mode === 'all' || item.parents.includes(filter.mode)) && (!filter.topic || item.topics.includes(filter.topic)) && (!filter.event || item.events.includes(filter.event)) && (!filter.market || item.markets.includes(filter.market)) && (!filter.platform || item.platforms.includes(filter.platform)) && (!filter.content || item.content === filter.content);
    }
    function isIndex(article) { return /^(?:標籤\s*[:：]|标签\s*[:：]|討論牆\s*[|｜]|搜尋結果|搜索结果)/i.test(article.title || ''); }
    const weeklySubjects = [
        ['跑跑卡丁車', ['跑跑卡丁車', '跑跑卡丁车', 'KartRider']],
        ['ODIN Q', ['ODIN Q', '奧丁 Q', '奥丁 Q']],
        ['三國群英傳：武魂', ['三國群英傳：武魂', '三國群英傳：格鬥版']],
        ...products.filter(([label]) => !services.includes(label)),
        ['瑪奇Mobile', ['瑪奇Mobile', '玛奇Mobile', 'Mabinogi Mobile', '瑪奇手遊']],
        ['仙劍奇俠傳四重製版', ['仙劍奇俠傳四重製版', '仙劍奇俠傳四：重製版', '仙剑奇侠传四重制版', '仙剑奇侠传四：重制版', '仙劍四重製版', '仙剑四重制版']],
        ['Candy Crush Saga', ['Candy Crush Saga', '糖果傳奇', '糖果传奇']],
        ['PUBG', ['PUBG', '絕地求生', '绝地求生']],
        ['星布谷地', ['星布谷地', 'Petit Planet']],
        ['星之卡比 躍然世界', ['星之卡比 躍然世界', '星之卡比 跃然世界', 'Kirby and the Star-Crossed World']],
        ['百萬深淵', ['百萬深淵', '百万深渊', 'Million Depth']],
        ['食魂徒：青之聖殤', ['食魂徒：青之聖殤', 'Shikhondo: Blue Pieta']]
    ];
    const gameCompanies = ['智冠', '中華網龍', '遊戲橘子', '宇峻奧汀', '華義國際', '網銀國際', '傳奇網路', '鈊象電子', '任天堂', 'Nintendo', 'Ubisoft', 'Capcom', 'Square Enix', 'Sony Interactive Entertainment', 'Xbox Game Studios', ...companies];
    const markets = [
        ['台灣', /[台臺]灣|台湾|台版|臺版|taiwan/i], ['香港', /香港|港版|hong kong/i], ['澳門', /澳[門门]|macau|macao/i],
        ['中國', /中[國国]|中国大陆|大[陸陆]版|國服|国服|china/i], ['日本', /日本|日版|日服|japan/i],
        ['韓國', /韓[國国]|韩国|[韓韩]版|korea/i], ['東南亞', /東南亞|东南亚|泰國|印尼|southeast asia/i],
        ['北美', /北美|美[國国]|north america/i], ['歐洲', /[歐欧]洲|europe/i]
    ];
    const approvalEvent = /版[號号]|遊戲審批|游戏审批/;
    const gameMedium = /遊戲|游戏|[手端頁页][遊游]|MMORPG|RPG|PC\s*版|Steam|PlayStation|Nintendo Switch|Xbox|開服|开服|video game/i;
    const otherMedium = /(?:電視|电视|影視|影视|舞台|動畫|动画|漫畫|漫画|電影|电影)(?:劇|剧|版|新作|.{0,3}(?:開播|开播|上映))|音樂會|音乐会|小說|小说|首刷|特裝版|特装版/;
    const firmTiming = /(?:確定|确定|公布|公告|揭曉|揭晓|敲定|正式|[將将]於|将于)|\d{1,2}[月日]/;
    const routineHeadline = /(?:展[覽览]|展[場场]|[慶庆]祝|紀念[慶庆]典|快[閃闪]|[線线]下.{0,8}(?:巡[迴回]|[見见]面[會会])|限量.{0,4}(?:好[禮礼]|商品)|Cosplay|(?:封[測测]|[內内][測测]|[測测][試试]).{0,5}(?:报名|報名|招募)|(?:攻略|新手必看|新手必讀)|排行榜公開|【科技早餐】|【電玩瘋】|(?:今日|今天)精選\s*\d+\s*則|[擴扩]充包|[團团][體体][戰战]|(?:公開|公布).{0,8}(?:宣傳影片|宣传影片|預告|预告|聲優|声优)|主題.{0,6}(?:控制器|手把))/i;
    const routineReport = /(?:ETF|股價|股价|股[漲涨]|漲停|涨停|每股稅後|每股税后|財報|财报|自結|自结|限時|限时|特價|特价)/i;
    const weeklyCache = new WeakMap();

    function sourceKind(article) { return article.sourceKind || article.source_kind; }
    function weeklyTitle(article) { return (article.title || '').normalize('NFKC').replace(/\s*[-–|]\s*(?:遊戲新聞|新聞)\s*$/, ''); }
    function subjectKey(value) { return value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu, ''); }
    function namedSubject(text) {
        return weeklySubjects.find(([, aliases]) => has(text, aliases))?.[0] || '';
    }
    function quoteSubject(text) {
        return text.match(/《([^》]{2,70})》/)?.[1] || '';
    }
    function marketKey(text) {
        if (/全球|worldwide/i.test(text)) return '全球';
        if (/[台臺]港澳/.test(text)) return '台灣、香港、澳門';
        return markets.filter(([, pattern]) => pattern.test(text)).map(([name]) => name).join('、');
    }
    function isAmbiguous(article) {
        const title = weeklyTitle(article);
        if (!/意[藍蓝]\s*新增/.test(title) || /[藍蓝]新\s*(?:科技|金流)|Neweb(?:Pay| Technologies)?/i.test(title) || gameMedium.test(title)) return false;
        return !ids(article).some(id => allRuleIds.includes(id) && id !== 'softworld-brand');
    }
    function isRoutine(article) {
        const title = weeklyTitle(article);
        return nonRelease.test(title) || routineHeadline.test(title) || routineReport.test(title);
    }
    function firstParagraph(article) {
        if (sourceKind(article) === 'google_news_rss') return '';
        return (article.excerpt || '').split(/\n\s*\n|<\/p\s*>/i, 1)[0].replace(/<[^>]+>/g, ' ').normalize('NFKC').slice(0, 320);
    }

    function releaseDay(text, published) {
        const match = text.match(/(?:(\d{4})\s*年\s*)?(\d{1,2})\s*(?:月\s*|\/\s*)(\d{1,2})\s*(?:日|號|号)?/);
        if (!match || !published) return '';
        const [, year = published.slice(0, 4), month, day] = match;
        const nextYear = !match[1] && (/明年/.test(text) || (published.slice(5, 7) === '12' && Number(month) === 1));
        return [nextYear ? Number(year) + 1 : year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
    }

    function isOpenBetaNews(clauses, title) {
        const excluded = /招募|[報报]名|募集|資格申請|倒數|倒数|結束|结束|取消|延期|尚未|未定|未公布|未公開|sign[- ]?ups?|recruitment/i;
        if (excluded.test(title)) return false;
        const beta = /公[測测]|公[開开][測测][試试]|\b(?:OBT|open[ -]beta)\b/i;
        const timing = /\d{1,2}\s*(?:月|\/)\s*\d{1,2}|今日|今起|即將開放|明日|即日|展[開开]|[開开]跑|[啟启][動动]|正式[開开]放|[開开]始|\b(?:starts?|begins?|goes live)\b/i;
        const schedule = /(?:公布|揭曉|揭晓|確認|确认|公開|宣布|敲定).{0,16}(?:日期|[時时][間间]|[時时]程|日程)|(?:日期|[時时][間间]|[時时]程|日程).{0,6}(?:公布|公開|確定|敲定|揭曉)/;
        return clauses.some(clause => !excluded.test(clause) && beta.test(clause) && (timing.test(clause) || schedule.test(clause)));
    }

    function identifyWeeklyEvent(text, title, ruleIds, published) {
        const quoted = quoteSubject(title);
        const exact = weeklySubjects.find(([, aliases]) => aliases.some(alias => subjectKey(alias) === subjectKey(quoted)));
        const game = exact?.[0] || (quoted && !/^(?:ODIN|奧丁|奥丁)\s*Q[:：]/i.test(quoted) ? quoted : namedSubject(title))
            || namedSubject(text) || quoteSubject(text);
        const companyNames = [...new Set([...gameCompanies.filter(name => has(title, [name])),
            ...(root.GamingCompanies?.mentionedCompanies({ title }) || [])])];
        const company = companyNames.join('／') || gameCompanies.find(name => has(text, [name])) || '';
        const platform = text.match(store)?.[0] || '';
        const market = marketKey(text);
        const local = /台灣|香港|澳門/.test(market);
        const releaseContext = game && !services.some(service => subjectKey(service) === subjectKey(game))
            && (Boolean(namedSubject(text)) || company || gameMedium.test(text) || gameDevelopment.test(text)
                || has(game, ['Mobile']) || /mobile$/i.test(game)
                || /[台臺]港澳|(?:代理|手遊|手游).{0,15}《/.test(text)
                || ruleIds.some(id => allRuleIds.includes(id) && id !== 'softworld-brand'));
        const gameContext = releaseContext || company || gameMedium.test(text);
        const event = (section, stage, priority, subject, details = {}) => ({ section, stage, priority, subject, market, ...details });

        if (/^(?:IT早报|IT早報)|被.{0,5}拒絕|並無停運|否認停運|不會關服|未計畫停運|禮包碼|兌換碼|配件|周[邊边]|手把|控制器|滑鼠|鍵盤|耳機|耳机|促銷|促销|折扣|特價|穩定幣|金融科技/.test(title)) return null;
        const channel = text.match(/MyCard|GASH|ONE\s*Store|JustPlay|FunOne|Steam|Google Play|App Store|PlayStation/i)?.[0];
        if (channel && /點數|儲值|會員|登入|網頁商城|第三方支付|通路/.test(text)
            && /合作|整合|改至|改用|導入|串接|支援|開通|轉移|啟用/.test(text)) {
            return event('industry', 'payment', 3, channel);
        }
        if (/遊戲法規|遊戲管理條例|网络游戏管理/.test(text) && /修訂|公布|實施|生效|征求意见/.test(text))
            return event('industry', 'policy', 3, '遊戲法規');
        const policyStore = policyPlatform(text, title);
        if (policyStore) {
            return event('industry', 'policy', 3, policyStore);
        }
        if (!routineReport.test(title) && approvalEvent.test(text) && (ruleIds.includes('industry-cn-game-approval') || /遊戲|游戏|國產|国产|進口|进口|國家新聞出版署|国家新闻出版署/.test(text))
            && /公布|下[發发]|[獲获]批|[過过][審审]|[發发]放|批准|通[過过]|新[規规]|[變变]更|[撤吊][銷销]|[審审]批信息/.test(text)) {
            const stage = /撤[銷销]|[變变]更|政策|新[規规]|修[訂订]/.test(text) ? 'approval-change' : 'approval';
            const batch = text.match(/(\d{1,2})\s*月\s*(?:國產|国产|進口|进口|[遊游]戲|游戏|版[號号])/i)?.[1] || '';
            const singleGame = game && /[:：]?\s*《[^》]+》.{0,8}(?:[獲获]批|[過过][審审])/.test(text)
                && !/(?:\d+\s*[款部]|國家新聞出版署|国家新闻出版署)/.test(text);
            return event('industry', stage, 3, singleGame || stage === 'approval-change' ? game || company || '中國遊戲版號' : '中國遊戲版號',
                { market: '中國', batch });
        }
        if (!gameContext && !game) return null;
        if (game && /停止營運|結束營運|终止运营|停止运营|停[運运]|[關关]服/.test(title)) {
            return event('industry', 'shutdown', 3, game, { scheduledDay: releaseDay(title, published) });
        }
        if (corporate.test(text)) return event('industry', 'corporate', 3, company || game);
        if (shutdown.test(text) && (!nonRelease.test(text) || /停止(?:更新|開發|开发)|停[運运]|[關关]服/.test(text))) {
            return event('industry', 'shutdown', 3, game || company);
        }
        if (ipRights.test(text)) return event('industry', 'rights', 3, game || company);
        if (releaseContext && debutData.test(text) && /首[週周日月]/.test(text)) return event('release', 'debut', 2, game, { verifyFigures: true });
        if (marketData.test(text) && (game || /市[場场]|[產产][業业]|消[費费]/.test(text))) {
            return event('industry', 'market', 2, game || company, { verifyFigures: true });
        }
        if (platform && gameMedium.test(text) && /正式啟用|正式启用|開放.{0,8}創作者|开放.{0,8}创作者|[終终]止.{0,10}服務|[终終]止.{0,10}服务/.test(text)) {
            return event('industry', 'service', 2, platform);
        }
        if (!game || otherMedium.test(title) || /尚未|仍未|未曾|未[曾有]?公[布開开]|未定|暫無|尚無|並未|并未|沒有公布|没有公布|未確認|未确定|取消上市/.test(text)) return null;
        if (/延期|延後上市|推遲發售/.test(title)) return event('release', 'delay', 3, game);
        if (/更換代理|代理商變更|更換發行商/.test(title)) return event('release', 'transfer', 3, game);
        const closed = /封[測测]|封[閉闭][測测][試试]|\bCBT\b|closed beta/i.test(text);
        if ((closed || /公測|OBT/i.test(text)) && /招募|募集|報名|申請/.test(title) && !/結束|截止/.test(title))
            return event('release', 'recruit', 2, game, { testType: closed ? '封測' : '公測' });
        if (routineHeadline.test(title) || /改版|節慶|聯名|新角色|新造型|更新內容/.test(title)) return null;
        if (closed && /展開|開跑|開放|啟動|開始|日程|時程|日期|\d+\s*[月/]|starts?/i.test(text) && !/結束|截止|取消/.test(title))
            return event('release', 'test', 3, game, { scheduledDay: releaseDay(text, published) });
        if (/搶先預約|抢先预约|事前登錄|事前預約/.test(text) && /開放|啟動|開跑|展開|開始|同步/.test(text) && !releaseDate.test(text))
            return event('release', 'preorder', 3, game);
        if (/首次公開|首度公開|首度曝光/.test(title) && (releaseContext || company)) return event('release', 'announce', 2, game);
        if (!releaseContext) return null;
        if ((publishingDeal.test(text) || /取得.{0,80}代理權/.test(text)) && !launchDone.test(title) && !nonRelease.test(text)) return event('release', 'distribution', 3, game, market ? {} : { reason: '代理地區待核對' });
        const releaseClauses = text.split(/[，,。！？!?；;｜|]/).filter(clause => !nonRelease.test(clause));
        const datedClause = releaseClauses.find(clause => releaseAction.test(clause) && releaseDay(clause, published));
        const scheduledDay = datedClause ? releaseDay(datedClause, published) : '';
        if (releaseClauses.some(clause => releaseDate.test(clause) && firmTiming.test(clause)) || scheduledDay > published) {
            return event('release', 'date', local ? 3 : 2, game, { scheduledDay });
        }
        const knownGameLaunch = namedSubject(title) && headlineLaunch.test(title) && !has(title, stages.planned);
        if (knownGameLaunch || releaseClauses.some(clause => launchDone.test(clause) && !has(clause, stages.planned) && !/迎接|慶祝|庆祝|[為为]期|紀念|纪念|預告|预告|控制器/.test(clause))) {
            return event('release', 'launch', local ? 3 : 2, game);
        }
        if (nonRelease.test(title)) return null;
        if (!routineReport.test(title) && isOpenBetaNews(releaseClauses, title)) {
            return event('release', 'beta', local ? 3 : 2, game, { scheduledDay: releaseDay(text, published) });
        }
        if (debutData.test(text)) return event('release', 'debut', 2, game, { verifyFigures: true });
        if ((local || company || gameDevelopment.test(text) || market === '全球') && preorder.test(text)) {
            return event('release', 'preorder', local ? 2 : 1, game);
        }
        if (gameDevelopment.test(text) && inDevelopment.test(text)) {
            return event('release', 'development', 1, game);
        }
        return null;
    }

    function weeklyEvent(article) {
        if (weeklyCache.has(article)) return weeklyCache.get(article);
        const title = weeklyTitle(article);
        const ruleIds = ids(article);
        const titleEvent = identifyWeeklyEvent(title, title, ruleIds, article.date || '');
        // A lead can clarify a named subject, but does not supply one for an unrelated headline.
        const lead = !titleEvent && (namedSubject(title) || quoteSubject(title) || policyPlatforms.some(([, , pattern]) => pattern.test(title)) || gameCompanies.some(name => has(title, [name])))
            ? firstParagraph(article).split('。', 1)[0] : '';
        const leadEvent = lead ? identifyWeeklyEvent(lead, title, ruleIds, article.date || '') : null;
        const meaningfulException = leadEvent && ['corporate', 'rights'].includes(leadEvent.stage);
        let event = titleEvent || (leadEvent && (meaningfulException || !isRoutine(article))
            ? leadEvent : null);
        if (event) {
            const names = root.GamingCompanies?.mentionedCompanies(article) || new Set();
            const domestic = root.GamingCompanies?.groups.find(([label]) => label === '台灣')?.[1] || [];
            const tracked = domestic.some(row => names.has(row.name));
            if ([...names].some(name => root.GamingCompanies?.priority?.has(name))) event.priority += 1;
            if (event.section === 'release' && !tracked && !namedSubject(title)
                && !/台灣|香港|澳門/.test(event.market) && !/經典|重製|續作|懷舊|跨平台|手遊化|知名IP/.test(title)) {
                if (event.reason || event.market || /新作|新遊|自研|獨家/.test(title)) event.reason ||= '海外作品重大性待確認';
                else event = null;
            }
            if (event) {
                if (/App Store.{0,10}(?:預估|顯示)/i.test(title)) event.reason ||= '據 App Store 顯示，上市日待官方確認';
                event.platform = [...title.matchAll(/PlayStation\s*\d?|PS[45]|Steam|Switch\s*2?|Xbox|\bPC\b|iOS|Android/gi)]
                    .map(m => subjectKey(m[0])).sort().join(',');
                if (['test', 'beta'].includes(event.stage)) {
                    event.scheduledDay ||= releaseDay(firstParagraph(article).split('。')[0], article.date);
                    event.progress = event.scheduledDay > article.date || /預定|將於|明年|日程|時程|即將/.test(title) ? '已公告時程'
                        : /今日|即日|已開|正式展開|今起/.test(title) ? '已開測' : '開測狀態待查';
                }
            }
        }
        weeklyCache.set(article, event);
        return event;
    }

    function mergeReports(rows, main) {
        const relatedReports = [...new Map(rows.filter(article => article.url && article.url !== main.url)
            .map(article => [article.url, article])).values()];
        return {
            ...main,
            ruleIds: [...new Set(rows.flatMap(ids))],
            matchedTerms: [...new Set(rows.flatMap(article => article.matchedTerms || []))],
            relatedReports
        };
    }

    function reportPriority(article, event) {
        const publisher = subjectKey(article.source || '');
        const subject = subjectKey(event.subject);
        if (sourceKind(article) === 'official_rss' && (/國家新聞出版署|国家新闻出版署/.test(publisher)
            || (publisher.length >= 3 && subject.includes(publisher))
            || (event.stage === 'market' && /^(?:sensortower|dataai|newzoo)$/.test(publisher)))) return 3;
        return sourceKind(article) === 'official_rss' ? 2 : 1;
    }

    function weeklyEvents(articles) {
        const bySubject = new Map();
        const details = ['market', 'batch', 'scheduledDay', 'platform', 'progress', 'testType'];
        const candidates = articles.map(article => ({ article, event: weeklyEvent(article) })).filter(row => row.event);
        // Group reports with stated markets or dates first, so an unspecified market only joins a unique match.
        candidates.sort((a, b) => details.filter(field => b.event[field]).length - details.filter(field => a.event[field]).length
            || a.article.date.localeCompare(b.article.date));
        for (const { article, event } of candidates) {
            const rowEvent = { ...event };
            const headline = subjectKey(weeklyTitle(article));
            const subject = event.subject ? subjectKey(event.subject) : headline;
            const key = [event.section, event.stage, subject].join('|');
            const groups = bySubject.get(key) || [];
            const time = Date.parse(article.date);
            const candidates = groups.filter(item => Math.max(time, item.lastDate) - Math.min(time, item.firstDate) <= 6 * 86_400_000
                && details.every(field => !event[field] || !item.event[field] || event[field] === item.event[field]));
            const exact = candidates.filter(item => details.every(field => (event[field] || '') === (item.event[field] || '')));
            for (const existing of groups) {
                if (Math.max(time, existing.lastDate) - Math.min(time, existing.firstDate) > 6 * 86400000) continue;
                if (existing.event.scheduledDay && event.scheduledDay && existing.event.scheduledDay !== event.scheduledDay
                    && ['market','platform'].every(field => existing.event[field] === event[field])) {
                    existing.event.reason = '來源日期不一致，待查';
                    // Avoid modifying the cached event when a filter changes.
                    rowEvent.reason = existing.event.reason;
                }
            }
            const group = exact[0] || (candidates.length === 1 ? candidates[0] : null);
            if (group && !group.reports.some(report => report.url === article.url)) {
                group.reports.push(article);
                group.firstDate = Math.min(time, group.firstDate);
                group.lastDate = Math.max(time, group.lastDate);
                if (reportPriority(article, event) > reportPriority(group.main, group.event)) group.main = article;
                group.event.priority = Math.max(group.event.priority, event.priority);
                for (const field of details) group.event[field] ||= event[field];
            } else if (!group) {
                groups.push({ main: article, firstDate: time, lastDate: time, reports: [article], event: rowEvent });
                bySubject.set(key, groups);
            }
        }
        return [...bySubject.values()].flat()
            .map(({ main, reports, event }) => ({ ...mergeReports(reports, main), event }))
            .sort((a, b) => b.event.priority - a.event.priority || b.date.localeCompare(a.date)
                || String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
    }
    function groupArticles(articles) {
        const groups = new Map();
        for (const article of articles) {
            const headline = String(article.title || '').replace(/[-－–]\s*遊戲新聞\s*$/, '').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu, '');
            const key = headline.length >= 16 ? `${headline}|${article.date || article.publishedAt?.slice(0,10) || article.published_at?.slice(0,10)}` : article.url || article.id;
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(article);
        }
        return [...groups.values()].map(rows => {
            if (rows.length === 1) return rows[0];
            const main = rows.find(row => (row.sourceKind || row.source_kind) === 'official_rss') || rows[0];
            return mergeReports(rows, main);
        });
    }
    eventLabels.serviceAnnounce = '新服務公開';
    // Count an approval once per licence, including records repeated in separate batches.
    function auditApprovals(batches, kind, month, officialTotal) {
        const selected = batches.filter(batch => batch.kind === kind && batch.date?.slice(0, 7) === month);
        if (!selected.length) return { status: '待查', total: null, canCopy: false };
        const records = new Map();
        const issues = [];
        for (const batch of selected) {
            if (!batch.url || !batch.batch || !Array.isArray(batch.rows)) issues.push(batch);
            for (const row of batch.rows || []) {
                if (!row.id) { issues.push(row); continue; }
                const previous = records.get(row.id);
                if (previous && previous.name !== row.name) issues.push(row);
                const platforms = [...new Set([...(previous?.platforms || []), ...(row.platforms || [])])];
                records.set(row.id, { ...row, platforms });
            }
        }
        const counts = { 手遊: 0, 端遊: 0, 主機: 0, 跨平台: 0, 其他: 0 };
        for (const row of records.values()) {
            const key = row.platforms.length > 1 ? '跨平台' : row.platforms[0];
            if (!Object.hasOwn(counts, key) || key === '其他') issues.push(row);
            counts[Object.hasOwn(counts, key) ? key : '其他']++;
        }
        const subtotal = Object.values(counts).reduce((a, b) => a + b, 0);
        const difference = Number.isInteger(officialTotal) ? subtotal - officialTotal : null;
        const canCopy = subtotal === records.size && difference === 0 && !issues.length;
        return { status: canCopy ? '已核對' : '待查', total: records.size, counts, difference, issues,
            records: [...records.values()], sources: selected, canCopy };
    }

    const model = { marketKey, auditApprovals, isKnownGame: title => Boolean(namedSubject(title || "")), version, products, companies, stages, rules, parentRules, allRuleIds, topics, eventLabels, classify, matches, ids, isIndex, isAmbiguous, isRoutine, groupArticles, weeklyEvents, weeklyEvent };
    root.GamingMonitoring = model;
    if (typeof module !== 'undefined') module.exports = model;
})(typeof globalThis !== 'undefined' ? globalThis : window);

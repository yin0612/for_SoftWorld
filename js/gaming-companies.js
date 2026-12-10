/* Listed companies from the gaming peer watchlist. Multiple listings share one company filter. */
(function (root) {
    'use strict';

    const marketRows = [
        ['台灣', [
            ['5478', '智冠', ['智冠科技', 'Soft-World', 'SoftWorld']],
            ['3083', '網龍', ['中華網龍', 'Chinese Gamer']],
            ['6180', '橘子', ['遊戲橘子', '橘子集團', 'Gamania']],
            ['6111', '光聚晶電', ['大宇資訊', '大宇資', 'Softstar']],
            ['6169', '昱泉', ['昱泉國際', 'InterServ']],
            ['3086', '華義', ['華義國際', 'Wayi']],
            ['3293', '鈊象', ['鈊象電子', 'International Games System']],
            ['3546', '宇峻', ['宇峻奧汀', 'UserJoy']],
            ['3687', '歐買尬', ['茂為歐買尬', 'OMG Digital']],
            ['4946', '辣椒', ['紅心辣椒', 'Cayenne Entertainment']],
            ['4994', '傳奇', ['傳奇網路', 'X-Legend']],
            ['6482', '弘煜科', ['弘煜科技', 'Fun Yours']],
            ['6542', '隆中', ['隆中網絡', 'Longcheng Network']],
            ['3629', '地心引力', ['地心引力股份有限公司']],
            ['5310', '天剛資訊', ['天剛資訊股份有限公司']],
            ['5287', '數字', ['數字科技', 'Addcn']],
            ['8044', '網家', ['網路家庭', 'PChome Online']],
            ['8450', '霹靂', ['霹靂國際多媒體', '霹靂多媒體', 'Pili International Multimedia']],
            ['8477', '創業家', ['創業家兄弟', 'Kuobrothers']],
            ['6741', '91APP*-KY', ['91APP']],
            ['6763', '綠界科技', ['綠界', 'ECPay']],
            ['7584', '樂意傳播', ['樂意傳播股份有限公司', 'HappyTuk']],
            ['6908', '宏碁遊戲', ['宏碁遊戲-創', 'Acer Gaming']],
            ['6428', '淘米', ['台灣淘米', '臺灣淘米', 'Taiwan Taomee']],
            ['6473', '美賣', ['美賣科技', 'Meimai']],
            ['6878', '歐付寶', ['歐付寶電子支付', 'OPay']],
            ['6035', '悠遊卡', ['悠遊卡公司', '悠遊卡股份有限公司', 'EasyCard Corporation']]
        ]],
        ['美國', [
            ['NCTY', '第九城市', ['The9']],
            ['GRVY', 'Gravity', ['Gravity Co.']],
            ['NTES', '網易', ['网易', 'NetEase']],
            ['SOHU', '搜狐', ['Sohu.com']],
            ['GIGM', '和信超媒體', ['GigaMedia']],
            ['WB', '新浪微博', ['Weibo Corporation', 'Weibo Corp']],
            ['CMCM', '獵豹移動', ['猎豹移动', 'Cheetah Mobile']],
            ['BABA', '阿里巴巴', ['Alibaba']],
            ['TCEHY', '騰訊', ['腾讯', 'Tencent']],
            ['BILI', '嗶哩嗶哩', ['哔哩哔哩', 'Bilibili', 'B站']]
        ]],
        ['中國深圳', [
            ['002174', '遊族網路', ['遊族網絡', '游族网络', 'Yoozoo', 'Youzu']],
            ['002517', '愷英網路', ['愷英網絡', '恺英网络', 'Kingnet']],
            ['002555', '三七互娛', ['三七互娱', '37 Interactive Entertainment']],
            ['002558', '巨人網路', ['巨人網絡', '巨人网络', 'Giant Network']],
            ['002602', '世紀華通', ['世纪华通', 'Century Huatong']],
            ['002624', '完美世界', ['Perfect World']],
            ['300031', '寶通科技', ['宝通科技', 'Baotong Technology']],
            ['300043', '星輝娛樂', ['星辉娱乐', 'Rastar']],
            ['300315', '掌趣科技', ['Ourpalm']],
            ['300418', '昆侖萬維', ['崑崙萬維', '昆仑万维', 'Kunlun Tech']]
        ]],
        ['香港', [
            ['0302', '中手遊', ['中手游', 'CMGE']],
            ['0700', '騰訊'],
            ['0777', '網龍在線', ['網龍網絡', '網龍網路', '网龙网络', '網龍網絡控股', 'NetDragon']],
            ['0799', 'IGG', ['IGG Inc']],
            ['1022', '飛魚科技', ['飞鱼科技', 'Feiyu Technology']],
            ['1119', '創夢天地', ['创梦天地', 'iDreamSky']],
            ['3888', '金山軟件', ['金山軟體', '金山软件', 'Kingsoft']],
            ['8267', '藍港互動', ['蓝港互动', 'Linekong']],
            ['8282', '智傲', ['智傲控股', 'Gameone']],
            ['9626', '嗶哩嗶哩'],
            ['9990', '祖龍娛樂', ['祖龙娱乐', 'Archosaur Games']],
            ['9999', '網易']
        ]],
        ['泰國', [
            ['AS', 'Asphere', ['Asphere Innovations', 'Asiasoft']]
        ]],
        ['韓國', [
            ['023770', 'PLAYWITH', ['Playwith Korea', '플레이위드']],
            ['035420', 'NAVER', ['네이버']],
            ['035720', 'KAKAO', ['Kakao Corp', '카카오']],
            ['036570', 'NC Soft', ['NCSOFT', 'NCSoft Corp', 'NC Corp', '엔씨소프트']],
            ['042420', 'Neowiz Holdings', ['Neowiz Holdings Corp', '네오위즈홀딩스']],
            ['047080', 'Hanbit Soft', ['HanbitSoft', '한빛소프트']],
            ['052790', 'Actoz', ['Actoz Soft', 'Actozsoft', '액토즈소프트']],
            ['063080', 'Com2uS Holdings', ['Com2us Holdings Corp', '컴투스홀딩스']],
            ['069080', 'Webzen', ['網禪', '网禅', '웹젠']],
            ['078340', 'Com2uS', ['Com2uS Corp', '컴투스']],
            ['112040', 'WeMade', ['Wemade Co', '娛美德', '娱美德', '위메이드']],
            ['251270', 'Netmarble', ['網石', '网石', '넷마블']],
            ['263750', 'PearlAbyss', ['Pearl Abyss', '珍艾碧絲', '珍艾碧丝', '펄어비스']],
            ['293490', 'KAKAO Games', ['KakaoGames', '카카오게임즈']]
        ]],
        ['日本', [
            ['2432', 'DeNA', ['DeNA Co']],
            ['3635', 'Koei Tecmo', ['Koei Techmo', '光榮特庫摩', '光荣特库摩', 'コーエーテクモ']],
            ['3659', 'Nexon', ['Nexon Co', '納克森', '纳克森', 'ネクソン', '넥슨']],
            ['3672', 'AltPlus', ['Alt Plus', 'オルトプラス']],
            ['3723', 'Nihon Falcom', ['日本Falcom', '日本ファルコム']],
            ['3765', 'GungHo', ['GungHo Online Entertainment', 'ガンホー']],
            ['3810', 'CyberStep', ['サイバーステップ']],
            ['3911', 'Aiming', ['Aiming Inc']],
            ['3932', 'Akatsuki Inc', ['Akatsuki Games', 'アカツキ']],
            ['6460', 'SEGA Sammy', ['世嘉颯美', '世嘉飒美', 'セガサミー']],
            ['9684', 'Square-Enix', ['Square Enix', '史克威爾艾尼克斯', '史克威尔艾尼克斯', 'スクウェア・エニックス']],
            ['9697', 'Capcom', ['卡普空', 'カプコン']],
            ['9766', 'KONAMI', ['科樂美', '科乐美', 'コナミ']]
        ]]
    ];

    const focusQuotes = [
        ['網易', [['NASDAQ', 'NTES'], ['HKG', '9999']]],
        ['騰訊', [['HKG', '0700'], ['OTCMKTS', 'TCEHY']]],
        ['嗶哩嗶哩', [['NASDAQ', 'BILI'], ['HKG', '9626']]],
        ['KAKAO', [['KRX', '035720']]],
        ['NC Soft', [['KRX', '036570']]],
        ['Neowiz Holdings', [['KOSDAQ', '042420']]],
        ['KAKAO Games', [['KOSDAQ', '293490']]],
        ['Nexon', [['TYO', '3659']]],
        ['Gravity', [['NASDAQ', 'GRVY']]]
    ];
    const exchangeLabels = { NASDAQ: 'NASDAQ', HKG: '港股', OTCMKTS: '美國 OTC', KRX: '韓國 KOSPI', KOSDAQ: '韓國 KOSDAQ', TYO: '日本東證' };

    // Short ordinary words require nearby corporate context. The most specific name is matched first.
    const contextualNames = new Set(['網龍', '橘子', '辣椒', '傳奇', '地心引力', '數字', '霹靂', '創業家', '淘米', '美賣', '悠遊卡', '完美世界', 'Gravity', 'Aiming']);
    const corporateContext = /(?:公司|集團|集团|股價|股价|股票|上櫃|上柜|董事|發言人|发言人|財報|财报|股東|股东|子公司|營收|营收|淨利|净利|每股|公[告司]|自[研製制]|代[理營营]|工作室|宣[布佈]|併購|并购|收[購购]|(?:co\.?|corp\.?|ltd\.?|inc\.?)\b)/i;

    function normalize(value) {
        return String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
    }

    function escapePattern(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const byName = new Map();
    const byTicker = new Map();
    const aliasEntries = new Map();
    for (const [market, rows] of marketRows) {
        for (const [ticker, name, aliases = []] of rows) {
            if (!byName.has(name)) byName.set(name, { name, market, tickers: [] });
            const company = byName.get(name);
            company.tickers.push(ticker);
            byTicker.set(ticker.toLowerCase(), name);
            for (const alias of [name, ...aliases]) {
                aliasEntries.set(normalize(alias), { name, contextual: contextualNames.has(alias) });
            }
        }
    }
    const aliases = [...aliasEntries.keys()].sort((a, b) => b.length - a.length);
    const namePattern = new RegExp(aliases.map(alias => {
        const before = /^[a-z0-9]/.test(alias) ? '(?<![a-z0-9])' : '';
        const after = /[a-z0-9]$/.test(alias) ? '(?![a-z0-9])' : '';
        return before + escapePattern(alias) + after;
    }).join('|'), 'g');
    const tickerPattern = /(?:\b(?:ticker|symbol|nasdaq|nyse|otc|hkex)\s*[:：]?\s*|(?:股票|證券|证券)?代[號号碼码]\s*[:：]?\s*|\$)([a-z]{2,6}|\d{4,6})(?![a-z0-9])|\(\s*(\d{4,6}|[a-z]{2,6})\s*\)/g;

    const focus = focusQuotes.map(([name, markets]) => ({
        ...byName.get(name),
        quotes: markets.map(([exchange, ticker]) => ({
            label: exchangeLabels[exchange] + ' ' + ticker,
            url: 'https://www.google.com/finance/quote/' + ticker + ':' + exchange + '?hl=zh-TW'
        }))
    }));
    const focusNames = new Set(focus.map(company => company.name));
    const groups = [['海外股價重點', focus], ...marketRows.map(([market]) => [
        market,
        [...byName.values()].filter(company => company.market === market && !focusNames.has(company.name))
    ])];

    const cachedMatches = new WeakMap();
    function mentionedCompanies(article) {
        if (cachedMatches.has(article)) return cachedMatches.get(article);
        const kind = article.sourceKind || article.source_kind;
        const lead = kind === 'official_rss' ? String(article.excerpt || '').split(/\n\s*\n|<\/p\s*>/i, 1)[0]
            .replace(/<[^>]+>/g, ' ').slice(0, 320) : '';
        const result = new Set();
        for (const value of [article.title, lead]) {
            const text = normalize(value);
            for (const match of text.matchAll(namePattern)) {
                const { name, contextual } = aliasEntries.get(match[0]);
                const context = text.slice(Math.max(0, match.index - 12), match.index + match[0].length + 12);
                const gravityAction = name === 'Gravity' && /^\s*(?:授[權权]|申請商標|申请商标|公開|公开|推出|[發发][布佈行]|開發|开发)/.test(text.slice(match.index + match[0].length));
                if (!contextual || corporateContext.test(context) || gravityAction) result.add(name);
            }
            for (const [, prefix, parentheses] of text.matchAll(tickerPattern)) {
                const name = byTicker.get(prefix || parentheses);
                if (name) result.add(name);
            }
        }
        cachedMatches.set(article, result);
        return result;
    }

    const model = { groups, focus, mentionedCompanies };
    root.GamingCompanies = model;
    if (typeof module !== 'undefined') module.exports = model;
})(typeof globalThis !== 'undefined' ? globalThis : window);

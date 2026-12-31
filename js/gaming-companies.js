/* Taiwanese publishers and distributors, plus selected overseas stock peers. */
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
            ['4946', '辣椒', ['紅心辣椒', 'Cayenne Entertainment', 'Cayenne', '红心辣椒']],
            ['4994', '傳奇', ['傳奇網路', 'X-Legend']],
            ['6482', '弘煜科', ['弘煜科技', 'Fun Yours']],
            ['6542', '隆中', ['隆中網絡', 'Longcheng Network']],
            ['7584', '樂意傳播', ['樂意傳播股份有限公司', 'HappyTuk', 'Happy Tuk', 'FreeStyle 2 Classic', 'FreeStyle2 Classic']],
            ['6908', '宏碁遊戲', ['宏碁遊戲-創', 'Acer Gaming']],
            ['3629', '地心引力', ['地心引力股份有限公司']],
            ['5310', '天剛資訊'],
            ['8450', '霹靂', ['霹靂國際多媒體']],
            ['8477', '創業家', ['創業家兄弟']],
            ['6428', '淘米', ['台灣淘米', '臺灣淘米', 'Taiwan Taomee']]
        ]],
        ['美國', [
            ['GRVY', 'Gravity', ['Gravity Co.', '格雷維蒂', '格雷维蒂', '그라비티', 'グラビティ']],
            ['NTES', '網易', ['网易', 'NetEase']],
            ['TCEHY', '騰訊', ['腾讯', 'Tencent']],
            ['BILI', '嗶哩嗶哩', ['哔哩哔哩', 'Bilibili', 'B站']]
        ]],
        ['香港', [
            ['0700', '騰訊'],
            ['9626', '嗶哩嗶哩'],
            ['9999', '網易']
        ]],
        ['韓國', [
            ['035720', 'KAKAO', ['Kakao Corp', '카카오']],
            ['095660', 'Neowiz', ['네오위즈']],
            ['036570', 'NC Soft', ['NCSOFT', 'NCSoft Corp', 'NC Corp', '엔씨소프트']],
            ['042420', 'Neowiz Holdings', ['Neowiz Holdings Corp', '네오위즈홀딩스']],
            ['293490', 'KAKAO Games', ['KakaoGames', '카카오게임즈']]
        ]],
        ['日本', [
            ['3659', 'Nexon', ['Nexon Co', '納克森', '纳克森', 'ネクソン', '넥슨']]
        ]]
    ];

    const focusQuotes = [
        ['網易', '中國', [['NASDAQ', 'NTES'], ['HKG', '9999']]],
        ['騰訊', '中國', [['HKG', '0700'], ['OTCMKTS', 'TCEHY']]],
        ['嗶哩嗶哩', '中國', [['NASDAQ', 'BILI'], ['HKG', '9626']]],
        ['KAKAO', '韓國', [['KRX', '035720']]],
        ['NC Soft', '韓國', [['KRX', '036570']]],
        ['Neowiz Holdings', '韓國', [['KOSDAQ', '042420']]],
        ['KAKAO Games', '韓國', [['KOSDAQ', '293490']]],
        ['Nexon', '日本', [['TYO', '3659']]],
        ['Gravity', '韓國', [['NASDAQ', 'GRVY']]]
    ];
    const exchangeLabels = { NASDAQ: 'NASDAQ', HKG: '港股', OTCMKTS: '美國 OTC', KRX: '韓國 KOSPI', KOSDAQ: '韓國 KOSDAQ', TYO: '日本東證' };

    // Short ordinary words require nearby corporate context. The most specific name is matched first.
    const contextualNames = new Set(['網龍', '橘子', '辣椒', '傳奇', '淘米', 'Gravity']);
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
            if (!byName.has(name)) byName.set(name, { name, market, aliases: [...aliases], tickers: [] });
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
        if (alias === '網龍') return '網龍(?!\\s*(?:在線|網[絡路络]))';
        const before = /^[a-z0-9]/.test(alias) ? '(?<![a-z0-9])' : '';
        const after = /[a-z0-9]$/.test(alias) ? '(?![a-z0-9])' : '';
        return before + escapePattern(alias) + after;
    }).join('|'), 'g');
    const tickerPattern = /(?:\b(?:ticker|symbol|nasdaq|nyse|otc|hkex)\s*[:：]?\s*|(?:股票|證券|证券)?代[號号碼码]\s*[:：]?\s*|\$)([a-z]{2,6}|\d{4,6})(?![a-z0-9])|\(\s*(\d{4,6}|[a-z]{2,6})\s*\)/g;

    const focus = focusQuotes.map(([name, region, markets]) => ({
        name,
        region,
        quotes: markets.map(([exchange, ticker]) => ({
            label: exchangeLabels[exchange] + ' ' + ticker,
            url: 'https://www.google.com/finance/quote/' + ticker + ':' + exchange + '?hl=zh-TW'
        }))
    }));
    const focusCompanies = focus.filter(({ name }) => byName.has(name))
        .map(({ name, region }) => ({ ...byName.get(name), region }));
    const taiwanCompanies = [...byName.values()].filter(company => company.market === '台灣');
    focusCompanies.push({ ...byName.get('Neowiz'), region: '韓國' });
    const priority = new Set(['橘子', '昱泉', '華義', '鈊象', '宇峻', '辣椒']);
    taiwanCompanies.sort((a, b) => Number(priority.has(b.name)) - Number(priority.has(a.name)));
    const supplemental = new Set(['地心引力', '天剛資訊', '霹靂', '創業家']);
    const groups = [['海外股價重點', focusCompanies], ['台灣', taiwanCompanies]];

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
                if (!contextual || corporateContext.test(context) || gravityAction || (name === '辣椒' && /辣椒\s*遊戲/i.test(context))) result.add(name);
            }
            for (const [, prefix, parentheses] of text.matchAll(tickerPattern)) {
                const name = byTicker.get(prefix || parentheses);
                if (name) result.add(name);
            }
        }
        const context = normalize([article.title, lead].join(' '));
        for (const name of result) {
            if (!supplemental.has(name)) continue;
            const business = /遊戲|游戏|手遊|電玩|IP\s*授權|通路合作|代理權|研發新作/i.test(context);
            const entity = context.replace(/《[^》]*》/g, '').includes(name)
                || byName.get(name).tickers.some(code => context.includes(code));
            if (!business || !entity) result.delete(name);
        }
        cachedMatches.set(article, result);
        return result;
    }

    const model = { groups, priority, focus, mentionedCompanies };
    root.GamingCompanies = model;
    if (typeof module !== 'undefined') module.exports = model;
})(typeof globalThis !== 'undefined' ? globalThis : window);

/* 真實新聞監測 API 設定。官方 RSS 與 Google News RSS 聚合來源分開標示，
   不把聚合結果誤稱為媒體官方 RSS，也不以展示資料補足。 */
const monitoringPreviewLocation = window.location;
const monitoringUsesLocalProxy = monitoringPreviewLocation
    && /^https?:$/.test(monitoringPreviewLocation.protocol)
    && ['localhost', '127.0.0.1'].includes(monitoringPreviewLocation.hostname);
const defaultMonitoringApiBase = monitoringUsesLocalProxy ? monitoringPreviewLocation.origin
    : 'https://softworld-monitoring-api.media-monitoring-worker.workers.dev';
window.MONITORING_API_BASE = window.MONITORING_API_BASE ?? defaultMonitoringApiBase;

function monitoringApiBase() {
    return (window.MONITORING_API_BASE || '').replace(/\/$/, '');
}

async function fetchMonitoringJson(url, options = {}, maxAttempts = 3) {
    let lastError = null;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
            const response = await fetch(url, { cache: 'no-store', ...options, signal: AbortSignal.timeout(25000) });
            if (!response.ok) {
                const error = new Error(`Monitoring request returned ${response.status}`);
                error.status = response.status;
                throw error;
            }
            return await response.json();
        } catch (error) {
            if (error.status === 409) throw error;
            lastError = error;
            if (attempt < maxAttempts - 1) {
                // 短暫 502/503 或網路抖動時退避重試，避免整頁誤判為無法驗證。
                await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
            }
        }
    }
    throw lastError || new Error('Monitoring request failed');
}

function uniqueTerms(values) {
    return [...new Set(values.filter(Boolean))];
}

function parseEvidenceList(article) {
    const raw = article.evidence_jsons || article.evidence_json || '';
    return String(raw).split('|||').map((entry) => {
        try { return JSON.parse(entry); } catch (_) { return null; }
    }).filter(Boolean);
}

function formatMonitoringDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(date).filter((part) => part.type !== 'literal');
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

window.loadMonitoringManifest = async function loadMonitoringManifest() {
    return fetchMonitoringJson('config/monitoring_rules.json?v=20260930_02', {
        headers: { Accept: 'application/json' }
    });
};

window.loadMonitoringStatus = async function loadMonitoringStatus() {
    const base = monitoringApiBase();
    if (!base) return null;
    return fetchMonitoringJson(`${base}/api/status`, {
        headers: { Accept: 'application/json' }
    });
};

function normalizeMonitoringArticle(article) {
    const evidenceList = parseEvidenceList(article);
    const matchedTerms = uniqueTerms(evidenceList.flatMap((evidence) => [
        ...(evidence.any_hits || []),
        ...(evidence.all_hits || []),
        ...(evidence.required_any_group_hits || []).flat()
    ]).concat(Array.isArray(article.matched_terms) ? article.matched_terms : []));
    const folders = uniqueTerms(String(article.folder_ids || '').split(','));
    const ruleIds = uniqueTerms(String(article.rule_ids || '').split(','));
    return {
        companyId: 'monitoring',
        companyName: '真實新聞監測',
        companyColor: '#0f766e',
        title: article.title,
        keyPointZh: article.key_point_zh || article.keyPointZh || '',
        category: '關鍵字監測',
        huikeFolder: folders[0] || '',
        huikeFolders: folders,
        huikeKeyword: matchedTerms[0] || ruleIds[0] || '規則命中',
        matchedTerms,
        ruleIds,
        excerpt: article.excerpt || (article.source_kind === 'google_news_rss'
            ? 'Google News RSS 聚合僅提供標題與發布時間；請開啟原文閱讀完整內容。'
            : '此文章由已驗證公開 RSS 來源收錄。'),
        date: formatMonitoringDate(article.published_at || article.fetched_at),
        publishedAt: article.published_at,
        collectedDate: formatMonitoringDate(article.fetched_at),
        reviewState: article.review_status || 'approved',
        source: article.source,
        sourceRegion: article.source_region || '',
        sourceFeed: article.source_feed,
        sourceHomepage: article.source_homepage,
        sourceKind: article.source_kind || 'official_rss',
        sourceAccessMode: article.source_access_mode || 'rss',
        verificationStatus: article.verification_status || (article.source_kind === 'google_news_rss' ? 'aggregated' : 'verified_rss'),
        urlKind: article.url_kind || 'publisher_url',
        liveFallback: article.live_fallback === true,
        url: article.url,
        verifiedMonitoring: article.source_kind !== 'google_news_rss',
        verificationLabel: article.source_kind === 'google_news_rss'
            ? 'Google News RSS 聚合（非官方 RSS）'
            : '已驗證 RSS 自動收錄'
    };
}

async function loadMonitoringSnapshot(range) {
    const [snapshot, config, { verifyItemSource }] = await Promise.all([
        fetchMonitoringJson('https://raw.githubusercontent.com/yin0612/for_SoftWorld/main/data/fintech-aggregated.json', {}, 1),
        fetchMonitoringJson('config/fintech_media_sources.json', {}, 1),
        import('../worker/src/source-verification.mjs')
    ]);
    const generatedAt = Date.parse(snapshot.generated_at);
    const now = Date.now();
    if (snapshot.method !== 'google-news-rss-site-query' || !Number.isFinite(generatedAt) || generatedAt > now) {
        throw new Error('Invalid monitoring snapshot');
    }
    const sources = new Map(config.sources.filter(source => source.enabled && source.auto_publish
        && source.access_mode === 'google_news_rss').map(source => [source.id, source]));
    const from = Date.parse(`${range.from}T00:00:00+08:00`);
    const to = Math.min(now, Date.parse(`${range.to}T23:59:59.999+08:00`));
    const articles = snapshot.articles.filter(article => {
        const source = sources.get(article.source_id);
        const publishedAt = Date.parse(article.published_at);
        return source && article.title && article.rule_ids && article.review_status === 'approved'
            && article.source_kind === 'google_news_rss' && publishedAt >= from && publishedAt <= to
            && verifyItemSource({ link: article.url, publisherName: article.source, publisherUrl: article.source_homepage }, source, true);
    }).map(article => ({ ...article, live_fallback: true }));
    if (!articles.length) throw new Error('Monitoring snapshot contains no verified articles in range');
    return {
        articles,
        range,
        degraded: true,
        degradation_reason: 'article_api_unavailable',
        partial: true,
        aggregated_snapshot: {
            generated_at: snapshot.generated_at,
            source_count: snapshot.source_count,
            error_count: Array.isArray(snapshot.errors) ? snapshot.errors.length : 0
        }
    };
}

window.loadVerifiedMonitoringArticles = async function loadVerifiedMonitoringArticles(restartExpiredSnapshot = true) {
    const base = monitoringApiBase();
    if (!base) return { loaded: false, reason: 'not_configured' };

    // Worker 已提供較大的安全上限；近 14 天資料通常可在一次請求完成，
    // 避免多個 offset 請求重複掃描資料庫而消耗免費 D1 讀取額度。
    const baseParams = new URLSearchParams({ limit: '2000', v: '20261001-quality' });
    const requestedRange = typeof getRollingMonitoringDateRange === 'function' ? getRollingMonitoringDateRange() : null;
    if (requestedRange) {
        baseParams.set('from', requestedRange.from);
        baseParams.set('to', requestedRange.to);
    }
    const articles = [];
    let liveFallbackCount = 0;
    let officialLiveFallbackCount = 0;
    let aggregatedCount = 0;
    let officialRssCount = 0;
    let offset = 0;
    let total = null;
    let range = null;
    let complete = true;
    let degraded = false;
    let degradationReason = '';
    let partial = false;
    let aggregatedSnapshot = null;
    let rssSnapshot = null;
    let datasetId = null;
    const seen = new Set();

    // The Worker returns a total and cursor-like offset. Fetch every page so the
    // client never silently treats the first 100 articles as the full result set.
    for (let page = 0; page < 1000; page++) {
        const params = new URLSearchParams(baseParams);
        params.set('offset', String(offset));
        let payload;
        try {
            payload = await fetchMonitoringJson(`${base}/api/articles?${params.toString()}`, {
                headers: { Accept: 'application/json' }
            });
        } catch (error) {
            if (page === 0) {
                if (!requestedRange || base !== defaultMonitoringApiBase) throw error;
                try {
                    payload = await loadMonitoringSnapshot(requestedRange);
                } catch (_) {
                    throw error;
                }
            } else {
                if (datasetId && error.status === 409 && restartExpiredSnapshot) {
                    try {
                        const restarted = await loadVerifiedMonitoringArticles(false);
                        if (restarted.complete && !restarted.degraded && !restarted.partial) return restarted;
                    } catch (_) { /* Keep the already verified pages below. */ }
                }
                // 已通過檢查的前頁仍可顯示；後續頁失敗時明確標示未完整載入。
                complete = false;
                partial = true;
                break;
            }
        }
        const pageArticles = Array.isArray(payload.articles) ? payload.articles : [];
        if (datasetId && payload.dataset_id !== datasetId) { complete = false; partial = true; break; }
        if (payload.dataset_id) { datasetId = payload.dataset_id; baseParams.set('snapshot', datasetId); }
        partial ||= payload.partial === true;
        aggregatedSnapshot = payload.aggregated_snapshot || aggregatedSnapshot;
        rssSnapshot = payload.rss_snapshot || rssSnapshot;
        if (payload.degraded === true) {
            degraded = true;
            degradationReason = payload.degradation_reason || degradationReason;
        }
        pageArticles.forEach((article) => {
            const timestamp = Date.parse(article.published_at);
            if (!article.title || !/^https?:\/\//i.test(article.url || '') || !Number.isFinite(timestamp) || timestamp > Date.now()) {
                complete = false;
                return;
            }
            if (seen.has(article.url)) return;
            seen.add(article.url);
            if (article.live_fallback === true) {
                liveFallbackCount += 1;
                if (article.source_kind !== 'google_news_rss') officialLiveFallbackCount += 1;
            }
            if (article.source_kind === 'google_news_rss') aggregatedCount += 1;
            else officialRssCount += 1;
            articles.push(normalizeMonitoringArticle(article));
        });
        range = payload.range || range;
        if (Number.isFinite(Number(payload.total))) total = Number(payload.total);
        if (!payload.has_more) break;
        const nextOffset = Number(payload.next_offset);
        if (!Number.isFinite(nextOffset) || nextOffset <= offset || pageArticles.length === 0) {
            complete = false;
            break;
        }
        offset = nextOffset;
        if (page === 999) complete = false;
    }

    if (total !== null && total !== articles.length) complete = false;
    return {
        loaded: true,
        range,
        total: total ?? articles.length,
        complete,
        liveFallbackCount,
        officialLiveFallbackCount,
        aggregatedCount,
        officialRssCount,
        degraded,
        degradationReason,
        partial,
        aggregatedSnapshot,
        rssSnapshot,
        articles
    };
};

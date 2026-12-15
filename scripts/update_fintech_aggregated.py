"""更新智冠、金融科技、穩定幣、競業與產業的 Google News RSS 聚合 metadata。

這條管線只保存 Google News RSS 回傳的標題、發布時間、來源網域與
Google News 原文跳轉連結；不抓取或鏡像新聞全文，也不把結果標成官方 RSS。
"""
from __future__ import annotations

import hashlib
import calendar
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from company_coverage import COMPANIES


ROOT = Path(__file__).resolve().parents[1]
SOURCE_CONFIG = ROOT / "config" / "fintech_media_sources.json"
RULE_CONFIG = ROOT / "config" / "monitoring_rules.json"
OUTPUT = ROOT / "data" / "fintech-aggregated.json"
COMPANY_HEALTH_OUTPUT = ROOT / "data" / "company-coverage-health.json"
TAIPEI = timezone(timedelta(hours=8))
MAX_ITEMS_PER_SOURCE = 80

PAYMENT_TERMS = (
    "藍新科技", "藍新金流", "newebpay", "簡單付", "簡單支付", "簡單行動支付", "ezpay", "歐付寶", "o'pay", "opay",
    "街口支付", "街口電子支付", "綠界科技", "ecpay", "全支付", "全盈支付", "台灣pay",
    "悠遊付", "一卡通", "ipass money", "icash pay", "line pay", "line pay money", "line bank", "彈性付", "pi拍錢包",
    "pchomepay", "hami pay", "friday錢包", "蝦皮支付", "電子支付", "行動支付",
    "數位支付", "第三方支付", "支付基礎設施", "跨境支付", "金流", "收單", "代收付",
    "電子票證", "信用卡支付", "信用卡", "刷卡", "電子錢包", "數位錢包", "掃碼支付",
    "twqr", "bnpl", "先買後付",
)
STABLECOIN_TERMS = (
    "穩定幣", "stablecoin", "stable coin", "usdt", "usdc", "usde", "pyusd", "rlusd",
    "fdusd", "eurc", "usdg", "gusd", "tether", "鏈上結算", "鏈上支付", "代幣化存款",
    "代幣化貨幣", "tokenized deposit", "tokenized deposits", "stablecoin settlement",
    "stablecoin payment", "stablecoin payments",
)
QUERY_PAYMENT_TERMS = ("支付", "電子支付", "行動支付", "金流", "信用卡", "第三方支付", "電子票證", "跨境支付", "BNPL", "先買後付", "街口支付", "LINE Pay", "LINE Bank", "彈性付", "台灣Pay")
QUERY_STABLECOIN_TERMS = ("穩定幣", "stablecoin", "USDT", "USDC", "鏈上支付", "鏈上結算", "代幣化", "Circle", "Circle Internet Financial", "幣託", "BitoPro", "BitoGroup", "VASP", "虛擬資產服務商", "虛擬資產服務提供者")
# 聚合查詢只使用能有效縮小結果集的代表詞；實際是否歸入分類，仍須
# 再通過 monitoring_rules.json 的完整雙群組條件。
QUERY_COMPETITOR_TERMS = ("遊戲", "遊戲橘子", "鈊象", "宇峻奧汀", "網銀國際", "Garena", "騰訊", "網易", "NEXON", "SEGA", "CAPCOM")
QUERY_INDUSTRY_TERMS = ("遊戲", "遊戲市場", "遊戲產值", "Steam", "PS5", "SWITCH", "電競", "雲端遊戲", "GameFi", "數位廣告", "Martech", "發票載具", "發票存摺", "AI", "Google", "Meta", "LINE", "TikTok")
# Dedicated query requires AI AND a commerce/service context.
QUERY_AI_COMMERCE_TERMS = ("AI", "人工智慧", "人工智能", '"AI Agent"', '"Agentic AI"', "AI代理", '"AI 代理"', "智慧助理", "智能助理")
QUERY_AI_COMMERCE_CONTEXT_TERMS = ("購物", "導購", "電商", "商家", "店家", "官方帳號", "客服", "比價", "訂位", "訂餐", "送禮", "支付", "付款")
QUERY_MOBILE_GAME_TERMS = ("天堂M", "神魔之塔", "寒霜啟示錄", "傳說對決", "勝利女神 妮姬", "崩壞 星穹鐵道", "楓之谷M", "SD鋼彈", "鳴潮", "明日方舟", "Pokemon GO", "Roblox")
QUERY_SOFTWORLD_TERMS = tuple(dict.fromkeys(company['aliases'][0] for company in COMPANIES))
QUERY_OEN_TERMS = ("應援科技", "應援金流", "Oen", "Oen Tech")
QUERY_GAME_APPROVAL_TERMS = ("版號", "版号", "遊戲審批", "游戏审批", "网络游戏审批", "網路遊戲審批")
QUERY_GAME_RELEASE_TERMS = ('"手遊" "事前預約"', '"MMORPG" "測試"', '"手遊" "正式上市"', '"手遊" "新作"')
QUERY_GAME_IP_TERMS = ('"Gravity" "商標"', '"仙境傳說" "授權"', '"Nexon" "新作"', '"遊戲" "代理"')
QUERY_GAME_POLICY_TERMS = ('"Steam"', '"Steamworks"', '"App Store"', '"Apple iOS"', '"Google Play"', '"ONE store"', '"ONEstore"', '"원스토어"', '"JustPlay"', '"FunOne"')
QUERY_GAME_POLICY_CONTEXT_TERMS = ("政策", "新規", "抽成", "付款", "退款", "審核", "审核", "條款", "条款", "側載", "policy", "guidelines", "commission", "refund", "sideloading", "수수료", "약관", "환불")
QUERY_GAME_PLATFORM_TERMS = ('"Playables"', '"遊戲角落"', '"RAGLAND"', '"RO PlayZone"')
QUERY_GAME_PRODUCT_TERMS = ('"RO仙境傳說"', '"RO 仙境傳說"', '"迴響編年史"', '"我在三國當村長"', '"天翼之鍊MOBILE"', '"RO FESTA"',
                            '"FreeStyle 2 Classic"', '"FreeStyle2 Classic"')
AGGREGATE_QUERIES = (
    # 智冠／MyCard 未提供可驗證官方 RSS 時，僅以其官方網域的 Google
    # News RSS 取回公開 metadata；完整分類仍由 folder_1 規則判定。
    ("softworld", QUERY_SOFTWORLD_TERMS),
    # 應援科技是台灣支付同業的獨立品牌；僅把具體名稱作為查詢詞，
    # 回傳資料仍須通過精準的 taiwan-payment-peer-oen 規則。
    ("oen", QUERY_OEN_TERMS),
    ("payment", QUERY_PAYMENT_TERMS),
    ("stablecoin", QUERY_STABLECOIN_TERMS),
    ("competitor", QUERY_COMPETITOR_TERMS),
    ("industry", QUERY_INDUSTRY_TERMS),
    ("ai_commerce", QUERY_AI_COMMERCE_TERMS),
    # 完整分類仍由版本化規則逐筆判定；這組只是讓白名單媒體的 Google
    # News RSS 聚合能主動涵蓋具代表性的高營收手遊名稱。
    ("mobile_games", QUERY_MOBILE_GAME_TERMS),
    # Monthly approvals need a dedicated query, separate from product guides.
    ("game_approval", QUERY_GAME_APPROVAL_TERMS),
    ("game_new_release", QUERY_GAME_RELEASE_TERMS),
    ("game_ip_business", QUERY_GAME_IP_TERMS),
    ("game_store_policy", QUERY_GAME_POLICY_TERMS),
    ("game_platform_service", QUERY_GAME_PLATFORM_TERMS),
    ("game_product_watch", QUERY_GAME_PRODUCT_TERMS),
)


def taipei_now() -> datetime:
    return datetime.now(TAIPEI)


def google_feed_url(domain: str, start: str, end: str, topic_terms: tuple[str, ...] = (), source: dict | None = None) -> str:
    end_exclusive = (datetime.strptime(end, "%Y-%m-%d") + timedelta(days=1)).strftime("%Y-%m-%d")
    topic = f"({' OR '.join(topic_terms)}) " if topic_terms else ""
    if topic_terms == QUERY_AI_COMMERCE_TERMS:
        topic += f"({' OR '.join(QUERY_AI_COMMERCE_CONTEXT_TERMS)}) "
    if topic_terms == QUERY_GAME_POLICY_TERMS:
        topic += f"({' OR '.join(QUERY_GAME_POLICY_CONTEXT_TERMS)}) "
    site = f"site:{domain} " if domain else ""
    query = f"{site}{topic}after:{start} before:{end_exclusive}"
    source = source or {}
    approval = topic_terms == QUERY_GAME_APPROVAL_TERMS
    params = {"q": query, "hl": source.get("google_news_locale", "zh-CN" if approval else "zh-TW"),
              "gl": source.get("google_news_country", "CN" if approval else "TW"),
              "ceid": source.get("google_news_edition", "CN:zh-Hans" if approval else "TW:zh-Hant")}
    return "https://news.google.com/rss/search?" + urllib.parse.urlencode(params)


def text(value: str | None) -> str:
    return re.sub(r"\s+", " ", (value or "")).strip()


def contains_term(target: str, term: str) -> bool:
    """Match short Latin terms as words to avoid e.g. AI matching Taiwan."""
    normalized_target = target.casefold()
    normalized_term = text(term).casefold()
    if not normalized_term:
        return False
    if re.fullmatch(r"[a-z0-9]+", normalized_term):
        return re.search(rf"(?<![a-z0-9]){re.escape(normalized_term)}(?![a-z0-9])", normalized_target) is not None
    return normalized_term in normalized_target


def load_huike_rules() -> list[dict]:
    config = json.loads(RULE_CONFIG.read_text(encoding="utf-8"))
    return [
        rule for rule in config.get("rules", [])
        if not rule.get("source_ids") and (
            rule.get("folder_id") in {"folder_1", "folder_3", "folder_4", "folder_6"}
            or rule.get("id") in {"softworld-fintech-services", "taiwan-payment-peer-oen"}
        )
    ]


def source_queries(source: dict):
    """Keep rare brands from being crowded out by a single broad OR query."""
    if brand := source.get("required_brand"):
        return [("payment", (f'"{brand}"',), None)]
    selected = set(source.get('query_topics') or [])
    dedicated_gaming = {'game_new_release', 'game_ip_business', 'game_store_policy', 'game_platform_service', 'game_product_watch'}
    queries = [(topic, terms, None) for topic, terms in AGGREGATE_QUERIES
               if topic in selected or (not selected and topic not in dedicated_gaming)]
    if source.get('company_queries'):
        queries.extend(('company:' + company['id'], tuple('"' + alias + '"' for alias in company['aliases']), company)
                       for company in COMPANIES)
    return queries


def company_check(company, feed_url, fetched_at, rows, error=None):
    # Only count items that explicitly name this company and passed publisher,
    # timestamp and classification checks. No returned items is a valid query.
    matched = [row for row in rows if any(contains_term(row['title'], alias) for alias in company['aliases'])]
    return { 'id': company['id'], 'name': company['name'], 'checked_at': fetched_at,
             'status': 'unavailable' if error else 'passed' if matched else 'empty',
             'feed_url': feed_url, 'reference_url': company['reference_url'],
             'article_count': len({row['url'] for row in matched}),
             'publisher_domains': sorted({row['publisher_domain'] for row in matched}),
             **({'error': error} if error else {}) }


def classify_huike_title(title: str, rules: list[dict]) -> list[tuple[dict, list[str]]]:
    """Apply the same required-group semantics to title-only aggregate metadata."""
    target = title.casefold()
    if re.match(r'^(?:標籤\s*[:：]|标签\s*[:：]|討論牆\s*[|｜]|搜尋結果|搜索结果)', title):
        return []
    matches: list[tuple[dict, list[str]]] = []
    for rule in rules:
        groups = rule.get("required_any_groups") or []
        if not groups or any(contains_term(target, term) for term in rule.get("exclude_any", [])):
            continue
        hits = [term for group in groups for term in group if contains_term(target, term)]
        if all(any(contains_term(target, term) for term in group) for group in groups):
            matches.append((rule, list(dict.fromkeys(hits))))
    return matches


def parse_datetime(value: str) -> str | None:
    try:
        parsed = datetime.strptime(text(value), "%a, %d %b %Y %H:%M:%S %Z")
    except ValueError:
        try:
            parsed = datetime.strptime(text(value), "%a, %d %b %Y %H:%M:%S %z")
        except ValueError:
            return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def strip_suffix(title: str, source: dict, publisher_name: str = "") -> str:
    result = text(title)
    suffixes = [publisher_name, source.get("name"), source.get("document_name"), *(source.get("domains") or [])]
    for suffix in filter(None, (text(value) for value in suffixes)):
        marker = f" - {suffix}"
        if result.endswith(marker):
            return result[: -len(marker)].rstrip()
    return result


def parse_feed(
    raw: bytes,
    source: dict,
    feed_url: str,
    fetched_at: str,
    huike_rules: list[dict],
) -> tuple[list[dict], str | None]:
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as exc:
        return [], f"xml_parse_error:{exc}"
    rows: list[dict] = []
    for item in root.findall(".//item")[:MAX_ITEMS_PER_SOURCE]:
        publisher_node = item.find("source")
        publisher_name = text(item.findtext("source"))
        publisher_url = publisher_node.attrib.get("url", "") if publisher_node is not None else ""
        publisher_domain = (urllib.parse.urlparse(publisher_url).hostname or "").lower().removeprefix("www.")
        allowed_domains = [str(domain).lower().removeprefix("www.") for domain in (source.get("publisher_domains") or source.get("domains") or [])]
        if not publisher_name or urllib.parse.urlparse(publisher_url).scheme not in ("http", "https") or not allowed_domains or not any(
            publisher_domain == domain or publisher_domain.endswith("." + domain)
            for domain in allowed_domains
        ):
            continue
        title = strip_suffix(item.findtext("title"), source, publisher_name)
        if source.get("required_brand") and not contains_term(title, source["required_brand"]):
            continue
        link = text(item.findtext("link"))
        link_parts = urllib.parse.urlparse(link)
        if link_parts.scheme != "https" or link_parts.hostname != "news.google.com":
            continue
        published_at = parse_datetime(item.findtext("pubDate"))
        if not title or not link or not published_at:
            continue
        if fetched_at and datetime.fromisoformat(published_at.replace('Z', '+00:00')) > datetime.fromisoformat(fetched_at.replace('Z', '+00:00')):
            continue
        target = title.casefold()
        payment = any(contains_term(target, term) for term in PAYMENT_TERMS)
        stablecoin = any(contains_term(target, term) for term in STABLECOIN_TERMS)
        huike_matches = classify_huike_title(title, huike_rules)
        # 全網媒體露出搜尋只收錄智冠相關規則命中的稿件，避免同一則
        # Google 查詢意外帶入泛支付或加密新聞。
        if source.get("strict_huike_only"):
            payment = False
            stablecoin = False
        if not payment and not stablecoin and not huike_matches:
            continue
        folders = ["folder_2"] if payment else []
        if stablecoin:
            folders.append("folder_6")
        folders.extend(rule["folder_id"] for rule, _ in huike_matches)
        rule_ids = []
        if payment:
            rule_ids.append("taiwan-payment-google-news")
        if stablecoin:
            rule_ids.append("stablecoin-core")
        rule_ids.extend(rule["id"] for rule, _ in huike_matches)
        matched_terms = [
            term for term in (*PAYMENT_TERMS, *STABLECOIN_TERMS)
            if contains_term(target, term)
        ]
        matched_terms.extend(term for _, terms in huike_matches for term in terms)
        rows.append({
            "id": "google-news-" + hashlib.sha256(link.encode("utf-8")).hexdigest()[:20],
            "title": title,
            "excerpt": "Google News RSS 聚合僅提供標題與發布時間；請開啟原文閱讀完整內容。",
            "url": link,
            "published_at": published_at,
            "fetched_at": fetched_at,
            "source_id": source["id"],
            "source": publisher_name if source.get("use_feed_publisher") and publisher_name else source["name"],
            "source_region": source.get("region", "TW"),
            "source_feed": feed_url,
            "source_homepage": publisher_url or source.get("homepage"),
            "source_kind": "google_news_rss",
            "source_access_mode": "google_news_rss",
            "verification_status": "aggregated",
            "source_verification": "publisher_domain_matched",
            "publisher_domain": publisher_domain,
            "url_kind": "google_news_redirect",
            "review_status": "approved",
            "folder_ids": ",".join(sorted(set(folders))),
            "rule_ids": ",".join(dict.fromkeys(rule_ids)),
            "matched_terms": list(dict.fromkeys(matched_terms))[:20],
        })
    return rows, None


def collection_date_range(now):
    end = now.date()
    month_index = end.year * 12 + end.month - 2
    target_year, target_month = divmod(month_index, 12)
    target_month += 1
    start = end.replace(year=target_year, month=target_month, day=min(end.day, calendar.monthrange(target_year, target_month)[1]))
    return start, end


def within_collection_range(row, start, end, now):
    try:
        published = datetime.fromisoformat(row['published_at'].replace('Z', '+00:00'))
        return start <= published.astimezone(now.tzinfo).date() <= end and published <= now
    except (KeyError, ValueError, TypeError):
        return False


def open_feed(request):
    """Pause on throttling and respect Retry-After before retrying the same feed."""
    for attempt in range(3):
        try:
            return urllib.request.urlopen(request, timeout=25)
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 2:
                raise
            delay = 10 * (2 ** attempt)
            retry_after = exc.headers.get('Retry-After', '').strip()
            if retry_after:
                try:
                    minimum = int(retry_after) if retry_after.isdigit() else (
                        parsedate_to_datetime(retry_after).timestamp() - time.time()
                    )
                    delay = max(delay, minimum)
                except (TypeError, ValueError, OverflowError):
                    raise exc
            if delay > 120:
                raise
            exc.close()
            time.sleep(delay)


def main() -> int:
    config = json.loads(SOURCE_CONFIG.read_text(encoding="utf-8"))
    huike_rules = load_huike_rules()
    now = taipei_now()
    start, end = collection_date_range(now)
    fetched_at = now.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    articles: dict[str, dict] = {}
    errors: list[dict] = []
    company_checks: list[dict] = []
    succeeded = 0
    for source in config.get("sources", []):
        if not source.get("enabled") or not source.get("auto_publish") or source.get("access_mode") != "google_news_rss":
            continue
        domain = (source.get("domains") or [""])[0]
        # 分主題查詢，避免只取媒體最新的一小段泛新聞內容；競業／產業
        # 結果仍須通過完整規則，且只保留公開 metadata。
        for _topic_name, topic_terms, company in source_queries(source):
            feed_url = google_feed_url(domain, start.isoformat(), end.isoformat(), topic_terms, source)
            try:
                request = urllib.request.Request(feed_url, headers={"User-Agent": "SoftWorldMonitoring/1.0"})
                with open_feed(request) as response:
                    rows, error = parse_feed(response.read(), source, feed_url, fetched_at, huike_rules)
                if error:
                    errors.append({"source_id": source["id"], "topic": _topic_name, "error": error})
                else:
                    succeeded += 1
                rows = [row for row in rows if within_collection_range(row, start, end, now)]
                if company:
                    rows = [row for row in rows if any(contains_term(row['title'], alias) for alias in company['aliases'])]
                    company_checks.append(company_check(company, feed_url, fetched_at, rows, error))
                for row in rows:
                    existing = articles.get(row["url"])
                    if existing is None:
                        articles[row["url"]] = row
                        continue
                    # 同一篇文章可能在多個主題查詢中出現，合併分類、規則
                    # 與命中詞，避免前端重複列出或遺失分類。
                    for field in ("folder_ids", "rule_ids"):
                        values = [
                            value.strip()
                            for value in f'{existing.get(field, "")},{row.get(field, "")}'.split(",")
                            if value.strip()
                        ]
                        existing[field] = ",".join(dict.fromkeys(values))
                    existing["matched_terms"] = list(dict.fromkeys([
                        *(existing.get("matched_terms") or []),
                        *(row.get("matched_terms") or []),
                    ]))[:20]
            except Exception as exc:  # noqa: BLE001 - record per-source failure, continue others
                errors.append({"source_id": source["id"], "topic": _topic_name, "error": str(exc)[:240]})
                if company:
                    company_checks.append(company_check(company, feed_url, fetched_at, [], str(exc)[:240]))
    if succeeded == 0:
        raise RuntimeError("All aggregation queries failed; preserving the previous published snapshot.")
    if errors and OUTPUT.exists():
        previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
        failed_sources = {error["source_id"] for error in errors}
        for row in previous.get("articles", []):
            if row.get("source_id") in failed_sources and within_collection_range(row, start, end, now):
                articles.setdefault(row["url"], row)
    ordered = sorted(articles.values(), key=lambda row: row["published_at"], reverse=True)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "schema_version": "1.0",
        "generated_at": fetched_at,
        "range": {"from": start.isoformat(), "to": end.isoformat()},
        "method": "google-news-rss-site-query",
        "provenance": "public metadata only; Google News wrapper URLs retained; not official publisher RSS",
        "source_count": sum(bool(source.get("enabled") and source.get("auto_publish") and source.get("access_mode") == "google_news_rss") for source in config.get("sources", [])),
        "article_count": len(ordered),
        "errors": errors,
        "articles": ordered,
    }
    temporary = OUTPUT.with_suffix(".tmp")
    temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(OUTPUT)
    if company_checks:
        health = {'checked_at': fetched_at, 'range': payload['range'],
                  'scope': 'Company Google News RSS queries; approved publisher metadata, not article factual verification',
                  'companies': company_checks}
        health_tmp = COMPANY_HEALTH_OUTPUT.with_suffix('.tmp')
        health_tmp.write_text(json.dumps(health, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        health_tmp.replace(COMPANY_HEALTH_OUTPUT)
    print(json.dumps({"article_count": len(ordered), "errors": len(errors), "output": str(OUTPUT)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

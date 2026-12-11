# 真實新聞監測 Worker

此 Worker 將公開 RSS 條目的標題、摘要與媒體在 RSS 中提供的內容（不擷取原新聞網站頁面）套用監測文件規則，保存原文連結與命中證據。對沒有穩定官方 RSS 的白名單媒體，另以 `site:<官方網域>` 查詢 Google News RSS；智冠／一帆的媒體露出則以精準關鍵字查詢後，僅保留核准主流媒體網域的結果。兩者皆只保存標題、發布時間與 Google News 原文跳轉連結，並在 API 與頁面標示為「Google News RSS 聚合」。GitHub Pages 的 `#/news` 與 `#/fintech` 只讀取通過規則的真實來源結果。

## 資料品質政策

- 收集和公開 API 都硬性限制在台北時間「今天往前一個月」。無發布日期或超出區間的 RSS 項目不會入庫。
- 媒體來源必須同時是 `enabled=1`、`auto_publish=1`、`access_mode='rss'`，才會收集並自動公開。
- `config/fintech_media_sources.json` 是金融科技與智冠集團關鍵字的非 RSS 媒體白名單。清單中的 `access_mode='google_news_rss'` 只走指定官方／媒體網域的 Google News RSS 補位；「Google News 媒體露出」只接受核准主流媒體網域且必須命中智冠規則，不寫入 D1，也不宣稱是媒體官方 RSS。MyCard 與智冠新聞中心同樣只會在 Google 已索引時收錄，未確認網域的候選來源維持人工／授權流程。
- `.github/workflows/update_fintech_aggregated.yml` 每 6 小時執行 `scripts/update_fintech_aggregated.py`，並額外於台北時間 12:00、17:00 產生快照，將成功取得的公開 metadata 寫入 `data/fintech-aggregated.json`。Worker 只讀取這份 GitHub 快照，不在每次頁面請求時重新查詢 Google News，避免節流／503 造成頁面逾時；若排程暫時失敗，仍可維持上一份可追溯快照，不會以空白或模擬數據取代。
- 每個來源每次最多處理 RSS 提供的前 200 個條目，避免剛啟用且保留大量歷史項目的來源壓垮資料庫；後續排程會持續補入新條目。
- 規則也有獨立的 `auto_publish` 與精準詞保護。台灣支付新增「核心新聞」與「主管機關／支付基礎建設」兩條規則；核心規則限定台灣 RSS 來源並命中明確支付／卡片／票證詞，主管機關規則再要求官方機構語境，避免只靠泛稱誤報。穩定幣採獨立詞組；奧丁丁／OwlPay 必須同時命中穩定幣、鏈上支付、加密資產或金融科技語境，符合後自動公開並在前端優先顯示。競業、產業與高營收／重點手遊規則也已啟用自動公開；手遊規則僅接受直接遊戲名稱或明確別名，仍受全域排除詞與 RSS 來源驗證保護。
- Google News RSS 聚合快照現在同時查詢智冠集團、支付、穩定幣、競業、產業與具代表性的高營收手遊主題；聚合結果只保留標題符合完整規則的公開 metadata，並在 API／前端標示為聚合來源。
- 台灣來源白名單包含中央社產經／科技 RSS、聯合信用卡處理中心最新消息／卡友活動／特約商店公告 RSS、卡優、自由、科技報橘、動區動趨與 ABMedia；所有來源均先以公開 RSS 可讀取、近期有內容及原文連結檢查後才啟用。
- `GET /api/articles` 會對新增台灣來源做唯讀即時補位，並以原文 URL 與 D1 內容去重；補位不取代 D1 排程，排程恢復後會自動轉為持久化收錄。
- 公開 `GET /api/articles` 會以 5 分鐘 Cloudflare 快取回應，前端指定日期查詢最近 14 天的資料，避免多次 offset 請求重複掃描 D1。若 D1 免費方案的當日讀取額度暫時用盡，API 僅回傳已驗證的 Google News RSS 聚合快照，並附 `degraded=true`／資料來源標示；快照最多快取 1 分鐘，官方 RSS 資料在服務恢復後會自動重新併入。
- 公開 API 固定只回傳 `articles.review_status='approved'` 且 `article_matches.status='approved'` 的資料，忽略外部傳入的 `status` 參數。
- 不鏡像未取得授權的全文。資料庫僅保存原始 URL、標題、RSS 摘要、發布／擷取時間與規則命中證據。

## 初始部署或更新

企業媒體覆蓋名單統一維護於 `config/company_coverage.json`，包括 2026-10-05 使用者附圖中的公司、品牌、基金會與音樂中心，共 16 項（含原有簡單收）。修改後執行 `python scripts/company_coverage.py` 產生前端名單；CI 檢查前後端一致性。每個項目都有獨立 Google News RSS 精準查詢，僅接受核准出版者網域、有效發布時間及集團規則命中的新聞；普通英文 READ 等泛詞不作別名。報告 `data/company-coverage-health.json` 與聚合快照在同一次排程更新並提交。表格顯示資料依據、查詢連結及檢查時間；查詢正常但沒有合規結果也保留 0 列。全站每日品質檢查會偵測漏項、查詢失敗或超過 8 小時未更新。

公司專項查詢沿用聚合排程，台北時間每日 02:00、08:00、12:00、14:00、17:00、20:00 更新；GitHub Actions 可能延遲執行。官方 RSS 每小時收集，頁面可見時每 5 分鐘同步。既有 D1 集團關鍵字以 `migrations/0006_company_coverage.sql` 更新，與 RSS 備援及 Google 聚合共用最新公司別名；Google 索引查詢不保證收錄所有媒體報導。

1. 在 `wrangler.jsonc` 設定 D1 資料庫 ID 與 GitHub Pages 的 `CORS_ORIGIN`。
2. 若 D1 是舊版資料庫，先各執行一次 migration；全新資料庫不需要這兩步：

```bash
npx wrangler d1 execute softworld-monitoring --remote --file=./migrations/0001_add_auto_publish.sql
npx wrangler d1 execute softworld-monitoring --remote --file=./migrations/0002_add_rule_auto_publish.sql
npx wrangler d1 execute softworld-monitoring --remote --file=./migrations/0003_add_rule_auto_publish_terms.sql
```

3. 建立新表、產生設定 seed，並匯入：

```bash
npx wrangler d1 execute softworld-monitoring --remote --file=./schema.sql
python -X utf8 ./scripts/build_seed_sql.py > ./seed.sql
npx wrangler d1 execute softworld-monitoring --remote --file=./seed.sql
```

在 Windows PowerShell 執行時務必保留 `-X utf8`，避免中文關鍵字被舊版主控台編碼轉成亂碼。

4. 設定僅供管理者立即收集用的 secret，然後部署：

```bash
npx wrangler secret put MONITORING_ADMIN_TOKEN
npx wrangler deploy
```

## API

- `GET /api/articles?limit=30&folder=folder_1`：只回傳可公開的官方 RSS 或 Google News RSS 聚合文章；日期參數一律限制近一個月。每筆資料以 `source_kind`、`source_access_mode`、`verification_status`、`url_kind` 區分官方 RSS 與聚合來源。
- `GET /api/status`：規則版本、來源健康、已公開／待覆核數量與監測媒體清單覆蓋狀態；前端會將最後成功更新時間與台灣健康 RSS 數量顯示在全站狀態列。
- `GET /api/health`：來源健康摘要。
- `POST /api/internal/collect`：須附帶 `Authorization: Bearer <MONITORING_ADMIN_TOKEN>`；用於立即執行收集，不對公開前端開放。

官方 RSS 收集排程每小時第 17 分鐘執行一次，並額外於台北時間 12:00、17:00 執行；寫入為冪等，並保留每次收集紀錄。

另由 GitHub Actions 每小時第 23 分產生官方 RSS 備援快照。Worker 讀取 `data/rss-snapshot.json`，使用原文 URL 與 D1 合併；備援同樣套用啟用來源白名單、完整規則、台北近一個月及未來時間檢查。已拒絕的 URL 不會被備援恢復；拒絕狀態查詢失敗時，暫停該批補位並標記 `partial=true`。API 的 `rss_snapshot`、`aggregated_snapshot` 提供快照時間與來源查核資訊，前端據此顯示實際新鮮度。

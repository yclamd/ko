# 關西旅帖 · Kyoto & Osaka 2027

2027/4/24（六）–5/1（六），8 天 7 夜。為旅伴共用設計的繁體中文旅行網站，支援手機與電腦。

網站：https://yclamd.github.io/ko/

## 本機開啟

需要 Node.js 22 以上。網站本身沒有執行期套件依賴。

```sh
npm run dev
```

開啟 http://localhost:5173。同一 Wi-Fi 的手機可使用電腦的區域網路 IP 與連接埠 5173 開啟；需允許本機防火牆連線。`localhost` 網址無法傳給其他裝置使用。

```sh
npm run build
npm run preview
```

`dist/` 可部署到 GitHub Pages、Cloudflare Pages 或其他靜態網站主機。資源使用相對路徑，支援 GitHub Pages 的 repository 子目錄網址。

## 已實作

- 可點選的京都大阪水彩插畫地圖，加入兩家共 7 人與三位孩子的角色設定。
- 23 個名稱標籤一起排版並檢查間距，景點／家庭名稱在交通線上層；手機總覽與放大模式皆適用。
- 所有 15 個景點／車站／住宿與 8 條交通路線皆有對應實景照片，並列來源與作者／授權資訊。
- 景點詳情：安排日期、日本時間、建議停留時間、預訂狀態、官方連結與 Google Maps。
- 交通路線詳情：日期、起訖站、出發時段、參考車程、搭乘步驟與導航查詢。
- 8 天行程切換、雨天備案、可下載的 `.ics` 行事曆。
- 分享連結保留目前選取的景點、交通路線與日期。
- 個人行前清單使用 `localStorage` 保留勾選進度；各裝置獨立，不提供多人即時同步。
- 鍵盤操作、對話框、減少動畫偏好與手機地圖水平滑動。

已記錄兩家共 7 人、4 段航班時刻、京蘭南山（4/24–4/27，3 晚）與 ESLEAD HOTEL Namba Daikokucho（4/27–5/1，4 晚）。4/24 使用 HARUKA，4/27 使用京都→新大阪的東海道新幹線。4/28 分組：多多家環球影城、木須龍木蘭家海遊館，尚未視為已訂票。

航班使用機場當地時間，日本比台灣快 1 小時。多多家回程 13:35–17:15 保留原提供值並標待核對，不猜填航空公司或航班編號。2027 具體班次、票價與營業時間未核實者均保留待確認。京蘭官方通用指南的身分核對事務所與南山住宿地址不同，且須確認晚到入住流程。

## 編輯旅行內容

| 檔案             | 用途                                           |
| ---------------- | ---------------------------------------------- |
| `src/data.js`    | 景點、日期、交通、每日行程、雨天備案與行前清單 |
| `src/map.js`     | 插畫符號、地圖背景、景點座標與交通路徑         |
| `src/app.js`     | 地圖互動、行程切換、分享、清單與下載           |
| `src/utils.js`   | 日期、導航連結、行事曆產生                     |
| `src/style.css`  | 視覺與響應式版面                               |
| `public/images/` | 本機旅行照片，來源列於網站頁尾                 |

地圖為非等比例插畫示意，實際移動請使用導航連結。字型會嘗試載入 Google Fonts，無法連線時使用系統字型；照片與插畫皆隨網站提供。新地圖以內建 image_gen 生成原創水彩手繪動畫感插畫，存於 `public/images/kansai-watercolor-v3.jpg`；第一版提示詞見 `public/images/illustration-prompts.md`，加入家庭與綠意調整的實際編輯提示詞見 `public/images/illustration-revisions.md`，可點擊熱點與交通線另外以 SVG 疊加。

## 驗證

```sh
npm ci
npm test
npx playwright install chromium
npm run dev
# 在另一個終端機執行
npm run test:e2e
```

也可使用已安裝的 Chrome：

```sh
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm run test:e2e
```

測試涵蓋旅程日期與資料引用、行事曆格式，以及桌機／手機的景點點選、路線詳情、日期切換、分享、清單儲存、下載與版面溢出。

## GitHub Pages

已啟用 GitHub Pages，使用 `.github/workflows/deploy.yml`。推送到 `main` 或手動執行 Deploy travel website，即可建置並更新公開網站。

## 個人資料

訂房確認、證件、憑證與聯絡資料請存放於已被 Git 忽略的 `private/`。不要放進 `public/`、`src/data.js` 或公開網站；所有前端內容都能被訪客讀取。

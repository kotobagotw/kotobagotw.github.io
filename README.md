# Kotoba GO 官方網站

純靜態網站，不使用 cookie、分析工具或外部字型，中英雙語（右上角切換）。

| 檔案 | 用途 | App Store Connect 欄位 |
|---|---|---|
| `index.html` | 介紹頁、App 特色 | 行銷網址（選填） |
| `guide.html` | 功能導覽（60 張 iPhone 實機截圖，圖檔在 `assets/shots/`） | 行銷網址也可以填這頁 |
| `privacy.html` | 隱私權政策 | 隱私權政策網址（必填） |
| `support.html` | 支援與常見問題 | 支援網址（必填） |
| `terms.html` | 使用條款 | 不必填，商店使用 Apple 標準 EULA |
| `jlpt.html` | JLPT 應援計劃：終身版五折優惠碼 JLPT2027 的兌換說明（繁中、簡中、日文、英文；其他語言顯示英文） | 不必填 |
| `creators.html` | 創作者招募「日語武林大會・英雄帖」：邀請影音創作者、粉專與社團版主試玩，完成合作贈終身頂級版。報名表只會在使用者裝置上開啟寫好的 Email（寄到 kotobago.tw@gmail.com），網頁不儲存、不傳送資料。15 種語言；圖檔在 `assets/creators/` | 不必填 |
| `APP-STORE-CONNECT.md` | 上架欄位填寫指南（不必上傳到網站） | |

## 多語系（15 種語言，與 App 相同）

- `index.html`（首頁）與 `guide.html`（功能導覽）支援 15 種語言，右上角選單切換，選擇記在瀏覽器本機。第一次打開會依瀏覽器語言自動選擇；也可以在網址加 `?lang=ja` 這類參數直接指定。
- 頁面本身寫的是繁體中文，帶有 `data-i="鍵"` 的元素會被 `assets/i18n/<語言>.json` 的翻譯取代（`data-ih` 是含 HTML 的字串）。
- 新增或修改文字時：改 HTML 裡的繁中原文，再到 15 個 JSON 補上同一個鍵；缺少的鍵會先顯示英文。
- 阿拉伯文會自動切成由右至左排版。
- 隱私權、使用條款、支援三頁是法律與聯絡文件，只提供繁中與英文；其他語言的使用者會看到英文。頁尾的商標與無關聲明一律保留繁中與英文原文。

## 首頁素材

- `assets/media/promo.mp4`：15 秒介紹影片（由 1080×1920 原片壓成 540×960，約 3.3 MB），`promo-poster.webp` 是封面。
- `assets/media/spirit.webp`：影片中的「七」字靈去背圖，首頁漂浮動畫用。
- `assets/media/deity-*.webp`：天王神仙立繪（取自 App 素材）。

## 發布前要改的地方

1. 聯絡信箱已填好（kotobago.tw@gmail.com，共 6 處）。
2. 上架後，把 `index.html` 裡兩個 `href="#download"` 換成 App Store 網址，並把 `apple-itunes-app` 那行註解打開、填入 App ID。

## 用 GitHub Pages 免費發布

Google Sites 不能放自訂 HTML 檔案，建議用 GitHub Pages：

1. 在 GitHub 建立一個**公開**的新儲存庫，例如 `kotobago`。
2. 把 `website` 資料夾裡的所有檔案（`index.html`、`privacy.html`、`support.html`、`terms.html`、`assets/`）上傳到儲存庫根目錄。
3. 儲存庫 › Settings › Pages › Source 選 `Deploy from a branch`，Branch 選 `main`、`/ (root)`，按 Save。
4. 大約一分鐘後，網址會是 `https://<你的帳號>.github.io/kotobago/`。
   - 隱私權政策：`https://<你的帳號>.github.io/kotobago/privacy.html`
   - 支援：`https://<你的帳號>.github.io/kotobago/support.html`
5. 用手機的無痕視窗打開這幾個網址確認都能看到，再填進 App Store Connect。

想直接指定語言時，可以在網址後面加上 `?lang=en` 或 `?lang=zh`。

## 卡牌對決連結（Universal Link）：kotobagotw.github.io

App 傳出的對決訊息裡有 `https://kotobagotw.github.io/d/#KGO1.…` 連結。好友在 LINE 點了，iPhone 會直接打開 Kotoba GO；沒裝 App 時會打開 `d/index.html`（有「用 Kotoba GO 打開」、「複製對決碼」和下載說明）。對決碼在 `#` 後面，不會送到伺服器。

Apple 規定驗證檔 `apple-app-site-association` 必須放在**網域根目錄**的 `/.well-known/`，所以這個網站要用「使用者／組織站」（`名稱.github.io`），不能用 `帳號.github.io/kotobago/` 這種專案頁面。

1. 用 GitHub 帳號 `kotobagotw` 建立**公開**儲存庫，名稱必須是 `kotobagotw.github.io`（帳號名稱＋.github.io，網址就是 https://kotobagotw.github.io）。
   - 之後若要換網域，把這三個地方的 `kotobagotw.github.io` 一起改：`KotobaGo/Learning/Engine/DuelCode.swift` 的 `host`、`KotobaGo.entitlements` 與 `KotobaGo-Catalyst.entitlements`、`website/d/index.html` 的 og:image。
2. （上一步已包含）
3. 把 `website` 資料夾裡的全部檔案上傳到儲存庫根目錄，**包含隱藏的 `.well-known` 資料夾和 `.nojekyll` 檔**（沒有 `.nojekyll`，GitHub 會略過 `.well-known`）。
   - 用網頁上傳時看不到隱藏檔，建議用 GitHub Desktop 或 `git push`。
4. `.well-known/apple-app-site-association` 已經填好 Team ID（Y5HH2Y7TLA.com.kotobago.app），不用再改。
5. 儲存庫 › Settings › Pages › Source 選 `Deploy from a branch`、`main`、`/ (root)`。
6. 確認：用瀏覽器打開 `https://kotobagotw.github.io/.well-known/apple-app-site-association` 看得到 JSON；打開 `https://kotobagotw.github.io/d/#KGO1.test` 看得到對決頁。
7. Xcode › Signing & Capabilities：專案已經設定 `KotobaGo.entitlements`（Associated Domains：`applinks:kotobagotw.github.io`），選好 Team 後 Xcode 會自動幫 App ID 打開這個能力（需要付費的 Apple Developer 帳號）。
8. 實機測試：App 重新安裝後，在備忘錄或 LINE 貼上一個對決連結，點下去應該直接打開 App。Apple 會快取驗證檔，改了檔案要等一下或重新安裝 App。

這個站也可以放 `index.html`、`privacy.html`、`support.html`，隱私權政策網址就變成 `https://kotobagotw.github.io/privacy.html`。

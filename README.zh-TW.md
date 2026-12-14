# 靈動島 · 桌面懸浮窗

一個常駐螢幕頂部的小工具：把媒體播放、同步歌詞、系統狀態、便籤待辦、剪貼簿、應用程式啟動、專注計時和個人化設定，收進一個無邊框的小膠囊裡。支援 **Windows、Linux 與 macOS**。

全部使用 **Electron + 原生 HTML / CSS / JavaScript** 實作，不依賴任何 UI 框架，也沒有遙測。

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
![Platform: Windows / Linux / macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-0078D4)

![功能總覽](assets/preview-overview.zh-TW.png)

*正在播放 · 歌詞 · 系統狀態 · 便籤 · 專注 · 設定*

## 下載與安裝

請從 [Releases](../../releases/latest) 取得最新安裝包。

| 平台 | 安裝包 | 說明 |
| --- | --- | --- |
| Windows 10/11 | `CitrusTermIsland-Setup-1.4.0-x64.exe` | 安裝程式會顯示語言選擇頁：English、简体中文、繁體中文、日本語。全新安裝時，所選語言會成為應用程式語言。 |
| Linux x64 | `CitrusTermIsland-1.4.0-linux-x86_64.AppImage` | 免安裝；賦予執行權限後直接執行。 |
| Debian / Ubuntu | `CitrusTermIsland-1.4.0-linux-amd64.deb` | 用系統套件管理員安裝。 |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.dmg` | 將應用程式拖入「應用程式」資料夾。 |
| macOS Apple 晶片 | `CitrusTermIsland-1.4.0-mac-arm64.dmg` | 將應用程式拖入「應用程式」資料夾。 |

目前安裝包 **未簽章**。Windows SmartScreen 可能要求確認發行者；macOS 首次開啟可能需要在右鍵選單中選擇 **打開**。後續可為正式版本設定簽章，無需更動應用程式程式碼。

每個版本也會附上 SHA-256 校驗和檔案，方便核對下載內容。

macOS 與 Linux 的全新安裝會在首次啟動時詢問介面語言；之後可隨時在 **設定 → 語言** 中修改。

## 功能

### 媒體與歌詞

- 從各平台的原生媒體服務讀取歌曲、歌手、專輯、封面、播放進度和播放狀態：
  - Windows：**系統媒體傳輸控制項（SMTC）**。
  - Linux：**MPRIS，透過 `playerctl`**。
  - macOS：**AppleScript 控制 Spotify 或 Apple Music**。
- 支援播放 / 暫停、上一首、下一首；播放器支援時可透過進度條跳轉。
- 系統音量滑桿、靜音按鈕；滑鼠懸停在膠囊上時可用滾輪調節音量。
- 歌詞自動匹配 **QQ 音樂 / LRCLIB**，逐行高亮並跟隨播放進度滾動；點擊任意歌詞行可跳轉播放位置。
- 切歌時自動彈出短暫的預覽膠囊，顯示新曲目和封面。
- 主題色可跟隨封面自動取色，也可以固定為青、紫、綠、琥珀、玫紅。

### 效率工具

- **便籤**：新增、編輯、刪除，輸入後自動儲存；`Ctrl + S` 立即儲存。
- **待辦**：新增、勾選完成、清除已完成項，未完成數量即時統計。
- **剪貼簿**：自動記錄最近 30 條文字，點擊項目即可複製，支援單條刪除和清空歷史。
- **應用程式啟動**：搜尋已安裝應用程式（Windows 開始功能表 / Linux `.desktop` / macOS `/Applications`），按 Enter 直接開啟。
- **專注計時**：25 / 15 / 45 分鐘專注或 5 分鐘休息；執行時頂部膠囊直接顯示剩餘時間，結束傳送系統通知，狀態可跨重新啟動恢復。

### 系統與桌面體驗

- CPU、記憶體、系統磁碟、GPU、網路速率、電池、天氣、執行時間和主機名稱；平台不提供某項資料時自動降級。
- 全螢幕遊戲或影片時自動隱藏（Windows，以及 Linux X11），退出全螢幕後自動回來。
- 閒置 / 懸停 / 切歌預覽 / 展開四種形態；展開後可在九個頁面間切換。
- 頂部握把可拖動視窗，位置會自動記憶；設定或托盤選單可一鍵重新置中。
- 面板右上角提供 **縮小**（回到頂部膠囊）和 **關閉**（儲存後結束）按鈕。
- 滑鼠不在島上時視窗完全「穿透」，不阻擋下方操作；點擊島體或輸入框時自動恢復互動。
- 托盤選單：顯示 / 隱藏、便籤、重新置中、開啟資料資料夾、開機自啟、結束。
- 全域快速鍵：`Alt + Shift + D` 顯示 / 隱藏，`Alt + Shift + N` 直接開啟便籤。

### 豆包語音（Windows，實驗性）

豆包桌面用戶端執行時，長按頂部膠囊約 1 秒（可在設定中調整）即可喚起豆包語音輸入。靈動島會重放你在 **設定 → 豆包語音** 中錄製的快速鍵，因此不綁定某個豆包版本。

- 先在豆包中確認語音快速鍵，再點擊快速鍵按鈕並按下同一組合鍵。`Alt + Shift + D` 和 `Alt + Shift + N` 為靈動島保留。
- 預設使用 **按一下**，適合「按一下開始、再按一下結束」的豆包語音快速鍵；若豆包只在按住快速鍵時收音，改為 **按住說話**。
- 若豆包只在前台時回應快速鍵，開啟 **先切換到豆包**。
- **測試** 會直接傳送一次快速鍵，無需長按膠囊。
- 若豆包以管理員身分執行，而靈動島不是，Windows 可能攔截模擬按鍵；請讓兩者使用相同權限執行。

## 多語言

應用程式內建四種介面語言：

- 简体中文
- 繁體中文
- English
- 日本語

預設跟隨系統顯示語言，不支援的系統語言會自動回退到 English。可在 **設定 → 語言** 中隨時切換，介面立即生效，無需重新啟動。日期、相對時間、執行時間、托盤選單、系統通知和天氣描述也會一起切換。

Windows 安裝程式同樣提供這四種語言；全新安裝會把安裝時選擇的語言寫入應用程式設定，升級時不會覆寫既有選擇。macOS 與 Linux 首次啟動時會跳出語言選擇對話框。

翻譯文案集中在 [`src/i18n.js`](src/i18n.js)。新增語言的步驟見 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 平台支援

| 功能 | Windows | Linux | macOS |
| --- | --- | --- | --- |
| 媒體與歌詞 | SMTC | MPRIS（`playerctl`） | AppleScript（Spotify / Apple Music） |
| 封面 | SMTC | MPRIS 封面位址 | 不提供 |
| 音量 | SMTC | `pactl`，回退 `amixer` | `osascript` |
| 電池 | PowerShell | `/sys/class/power_supply` | `pmset` |
| 網路速率 | PowerShell | `/proc/net/dev` | `netstat` |
| GPU 使用率 | PowerShell | `nvidia-smi` 或 sysfs | 不可用 |
| 全螢幕自動隱藏 | 支援 | 僅 X11 | 不可用 |
| 應用程式搜尋 | 開始功能表 `.lnk` | `.desktop` 檔案 | `.app` 應用程式包 |
| 開機自啟 | 登錄機碼 | XDG autostart | 登入項目 |
| 豆包語音喚醒（實驗性） | 支援 | 不可用 | 不可用 |

Linux 安裝包依賴常見的桌面元件：媒體整合需要安裝 `playerctl`，音量調節需要 `pulseaudio-utils` 或 `pipewire-pulse`。全螢幕偵測使用 `x11-utils` 中的 `xprop` 和 `xwininfo`，在 Wayland 下不可用。

macOS 首次讀取媒體資訊時，系統會要求控制 Spotify 或「音樂」的自動化權限。應用程式只使用標準 AppleScript 介面，不涉及私有 API。

## 快速開始

開發需要 Node.js 22 或更高版本。

```bash
npm ci
npm start        # 正常啟動
npm run dev      # 開發模式：開發者工具、托盤追加除錯項
```

在 Windows 上也可以直接雙擊 **`启动灵动岛.vbs`**，無主控台視窗啟動。中國大陸網路下載 Electron 較慢時，可先設定鏡像：

```bat
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm ci
```

## 建置安裝包

```bash
npm run check       # 語法、翻譯、打包資源與倉庫檢查
npm run dist:win    # Windows NSIS 安裝包（x64）
npm run dist:linux  # Linux AppImage 與 .deb（x64）
npm run dist:mac    # macOS DMG 與 ZIP（Intel + Apple 晶片）
```

產物寫入 `dist/`。請在對應平台上建置：

- Windows 安裝包在 Windows 上建置。
- Linux 安裝包在 Linux（或 WSL）上建置。
- macOS 安裝包在 macOS 上建置。

**Release** GitHub Actions 工作流程會並行執行三個平台的建置任務，推送 `v*` 標籤時自動把產物附加到 GitHub Release；**CI** 工作流程會在 Windows、Linux 與 macOS 上執行 `npm run check`。

完整的 GitHub 倉庫設定、版本號、打標籤、校驗和與簽名流程見 [docs/RELEASING.zh-CN.md](docs/RELEASING.zh-CN.md)（簡體中文）。

請保留 `productName` 為 `灵动岛`，這樣使用者資料目錄名稱不變，原有便籤、待辦和剪貼簿可以繼續載入。

## 使用說明

| 操作 | 效果 |
| --- | --- |
| 滑鼠移到膠囊上 | 展開為懸停態，顯示目前曲目 |
| 單擊膠囊 | 開啟完整面板（預設媒體頁） |
| 點擊頂部頁面圖示 | 切換正在播放 / 歌詞 / 系統 / 便籤 / 待辦 / 剪貼簿 / 應用程式 / 專注 / 設定 |
| 拖動頂部握把 | 移動靈動島，放開後記住位置 |
| 點擊右上角 `—` | 縮小回頂部膠囊 |
| 點擊右上角 `×` | 儲存未提交的編輯並結束 |
| 滑鼠離開面板 | 媒體類頁面約 3.4 秒後收起，工具類頁面約 6 秒後收起 |
| 在膠囊上滾動滾輪 | 調節系統音量（可在設定中關閉） |
| 托盤圖示單擊 | 顯示 / 隱藏靈動島 |
| 托盤選單 → 開機自動啟動 | 下次登入系統時自動執行 |

## 頁面一覽

| 頁面 | 內容 |
| --- | --- |
| 正在播放 | 封面、曲目資訊、進度、播放控制、系統音量、歌詞預覽 |
| 歌詞 | 線上匹配歌詞，逐行高亮，點擊跳轉 |
| 系統 | CPU / 記憶體 / 磁碟 / GPU / 網路 / 電池 / 天氣 / 主機資訊 |
| 便籤 | 多便籤管理、自動儲存、刪除 |
| 待辦 | 新增、完成、清除已完成 |
| 剪貼簿 | 最近 30 條文字歷史、複製、刪除、清空 |
| 應用程式 | 搜尋已安裝應用程式並啟動 |
| 專注 | 番茄鐘、專注時長切換、重設、通知 |
| 設定 | 自啟、全螢幕隱藏、滾輪音量、模組開關、語言、主題色、視窗工具 |

## 媒體與歌詞相容性

**Windows**

媒體資訊來自 **Windows 系統媒體傳輸控制項（SMTC）**，以下應用程式通常開箱即用：

- QQ 音樂、網易雲音樂、酷狗 / 酷我、Spotify、foobar2000
- 系統「媒體播放器」、Edge / Chrome / Firefox 中的網頁播放器

**Linux**

需要安裝 `playerctl`。任何支援 MPRIS 的播放器都可以運作，例如 Spotify、VLC、帶 MPRIS 的 mpv、Rhythmbox 以及大多數瀏覽器播放器。

**macOS**

透過 AppleScript 支援 Spotify 和「音樂」。首次查詢可能會出現自動化權限提示。

小提示：

- 播放器需要向系統暴露媒體控制資訊；若清單為空，先在播放器裡播放一次。
- 封面由播放器提供，部分播放器不提供封面時會顯示佔位圖示。
- 進度跳轉依賴播放器實作，QQ 音樂等可能不支援 SMTC 定位，介面會自動回到真實進度。
- 歌詞優先從 QQ 音樂匹配，未命中時嘗試 LRCLIB；線上歌詞庫可能缺少小眾歌曲或匹配到同名版本。
- 天氣資料來自 [wttr.in](https://wttr.in/)。

## 資料與網路

- 便籤、待辦和剪貼簿歷史儲存在應用程式資料目錄的 `data.json`。
- 設定儲存在同一目錄的 `settings.json`；專注計時儲存在渲染處理程序的 `localStorage`。
- 所有資料僅儲存在本機，沒有帳號、雲端同步或遙測。
- 網路請求僅用於歌詞（QQ 音樂 / LRCLIB）和天氣（wttr.in）。
- 剪貼簿預設只記錄文字，最多保留 30 條，可在設定中關閉。

資料目錄：

| 平台 | 目錄 |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

從 1.1 / 1.2 升級到 1.3 會保留原有資料。Windows 安裝程式只在 `settings.json` 不存在時寫入初始語言設定。

## 目錄結構

```text
dynamic-island/
├─ main.js                 Electron 主處理程序：視窗、托盤、IPC、儲存、原生橋接
├─ preload.js              安全的渲染處理程序橋接（window.islandAPI）
├─ src/
│  ├─ index.html           九個頁面的結構與 SVG 圖示
│  ├─ styles.css           全部樣式、動畫與響應式版面
│  ├─ i18n.js              簡中 / 繁中 / 英文 / 日文共享詞典
│  ├─ app.js               狀態機、媒體 / 系統渲染、頁面互動
│  ├─ platform.js          Linux / macOS 媒體、電池、音量、應用程式與統計
│  └─ mock.js              瀏覽器預覽用模擬 API 與範例資料
├─ scripts/
│  ├─ smtc-host.ps1        Windows PowerShell 宿主：SMTC、電池、網路、GPU、全螢幕、音量
│  ├─ preview.js           產生多語言 README 總覽圖
│  ├─ check.js             語法、翻譯、打包與倉庫檢查
│  └─ make-icon.ps1        產生托盤 / 應用程式 / 安裝包圖示
├─ build/
│  ├─ icon.png             安裝包與應用程式圖示
│  └─ installer.nsh        NSIS 語言寫入與安裝定製
├─ assets/                 圖示與預覽圖
├─ docs/                   發佈指南與可直接使用的版本說明
├─ .github/workflows/      CI 檢查與多平台發佈建置
├─ 启动灵动岛.vbs          無視窗啟動器（Windows）
├─ LICENSE                 Apache License 2.0
└─ NOTICE                  第三方歸屬說明
```

## 開發

```bash
npm run check        # 語法 + 翻譯 + 打包資源檢查
npm run preview      # 重新產生英文預覽圖和總覽圖
npm run preview:all  # 重新產生四種語言的總覽圖
npm run pack         # 產生目前平台的未打包應用程式
```

專案刻意沒有建置步驟，`main.js` 直接載入 `src/index.html`。`scripts/*.ps1` 必須保持純 ASCII：PowerShell 宿主以固定編碼啟動，中文會破壞部分系統上的解析。

## 打包說明

- Windows 安裝包使用 NSIS，並顯示語言選擇頁；`build/installer.nsh` 僅在 `settings.json` 不存在時寫入所選語言。
- Linux `.deb` 使用 `package.json` 中的 `homepage`、`maintainer` 和 `desktopName` 欄位；如果倉庫位址不同，請修改 `homepage`。
- macOS 預設不簽章（`identity: null`）。正式發佈前可設定簽章與公證金鑰，避免首次開啟時的警告。
- `asar` 處於關閉狀態，方便直接讀取 PowerShell SMTC 宿主和圖示。

## 開源授權

本專案使用 **Apache License 2.0**。它允許商業使用、修改和再散布，同時包含明確的專利授權，並要求保留版權與歸屬聲明，是兼顧開放與保障的主流授權。

詳見 [LICENSE](LICENSE) 與 [NOTICE](NOTICE)。NOTICE 中列出了第三方元件與服務。

## 參與貢獻

歡迎提交 Issue 和 Pull Request。請先閱讀 [CONTRIBUTING.md](CONTRIBUTING.md) 與 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。安全問題請按 [SECURITY.md](SECURITY.md) 私下回報。

## 致謝

- [Electron](https://www.electronjs.org/) 與 [Node.js](https://nodejs.org/)
- Windows 系統媒體傳輸控制項（SMTC）
- MPRIS 與 [playerctl](https://github.com/altdesktop/playerctl)
- [QQ 音樂](https://y.qq.com/) 與 [LRCLIB](https://lrclib.net/) 提供歌詞搜尋
- [wttr.in](https://wttr.in/) 提供天氣
- 每一位回報問題和貢獻翻譯的朋友

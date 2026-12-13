# ダイナミックアイランド · デスクトップウィジェット

画面の上部に常駐する軽量なデスクトップウィジェットです。メディア操作、同期歌詞、システム情報、メモ、To-Do、クリップボード履歴、アプリ検索、集中タイマー、設定を、フレームのない 1 つのピルにまとめます。**Windows、Linux、macOS** に対応しています。

**Electron + 素の HTML / CSS / JavaScript** で構築しています。UI フレームワークなし、テンプレートの流用なし、テレメトリーなしです。

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
![Platform: Windows / Linux / macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-0078D4)

![機能概要](assets/preview-overview.ja.png)

*再生中 · 歌詞 · システム · メモ · 集中 · 設定*

## ダウンロードとインストール

最新のパッケージは [Releases](../../releases/latest) から取得してください。

| プラットフォーム | パッケージ | 備考 |
| --- | --- | --- |
| Windows 10/11 | `CitrusTermIsland-Setup-1.3.0-x64.exe` | インストーラーに言語選択ページがあります: English、简体中文、繁體中文、日本語。新規インストールでは、選択した言語がアプリの言語になります。 |
| Linux x64 | `CitrusTermIsland-1.3.0-linux-x86_64.AppImage` | ポータブル版。実行権限を付けて起動します。 |
| Debian / Ubuntu | `CitrusTermIsland-1.3.0-linux-amd64.deb` | パッケージマネージャーでインストールします。 |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.dmg` | アプリを「アプリケーション」にドラッグします。 |
| macOS Apple シリコン | `CitrusTermIsland-1.3.0-mac-arm64.dmg` | アプリを「アプリケーション」にドラッグします。 |

現在のパッケージは **未署名** です。Windows の SmartScreen が発行元の確認を求める場合や、macOS で初回起動時に Gatekeeper の警告が出る場合は、右クリック → **開く** で起動してください。正式リリース時に署名を追加しても、アプリのコード変更は不要です。

各リリースには SHA-256 チェックサムファイルも添付されます。

macOS と Linux の新規インストールでは、初回起動時に UI 言語を尋ねます。後から **設定 → 言語** でいつでも変更できます。

## 機能

### メディアと歌詞

- 各プラットフォームのネイティブなメディアサービスから曲名、アーティスト、アルバム、カバー、再生位置、再生状態を取得します。
  - Windows: **システム メディア トランスポート コントロール（SMTC）**
  - Linux: **MPRIS（`playerctl` 経由）**
  - macOS: **AppleScript による Spotify / Apple Music 制御**
- 再生 / 一時停止、前へ、次へ。プレイヤーが対応していればシークバーから移動できます。
- システム音量スライダーとミュートボタン。ピル上でマウスホイールを回すと音量を調整できます。
- **QQ Music** と **LRCLIB** から歌詞を自動取得し、行ごとにハイライト、自動スクロール、クリックでシーク。
- 曲が変わると短いプレビューピルを表示します。
- アクセントカラーはカバーから自動取得するか、シアン、バイオレット、グリーン、アンバー、ローズに固定できます。

### 生産性

- **メモ** — 作成、編集、削除、自動保存。`Ctrl + S` で即時保存。
- **To-Do** — タスク追加、完了、完了済みの消去、残り件数の表示。
- **クリップボード履歴** — 直近 30 件のテキストを保存。クリックでコピー、1 件削除、全消去。
- **アプリ検索** — インストール済みアプリ（Windows のスタートメニュー / Linux の `.desktop` / macOS の `/Applications`）を検索し、Enter で起動。
- **集中タイマー** — 25 / 15 / 45 分の集中または 5 分の休憩。コンパクトピルに残り時間を表示し、終了時は通知。再起動後も状態を復元します。

### デスクトップ体験

- CPU、メモリ、システムディスク、GPU、ネットワーク速度、バッテリー、天気、稼働時間、ホスト名。プラットフォームが公開しない項目は自動的にフォールバックします。
- ゲームや動画が全画面になると自動で隠れ、終了すると戻ります（Windows、および Linux X11）。
- アイドル / ホバー / 曲変更プレビュー / 展開パネルの 4 状態。展開後は 9 ページを切り替えられます。
- 上部のハンドルをドラッグして移動。位置は記憶され、設定またはトレイから中央に戻せます。
- パネル右上に **最小化**（`—`）と **終了**（`×`）ボタンがあります。
- ポインターが島の外にあるときはクリックを透過し、下のウィンドウを邪魔しません。
- トレイメニュー: 表示 / 非表示、メモ、中央に戻す、データフォルダー、自動起動、終了。
- グローバルショートカット: `Alt + Shift + D` で表示 / 非表示、`Alt + Shift + N` でメモを開く。

### 豆包音声（Windows、実験的）

豆包デスクトップアプリの起動中にコンパクトピルを約 1 秒（設定で変更可能）長押しすると、豆包の音声入力を呼び出します。**設定 → 豆包音声** で記録したショートカットを再送するため、特定の豆包バージョンに依存しません。

- 豆包側の音声ショートカットと同じ組み合わせを、ショートカットボタンを押してから入力します。`Alt + Shift + D` と `Alt + Shift + N` は島専用です。
- ショートカットを押している間だけ録音する場合は **長押しで話す**、1 回押すと開始 / 終了する場合は **一度押す** を選びます。反応しない場合はもう一方を試してください。
- 豆包が前面にあるときだけ反応する場合は **先に豆包へ切り替え** を有効にします。
- **テスト** はピルを長押しせずにショートカットを 1 回送信します。
- 豆包が管理者として実行され、島が管理者でない場合、Windows が合成キーをブロックすることがあります。両方を同じ権限で実行してください。

## 言語

4 つの UI 言語を同梱しています。

- 简体中文（簡体字中国語）
- 繁體中文（繁体字中国語）
- English
- 日本語

既定ではシステムの表示言語に従い、未対応のロケールは English にフォールバックします。**設定 → 言語** からいつでも切り替えられ、再起動なしで即座に反映されます。日付、相対時刻、稼働時間、トレイメニュー、通知、天気の説明もローカライズされます。

Windows インストーラーも同じ 4 言語を提供します。新規インストールではインストーラーで選んだ言語がアプリ設定に書き込まれ、アップグレード時に既存の選択は上書きされません。macOS と Linux では初回起動時に言語選択ダイアログが表示されます。

翻訳文字列は [`src/i18n.js`](src/i18n.js) にあります。言語の追加方法は [CONTRIBUTING.md](CONTRIBUTING.md) を参照してください。

## プラットフォーム対応

| 機能 | Windows | Linux | macOS |
| --- | --- | --- | --- |
| メディアと歌詞 | SMTC | MPRIS（`playerctl`） | AppleScript（Spotify / Apple Music） |
| カバー画像 | SMTC | MPRIS のアート URL | 提供なし |
| 音量 | SMTC | `pactl`、代替 `amixer` | `osascript` |
| バッテリー | PowerShell | `/sys/class/power_supply` | `pmset` |
| ネットワーク速度 | PowerShell | `/proc/net/dev` | `netstat` |
| GPU 使用率 | PowerShell | `nvidia-smi` または sysfs | 利用不可 |
| 全画面時の自動非表示 | 対応 | X11 のみ | 利用不可 |
| アプリ検索 | スタートメニュー `.lnk` | `.desktop` ファイル | `.app` バンドル |
| 自動起動 | レジストリ | XDG autostart | ログイン項目 |
| 豆包音声（実験的） | 対応 | 利用不可 | 利用不可 |

Linux パッケージは一般的なデスクトップツールを利用します。メディア連携には `playerctl`、音量調整には `pulseaudio-utils` または `pipewire-pulse` をインストールしてください。全画面検出は `x11-utils` の `xprop` と `xwininfo` を使用し、Wayland では無効です。

macOS では、初回のメディア情報取得時に Spotify またはミュージックの自動化権限を求められる場合があります。標準の AppleScript インターフェースのみを使用し、私有 API は使いません。

## クイックスタート

開発には Node.js 22 以降が必要です。

```bash
npm ci
npm start        # 通常起動
npm run dev      # 開発モード: DevTools と追加のトレイ項目
```

Windows では **`启动灵动岛.vbs`** をダブルクリックすると、コンソールウィンドウなしで起動できます。中国本土で Electron のダウンロードが遅い場合は、先にミラーを設定します。

```bat
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm ci
```

## インストーラーのビルド

```bash
npm run check       # 構文、翻訳、パッケージリソース、リポジトリのチェック
npm run dist:win    # Windows NSIS インストーラー（x64）
npm run dist:linux  # Linux AppImage と .deb（x64）
npm run dist:mac    # macOS DMG と ZIP（Intel + Apple シリコン）
```

成果物は `dist/` に出力されます。ビルドは対象プラットフォームで行ってください。

- Windows インストーラーは Windows でビルド。
- Linux パッケージは Linux（または WSL）でビルド。
- macOS パッケージは macOS でビルド。

**Release** GitHub Actions ワークフローは 3 プラットフォームのビルドを並行実行し、`v*` タグのプッシュ時に成果物を GitHub Release に添付します。**CI** ワークフローは Windows、Linux、macOS で `npm run check` を実行します。

GitHub リポジトリの設定、バージョン更新、タグ付け、チェックサム、署名の手順は [docs/RELEASING.md](docs/RELEASING.md)（英語）を参照してください。

ユーザーデータのフォルダー名を保ち、既存のメモ、To-Do、クリップボードを引き継ぐため、`productName` は `灵动岛` のままにしてください。

## 使い方

| 操作 | 結果 |
| --- | --- |
| ピルにホバー | ホバー状態に展開し、現在の曲を表示 |
| ピルをクリック | フルパネルを開く（既定はメディア） |
| ページアイコンをクリック | 再生中 / 歌詞 / システム / メモ / To-Do / クリップボード / アプリ / 集中 / 設定を切り替え |
| 上部ハンドルをドラッグ | 島を移動し、位置を保存 |
| `—` をクリック | ピルに戻す |
| `×` をクリック | 未保存の編集を保存して終了 |
| ポインターを外す | メディア系は約 3.4 秒、ツール系は約 6 秒で折りたたみ |
| ピル上でホイール | システム音量を調整（設定で無効化可能） |
| トレイアイコンをクリック | 島の表示 / 非表示 |
| トレイメニュー → 自動起動 | 次回システムサインイン時に自動起動 |

## ページ一覧

| ページ | 内容 |
| --- | --- |
| 再生中 | カバー、曲情報、進捗、再生操作、システム音量、歌詞プレビュー |
| 歌詞 | オンライン歌詞、行ハイライト、クリックでシーク |
| システム | CPU / メモリ / ディスク / GPU / ネットワーク / バッテリー / 天気 / ホスト情報 |
| メモ | 複数メモ、自動保存、削除 |
| To-Do | 追加、完了、完了済みの消去 |
| クリップボード | 直近 30 件のテキスト、コピー、削除、全消去 |
| アプリ | インストール済みアプリを検索して起動 |
| 集中 | ポモドーロタイマー、時間プリセット、リセット、通知 |
| 設定 | 自動起動、全画面時の非表示、ホイール音量、モジュール、言語、テーマカラー、ウィンドウツール |

## メディアと歌詞の互換性

**Windows**

メディア情報は **Windows SMTC** から取得します。次のプレイヤーは通常そのまま動作します。

- QQ Music、NetEase Cloud Music、Kugou / Kuwo、Spotify、foobar2000
- Windows メディア プレーヤー、Edge / Chrome / Firefox の Web プレイヤー

**Linux**

`playerctl` が必要です。MPRIS を公開するプレイヤーであれば、Spotify、VLC、MPRIS 対応の mpv、Rhythmbox、ほとんどのブラウザープレイヤーが動作します。

**macOS**

AppleScript 経由で Spotify とミュージックに対応します。最初の問い合わせ時に自動化権限のプロンプトが表示される場合があります。

補足:

- プレイヤーがシステムにメディアコントロールを公開している必要があります。一覧が空の場合は、プレイヤーで一度再生してください。
- カバー画像はプレイヤーが提供します。提供しない場合はプレースホルダーを表示します。
- シークはプレイヤー依存です。QQ Music などは SMTC のシークに対応しておらず、UI は実際の位置に戻ります。
- 歌詞は QQ Music を優先し、見つからない場合は LRCLIB を試します。マイナー曲やカバー曲は見つからないことがあり、同名の別バージョンに一致する場合もあります。
- 天気は [wttr.in](https://wttr.in/) から取得します。

## データとネットワーク

- メモ、To-Do、クリップボード履歴はアプリのデータフォルダーの `data.json` に保存されます。
- 設定は同じフォルダーの `settings.json`、集中状態はレンダラーの `localStorage` に保存されます。
- すべてのデータはこの PC にのみ保存されます。アカウント、クラウド同期、テレメトリーはありません。
- ネットワーク通信は歌詞（QQ Music、LRCLIB）と天気（wttr.in）のみです。
- クリップボード履歴はテキストのみ、直近 30 件まで保存し、設定で無効化できます。

データの場所:

| プラットフォーム | フォルダー |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

1.1 / 1.2 から 1.3 へアップグレードしても既存データは保持されます。Windows インストーラーは `settings.json` が存在しない場合にのみ、初期言語設定を書き込みます。

## プロジェクト構成

```text
dynamic-island/
├─ main.js                 Electron メインプロセス: ウィンドウ、トレイ、IPC、保存、ネイティブブリッジ
├─ preload.js              安全なレンダラーブリッジ（window.islandAPI）
├─ src/
│  ├─ index.html           9 ページの構造と SVG アイコン
│  ├─ styles.css           レイアウト、テーマ、アニメーション、レスポンシブ
│  ├─ i18n.js              zh-CN / zh-TW / en / ja 共有辞書
│  ├─ app.js               レンダラー状態、UI 描画、操作
│  ├─ platform.js          Linux / macOS のメディア、バッテリー、音量、アプリ、統計
│  └─ mock.js              ブラウザプレビュー用モック API とサンプルデータ
├─ scripts/
│  ├─ smtc-host.ps1        Windows PowerShell ホスト: SMTC、バッテリー、ネットワーク、GPU、全画面、音量
│  ├─ preview.js           多言語 README 概要画像の生成
│  ├─ check.js             構文、翻訳、パッケージ、リポジトリチェック
│  └─ make-icon.ps1        トレイ / アプリ / インストーラーアイコンの生成
├─ build/
│  ├─ icon.png             インストーラーとアプリのアイコン
│  └─ installer.nsh        NSIS の言語書き込みとインストール設定
├─ assets/                 アイコンとプレビュー画像
├─ docs/                   リリース手順とリリースノート
├─ .github/workflows/      CI チェックとマルチプラットフォームリリースビルド
├─ 启动灵动岛.vbs          コンソールなしランチャー（Windows）
├─ LICENSE                 Apache License 2.0
└─ NOTICE                  サードパーティ帰属表示
```

## 開発

```bash
npm run check        # 構文 + 翻訳 + パッケージリソースのチェック
npm run preview      # 英語のプレビューと概要画像を再生成
npm run preview:all  # 4 言語の概要画像を再生成
npm run pack         # 現在のプラットフォーム向けの未パッケージアプリを生成
```

ビルド手順は意図的にありません。`main.js` が `src/index.html` を直接読み込みます。`scripts/*.ps1` は ASCII のみに保つ必要があります。PowerShell ホストは固定エンコーディングで起動するため、中国語が入ると一部環境で解析に失敗します。

## パッケージ化の注意

- Windows インストーラーは NSIS を使用し、言語選択ページを表示します。`build/installer.nsh` は `settings.json` が存在しない場合にのみ、選択した言語を書き込みます。
- Linux `.deb` は `package.json` の `homepage`、`maintainer`、`desktopName` を使用します。リポジトリの URL が異なる場合は `homepage` を変更してください。
- macOS は既定で未署名です（`identity: null`）。公開前に署名と公証のシークレットを設定すると、初回起動時の警告を避けられます。
- PowerShell SMTC ホストとアイコンをインストール先から直接読み取れるよう、`asar` は無効にしています。

## ライセンス

**Apache License 2.0** の下で公開しています。商用利用、改変、再配布を許可する寛容なオープンソースライセンスで、明確な特許許諾を含み、著作権と帰属表示の保持を求めます。

詳細は [LICENSE](LICENSE) と [NOTICE](NOTICE) を参照してください。サードパーティのコンポーネントとサービスは NOTICE に記載しています。

## コントリビュート

Issue と Pull Request を歓迎します。まず [CONTRIBUTING.md](CONTRIBUTING.md) と [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) をお読みください。セキュリティ報告は [SECURITY.md](SECURITY.md) に従ってください。

## 謝辞

- [Electron](https://www.electronjs.org/) と [Node.js](https://nodejs.org/)
- Windows システム メディア トランスポート コントロール（SMTC）
- MPRIS と [playerctl](https://github.com/altdesktop/playerctl)
- 歌詞検索を提供する [QQ Music](https://y.qq.com/) と [LRCLIB](https://lrclib.net/)
- 天気を提供する [wttr.in](https://wttr.in/)
- バグ報告と翻訳に協力してくれるすべての方

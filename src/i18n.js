/* SPDX-License-Identifier: Apache-2.0 */
/*
 * Shared translations for the renderer and the Electron main process.
 * Columns: 0 = Simplified Chinese, 1 = Traditional Chinese, 2 = English, 3 = Japanese.
 *
 * To add a language, add a column to every entry below and append it to LANGUAGES.
 * Keep placeholders such as {n} and {time} in every translation.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IslandI18n = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LANGUAGES = [
    { code: 'zh-CN', label: '简体中文', short: '简中' },
    { code: 'zh-TW', label: '繁體中文', short: '繁中' },
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'ja', label: '日本語', short: '日本語' },
  ];
  const LANG_CODES = LANGUAGES.map((item) => item.code);

  const STRINGS = {
    'app.name': ['灵动岛', '靈動島', 'CitrusTerm Island', 'ダイナミックアイランド'],

    'page.media': ['正在播放', '正在播放', 'Now Playing', '再生中'],
    'page.lyrics': ['歌词', '歌詞', 'Lyrics', '歌詞'],
    'page.system': ['系统状态', '系統狀態', 'System', 'システム'],
    'page.notes': ['便签', '便籤', 'Notes', 'メモ'],
    'page.todos': ['待办清单', '待辦清單', 'To-Do List', 'To-Do リスト'],
    'page.todosShort': ['待办', '待辦', 'To-Do', 'To-Do'],
    'page.clipboard': ['剪贴板', '剪貼簿', 'Clipboard', 'クリップボード'],
    'page.apps': ['应用', '應用程式', 'Apps', 'アプリ'],
    'page.focus': ['专注', '專注', 'Focus', '集中'],
    'page.settings': ['设置', '設定', 'Settings', '設定'],

    'header.drag': ['按住拖动灵动岛', '按住拖動靈動島', 'Drag to move the Island', 'ドラッグして移動'],
    'header.collapse': ['缩小', '縮小', 'Minimize', '最小化'],
    'header.close': ['关闭灵动岛', '關閉靈動島', 'Quit CitrusTerm Island', 'ダイナミックアイランドを終了'],

    'media.unknownTrack': ['未知曲目', '未知曲目', 'Unknown track', '不明な曲'],
    'media.unknownArtist': ['未知艺术家', '未知藝術家', 'Unknown artist', '不明なアーティスト'],
    'media.idleTitle': ['还没有正在播放的音乐', '還沒有正在播放的音樂', 'Nothing playing', '再生中の曲はありません'],
    'media.idleHint': [
      '打开任意音乐 App，这里会自动同步',
      '開啟任意音樂 App，這裡會自動同步',
      'Open any music app and it will sync here',
      '音楽アプリを開くとここに同期されます',
    ],
    'media.waiting': ['等待播放', '等待播放', 'Waiting for playback', '再生待ち'],
    'media.seek': ['播放进度', '播放進度', 'Playback position', '再生位置'],
    'media.prev': ['上一首', '上一首', 'Previous', '前へ'],
    'media.playPause': ['播放或暂停', '播放或暫停', 'Play or pause', '再生 / 一時停止'],
    'media.play': ['播放', '播放', 'Play', '再生'],
    'media.pause': ['暂停', '暫停', 'Pause', '一時停止'],
    'media.next': ['下一首', '下一首', 'Next', '次へ'],
    'media.mute': ['静音', '靜音', 'Mute', 'ミュート'],
    'media.unmute': ['取消静音', '取消靜音', 'Unmute', 'ミュート解除'],
    'media.muted': ['静音', '靜音', 'Muted', 'ミュート中'],
    'media.volume': ['系统音量', '系統音量', 'System volume', 'システム音量'],
    'media.lyrics': ['歌词', '歌詞', 'Lyrics', '歌詞'],
    'media.noLyrics': ['暂无歌词', '暫無歌詞', 'No lyrics', '歌詞なし'],
    'media.lyricsAfterPlay': ['播放音乐后自动匹配歌词', '播放音樂後自動匹配歌詞', 'Play a song to match lyrics automatically', '曲を再生すると歌詞を自動照合します'],
    'media.lyricsLoading': ['正在匹配歌词…', '正在匹配歌詞…', 'Matching lyrics…', '歌詞を検索中…'],
    'media.viewLyrics': ['查看完整歌词', '檢視完整歌詞', 'View full lyrics', '歌詞を表示'],

    'source.windows': ['Windows 媒体', 'Windows 媒體', 'Windows Media', 'Windows メディア'],
    'source.system': ['系统媒体', '系統媒體', 'System media', 'システムメディア'],
    'source.appleMusic': ['Apple Music', 'Apple Music', 'Apple Music', 'Apple Music'],
    'source.netease': ['网易云音乐', '網易雲音樂', 'NetEase Cloud Music', 'NetEase Cloud Music'],
    'source.qq': ['QQ音乐', 'QQ 音樂', 'QQ Music', 'QQ Music'],
    'source.kugou': ['酷狗音乐', '酷狗音樂', 'Kugou Music', 'Kugou Music'],
    'source.kuwo': ['酷我音乐', '酷我音樂', 'Kuwo Music', 'Kuwo Music'],
    'source.mediaPlayer': ['媒体播放器', '媒體播放器', 'Media Player', 'メディア プレーヤー'],

    'lyrics.noPlayback': ['暂无播放', '暫無播放', 'Nothing playing', '再生中の曲はありません'],
    'lyrics.openToMatch': ['打开音乐后自动匹配歌词', '開啟音樂後自動匹配歌詞', 'Play music to match lyrics', '音楽を再生すると歌詞を照合します'],
    'lyrics.sourceOnline': ['在线匹配', '線上比對', 'Online match', 'オンライン照合'],
    'lyrics.sourceQQ': ['QQ 音乐', 'QQ 音樂', 'QQ Music', 'QQ Music'],
    'lyrics.sourceLocal': ['本地预览', '本機預覽', 'Local preview', 'ローカルプレビュー'],
    'lyrics.emptyTitle': ['暂无歌词', '暫無歌詞', 'No lyrics', '歌詞なし'],
    'lyrics.emptyHint': [
      '播放歌曲后自动匹配，可在设置中关闭',
      '播放歌曲後自動匹配，可在設定中關閉',
      'Play a song to match lyrics, or turn this off in Settings',
      '曲を再生すると自動照合します。設定でオフにできます',
    ],
    'lyrics.off': ['歌词已关闭', '歌詞已關閉', 'Lyrics off', '歌詞はオフです'],
    'lyrics.offHint': ['可在设置中重新开启', '可在設定中重新開啟', 'Turn lyrics back on in Settings', '設定で再度オンにできます'],
    'lyrics.loading': ['正在匹配歌词…', '正在匹配歌詞…', 'Matching lyrics…', '歌詞を検索中…'],
    'lyrics.loadingHint': [
      '正在从在线歌词库搜索这首歌',
      '正在從線上歌詞庫搜尋這首歌',
      'Searching online lyric libraries',
      'オンライン歌詞ライブラリを検索しています',
    ],
    'lyrics.notFound': ['没有找到歌词', '找不到歌詞', 'No lyrics found', '歌詞が見つかりません'],
    'lyrics.notFoundHint': [
      '这首歌可能暂无歌词，或名称不匹配',
      '這首歌可能暫無歌詞，或名稱不匹配',
      'This song may not have lyrics, or the title does not match',
      'この曲に歌詞がないか、タイトルが一致しない可能性があります',
    ],
    'lyrics.instrumental': ['♪ 前奏', '♪ 前奏', '♪ Intro', '♪ イントロ'],

    'system.cpu': ['处理器', '處理器', 'CPU', 'CPU'],
    'system.memory': ['内存', '記憶體', 'Memory', 'メモリ'],
    'system.disk': ['磁盘', '磁碟', 'Disk', 'ディスク'],
    'system.gpu': ['显卡', '顯示卡', 'GPU', 'GPU'],
    'system.network': ['网络', '網路', 'Network', 'ネットワーク'],
    'system.battery': ['电池', '電池', 'Battery', 'バッテリー'],
    'system.uptimeLabel': ['运行时长', '運行時間', 'Uptime', '稼働時間'],
    'system.uptime': ['已运行 {time}', '已運行 {time}', 'Uptime {time}', '稼働時間 {time}'],
    'system.cores': ['{n} 核心', '{n} 核心', '{n} cores', '{n} コア'],
    'system.unavailable': ['不可用', '不可用', 'Unavailable', '利用不可'],
    'system.reading': ['读取中', '讀取中', 'Reading…', '読み取り中'],
    'system.sinceBoot': ['自上次开机', '自上次開機', 'Since last boot', '前回の起動から'],
    'system.charging': ['正在充电', '正在充電', 'Charging', '充電中'],
    'system.plugged': ['已接通电源', '已接通電源', 'Plugged in', '電源接続中'],
    'system.onBattery': ['电池供电', '電池供電', 'On battery', 'バッテリー駆動'],
    'system.weatherLoading': ['天气获取中', '天氣取得中', 'Loading weather…', '天気を取得中'],
    'system.weatherOff': ['天气已关闭', '天氣已關閉', 'Weather off', '天気はオフ'],

    'weather.clear': ['晴', '晴', 'Clear', '晴れ'],
    'weather.partlyCloudy': ['多云', '多雲', 'Partly cloudy', '一部曇り'],
    'weather.cloudy': ['阴', '陰', 'Cloudy', '曇り'],
    'weather.overcast': ['阴天', '陰天', 'Overcast', '曇天'],
    'weather.mist': ['薄雾', '薄霧', 'Mist', 'もや'],
    'weather.patchyRain': ['局部有雨', '局部有雨', 'Patchy rain nearby', '所により雨'],
    'weather.patchySnow': ['局部有雪', '局部有雪', 'Patchy snow nearby', '所により雪'],
    'weather.patchySleet': ['局部雨夹雪', '局部雨夾雪', 'Patchy sleet nearby', '所によりみぞれ'],
    'weather.patchyFreezingDrizzle': ['局部冻毛毛雨', '局部凍毛毛雨', 'Patchy freezing drizzle nearby', '所により着氷性の霧雨'],
    'weather.thundery': ['雷阵雨', '雷陣雨', 'Thundery outbreaks', '雷雨'],
    'weather.blowingSnow': ['吹雪', '吹雪', 'Blowing snow', '地吹雪'],
    'weather.blizzard': ['暴风雪', '暴風雪', 'Blizzard', '猛吹雪'],
    'weather.fog': ['雾', '霧', 'Fog', '霧'],
    'weather.freezingFog': ['冻雾', '凍霧', 'Freezing fog', '着氷性の霧'],
    'weather.patchyDrizzle': ['局部毛毛雨', '局部毛毛雨', 'Patchy drizzle', '所により霧雨'],
    'weather.drizzle': ['毛毛雨', '毛毛雨', 'Drizzle', '霧雨'],
    'weather.freezingDrizzle': ['冻毛毛雨', '凍毛毛雨', 'Freezing drizzle', '着氷性の霧雨'],
    'weather.heavyFreezingDrizzle': ['强冻毛毛雨', '強凍毛毛雨', 'Heavy freezing drizzle', '強い着氷性の霧雨'],
    'weather.patchyLightRain': ['局部小雨', '局部小雨', 'Patchy light rain', '所により小雨'],
    'weather.lightRain': ['小雨', '小雨', 'Light rain', '小雨'],
    'weather.moderateRainAtTimes': ['间歇中雨', '間歇中雨', 'Moderate rain at times', '時々中雨'],
    'weather.moderateRain': ['中雨', '中雨', 'Moderate rain', '中雨'],
    'weather.heavyRainAtTimes': ['间歇大雨', '間歇大雨', 'Heavy rain at times', '時々大雨'],
    'weather.heavyRain': ['大雨', '大雨', 'Heavy rain', '大雨'],
    'weather.lightFreezingRain': ['小冻雨', '小凍雨', 'Light freezing rain', '弱い着氷性の雨'],
    'weather.freezingRain': ['冻雨', '凍雨', 'Freezing rain', '着氷性の雨'],
    'weather.lightSleet': ['小雨夹雪', '小雨夾雪', 'Light sleet', '弱いみぞれ'],
    'weather.sleet': ['雨夹雪', '雨夾雪', 'Sleet', 'みぞれ'],
    'weather.patchyLightSnow': ['局部小雪', '局部小雪', 'Patchy light snow', '所により小雪'],
    'weather.lightSnow': ['小雪', '小雪', 'Light snow', '小雪'],
    'weather.patchyModerateSnow': ['局部中雪', '局部中雪', 'Patchy moderate snow', '所により中雪'],
    'weather.moderateSnow': ['中雪', '中雪', 'Moderate snow', '中雪'],
    'weather.patchyHeavySnow': ['局部大雪', '局部大雪', 'Patchy heavy snow', '所により大雪'],
    'weather.heavySnow': ['大雪', '大雪', 'Heavy snow', '大雪'],
    'weather.icePellets': ['冰粒', '冰粒', 'Ice pellets', '氷粒'],
    'weather.lightRainShower': ['小阵雨', '小陣雨', 'Light rain shower', '小にわか雨'],
    'weather.rainShower': ['阵雨', '陣雨', 'Rain shower', 'にわか雨'],
    'weather.torrentialRainShower': ['暴雨', '暴雨', 'Torrential rain shower', '激しいにわか雨'],
    'weather.lightSleetShowers': ['小阵雨夹雪', '小陣雨夾雪', 'Light sleet showers', 'にわかみぞれ'],
    'weather.sleetShowers': ['阵雨夹雪', '陣雨夾雪', 'Sleet showers', 'みぞれのにわか雨'],
    'weather.lightSnowShowers': ['小阵雪', '小陣雪', 'Light snow showers', '弱いにわか雪'],
    'weather.snowShowers': ['阵雪', '陣雪', 'Snow showers', 'にわか雪'],
    'weather.thunderRain': ['雷阵雨', '雷陣雨', 'Patchy rain with thunder', '雷を伴う雨'],
    'weather.heavyThunderRain': ['强雷阵雨', '強雷陣雨', 'Heavy rain with thunder', '強い雷雨'],
    'weather.thunderSnow': ['雷阵雪', '雷陣雪', 'Patchy snow with thunder', '雷を伴う雪'],
    'weather.heavyThunderSnow': ['强雷阵雪', '強雷陣雪', 'Heavy snow with thunder', '強い雷雪'],
    'weather.unknown': ['天气', '天氣', 'Weather', '天気'],

    'notes.title': ['便签', '便籤', 'Notes', 'メモ'],
    'notes.new': ['新建便签', '新增便籤', 'New note', '新規メモ'],
    'notes.titlePlaceholder': ['便签标题', '便籤標題', 'Note title', 'メモのタイトル'],
    'notes.bodyPlaceholder': [
      '随手记点什么…\n\nCtrl + S 立即保存',
      '隨手記點什麼…\n\nCtrl + S 立即儲存',
      'Write something…\n\nCtrl + S to save now',
      'メモを入力…\n\nCtrl + S で今すぐ保存',
    ],
    'notes.unsaved': ['未保存', '未儲存', 'Unsaved', '未保存'],
    'notes.saved': ['已保存 {time}', '已儲存 {time}', 'Saved {time}', '保存済み {time}'],
    'notes.updated': ['更新于 {time}', '更新於 {time}', 'Updated {time}', '更新 {time}'],
    'notes.untitled': ['无标题便签', '無標題便籤', 'Untitled note', '無題のメモ'],
    'notes.blank': ['空白便签', '空白便籤', 'Empty note', '空のメモ'],
    'notes.empty': ['还没有便签\n点击右上角 + 新建一条', '還沒有便籤\n點擊右上角 + 新增一條', 'No notes yet\nClick + in the top right to create one', 'メモはありません\n右上の + から新規作成'],
    'notes.saveFailed': ['便签保存失败', '便籤儲存失敗', 'Could not save note', 'メモを保存できませんでした'],
    'notes.savedToast': ['便签已保存', '便籤已儲存', 'Note saved', 'メモを保存しました'],
    'notes.deletedToast': ['便签已删除', '便籤已刪除', 'Note deleted', 'メモを削除しました'],
    'notes.delete': ['删除便签', '刪除便籤', 'Delete note', 'メモを削除'],

    'todos.title': ['待办清单', '待辦清單', 'To-Do List', 'To-Do リスト'],
    'todos.count': ['{n} 项', '{n} 項', '{n} items', '{n} 件'],
    'todos.doneCount': ['{done}/{total} 已完成', '{done}/{total} 已完成', '{done}/{total} done', '{done}/{total} 完了'],
    'todos.leftAll': ['全部完成', '全部完成', 'All done', 'すべて完了'],
    'todos.leftCount': ['{n} 项未完成', '{n} 項未完成', '{n} left', '残り {n} 件'],
    'todos.emptyTitle': ['今天还没有待办', '今天還沒有待辦', 'No tasks today', '今日のタスクはありません'],
    'todos.emptyHint': ['在上面添加第一项吧', '在上面新增第一項吧', 'Add your first task above', '上で最初のタスクを追加しましょう'],
    'todos.addPlaceholder': ['添加一项待办，回车确认', '新增一項待辦，按 Enter 確認', 'Add a task and press Enter', 'タスクを追加して Enter'],
    'todos.add': ['添加待办', '新增待辦', 'Add task', 'タスクを追加'],
    'todos.markDone': ['标记为已完成', '標記為已完成', 'Mark as done', '完了にする'],
    'todos.markUndone': ['标记为未完成', '標記為未完成', 'Mark as not done', '未完了に戻す'],
    'todos.delete': ['删除待办', '刪除待辦', 'Delete task', 'タスクを削除'],
    'todos.clearDone': ['清除已完成', '清除已完成', 'Clear completed', '完了したタスクを消去'],
    'todos.noneDone': ['没有已完成项', '沒有已完成項', 'Nothing completed', '完了したタスクはありません'],
    'todos.clearedToast': ['已清除完成项', '已清除完成項', 'Completed tasks cleared', '完了したタスクを消去しました'],
    'todos.saveFailed': ['待办保存失败', '待辦儲存失敗', 'Could not save tasks', 'タスクを保存できませんでした'],
    'todos.first': ['添加你的第一项待办', '新增你的第一項待辦', 'Add your first task', '最初のタスクを追加'],

    'clipboard.title': ['剪贴板历史', '剪貼簿歷史', 'Clipboard History', 'クリップボード履歴'],
    'clipboard.count': ['{n} 条', '{n} 條', 'Items: {n}', '{n} 件'],
    'clipboard.hint': ['点击任意条目即可复制', '點擊任意條目即可複製', 'Click an item to copy', '項目をクリックしてコピー'],
    'clipboard.clear': ['清空历史', '清空歷史', 'Clear history', '履歴を消去'],
    'clipboard.emptyOn': ['复制过的文字会出现在这里', '複製過的文字會出現在這裡', 'Copied text will appear here', 'コピーしたテキストがここに表示されます'],
    'clipboard.emptyOff': ['剪贴板记录已关闭', '剪貼簿記錄已關閉', 'Clipboard history is off', 'クリップボード履歴はオフです'],
    'clipboard.emptyHintOn': ['在设置中可以关闭记录', '在設定中可以關閉記錄', 'You can turn this off in Settings', '設定でオフにできます'],
    'clipboard.emptyHintOff': ['可在设置中重新开启', '可在設定中重新開啟', 'Turn it back on in Settings', '設定で再度オンにできます'],
    'clipboard.copy': ['复制', '複製', 'Copy', 'コピー'],
    'clipboard.delete': ['删除', '刪除', 'Delete', '削除'],
    'clipboard.copied': ['已复制到剪贴板', '已複製到剪貼簿', 'Copied to clipboard', 'クリップボードにコピーしました'],
    'clipboard.copyFailed': ['复制失败', '複製失敗', 'Copy failed', 'コピーに失敗しました'],
    'clipboard.emptyToast': ['剪贴板历史为空', '剪貼簿歷史為空', 'Clipboard history is empty', 'クリップボード履歴は空です'],
    'clipboard.clearedToast': ['剪贴板历史已清空', '剪貼簿歷史已清空', 'Clipboard history cleared', 'クリップボード履歴を消去しました'],

    'apps.searchPlaceholder': ['搜索应用，回车启动…', '搜尋應用程式，按 Enter 啟動…', 'Search apps, press Enter to launch…', 'アプリを検索して Enter で起動…'],
    'apps.reading': ['正在读取应用列表…', '正在讀取應用程式清單…', 'Reading installed apps…', 'インストール済みアプリを読み込み中…'],
    'apps.failed': ['读取失败', '讀取失敗', 'Could not read apps', '読み込みに失敗しました'],
    'apps.noApps': ['没有找到可启动的应用', '找不到可啟動的應用程式', 'No launchable apps found', '起動できるアプリが見つかりません'],
    'apps.count': ['{n} 个应用', '{n} 個應用程式', '{n} apps', '{n} 個のアプリ'],
    'apps.results': ['{n} 个结果', '{n} 個結果', 'Results: {n}', '{n} 件の結果'],
    'apps.total': ['共 {total} 个应用', '共 {total} 個應用程式', 'Apps: {total}', '全 {total} 個のアプリ'],
    'apps.noResult': ['没有找到“{query}”', '找不到「{query}」', 'No results for “{query}”', '「{query}」は見つかりません'],
    'apps.open': ['打开', '開啟', 'Open', '開く'],
    'apps.launching': ['正在启动 {name}', '正在啟動 {name}', 'Launching {name}', '{name} を起動中'],
    'apps.launchFailed': ['启动失败', '啟動失敗', 'Could not launch', '起動に失敗しました'],
    'apps.menu': ['已安装应用', '已安裝應用程式', 'Installed apps', 'インストール済みアプリ'],

    'focus.mode25': ['专注 25', '專注 25', 'Focus 25', '集中 25'],
    'focus.mode15': ['15 分钟', '15 分鐘', '15 min', '15 分'],
    'focus.mode45': ['45 分钟', '45 分鐘', '45 min', '45 分'],
    'focus.break5': ['休息 5', '休息 5', 'Break 5', '休憩 5'],
    'focus.ready': ['准备专注', '準備專注', 'Ready to focus', '集中の準備'],
    'focus.focusing': ['专注中', '專注中', 'Focusing', '集中中'],
    'focus.breaking': ['休息中', '休息中', 'On a break', '休憩中'],
    'focus.done': ['已完成', '已完成', 'Done', '完了'],
    'focus.paused': ['已暂停', '已暫停', 'Paused', '一時停止中'],
    'focus.start': ['开始', '開始', 'Start', '開始'],
    'focus.pause': ['暂停', '暫停', 'Pause', '一時停止'],
    'focus.resume': ['继续', '繼續', 'Resume', '再開'],
    'focus.again': ['再来一次', '再來一次', 'Again', 'もう一度'],
    'focus.reset': ['重置计时', '重設計時', 'Reset timer', 'タイマーをリセット'],
    'focus.tip1': ['专注时顶部胶囊会直接显示剩余时间。', '專注時頂部膠囊會直接顯示剩餘時間。', 'The compact pill shows the remaining time while you focus.', '集中中は上部のピルに残り時間を表示します。'],
    'focus.tip2': ['结束时发送系统通知，不打扰当前工作。', '結束時傳送系統通知，不打擾目前工作。', 'A system notification appears when the session ends.', '終了時にシステム通知を送ります。'],
    'focus.notifyDoneTitle': ['专注结束', '專注結束', 'Focus session complete', '集中終了'],
    'focus.notifyDoneBody': ['完成一个专注时段，起来活动一下。', '完成一個專注時段，起來活動一下。', 'You finished a focus session. Take a moment to move around.', '集中セッションを完了しました。少し体を動かしましょう。'],
    'focus.notifyBreakTitle': ['休息结束', '休息結束', 'Break over', '休憩終了'],
    'focus.notifyBreakBody': ['休息结束，继续加油。', '休息結束，繼續加油。', 'Break is over. Ready for the next round.', '休憩が終わりました。次へ進みましょう。'],
    'focus.toastDone': ['专注完成', '專注完成', 'Focus complete', '集中完了'],
    'focus.toastBreak': ['休息结束', '休息結束', 'Break over', '休憩終了'],
    'focus.toastReset': ['计时已重置', '計時已重置', 'Timer reset', 'タイマーをリセットしました'],
    'focus.tagFocus': ['专注', '專注', 'Focus', '集中'],
    'focus.tagBreak': ['休息', '休息', 'Break', '休憩'],
    'focus.tagDone': ['完成', '完成', 'Done', '完了'],

    'settings.general': ['通用', '一般', 'General', '一般'],
    'settings.autoStart': ['开机自动启动', '開機自動啟動', 'Launch at login', 'サインイン時に自動起動'],
    'settings.autoStartHint': ['登录系统后自动运行', '登入系統後自動執行', 'Start automatically after you sign in', 'サインイン後に自動起動'],
    'settings.fullscreen': ['全屏时自动隐藏', '全螢幕時自動隱藏', 'Hide in fullscreen', '全画面時に隠す'],
    'settings.fullscreenHint': ['游戏、视频全屏时自动让位', '遊戲、影片全螢幕時自動讓位', 'Step aside for games and fullscreen video', 'ゲームや全画面動画の邪魔になりません'],
    'settings.fullscreenMacHint': ['macOS 暂不支持自动检测全屏', 'macOS 暫不支援自動偵測全螢幕', 'Automatic fullscreen detection is not available on macOS', 'macOS では全画面の自動検出に対応していません'],
    'settings.fullscreenWaylandHint': ['Wayland 下暂不支持自动检测全屏，请使用 X11 会话', 'Wayland 下暫不支援自動偵測全螢幕，請使用 X11 工作階段', 'Automatic fullscreen detection is not available on Wayland; use an X11 session', 'Wayland では全画面の自動検出に対応していません。X11 セッションを使用してください'],
    'settings.wheel': ['滚轮调节音量', '滾輪調節音量', 'Wheel to adjust volume', 'ホイールで音量調整'],
    'settings.wheelHint': ['鼠标悬停胶囊时滚动滚轮', '滑鼠懸停膠囊時滾動滾輪', 'Hover the pill and scroll the mouse wheel', 'ピルにカーソルを合わせてホイールを回します'],
    'settings.theme': ['主题色', '主題色', 'Accent color', 'テーマカラー'],
    'settings.accentAuto': ['跟随封面', '跟隨封面', 'From cover art', 'カバーから'],
    'settings.accentCyan': ['青色', '青色', 'Cyan', 'シアン'],
    'settings.accentViolet': ['紫色', '紫色', 'Violet', 'バイオレット'],
    'settings.accentEmerald': ['绿色', '綠色', 'Green', 'グリーン'],
    'settings.accentAmber': ['琥珀', '琥珀', 'Amber', 'アンバー'],
    'settings.accentRose': ['玫红', '玫紅', 'Rose', 'ローズ'],
    'settings.modules': ['模块', '模組', 'Modules', 'モジュール'],
    'settings.showLyrics': ['显示歌词', '顯示歌詞', 'Show lyrics', '歌詞を表示'],
    'settings.showLyricsHint': ['自动匹配 QQ 音乐 / LRCLIB 歌词', '自動匹配 QQ 音樂 / LRCLIB 歌詞', 'Match lyrics from QQ Music / LRCLIB', 'QQ Music / LRCLIB の歌詞を自動照合'],
    'settings.showWeather': ['显示天气', '顯示天氣', 'Show weather', '天気を表示'],
    'settings.showWeatherHint': ['在系统页显示实时天气', '在系統頁顯示即時天氣', 'Show live weather on the System page', 'システムページにリアルタイム天気を表示'],
    'settings.recordClipboard': ['记录剪贴板', '記錄剪貼簿', 'Record clipboard', 'クリップボードを記録'],
    'settings.recordClipboardHint': ['保留最近 30 条文本', '保留最近 30 條文字', 'Keep the last 30 text entries', '最新 30 件のテキストを保存'],
    'settings.batteryAlerts': ['电量提醒', '電量提醒', 'Battery alerts', 'バッテリー通知'],
    'settings.batteryAlertsHint': ['低电量与 80% 充电提醒', '低電量與 80% 充電提醒', 'Low battery and 80% charging alerts', '低残量と 80% 充電の通知'],
    'settings.tools': ['工具', '工具', 'Tools', 'ツール'],
    'settings.center': ['重新居中', '重新置中', 'Recenter', '中央に戻す'],
    'settings.dataFolder': ['数据文件夹', '資料資料夾', 'Data folder', 'データフォルダー'],
    'settings.language': ['语言', '語言', 'Language', '言語'],
    'settings.languageAuto': ['自动', '自動', 'Auto', '自動'],
    'settings.languageHint': ['切换后立即生效', '切換後立即生效', 'Changes take effect immediately', '変更はすぐに反映されます'],
    'settings.languageChanged': ['语言已切换', '語言已切換', 'Language updated', '言語を変更しました'],
    'settings.saved': ['设置已保存', '設定已儲存', 'Settings saved', '設定を保存しました'],
    'settings.failed': ['设置失败', '設定失敗', 'Could not save settings', '設定を保存できませんでした'],
    'settings.autoStartOn': ['已开启开机自启', '已開啟開機自啟', 'Launch at login enabled', '自動起動をオンにしました'],
    'settings.autoStartOff': ['已关闭开机自启', '已關閉開機自啟', 'Launch at login disabled', '自動起動をオフにしました'],
    'settings.accentUpdated': ['主题色已更新', '主題色已更新', 'Accent updated', 'テーマカラーを更新しました'],
    'settings.centerDone': ['已重新居中', '已重新置中', 'Recentered', '中央に戻しました'],
    'settings.actionFailed': ['操作失败', '操作失敗', 'Action failed', '操作に失敗しました'],
    'settings.shortcuts': ['Alt+Shift+D 隐藏 · Alt+Shift+N 便签', 'Alt+Shift+D 隱藏 · Alt+Shift+N 便籤', 'Alt+Shift+D hide · Alt+Shift+N notes', 'Alt+Shift+D 隠す · Alt+Shift+N メモ'],

    'settings.doubao': ['豆包语音', '豆包語音', 'Doubao voice', '豆包音声'],
    'settings.doubaoEnable': ['长按胶囊唤醒', '長按膠囊喚醒', 'Long-press island to talk', 'ピル長押しで起動'],
    'settings.doubaoEnableHint': [
      '豆包客户端运行时生效',
      '豆包客戶端執行時生效',
      'Works while the Doubao desktop app is running',
      '豆包デスクトップアプリの起動中に有効',
    ],
    'settings.doubaoShortcut': ['语音快捷键', '語音快捷鍵', 'Voice shortcut', '音声ショートカット'],
    'settings.doubaoMode': ['触发方式', '觸發方式', 'Trigger', '起動方法'],
    'settings.doubaoModeHold': ['按住说话', '按住說話', 'Hold to talk', '長押しで話す'],
    'settings.doubaoModeTap': ['按一下', '按一下', 'Press once', '一度押す'],
    'settings.doubaoHold': ['长按时长', '長按時長', 'Hold time', '長押し時間'],
    'settings.doubaoFocus': ['先切换到豆包', '先切換到豆包', 'Focus Doubao first', '先に豆包へ切り替え'],
    'settings.doubaoTest': ['测试', '測試', 'Test', 'テスト'],
    'settings.doubaoHint': [
      '确认豆包语音快捷键后，在上方录制',
      '確認豆包語音快捷鍵後，在上方錄製',
      "Confirm Doubao's voice shortcut, then record above",
      '豆包の音声ショートカットを確認して上で記録',
    ],
    'settings.doubaoRecording': ['按下组合键…', '按下組合鍵…', 'Press keys…', 'キーを押してください…'],
    'settings.doubaoReserved': [
      '该快捷键与灵动岛冲突',
      '該快捷鍵與靈動島衝突',
      'That shortcut is used by CitrusTerm Island',
      'このショートカットは競合します',
    ],
    'settings.doubaoNeedModifier': [
      '请包含 Ctrl、Alt 或 Shift',
      '請包含 Ctrl、Alt 或 Shift',
      'Include Ctrl, Alt, or Shift',
      'Ctrl、Alt、Shift のいずれかを含めてください',
    ],
    'settings.doubaoRunning': ['豆包运行中', '豆包執行中', 'Doubao is running', '豆包起動中'],
    'settings.doubaoNotRunning': ['豆包未运行', '豆包未執行', 'Doubao is not running', '豆包は起動していません'],
    'settings.doubaoChecking': ['检测中…', '檢測中…', 'Checking…', '確認中…'],
    'settings.doubaoUnsupported': ['仅 Windows 可用', '僅 Windows 可用', 'Windows only', 'Windows のみ'],
    'settings.doubaoTesting': ['发送中…', '傳送中…', 'Sending…', '送信中…'],
    'settings.doubaoTestOk': [
      '已发送语音快捷键',
      '已傳送語音快捷鍵',
      'Voice shortcut sent',
      '音声ショートカットを送信しました',
    ],
    'settings.doubaoTestFail': ['测试失败', '測試失敗', 'Test failed', 'テストに失敗しました'],

    'voice.holdHint': ['继续按住…', '繼續按住…', 'Keep holding…', 'そのまま長押し…'],
    'voice.listening': [
      '正在说话…松开结束',
      '正在說話…放開結束',
      'Listening… release to stop',
      '話してください…離すと終了',
    ],
    'voice.tapSent': ['已发送，请说话', '已傳送，請說話', 'Sent, start speaking', '送信しました。話してください'],
    'voice.done': ['已结束', '已結束', 'Done', '終了'],
    'voice.errorNotRunning': ['豆包未运行', '豆包未執行', 'Doubao is not running', '豆包が起動していません'],
    'voice.errorShortcut': [
      '快捷键无效，请在设置中重新录制',
      '快捷鍵無效，請在設定中重新錄製',
      'Invalid shortcut; record it again in Settings',
      '無効なショートカットです。設定で再記録してください',
    ],
    'voice.errorReserved': [
      '快捷键与灵动岛冲突',
      '快捷鍵與靈動島衝突',
      'Shortcut conflicts with CitrusTerm Island',
      'ショートカットが競合しています',
    ],
    'voice.errorDisabled': ['豆包语音未开启', '豆包語音未開啟', 'Doubao voice is disabled', '豆包音声が無効です'],
    'voice.errorUnsupported': ['仅支持 Windows', '僅支援 Windows', 'Windows only', 'Windows のみ'],
    'voice.errorFocus': ['无法切换到豆包', '無法切換到豆包', 'Could not focus Doubao', '豆包に切り替えられません'],
    'voice.errorSend': [
      '快捷键发送失败',
      '快捷鍵傳送失敗',
      'Could not send shortcut',
      'ショートカットを送信できません',
    ],
    'voice.errorGeneric': ['语音唤醒失败', '語音喚醒失敗', 'Voice trigger failed', '音声起動に失敗しました'],

    'toast.saved': ['已保存', '已儲存', 'Saved', '保存しました'],

    'firstRun.message': ['选择界面语言', '選擇介面語言', 'Choose your language', '表示言語を選択'],
    'firstRun.detail': [
      '之后可以在设置中随时更改。',
      '之後可以在設定中隨時變更。',
      'You can change this later in Settings.',
      'あとから設定で変更できます。',
    ],
    'firstRun.system': ['跟随系统', '跟隨系統', 'Use system language', 'システム言語を使用'],

    'preview.note': [
      '浏览器预览模式 · 在桌面应用中运行可连接真实媒体与系统状态',
      '瀏覽器預覽模式 · 在桌面應用程式中執行可連接真實媒體與系統狀態',
      'Browser preview · Run the desktop app for real media and system stats',
      'ブラウザプレビュー · デスクトップアプリでは実際のメディアとシステム情報に接続します',
    ],

    'seed.title': ['欢迎使用灵动岛', '歡迎使用靈動島', 'Welcome to CitrusTerm Island', 'ダイナミックアイランドへようこそ'],
    'seed.body': [
      '这里可以随手记下想法、会议要点或灵感。\n\n· 点击右上角 + 新建便签\n· 内容会自动保存到本机\n· Ctrl + S 可立即保存\n\n待办、剪贴板、应用搜索、歌词、专注计时都在顶部图标里。',
      '這裡可以隨手記下想法、會議要點或靈感。\n\n· 點擊右上角 + 新增便籤\n· 內容會自動儲存到本機\n· Ctrl + S 可立即儲存\n\n待辦、剪貼簿、應用程式搜尋、歌詞、專注計時都在頂部圖示裡。',
      'Jot down ideas, meeting notes, or inspiration here.\n\n· Click + in the top right to add a note\n· Everything is saved locally\n· Press Ctrl + S to save immediately\n\nTodos, clipboard, app search, lyrics, and focus timer are in the top icons.',
      'アイデアや会議メモ、ひらめきをここに残せます。\n\n· 右上の + からメモを追加\n· 内容は自動的にローカル保存\n· Ctrl + S で今すぐ保存\n\nTo-Do、クリップボード、アプリ検索、歌詞、集中タイマーは上部のアイコンから。',
    ],

    'time.justNow': ['刚刚', '剛剛', 'Just now', 'たった今'],

    'duration.daysHours': ['{d}天{h}时', '{d}天{h}時', '{d}d {h}h', '{d}日{h}時間'],
    'duration.hoursMinutes': ['{h}时{m}分', '{h}時{m}分', '{h}h {m}m', '{h}時間{m}分'],
    'duration.minutes': ['{m}分', '{m}分', '{m}m', '{m}分'],

    'tray.hide': ['隐藏灵动岛', '隱藏靈動島', 'Hide CitrusTerm Island', 'ダイナミックアイランドを隠す'],
    'tray.show': ['显示灵动岛', '顯示靈動島', 'Show CitrusTerm Island', 'ダイナミックアイランドを表示'],
    'tray.notes': ['便签与待办', '便籤與待辦', 'Notes & To-Do', 'メモと To-Do'],
    'tray.center': ['重新居中', '重新置中', 'Recenter', '中央に戻す'],
    'tray.dataFolder': ['打开数据文件夹', '開啟資料資料夾', 'Open data folder', 'データフォルダーを開く'],
    'tray.autoStart': ['开机自动启动', '開機自動啟動', 'Launch at login', 'サインイン時に自動起動'],
    'tray.devTools': ['开发者工具', '開發者工具', 'Developer tools', '開発者ツール'],
    'tray.reload': ['重新加载界面', '重新載入介面', 'Reload interface', '画面を再読み込み'],
    'tray.quit': ['退出', '結束', 'Quit', '終了'],
    'tray.tooltip': ['灵动岛', '靈動島', 'CitrusTerm Island', 'ダイナミックアイランド'],

    'notify.batteryFullTitle': ['电量已充至 80%', '電量已充至 80%', 'Battery at 80%', 'バッテリーが 80% に達しました'],
    'notify.batteryFullBody': ['可以考虑拔掉电源，保护电池健康', '可以考慮拔掉電源，保護電池健康', 'You can unplug the charger to protect battery health', 'バッテリー保護のため充電器を抜いてもよいでしょう'],
    'notify.batteryLowTitle': ['电量偏低', '電量偏低', 'Battery low', 'バッテリー残量が少なくなっています'],
    'notify.batteryLowBody': ['当前电量 {percent}%，记得及时充电', '目前電量 {percent}%，記得及時充電', 'Battery is at {percent}%. Charge soon.', '残量 {percent}%。早めに充電してください。'],

    'mock.note1Title': ['本周要推进的事', '本週要推進的事', 'This week', '今週の予定'],
    'mock.note1Body': [
      '1. 完成灵动岛 1.1 的界面调整\n2. 整理设计稿，发给团队确认\n3. 周四下午项目复盘\n\n记得把演示用的截图更新一下。',
      '1. 完成靈動島 1.1 的介面調整\n2. 整理設計稿，發給團隊確認\n3. 週四下午專案回顧\n\n記得把示範用的截圖更新一下。',
      '1. Finish the CitrusTerm Island 1.1 UI pass\n2. Send design drafts to the team\n3. Project review Thursday afternoon\n\nRemember to refresh the demo screenshots.',
      '1. ダイナミックアイランド 1.1 の UI 調整を完了\n2. デザイン案をチームに共有\n3. 木曜午後にプロジェクト振り返り\n\nデモ用スクリーンショットの更新も忘れずに。',
    ],
    'mock.note2Title': ['想法速记', '想法速記', 'Quick ideas', 'アイデアメモ'],
    'mock.note2Body': [
      '灵动岛可以再加一个「番茄钟」页面，专注时顶部直接显示倒计时。\n\n还可以接歌词、系统音量、网速监控。',
      '靈動島可以再加一個「番茄鐘」頁面，專注時頂部直接顯示倒數計時。\n\n還可以接歌詞、系統音量、網路速度監控。',
      'Maybe add a Pomodoro page to the Island, with the countdown right in the top pill.\n\nLyrics, system volume, and network speed could all live here too.',
      'ポモドーロページを追加して、集中中の残り時間を上部のピルに表示できそうです。\n\n歌詞、システム音量、ネットワーク速度もここにまとめられます。',
    ],
    'mock.note3Title': ['购物清单', '購物清單', 'Shopping list', '買い物リスト'],
    'mock.note3Body': ['咖啡豆、燕麦奶、洗衣液、键盘清洁刷。', '咖啡豆、燕麥奶、洗衣精、鍵盤清潔刷。', 'Coffee beans, oat milk, laundry detergent, keyboard cleaning brush.', 'コーヒー豆、オーツミルク、洗濯洗剤、キーボードクリーナー。'],
    'mock.todo1': ['回复客户邮件，确认下周排期', '回覆客戶郵件，確認下週排程', 'Reply to the client and confirm next week schedule', '顧客にメールを返信し、来週の予定を確認'],
    'mock.todo2': ['整理灵动岛 1.1 的功能清单', '整理靈動島 1.1 的功能清單', 'Finalize the CitrusTerm Island 1.1 feature list', 'ダイナミックアイランド 1.1 の機能一覧を整理'],
    'mock.todo3': ['下午三点和设计师同步界面细节', '下午三點和設計師同步介面細節', 'Sync UI details with the designer at 3 PM', '15 時にデザイナーと UI の詳細を共有'],
    'mock.todo4': ['备份本周的项目文件', '備份本週的專案檔案', 'Back up this week project files', '今週のプロジェクトファイルをバックアップ'],
    'mock.clip2': [
      '灵动岛 v1.1 需求：便签、待办、剪贴板、应用搜索、歌词、番茄钟。',
      '靈動島 v1.1 需求：便籤、待辦、剪貼簿、應用程式搜尋、歌詞、番茄鐘。',
      'CitrusTerm Island v1.1: notes, todos, clipboard, app search, lyrics, Pomodoro.',
      'ダイナミックアイランド v1.1：メモ、To-Do、クリップボード、アプリ検索、歌詞、ポモドーロ。',
    ],
    'mock.calculator': ['计算器', '計算機', 'Calculator', '電卓'],
    'mock.notepad': ['记事本', '記事本', 'Notepad', 'メモ帳'],
  };

  function normalize(code) {
    const raw = String(code || '').replace(/_/g, '-').toLowerCase();
    if (!raw) return 'zh-CN';
    if (raw.startsWith('zh')) return /(tw|hk|mo|hant)/.test(raw) ? 'zh-TW' : 'zh-CN';
    if (raw.startsWith('ja')) return 'ja';
    if (raw.startsWith('en')) return 'en';
    return 'en';
  }

  function hasLanguage(code) {
    return LANG_CODES.includes(code);
  }

  function translate(lang, key, vars) {
    const code = normalize(lang);
    const index = Math.max(0, LANG_CODES.indexOf(code));
    const row = STRINGS[key];
    let text = row ? row[index] || row[0] || key : key;
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, (match, name) =>
        vars[name] === undefined || vars[name] === null ? match : String(vars[name])
      );
    }
    return text;
  }

  /* Reverse map used to localize static HTML without editing every label. */
  const ZH_TO_KEY = new Map();
  for (const [key, row] of Object.entries(STRINGS)) {
    const text = row[0];
    if (text && !ZH_TO_KEY.has(text)) ZH_TO_KEY.set(text, key);
  }

  return { LANGUAGES, LANG_CODES, STRINGS, normalize, hasLanguage, translate, ZH_TO_KEY };
});

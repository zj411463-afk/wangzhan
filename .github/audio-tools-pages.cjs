// 7-locale copy for Sound Test, Song Key Finder, and Song BPM Finder
// Follows SEO.md safety and honesty guidelines: no medical/water-repair claims,
// explicit estimates & confidence for Key/BPM, local browser processing.

const navLabels = {
  zh: { cutter: "音频剪切", splitter: "MP3 分段", reverser: "音频倒放", soundtest: "声音测试", keyfinder: "歌曲测调", bpmfinder: "BPM 测速" },
  en: { cutter: "Audio Cutter", splitter: "MP3 Splitter", reverser: "Audio Reverser", soundtest: "Sound Test", keyfinder: "Key Finder", bpmfinder: "BPM Finder" },
  ja: { cutter: "音声カット", splitter: "MP3分割", reverser: "逆再生", soundtest: "サウンドテスト", keyfinder: "キー判定", bpmfinder: "BPM測定" },
  ko: { cutter: "오디오 자르기", splitter: "MP3 분할", reverser: "역재생", soundtest: "사운드 테스트", keyfinder: "키 찾기", bpmfinder: "BPM 측정" },
  fr: { cutter: "Découpe audio", splitter: "Diviser MP3", reverser: "Inverser audio", soundtest: "Test audio", keyfinder: "Tonalité", bpmfinder: "BPM" },
  de: { cutter: "Audio schneiden", splitter: "MP3 Splitter", reverser: "Audio umkehren", soundtest: "Soundtest", keyfinder: "Tonart", bpmfinder: "BPM" },
  es: { cutter: "Cortar audio", splitter: "Dividir MP3", reverser: "Invertir audio", soundtest: "Prueba de sonido", keyfinder: "Tonalidad", bpmfinder: "BPM" }
};

const commonUi = {
  zh: {
    privacy: "浏览器本地运行", noSignup: "免登录免费", language: "语言", theme: "切换明暗主题",
    how: "使用方法", related: "相关音频工具", nextStep: "下一步常用工具：",
    choose: "选择本地音频文件", drop: "拖放 MP3 / WAV / M4A / OGG / FLAC 到此处，或点击选择（建议 60 MB 以内）",
    analyzing: "正在浏览器本地解码并分析...", decodeError: "无法解码该音频文件，请尝试标准未加密的 MP3 或 WAV。",
    tooLarge: "文件超过 60 MB，请选择较小的音频文件。",
    conf_high: "置信度较高", conf_medium: "置信度中等", conf_low: "置信度较低（建议对照备选结果）",
    camelotLabel: "Camelot 混音码", tapsLabel: "次敲击", tapKeepGoing: "请按节奏继续敲击...",
    tapHint: "点击按钮或按键盘空格键跟着节奏敲击", metroStart: "播放节拍参考音", metroStop: "停止节拍音",
    ready: "已就绪，点击任意测试项开始。", stopped: "已停止播放。", stoppedHidden: "页面切到后台，已自动停止声音输出。",
    playingLeft: "正在播放左声道测试音...", playingRight: "正在播放右声道测试音...",
    playingTone: "正在播放纯音", playingSync: "音画同步参考脉冲运行中，观察色块闪烁与滴声是否对齐。", center: "居中",
    batchTitle: "批量分析队列", addMore: "+ 添加更多音频", exportCsv: "导出 CSV", copyResult: "复制结果", copied: "已复制到剪贴板。",
    autoCheck: "▶ 一键自动体检", autoDone: "自动体检已完成。", camelotWheelTitle: "Camelot 混音兼容罗盘", compatLabel: "兼容混音调性：",
    syncOffsetLabel: "音画偏移校准", msPerBeatLabel: "节拍间隔"
  },
  en: {
    privacy: "Runs in your browser", noSignup: "No sign-up", language: "Language", theme: "Toggle light or dark theme",
    how: "How to use", related: "Related audio tools", nextStep: "Next step:",
    choose: "Choose local audio file", drop: "Drop an MP3, WAV, M4A, OGG, or FLAC file here, or click to select (up to 60 MB)",
    analyzing: "Decoding and analyzing locally in your browser...", decodeError: "Could not decode this file. Try a standard unencrypted MP3 or WAV.",
    tooLarge: "File is over 60 MB. Please choose a smaller audio file.",
    conf_high: "High confidence", conf_medium: "Moderate confidence", conf_low: "Low confidence — check alternatives",
    camelotLabel: "Camelot", tapsLabel: "taps", tapKeepGoing: "Keep tapping steadily on the beat...",
    tapHint: "Click the pad or press Spacebar in time with the music.", metroStart: "Play beat click", metroStop: "Stop beat click",
    ready: "Ready. Choose a test below to start at low volume.", stopped: "Audio stopped.", stoppedHidden: "Audio stopped automatically because the tab was hidden.",
    playingLeft: "Playing test tone on the LEFT channel.", playingRight: "Playing test tone on the RIGHT channel.",
    playingTone: "Playing sine tone", playingSync: "Audio-visual pulse running. Watch the bar and listen for alignment.", center: "Center",
    batchTitle: "Batch queue", addMore: "+ Add tracks", exportCsv: "Export CSV", copyResult: "Copy result", copied: "Result copied to clipboard.",
    autoCheck: "▶ Quick Auto Check", autoDone: "Quick check finished.", camelotWheelTitle: "Camelot Harmonic Wheel", compatLabel: "Compatible keys:",
    syncOffsetLabel: "Sync offset", msPerBeatLabel: "Beat interval"
  },
  ja: {
    privacy: "ブラウザ内でローカル処理", noSignup: "登録不要・無料", language: "言語", theme: "ライト/ダーク切替",
    how: "使い方", related: "関連オーディオツール", nextStep: "次のステップ：",
    choose: "音声ファイルを選択", drop: "MP3 / WAV / M4A / OGG / FLAC をドロップ、またはクリック（最大 60 MB）",
    analyzing: "ブラウザ内でデコード・解析しています...", decodeError: "デコードできませんでした。未暗号化の MP3 または WAV をお試しください。",
    tooLarge: "ファイルが 60 MB を超えています。",
    conf_high: "信頼度：高", conf_medium: "信頼度：中", conf_low: "信頼度：低（候補も確認してください）",
    camelotLabel: "Camelot", tapsLabel: "回タップ", tapKeepGoing: "リズムに合わせてタップを続けてください...",
    tapHint: "ボタンまたはスペースキーをビートに合わせて押してください。", metroStart: "クリック音を再生", metroStop: "クリック音を停止",
    ready: "準備完了。低音量からテストを開始できます。", stopped: "再生を停止しました。", stoppedHidden: "タブが非表示になったため自動停止しました。",
    playingLeft: "左チャンネルのテスト音を再生中...", playingRight: "右チャンネルのテスト音を再生中...",
    playingTone: "サイン波を再生中", playingSync: "音と光の同期チェックを実行中です。", center: "中央",
    batchTitle: "一括解析キュー", addMore: "+ 曲を追加", exportCsv: "CSV 出力", copyResult: "結果をコピー", copied: "コピーしました。",
    autoCheck: "▶ 自動クイック診断", autoDone: "自動診断が完了しました。", camelotWheelTitle: "Camelot 調和ホイール", compatLabel: "相性の良いキー：",
    syncOffsetLabel: "同期オフセット", msPerBeatLabel: "ビート間隔"
  },
  ko: {
    privacy: "브라우저 로컬 처리", noSignup: "가입 없이 무료", language: "언어", theme: "라이트/다크 전환",
    how: "사용 방법", related: "관련 오디오 도구", nextStep: "다음 작업:",
    choose: "로컬 오디오 파일 선택", drop: "MP3 / WAV / M4A / OGG / FLAC 파일을 끌어다 놓거나 클릭하세요 (최대 60 MB)",
    analyzing: "브라우저에서 로컬 디코딩 및 분석 중...", decodeError: "파일을 디코딩할 수 없습니다. 암호화되지 않은 MP3 또는 WAV를 시도하세요.",
    tooLarge: "파일 크기가 60 MB를 초과합니다.",
    conf_high: "신뢰도 높음", conf_medium: "신뢰도 보통", conf_low: "신뢰도 낮음 — 대안 확인 권장",
    camelotLabel: "Camelot", tapsLabel: "회 탭", tapKeepGoing: "박자에 맞춰 계속 탭하세요...",
    tapHint: "버튼을 클릭하거나 스페이스바를 리듬에 맞춰 누르세요.", metroStart: "박자 클릭 재생", metroStop: "박자 클릭 정지",
    ready: "준비됨. 낮은 볼륨에서 테스트를 시작하세요.", stopped: "재생이 중지되었습니다.", stoppedHidden: "탭이 백그라운드로 이동해 자동으로 중지되었습니다.",
    playingLeft: "왼쪽(L) 채널 테스트음 재생 중...", playingRight: "오른쪽(R) 채널 테스트음 재생 중...",
    playingTone: "사인파 재생 중", playingSync: "오디오-비주얼 동기화 펄스 실행 중입니다.", center: "중앙",
    batchTitle: "일괄 분석 대기열", addMore: "+ 트랙 추가", exportCsv: "CSV 내보내기", copyResult: "결과 복사", copied: "클립보드에 복사되었습니다.",
    autoCheck: "▶ 빠른 자동 점검", autoDone: "자동 점검이 완료되었습니다.", camelotWheelTitle: "Camelot 믹싱 휠", compatLabel: "호환 키:",
    syncOffsetLabel: "싱크 오프셋", msPerBeatLabel: "박자 간격"
  },
  fr: {
    privacy: "Traitement local", noSignup: "Gratuit sans compte", language: "Langue", theme: "Changer le thème",
    how: "Comment utiliser", related: "Autres outils audio", nextStep: "Étape suivante :",
    choose: "Choisir un fichier audio", drop: "Déposez un fichier MP3, WAV, M4A, OGG ou FLAC ici (60 Mo max)",
    analyzing: "Décodage et analyse en local...", decodeError: "Impossible de décoder ce fichier. Essayez un MP3 ou WAV non protégé.",
    tooLarge: "Le fichier dépasse 60 Mo.",
    conf_high: "Confiance élevée", conf_medium: "Confiance moyenne", conf_low: "Confiance faible — vérifiez les alternatives",
    camelotLabel: "Camelot", tapsLabel: "taps", tapKeepGoing: "Continuez à taper en rythme...",
    tapHint: "Cliquez sur le bouton ou appuyez sur Espace en rythme.", metroStart: "Écouter le métronome", metroStop: "Arrêter le métronome",
    ready: "Prêt. Démarrez un test à faible volume.", stopped: "Son arrêté.", stoppedHidden: "Son arrêté automatiquement (onglet masqué).",
    playingLeft: "Lecture sur le canal GAUCHE.", playingRight: "Lecture sur le canal DROIT.",
    playingTone: "Lecture de la fréquence", playingSync: "Impulsion audio-visuelle active.", center: "Centre",
    batchTitle: "File d'analyse", addMore: "+ Ajouter", exportCsv: "Exporter CSV", copyResult: "Copier", copied: "Résultat copié.",
    autoCheck: "▶ Test auto rapide", autoDone: "Test automatique terminé.", camelotWheelTitle: "Roue Camelot", compatLabel: "Tonalités compatibles :",
    syncOffsetLabel: "Décalage synchro", msPerBeatLabel: "Intervalle"
  },
  de: {
    privacy: "Lokal im Browser", noSignup: "Kostenlos ohne Konto", language: "Sprache", theme: "Design wechseln",
    how: "So funktioniert es", related: "Weitere Audio-Tools", nextStep: "Nächster Schritt:",
    choose: "Audiodatei wählen", drop: "MP3, WAV, M4A, OGG oder FLAC hier ablegen (max. 60 MB)",
    analyzing: "Lokale Dekodierung und Analyse...", decodeError: "Datei konnte nicht dekodiert werden. Bitte ungeschützte MP3- oder WAV-Datei nutzen.",
    tooLarge: "Datei ist größer als 60 MB.",
    conf_high: "Hohe Sicherheit", conf_medium: "Mittlere Sicherheit", conf_low: "Geringe Sicherheit — Alternativen prüfen",
    camelotLabel: "Camelot", tapsLabel: "Taps", tapKeepGoing: "Weiter im Takt tippen...",
    tapHint: "Schaltfläche klicken oder Leertaste im Takt drücken.", metroStart: "Klick abspielen", metroStop: "Klick stoppen",
    ready: "Bereit. Test mit niedriger Lautstärke starten.", stopped: "Ton gestoppt.", stoppedHidden: "Ton automatisch gestoppt (Tab im Hintergrund).",
    playingLeft: "Testton auf dem LINKEN Kanal.", playingRight: "Testton auf dem RECHTEN Kanal.",
    playingTone: "Sinuston aktiv", playingSync: "Audio-Video-Referenzimpuls aktiv.", center: "Mitte",
    batchTitle: "Stapel-Warteschlange", addMore: "+ Dateien hinzufügen", exportCsv: "CSV exportieren", copyResult: "Kopieren", copied: "Ergebnis kopiert.",
    autoCheck: "▶ Schnell-Autotest", autoDone: "Schnelltest abgeschlossen.", camelotWheelTitle: "Camelot-Rad", compatLabel: "Kompatible Tonarten:",
    syncOffsetLabel: "Sync-Versatz", msPerBeatLabel: "Beat-Intervall"
  },
  es: {
    privacy: "Procesamiento local", noSignup: "Gratis sin registro", language: "Idioma", theme: "Cambiar tema",
    how: "Cómo usarlo", related: "Otras herramientas de audio", nextStep: "Siguiente paso:",
    choose: "Elegir archivo de audio", drop: "Arrastra un MP3, WAV, M4A, OGG o FLAC aquí (máx. 60 MB)",
    analyzing: "Decodificando y analizando en local...", decodeError: "No se pudo decodificar el archivo. Prueba un MP3 o WAV sin protección.",
    tooLarge: "El archivo supera los 60 MB.",
    conf_high: "Confianza alta", conf_medium: "Confianza media", conf_low: "Confianza baja — revisa alternativas",
    camelotLabel: "Camelot", tapsLabel: "toques", tapKeepGoing: "Sigue marcando el ritmo...",
    tapHint: "Haz clic en el botón o pulsa Espacio al ritmo de la música.", metroStart: "Reproducir pulso", metroStop: "Detener pulso",
    ready: "Listo. Empieza cualquier prueba a volumen bajo.", stopped: "Audio detenido.", stoppedHidden: "Audio detenido automáticamente al ocultar la pestaña.",
    playingLeft: "Reproduciendo canal IZQUIERDO.", playingRight: "Reproduciendo canal DERECHO.",
    playingTone: "Reproduciendo tono puro", playingSync: "Pulso audiovisual de referencia activo.", center: "Centro",
    batchTitle: "Cola de análisis", addMore: "+ Añadir pistas", exportCsv: "Exportar CSV", copyResult: "Copiar", copied: "Resultado copiado.",
    autoCheck: "▶ Prueba rápida auto", autoDone: "Prueba automática finalizada.", camelotWheelTitle: "Rueda Camelot", compatLabel: "Tonalidades compatibles:",
    syncOffsetLabel: "Desfase de sincronía", msPerBeatLabel: "Intervalo"
  }
};

const soundtest = {
  zh: {
    seoTitle: "在线声音测试｜左右声道、耳机扬声器与音画同步检测",
    title: "在线声音测试（Sound Test）",
    description: "免费在线测试耳机和扬声器的左右声道、立体声平衡、20Hz–16kHz 频率响应与音画同步参考。默认低音量起步，切后台自动静音。",
    intro: "快速检查耳机、音箱或蓝牙设备的左右声道是否正确、有无偏音，以及不同频段与音画同步表现。默认以 25% 低音量安全起步，点击后才会发声。",
    badge3: "默认低音量 · 切页自动停止",
    ui: {
      volLabel: "安全主音量", stopAll: "立即停止所有声音",
      lrTitle: "1. 左右声道与立体声测试", lrDesc: "分别向左侧和右侧发送柔和纯音，确认耳机没有戴反或单边无声。",
      leftBtn: "测试左声道 (L)", rightBtn: "测试右声道 (R)", stereoBtn: "左右交替循环", balLabel: "立体声平衡",
      freqTitle: "2. 频率与低音/高频响应", freqDesc: "测试扬声器在低频、人声中频和高频下的清晰度与杂音。高频已自动限幅保护听力。",
      freqLabel: "目标频率", playTone: "播放 / 停止纯音",
      syncTitle: "3. 音画同步延迟参考", syncDesc: "每秒发出一次短促滴声并同步闪烁色块，用于直观观察蓝牙耳机或外接音箱是否存在明显延迟。",
      syncBtn: "开始 / 停止同步脉冲", syncBox: "观察此处闪烁与滴声是否同步"
    },
    steps: [
      "先把系统音量调到舒适水平，页面默认从 25% 安全音量开始。",
      "点击“测试左声道 (L)”和“测试右声道 (R)”，确认耳机或音箱方向和响度一致。",
      "按需滑动频率条或开启音画同步脉冲，排查杂音、低音缺失或蓝牙延迟；随时点击停止或切换标签页会自动静音。"
    ],
    sections: [
      ["什么时候需要做在线声音测试", "刚买新耳机、更换音频线、切换蓝牙设备，或剪辑/游戏感觉声场偏移时，直接用浏览器测试左右声道与频率响应，无需安装任何软件。"],
      ["安全与使用边界说明", "本工具使用浏览器 Web Audio API 本地合成声音，不会采集麦克风。高频段已做柔和衰减，但仍建议保持适中音量。浏览器内的频率与音画脉冲仅供设备排查参考，不能替代医疗听力检测，也无法精确测量硬件级端到端毫秒延迟。"]
    ],
    faqs: [
      ["点开页面会自动放出很大声音吗？", "不会。所有声音都必须由你主动点击按钮才会播放，且默认初始音量为 25%，切换浏览器标签页时会自动停止。"],
      ["为什么右声道响的时候两边都能听到？", "请检查手机或电脑系统是否开启了“单声道音频（Mono Audio）”辅助功能，或耳机插头是否未完全插紧。"],
      ["这个频率测试能用来给进水手机排水吗？", "不能保证。声波振动无法替代专业干燥处理，本工具仅用于检查扬声器与耳机发声是否正常，请勿将其当作进水维修方案。"]
    ]
  },
  en: {
    seoTitle: "Online Sound Test — Left/Right Speaker, Frequency & Audio Sync Check",
    title: "Online Sound Test",
    description: "Free browser sound test for headphones and speakers: check left/right stereo channels, balance, frequency response, and audio-visual sync at safe low volume.",
    intro: "Check left and right stereo channels, test bass and treble response, and spot obvious Bluetooth audio lag directly in your browser. Starts at a safe 25% volume and stops automatically if you switch tabs.",
    badge3: "Low-volume start · Auto-mute on tab hide",
    ui: {
      volLabel: "Safe master volume", stopAll: "Stop all audio",
      lrTitle: "1. Left / Right Stereo Channel Test", lrDesc: "Send a gentle tone to the left or right ear separately to verify wiring, orientation, and balance.",
      leftBtn: "Test Left (L)", rightBtn: "Test Right (R)", stereoBtn: "Alternate L / R", balLabel: "Stereo balance",
      freqTitle: "2. Frequency & Tone Response", freqDesc: "Sweep across bass, vocal mid-range, and treble to spot distortion or rattle. High frequencies are attenuated for ear comfort.",
      freqLabel: "Frequency", playTone: "Play / Stop tone",
      syncTitle: "3. Audio-Visual Sync Reference", syncDesc: "Emits a short click every second alongside a visual flash so you can judge obvious Bluetooth or speaker delay.",
      syncBtn: "Start / Stop sync pulse", syncBox: "Watch flash & listen for click"
    },
    steps: [
      "Keep your device volume moderate; this page starts at a 25% safe master level.",
      "Click Test Left (L) and Test Right (R) to verify stereo direction and channel balance.",
      "Use the frequency presets or sync pulse to check clarity and obvious delay. Switching tabs stops audio automatically."
    ],
    sections: [
      ["When to run a browser sound test", "Use this quick speaker and headphone check after pairing Bluetooth earbuds, plugging in an audio interface, or troubleshooting missing channels before a call, game, or editing session."],
      ["Honest limits and hearing safety", "Tones are synthesized locally via the Web Audio API with no microphone access. High frequencies are softly attenuated, and audio stops when the tab is hidden. A browser check is for quick hardware troubleshooting—it does not replace a clinical hearing test, cannot certify exact millisecond hardware latency, and is not marketed as water-damage repair."]
    ],
    faqs: [
      ["Will this page play loud audio automatically?", "No. Nothing plays until you click a test button, the master slider defaults to 25%, and playback stops automatically if you hide or switch the tab."],
      ["Why do I hear the Left test in both ears?", "Check whether Mono Audio is turned on in your OS accessibility settings, or whether a 3.5mm jack is only partially inserted."],
      ["Can the audio-visual pulse measure exact Bluetooth latency in milliseconds?", "No. It provides a quick visual reference for noticeable lip-sync lag, not a calibrated end-to-end hardware latency measurement."]
    ]
  },
  ja: {
    seoTitle: "オンライン サウンドテスト｜左右ステレオ・周波数・音ズレ確認",
    title: "オンライン サウンドテスト",
    description: "ヘッドホンやスピーカーの左右チャンネル、周波数応答、音ズレの目安をブラウザで安全に確認。初期音量25%・タブ非表示で自動停止。",
    intro: "イヤホンやスピーカーの左右バランス、低音〜高音の鳴り方、Bluetooth の明らかな音ズレをブラウザだけで確認できます。安全な低音量（25%）から開始し、タブを離れると自動停止します。",
    badge3: "低音量スタート・タブ切替で自動停止",
    ui: {
      volLabel: "安全マスター音量", stopAll: "すべての音を停止",
      lrTitle: "1. 左右ステレオチャンネル確認", lrDesc: "左（L）と右（R）を個別に鳴らし、装着向きや片耳の断線を確認します。",
      leftBtn: "左をテスト (L)", rightBtn: "右をテスト (R)", stereoBtn: "左右を交互に再生", balLabel: "左右バランス",
      freqTitle: "2. 周波数・音域テスト", freqDesc: "低音・中音・高音のサイン波で音割れやこもりを確認します。高音は自動で抑えています。",
      freqLabel: "周波数", playTone: "トーン再生 / 停止",
      syncTitle: "3. 音と映像の同期チェック", syncDesc: "1秒ごとに光と短いクリック音を出し、Bluetooth などの大きな遅延を目安確認します。",
      syncBtn: "同期パルス開始 / 停止", syncBox: "点滅と音のタイミングを確認"
    },
    steps: [
      "端末の音量を控えめに設定します（ページ初期音量は25%です）。",
      "「左をテスト (L)」「右をテスト (R)」を押し、左右の定位を確認します。",
      "周波数プリセットや同期パルスで音質や遅延を確認します。タブを隠すと自動で停止します。"
    ],
    sections: [
      ["サウンドテストが役立つ場面", "新しいイヤホンやスピーカーの接続確認、会議前やゲーム前の片耳チェック、ケーブル接触不良の切り分けに便利です。"],
      ["安全上の注意とテストの限界", "Web Audio API でローカル生成するためマイク権限は不要です。ブラウザ上の簡易確認であり、医療用の聴力検査や厳密なミリ秒遅延測定、水抜き修理の代わりにはなりません。"]
    ],
    faqs: [
      ["ページを開いた瞬間に音が出ますか？", "いいえ。ボタンを押すまで無音で、初期音量も25%に制限されています。"],
      ["左テストが両耳から聞こえるのはなぜですか？", "OS のアクセシビリティ設定で「モノラルオーディオ」が有効になっていないか確認してください。"],
      ["正確な Bluetooth 遅延をミリ秒単位で測れますか？", "いいえ。映像と音のズレを体感で確認するための参考ツールです。"]
    ]
  },
  ko: {
    seoTitle: "온라인 사운드 테스트｜좌우 스테레오·주파수·오디오 싱크 확인",
    title: "온라인 사운드 테스트",
    description: "이어폰과 스피커의 좌우 채널, 스테레오 밸런스, 주파수 응답, 오디오 싱크를 브라우저에서 안전하게 확인하세요. 기본 25% 저볼륨 시작.",
    intro: "헤드폰이나 스피커의 좌우 방향, 저음/고음 출력, 블루투스 싱크 밀림을 브라우저에서 바로 점검할 수 있습니다. 기본 25% 낮은 볼륨으로 시작하며 탭을 벗어나면 자동 정지됩니다.",
    badge3: "저볼륨 시작 · 탭 전환 시 자동 정지",
    ui: {
      volLabel: "안전 마스터 볼륨", stopAll: "모든 소리 정지",
      lrTitle: "1. 좌/우 스테레오 채널 테스트", lrDesc: "왼쪽(L)과 오른쪽(R)에 각각 부드러운 톤을 재생해 단선이나 좌우 반전을 확인합니다.",
      leftBtn: "왼쪽 테스트 (L)", rightBtn: "오른쪽 테스트 (R)", stereoBtn: "좌/우 번갈아 재생", balLabel: "스테레오 밸런스",
      freqTitle: "2. 주파수 응답 테스트", freqDesc: "저음, 중음, 고음 대역의 잡음이나 울림을 점검합니다. 고주파는 청력 보호를 위해 완만하게 감쇠됩니다.",
      freqLabel: "주파수", playTone: "톤 재생 / 정지",
      syncTitle: "3. 오디오-비주얼 싱크 참고", syncDesc: "매초 화면 깜빡임과 짧은 클릭음을 함께 내보내 뚜렷한 블루투스 지연을 확인합니다.",
      syncBtn: "싱크 펄스 시작 / 정지", syncBox: "깜빡임과 소리가 맞는지 확인"
    },
    steps: [
      "기기 볼륨을 적당히 맞춥니다(페이지 기본 볼륨은 25%입니다).",
      "왼쪽(L)과 오른쪽(R) 버튼을 눌러 좌우 출력과 밸런스를 확인합니다.",
      "필요 시 주파수나 싱크 펄스를 실행하며, 탭을 숨기면 자동으로 소리가 멈춥니다."
    ],
    sections: [
      ["사운드 테스트 활용 시점", "새 이어폰 연결 직후, 게임/회의 전 한쪽 소리 점검, 오디오 케이블 접촉 확인에 유용합니다."],
      ["안전 및 한계 안내", "Web Audio API로 브라우저에서 직접 소리를 생성하며 마이크를 사용하지 않습니다. 이 도구는 간단한 기기 점검용이며 의학적 청력 검사나 정밀 지연 측정, 방수 배수 수리를 대체하지 않습니다."]
    ],
    faqs: [
      ["페이지를 열면 갑자기 큰 소리가 나나요?", "아니요. 버튼을 누르기 전에는 재생되지 않으며 기본 볼륨은 25%로 제한됩니다."],
      ["왼쪽 테스트가 양쪽에서 들려요.", "OS 손쉬운 사용 설정에서 '모노 오디오'가 켜져 있는지 확인해 보세요."],
      ["정확한 밀리초(ms) 지연을 측정할 수 있나요?", "아니요. 체감 싱크 어긋남을 빠르게 확인하는 참고용 테스트입니다."]
    ]
  },
  fr: {
    seoTitle: "Test de son en ligne — Gauche/Droite, fréquences et synchro audio",
    title: "Test de son en ligne",
    description: "Testez vos écouteurs et haut-parleurs dans le navigateur : canaux gauche/droite, balance stéréo, fréquences et repère de synchro audio à faible volume.",
    intro: "Vérifiez rapidement les canaux gauche et droite, la réponse en fréquences et le décalage Bluetooth dans votre navigateur. Démarre à 25 % de volume et s'arrête dès que l'onglet est masqué.",
    badge3: "Volume bas par défaut · Arrêt auto",
    ui: {
      volLabel: "Volume principal sécurisé", stopAll: "Tout arrêter",
      lrTitle: "1. Test stéréo Gauche / Droite", lrDesc: "Envoyez un signal doux à gauche puis à droite pour vérifier l'orientation et la balance.",
      leftBtn: "Tester Gauche (L)", rightBtn: "Tester Droite (R)", stereoBtn: "Alterner G / D", balLabel: "Balance stéréo",
      freqTitle: "2. Réponse en fréquences", freqDesc: "Explorez graves, médiums et aigus pour repérer les grésillements. Les hautes fréquences sont atténuées.",
      freqLabel: "Fréquence", playTone: "Lire / Arrêter le ton",
      syncTitle: "3. Repère de synchro audio-vidéo", syncDesc: "Émet un clic chaque seconde avec un flash visuel pour repérer un décalage Bluetooth manifeste.",
      syncBtn: "Démarrer / Arrêter le repère", syncBox: "Observez le flash et écoutez le clic"
    },
    steps: [
      "Gardez un volume modéré ; l'outil démarre à 25 % par sécurité.",
      "Cliquez sur Gauche (L) et Droite (R) pour vérifier la stéréo.",
      "Utilisez les fréquences ou le repère de synchro ; changer d'onglet coupe le son automatiquement."
    ],
    sections: [
      ["Quand effectuer un test audio", "Idéal après l'appairage d'écouteurs Bluetooth, le branchement d'un câble jack ou avant une réunion ou un montage audio."],
      ["Limites et sécurité auditive", "Les sons sont synthétisés localement via Web Audio API sans micro. Cet outil sert au diagnostic rapide du matériel et ne remplace ni un bilan auditif médical ni une mesure matérielle calibrée."]
    ],
    faqs: [
      ["Un son démarre-t-il tout seul à l'ouverture ?", "Non. Aucun son n'est joué sans clic, le volume démarre à 25 % et s'arrête si vous changez d'onglet."],
      ["Pourquoi le canal gauche s'entend-il des deux côtés ?", "Vérifiez si l'option Audio Mono est activée dans les réglages d'accessibilité de votre appareil."],
      ["Cela mesure-t-il la latence exacte en millisecondes ?", "Non, il s'agit d'un repère visuel pour détecter un décalage perceptible."]
    ]
  },
  de: {
    seoTitle: "Online Soundtest — Links/Rechts, Frequenzen & Audio-Sync prüfen",
    title: "Online Soundtest",
    description: "Kostenloser Lautsprecher- und Kopfhörertest im Browser: Links/Rechts-Kanäle, Balance, Frequenzgang und Audio-Video-Sync bei niedriger Startlautstärke.",
    intro: "Prüfe Links/Rechts-Kanäle, Bass- und Höhenwiedergabe sowie spürbare Bluetooth-Verzögerungen direkt im Browser. Startet sicher bei 25 % Lautstärke und stoppt beim Tab-Wechsel automatisch.",
    badge3: "Niedrige Startlautstärke · Auto-Stopp",
    ui: {
      volLabel: "Sichere Gesamtlautstärke", stopAll: "Alle Töne stoppen",
      lrTitle: "1. Links / Rechts Stereotest", lrDesc: "Sende einen sanften Ton getrennt an links oder rechts, um Richtung und Balance zu prüfen.",
      leftBtn: "Links testen (L)", rightBtn: "Rechts testen (R)", stereoBtn: "L / R abwechseln", balLabel: "Stereo-Balance",
      freqTitle: "2. Frequenz- & Toncheck", freqDesc: "Prüfe Bässe, Mitten und Höhen auf Verzerrungen. Hohe Frequenzen werden zum Gehörschutz gedämpft.",
      freqLabel: "Frequenz", playTone: "Ton starten / stoppen",
      syncTitle: "3. Audio-Video-Sync-Referenz", syncDesc: "Erzeugt jede Sekunde einen kurzen Klick mit visuellem Impuls, um deutliche Bluetooth-Verzögerungen zu erkennen.",
      syncBtn: "Sync-Impuls starten / stoppen", syncBox: "Blinken und Klick vergleichen"
    },
    steps: [
      "Halte die Gerätelautstärke moderat; diese Seite startet bei 25 %.",
      "Klicke auf Links (L) und Rechts (R), um die Kanäle zu prüfen.",
      "Nutze Frequenzen oder Sync-Impuls; beim Ausblenden des Tabs stoppt der Ton automatisch."
    ],
    sections: [
      ["Wann ein Browser-Soundtest hilft", "Schnellcheck nach dem Koppeln von Bluetooth-Kopfhörern, nach Kabelwechsel oder vor Meetings und Gaming."],
      ["Grenzen und Gehörschutz", "Alle Töne entstehen lokal per Web Audio API ohne Mikrofonzugriff. Dies ist ein schneller Hardware-Check und ersetzt weder einen medizinischen Hörtest noch eine kalibrierte Latenzmessung."]
    ],
    faqs: [
      ["Startet sofort lauter Ton beim Öffnen?", "Nein. Töne starten nur per Klick, beginnen bei 25 % und stoppen automatisch beim Tab-Wechsel."],
      ["Warum höre ich den linken Kanal auf beiden Seiten?", "Prüfe, ob in den Bedienungshilfen deines Systems Mono-Audio aktiviert ist."],
      ["Misst der Sync-Check exakte Millisekunden?", "Nein, er dient als visuelle Referenz für deutlich spürbare Verzögerungen."]
    ]
  },
  es: {
    seoTitle: "Prueba de sonido online — Izquierda/Derecha, frecuencias y sincronía",
    title: "Prueba de sonido online",
    description: "Comprueba auriculares y altavoces en el navegador: canales izquierdo/derecho, balance estéreo, frecuencias y referencia de sincronía a volumen bajo.",
    intro: "Comprueba los canales izquierdo y derecho, graves y agudos, y retrasos evidentes de Bluetooth directamente en tu navegador. Empieza al 25 % de volumen y se detiene al cambiar de pestaña.",
    badge3: "Volumen bajo inicial · Pausa automática",
    ui: {
      volLabel: "Volumen seguro", stopAll: "Detener todo el audio",
      lrTitle: "1. Prueba estéreo Izquierda / Derecha", lrDesc: "Envía un tono suave a cada lado por separado para verificar orientación y balance.",
      leftBtn: "Probar Izquierda (L)", rightBtn: "Probar Derecha (R)", stereoBtn: "Alternar I / D", balLabel: "Balance estéreo",
      freqTitle: "2. Frecuencias y tonos", freqDesc: "Comprueba graves, medios y agudos para detectar distorsión. Los agudos se atenúan automáticamente.",
      freqLabel: "Frecuencia", playTone: "Reproducir / Detener tono",
      syncTitle: "3. Referencia de sincronía audio-vídeo", syncDesc: "Emite un pulso corto cada segundo junto a un destello visual para detectar retraso notable en Bluetooth.",
      syncBtn: "Iniciar / Detener pulso", syncBox: "Observa el destello y escucha el clic"
    },
    steps: [
      "Mantén el volumen del dispositivo moderado; la página inicia al 25 %.",
      "Pulsa Izquierda (L) y Derecha (R) para confirmar los canales.",
      "Usa las frecuencias o el pulso de sincronía; al ocultar la pestaña el audio se detiene solo."
    ],
    sections: [
      ["Cuándo usar una prueba de sonido", "Útil al estrenar auriculares, revisar un cable de audio o comprobar si el Bluetooth tiene retraso antes de editar o jugar."],
      ["Límites honestos y cuidado auditivo", "Los tonos se generan en local con Web Audio API sin acceso al micrófono. Es una comprobación rápida de equipo, no una prueba auditiva médica ni una medición exacta de latencia en milisegundos."]
    ],
    faqs: [
      ["¿Se reproduce sonido fuerte al abrir la página?", "No. Solo suena al pulsar un botón, empieza al 25 % y se detiene al ocultar la pestaña."],
      ["¿Por qué escucho el canal izquierdo en ambos oídos?", "Revisa si el audio mono está activado en los ajustes de accesibilidad de tu dispositivo."],
      ["¿Mide la latencia exacta en milisegundos?", "No; sirve como referencia visual rápida para detectar desfase apreciable."]
    ]
  }
};

const keyfinder = {
  zh: {
    seoTitle: "在线歌曲调性检测（Song Key Finder）｜本地识别大小调与 Camelot 码",
    title: "在线歌曲调性检测（Song Key Finder）",
    description: "浏览器本地分析 MP3、WAV 等音频的音乐调性（大调/小调）、Camelot 混音代码、关系大小调与 12 音高能量分布，不上传文件。",
    intro: "拖入本地音频文件，直接在浏览器内估算歌曲调性（Key）、Camelot 混音轮代码、置信度及参考 BPM。文件不上传服务器，适合 DJ 混音、编曲采样与翻唱定调。",
    badge3: "Camelot 混音码 · 12 音高分布",
    ui: {
      keyLabel: "估算主调（Key）", relLabel: "关系大小调参考", confLabel: "估算置信度", bpmLabel: "同步估算 BPM",
      altsLabel: "其他可能候选调性：", chromaTitle: "12 音高类能量分布（Chromagram）",
      previewLabel: "本地试听原曲"
    },
    steps: [
      "点击或拖放本地 MP3、WAV、M4A、OGG 或 FLAC 文件（不会上传到服务器）。",
      "工具在本地提取 12 音高色度特征并与大小调模板匹配，输出主调和 Camelot 混音码。",
      "若置信度偏低或歌曲有转调，可结合下方关系大小调与候选调性并用播放器耳听复核。"
    ],
    sections: [
      ["为什么同时显示主调、Camelot 码与关系大小调", "C 大调（8B）与 A 小调（8A）共用同一组音阶，算法在主歌和副歌交替时有时会在关系大小调之间摇摆。同时给出 Camelot 码与置信度，能帮助 DJ 和制作人快速判断混音兼容性。"],
      ["估算边界与适用建议", "浏览器本地测调适合有清晰和声与旋律的音乐、采样和伴奏；纯鼓点循环、无调性环境声、严重失真或中途多次转调的曲目置信度会偏低。结果属于算法估算，建议结合乐器或耳听最终确认。"]
    ],
    faqs: [
      ["音频文件会上传到你们的服务器吗？", "不会。音频解码与色度分析全部在你的浏览器内存中完成，未发布的 Demo 和采样可以放心使用。"],
      ["什么是 Camelot 混音码（如 8A、8B）？", "Camelot 是 DJ 常用的和声混音编号系统，数字相同（如 8A 和 8B）或相邻（如 8A 和 9A）的曲目通常更容易和谐混音。"],
      ["为什么有些歌的识别结果和乐谱差一个关系小调？", "因为关系大小调包含完全相同的 7 个音符，仅主音中心不同。此时请直接查看页面提供的“关系大小调参考”和候选调性。"]
    ]
  },
  en: {
    seoTitle: "Song Key Finder Online — Local Audio Key & Camelot Wheel Detector",
    title: "Song Key Finder Online",
    description: "Estimate the musical key, Camelot wheel code, relative major/minor key, and 12-pitch chromagram of local MP3 or WAV files privately in your browser.",
    intro: "Drop a local audio file to estimate its musical key, Camelot mixing notation, confidence score, and reference BPM directly in your browser. Files stay on your device.",
    badge3: "Camelot code · 12-note chromagram",
    ui: {
      keyLabel: "Estimated Key", relLabel: "Relative Major / Minor", confLabel: "Estimate Confidence", bpmLabel: "Reference BPM",
      altsLabel: "Other close candidates:", chromaTitle: "12-Pitch Class Energy (Chromagram)",
      previewLabel: "Local audio preview"
    },
    steps: [
      "Drop or choose a local MP3, WAV, M4A, OGG, or FLAC track (files never upload).",
      "The browser computes a 12-pitch chromagram and matches it against major and minor profiles.",
      "Review the estimated key, Camelot code, confidence, and relative key—and preview the track to confirm by ear."
    ],
    sections: [
      ["Using Camelot codes and relative keys for DJing and production", "Relative keys such as C Major (8B) and A Minor (8A) share the exact same notes. Showing both the primary estimate, Camelot notation, and relative key helps DJs, vocalists, and producers spot harmonic matches quickly."],
      ["Honest accuracy limits", "Automated key detection produces an estimate based on harmonic energy. Tracks with clear chords or melody usually score higher confidence; drum-only loops, heavy distortion, spoken word, or songs with key changes can lower accuracy. Always verify critical arrangements by ear."]
    ],
    faqs: [
      ["Are my unreleased tracks uploaded to a server?", "No. Decoding and pitch-class analysis run locally inside your browser tab; your audio file stays on your device."],
      ["What is the Camelot code next to the key?", "Camelot notation (such as 8A or 8B) is a shorthand DJs use for harmonic mixing. Adjacent numbers or matching numbers with A/B usually blend smoothly."],
      ["Why might a song show its relative minor instead of major?", "Relative major and minor scales contain the same seven pitch classes. When a track's tonal center is ambiguous, check the Relative Major/Minor card and candidate list."]
    ]
  },
  ja: {
    seoTitle: "曲のキー判定ツール（Song Key Finder）｜ローカル解析・Camelot 対応",
    title: "曲のキー判定（Song Key Finder）",
    description: "MP3 や WAV の音楽キー（長調・短調）、Camelot コード、平行調、12音クロマグラムをブラウザ内でローカル推定。アップロード不要。",
    intro: "手元の音楽ファイルをドロップするだけで、ブラウザ内で曲のキー、Camelot ミックス表記、信頼度、参考 BPM を推定します。未公開デモもアップロードされません。",
    badge3: "Camelot 表記・12音分布表示",
    ui: {
      keyLabel: "推定キー", relLabel: "平行調の候補", confLabel: "推定信頼度", bpmLabel: "参考 BPM",
      altsLabel: "その他の近い候補：", chromaTitle: "12音階エネルギー分布（クロマグラム）",
      previewLabel: "ローカル試聴"
    },
    steps: [
      "MP3 / WAV / M4A / OGG / FLAC ファイルを選択またはドロップします。",
      "ブラウザ内で12音階の特徴を解析し、推定キーと Camelot コードを表示します。",
      "信頼度が低い場合は平行調や他候補も参考にしながら試聴して確認します。"
    ],
    sections: [
      ["Camelot コードと平行調を併記する理由", "C Major（8B）と A Minor（8A）は同じ構成音を持つため、自動判定では平行調に揺れることがあります。両方を確認することで DJ ミックスやアレンジの判断が速くなります。"],
      ["推定精度の目安", "和音やメロディが明確な楽曲ほど精度が高くなります。ドラムのみのループ、激しい歪み、途中で転調する曲では信頼度が下がるため、最終確認は耳で行ってください。"]
    ],
    faqs: [
      ["音声ファイルはサーバーに送信されますか？", "いいえ。デコードと解析はすべてブラウザ内で完結します。"],
      ["Camelot コードとは何ですか？", "DJ のハーモニックミックスで使われる調性番号です。同じ番号や隣り合う番号の曲は混ぜやすい傾向があります。"],
      ["平行調が表示されることがあるのはなぜですか？", "長調と平行短調は構成音が同じためです。平行調カードもあわせて確認してください。"]
    ]
  },
  ko: {
    seoTitle: "노래 키 찾기 (Song Key Finder)｜브라우저 로컬 음정·Camelot 분석",
    title: "노래 키 찾기 (Song Key Finder)",
    description: "MP3, WAV 오디오의 음악 키(장조/단조), Camelot 코드, 나란한조, 12음 크로마그램을 업로드 없이 브라우저에서 로컬로 추정합니다.",
    intro: "로컬 오디오 파일을 끌어다 놓으면 브라우저에서 바로 곡의 키(Key), Camelot 코드, 신뢰도, 참고 BPM을 추정합니다. 파일은 서버로 전송되지 않습니다.",
    badge3: "Camelot 코드 · 12음 분포",
    ui: {
      keyLabel: "추정 키 (Key)", relLabel: "나란한조 참고", confLabel: "추정 신뢰도", bpmLabel: "참고 BPM",
      altsLabel: "기타 근접 후보:", chromaTitle: "12음 에너지 분포 (Chromagram)",
      previewLabel: "로컬 미리듣기"
    },
    steps: [
      "MP3, WAV, M4A, OGG 또는 FLAC 파일을 선택하거나 드롭합니다.",
      "브라우저가 12음 크로마 특징을 분석해 추정 키와 Camelot 코드를 표시합니다.",
      "신뢰도와 나란한조 후보를 함께 확인하고 오디오를 재생해 귀로 최종 점검하세요."
    ],
    sections: [
      ["Camelot 코드와 나란한조를 함께 보는 이유", "C Major(8B)와 A Minor(8A)는 같은 구성음을 공유합니다. 나란한조와 신뢰도를 함께 보면 DJ 믹싱과 편곡 시 훨씬 빠르게 판단할 수 있습니다."],
      ["추정 정확도의 한계", "화음과 멜로디가 뚜렷한 트랙에서 정확도가 높습니다. 드럼 루프, 과도한 왜곡, 전조가 잦은 곡은 추정치의 신뢰도가 낮아질 수 있습니다."]
    ],
    faqs: [
      ["파일이 서버에 업로드되나요?", "아니요. 모든 디코딩과 키 분석은 브라우저 내부에서만 실행됩니다."],
      ["Camelot 코드란 무엇인가요?", "DJ 하모닉 믹싱에서 키 호환성을 숫자와 A/B로 표시하는 표기법입니다."],
      ["왜 가끔 나란한조로 표시되나요?", "장조와 나란한 단조는 같은 7개 음을 쓰기 때문입니다. 나란한조 카드를 함께 참고하세요."]
    ]
  },
  fr: {
    seoTitle: "Détecteur de tonalité en ligne (Song Key Finder) — Local et Camelot",
    title: "Détecteur de tonalité (Song Key Finder)",
    description: "Estimez la tonalité musicale, le code Camelot, la gamme relative et le chromagramme 12 notes de vos fichiers MP3 ou WAV en local dans le navigateur.",
    intro: "Déposez un fichier audio local pour estimer sa tonalité, son code Camelot, son niveau de confiance et un BPM de référence sans envoyer le fichier sur un serveur.",
    badge3: "Code Camelot · Chromagramme 12 notes",
    ui: {
      keyLabel: "Tonalité estimée", relLabel: "Gamme relative", confLabel: "Confiance", bpmLabel: "BPM de référence",
      altsLabel: "Autres candidats proches :", chromaTitle: "Énergie des 12 notes (Chromagramme)",
      previewLabel: "Écoute locale"
    },
    steps: [
      "Choisissez ou déposez un fichier MP3, WAV, M4A, OGG ou FLAC.",
      "Le navigateur calcule le chromagramme localement et estime la tonalité et le code Camelot.",
      "Vérifiez la confiance et la gamme relative à l'oreille avec le lecteur intégré."
    ],
    sections: [
      ["Code Camelot et tonalité relative", "Deux tonalités relatives comme Do majeur (8B) et La mineur (8A) partagent les mêmes notes. Afficher les deux facilite le mixage harmonique."],
      ["Limites de l'estimation automatique", "Les morceaux à accords clairs offrent la meilleure précision. Les boucles percussives seules ou les morceaux modulants peuvent réduire la confiance."]
    ],
    faqs: [
      ["Mes fichiers sont-ils envoyés sur un serveur ?", "Non, l'analyse reste entièrement locale dans votre navigateur."],
      ["À quoi sert le code Camelot ?", "Il aide les DJ à enchaîner des titres harmoniquement compatibles."],
      ["Pourquoi la relative mineure apparaît-elle parfois ?", "Parce que les gammes majeures et relatives mineures utilisent les mêmes sept notes."]
    ]
  },
  de: {
    seoTitle: "Song Key Finder Online — Tonart & Camelot-Code lokal erkennen",
    title: "Song Key Finder Online",
    description: "Erkenne Tonart (Dur/Moll), Camelot-Code, Paralleltonart und 12-Ton-Chromagramm lokaler MP3- oder WAV-Dateien direkt im Browser ohne Upload.",
    intro: "Lege eine lokale Audiodatei ab, um Tonart, Camelot-Notation, Sicherheit und Referenz-BPM direkt im Browser zu schätzen. Dateien bleiben auf deinem Gerät.",
    badge3: "Camelot-Code · 12-Ton-Verteilung",
    ui: {
      keyLabel: "Geschätzte Tonart", relLabel: "Paralleltonart", confLabel: "Sicherheit", bpmLabel: "Referenz-BPM",
      altsLabel: "Weitere nahe Kandidaten:", chromaTitle: "12-Ton-Energieverteilung (Chromagramm)",
      previewLabel: "Lokale Vorschau"
    },
    steps: [
      "Wähle eine lokale MP3-, WAV-, M4A-, OGG- oder FLAC-Datei.",
      "Der Browser berechnet das Chromagramm und schätzt Tonart sowie Camelot-Code.",
      "Prüfe Sicherheit und Paralleltonart und höre kurz zur Bestätigung hinein."
    ],
    sections: [
      ["Camelot-Code und Paralleltonart", "C-Dur (8B) und A-Moll (8A) teilen dieselben Töne. Beide Angaben helfen beim Harmonic Mixing und beim Arrangieren."],
      ["Realistische Grenzen", "Klare Harmonien liefern hohe Sicherheit; reine Drum-Loops, starke Verzerrung oder Tonartwechsel erschweren jede automatische Schätzung."]
    ],
    faqs: [
      ["Werden meine Audiodateien hochgeladen?", "Nein. Dekodierung und Analyse laufen vollständig lokal im Browser."],
      ["Was bedeutet der Camelot-Code?", "Er nummeriert Tonarten für schnelles harmonisches DJ-Mixing."],
      ["Warum erscheint manchmal die Paralleltonart?", "Dur und paralleles Moll bestehen aus denselben sieben Tönen."]
    ]
  },
  es: {
    seoTitle: "Detector de tonalidad online (Song Key Finder) — Local y Camelot",
    title: "Detector de tonalidad (Song Key Finder)",
    description: "Estima la tonalidad musical, código Camelot, relativa mayor/menor y cromagrama de 12 notas de archivos MP3 o WAV en tu navegador sin subir archivos.",
    intro: "Arrastra un archivo de audio local para estimar su tonalidad, código Camelot, nivel de confianza y BPM de referencia directamente en tu navegador.",
    badge3: "Código Camelot · Cromagrama 12 notas",
    ui: {
      keyLabel: "Tonalidad estimada", relLabel: "Relativa mayor / menor", confLabel: "Confianza", bpmLabel: "BPM de referencia",
      altsLabel: "Otras opciones cercanas:", chromaTitle: "Energía de las 12 notas (Cromagrama)",
      previewLabel: "Escucha local"
    },
    steps: [
      "Elige o arrastra un archivo MP3, WAV, M4A, OGG o FLAC local.",
      "El navegador analiza las 12 notas en local y muestra la tonalidad y el código Camelot.",
      "Revisa la confianza y la relativa mayor/menor con la vista previa."
    ],
    sections: [
      ["Código Camelot y tonalidad relativa", "Do mayor (8B) y La menor (8A) comparten las mismas notas. Mostrar ambos ayuda en mezclas DJ y arreglos."],
      ["Límites de la estimación", "Funciona mejor con música armónica clara; bucles de batería sola o cambios de tono pueden bajar la confianza."]
    ],
    faqs: [
      ["¿Se suben mis archivos a un servidor?", "No. Todo el análisis se realiza localmente en tu navegador."],
      ["¿Qué es el código Camelot?", "Es una notación numérica usada por DJs para mezclar canciones armónicamente compatibles."],
      ["¿Por qué a veces aparece la relativa menor?", "Porque la escala mayor y su relativa menor comparten las mismas siete notas."]
    ]
  }
};

const bpmfinder = {
  zh: {
    seoTitle: "在线歌曲 BPM 测速工具（Song BPM Finder）｜自动检测与手动 Tap 测速",
    title: "在线歌曲 BPM 测速（Song BPM Finder）",
    description: "免费在线检测 MP3/WAV 歌曲 BPM 速度，支持一键半速/倍速切换、节拍器点击核对与键盘空格键 Tap Tempo 手动测速，纯本地不上传。",
    intro: "拖入本地音频自动估算歌曲 BPM 速度，或直接用空格键/点击按钮跟着音乐打拍子（Tap Tempo）。支持半速（½×）与倍速（2×）切换，并附带参考调性估算。",
    badge3: "自动测速 · 空格键 Tap Tempo",
    ui: {
      bpmLabel: "估算速度（BPM）", halfLabel: "半速 (½×)", doubleLabel: "倍速 (2×)", keyLabel: "同步估算调性",
      normalBtn: "原始估算 (1×)", halfBtn: "切换半速 (½×)", doubleBtn: "切换倍速 (2×)",
      tapTitle: "手动打拍测速（Tap Tempo）", tapBtn: "按节奏点击 / 空格键", tapReset: "重置",
      previewLabel: "本地试听原曲"
    },
    steps: [
      "拖入 MP3 / WAV / M4A 等本地音频自动估算 BPM，或直接使用下方的 Tap Tempo 跟着播放中的音乐打拍。",
      "若遇到 Trap、DnB 或慢歌容易出现倍速/半速偏差，可一键切换 ½× 或 2×。",
      "点击“播放节拍参考音”核对速度是否与音乐律动吻合。"
    ],
    sections: [
      ["为什么要提供半速（½×）与倍速（2×）切换", "例如 70 BPM 与 140 BPM 在数学上共享同样的重拍周期，不同曲风（如 Hip-Hop、Trap、Dubstep）对“主拍”的定义不同。一键切换半速/倍速并开启节拍参考音，可以立刻确认你需要的值。"],
      ["自动测速与手动 Tap Tempo 怎么选", "电子音乐、流行歌、节拍稳定的伴奏优先用本地文件自动分析；若音乐是现场演奏（速度有自然波动）或正在流媒体播放无法导出文件，直接按空格键敲击 6–8 下即可快速得到稳定 BPM。"]
    ],
    faqs: [
      ["自动测出的 BPM 刚好是实际速度的一半或两倍怎么办？", "这是节拍检测算法最常见的倍频歧义。直接点击结果区的“切换半速 (½×)”或“切换倍速 (2×)”即可校正。"],
      ["没有音频文件，只想边听歌边测 BPM 可以吗？", "可以。无需上传任何文件，直接点击页面的 Tap Tempo 按钮或按键盘空格键跟着节奏敲击即可。"],
      ["文件会被上传到服务器吗？", "不会。所有音频解码和节拍分析均在你的浏览器本地完成。"]
    ]
  },
  en: {
    seoTitle: "Song BPM Finder & Tap Tempo Online — Local Audio Tempo Detector",
    title: "Song BPM Finder & Tap Tempo",
    description: "Find the BPM (beats per minute) of local MP3 or WAV files in your browser, switch half/double time, play a beat click, or tap tempo with your spacebar.",
    intro: "Drop a local audio file to estimate its tempo (BPM) automatically, or tap along with any playing song using the Tap Tempo pad or Spacebar. Includes half-time / double-time toggles and a reference key estimate.",
    badge3: "Auto BPM · Spacebar Tap Tempo",
    ui: {
      bpmLabel: "Estimated Tempo", halfLabel: "Half-time (½×)", doubleLabel: "Double-time (2×)", keyLabel: "Reference Key",
      normalBtn: "Detected (1×)", halfBtn: "Use ½×", doubleBtn: "Use 2×",
      tapTitle: "Manual Tap Tempo", tapBtn: "Tap / Press Space", tapReset: "Reset",
      previewLabel: "Local audio preview"
    },
    steps: [
      "Drop a local audio file for automatic BPM estimation, or use the Tap Tempo pad below without any file.",
      "Check the confidence readout and use the ½× or 2× toggles if the genre feels half-time or double-time.",
      "Click Play beat click to compare the tempo against your track by ear."
    ],
    sections: [
      ["Why half-time and double-time toggles matter", "Tempos like 70 BPM and 140 BPM share the same beat grid. Trap, DnB, and ballads often sit right on that boundary. One-click ½× and 2× toggles plus a local beat click let you lock in the exact feel you need."],
      ["Automatic detection vs. Tap Tempo", "Use local file analysis for steady studio tracks, loops, and samples. Use Spacebar Tap Tempo for live recordings with tempo drift or songs playing from another app or speaker."]
    ],
    faqs: [
      ["Why is the detected BPM half or double what I expected?", "Octave/half-double tempo ambiguity is common across all BPM detectors. Click Use ½× or Use 2× to switch instantly."],
      ["Can I find a song's BPM without uploading a file?", "Yes. Use the Manual Tap Tempo section and press Spacebar or tap the button 6–8 times in rhythm with the song."],
      ["Does the audio leave my device?", "No. Audio decoding and onset analysis happen locally in your browser."]
    ]
  },
  ja: {
    seoTitle: "曲の BPM 測定・タップテンポ（Song BPM Finder）｜ローカル解析",
    title: "曲の BPM 測定・タップテンポ",
    description: "MP3/WAV の BPM をブラウザでローカル測定。ハーフ/ダブルタイム切替、クリック音確認、スペースキー対応のタップテンポ機能付き。",
    intro: "ローカル音声をドロップして BPM を自動推定、またはスペースキーでリズムを刻んで手動測定（タップテンポ）できます。½×・2×切替と参考キー表示に対応。",
    badge3: "自動 BPM 解析・タップテンポ",
    ui: {
      bpmLabel: "推定テンポ (BPM)", halfLabel: "ハーフ (½×)", doubleLabel: "ダブル (2×)", keyLabel: "参考キー",
      normalBtn: "検出値 (1×)", halfBtn: "½× に切替", doubleBtn: "2× に切替",
      tapTitle: "手動タップテンポ", tapBtn: "タップ / スペースキー", tapReset: "リセット",
      previewLabel: "ローカル試聴"
    },
    steps: [
      "ローカル音声ファイルをドロップして自動測定するか、下のタップテンポで手動計測します。",
      "倍速・半速に見える場合は ½× / 2× ボタンで切り替えます。",
      "クリック音を再生して曲のビートと合っているか確認します。"
    ],
    sections: [
      ["½× / 2× 切替が便利な理由", "70 BPM と 140 BPM のように倍数の関係にあるテンポはジャンルによって感じ方が異なります。ワンクリックで切り替えられます。"],
      ["自動解析とタップテンポの使い分け", "打ち込みやテンポ一定の曲は自動解析、生演奏や外部再生中の曲はスペースキーのタップテンポが便利です。"]
    ],
    faqs: [
      ["推定 BPM が半分または2倍になるのはなぜ？", "ビート検出では倍速・半速の揺れが起きやすいため、½× / 2× ボタンで調整してください。"],
      ["ファイルなしでも BPM を測れますか？", "はい。下のタップテンポで曲に合わせてスペースキーを押すだけで測定できます。"],
      ["音声ファイルはアップロードされますか？", "いいえ、すべてブラウザ内でローカル処理されます。"]
    ]
  },
  ko: {
    seoTitle: "노래 BPM 측정기 & 탭 템포 (Song BPM Finder)｜로컬 분석",
    title: "노래 BPM 측정기 & 탭 템포",
    description: "MP3/WAV 오디오의 BPM을 브라우저에서 로컬로 측정하고 ½×/2× 전환, 메트로놈 클릭 확인, 스페이스바 탭 템포를 무료로 사용하세요.",
    intro: "로컬 오디오 파일을 끌어다 놓아 BPM을 자동 추정하거나, 스페이스바로 박자를 맞춰 수동 측정(Tap Tempo)할 수 있습니다. 반속/배속 전환과 참고 키를 함께 제공합니다.",
    badge3: "자동 BPM · 스페이스바 탭 템포",
    ui: {
      bpmLabel: "추정 템포 (BPM)", halfLabel: "반속 (½×)", doubleLabel: "배속 (2×)", keyLabel: "참고 키",
      normalBtn: "기본값 (1×)", halfBtn: "½× 전환", doubleBtn: "2× 전환",
      tapTitle: "수동 탭 템포 (Tap Tempo)", tapBtn: "탭 / 스페이스바", tapReset: "초기화",
      previewLabel: "로컬 미리듣기"
    },
    steps: [
      "로컬 오디오 파일을 선택해 자동 측정하거나 아래 탭 템포를 사용하세요.",
      "체감 속도의 절반이나 2배로 나오면 ½× 또는 2× 버튼으로 보정합니다.",
      "박자 클릭을 재생해 원곡 리듬과 맞는지 확인합니다."
    ],
    sections: [
      ["½× / 2× 전환이 필요한 이유", "70 BPM과 140 BPM은 같은 박자 격자를 공유합니다. 장르에 맞게 한 번의 클릭으로 원하는 템포를 선택할 수 있습니다."],
      ["자동 분석 vs 탭 템포", "일정한 비트의 스튜디오 음원은 자동 분석을, 라이브 연주나 스트리밍 중인 곡은 탭 템포를 추천합니다."]
    ],
    faqs: [
      ["BPM이 절반이나 두 배로 측정될 때는?", "½× 또는 2× 전환 버튼으로 즉시 보정할 수 있습니다."],
      ["파일 없이도 BPM을 잴 수 있나요?", "네, 탭 템포 버튼이나 스페이스바를 리듬에 맞춰 누르면 바로 계산됩니다."],
      ["오디오 파일이 서버로 전송되나요?", "아니요, 브라우저 내에서만 로컬로 처리됩니다."]
    ]
  },
  fr: {
    seoTitle: "Détecteur de BPM en ligne & Tap Tempo — Analyse audio locale",
    title: "Détecteur de BPM & Tap Tempo",
    description: "Trouvez le BPM de vos fichiers MP3 ou WAV localement dans le navigateur, basculez en ½×/2× ou mesurez le tempo avec la barre Espace.",
    intro: "Déposez un fichier audio local pour estimer son BPM automatiquement, ou tapez le rythme avec la barre Espace (Tap Tempo). Inclut les options ½× / 2× et une tonalité de référence.",
    badge3: "BPM auto · Tap Tempo Espace",
    ui: {
      bpmLabel: "Tempo estimé", halfLabel: "Demi-temps (½×)", doubleLabel: "Double-temps (2×)", keyLabel: "Tonalité estimée",
      normalBtn: "Détecté (1×)", halfBtn: "Passer à ½×", doubleBtn: "Passer à 2×",
      tapTitle: "Tap Tempo manuel", tapBtn: "Taper / Espace", tapReset: "Réinitialiser",
      previewLabel: "Écoute locale"
    },
    steps: [
      "Déposez un fichier audio local ou utilisez le Tap Tempo ci-dessous.",
      "Basculez en ½× ou 2× si le ressenti rythmique correspond au demi ou double temps.",
      "Activez le métronome pour vérifier la correspondance à l'oreille."
    ],
    sections: [
      ["Pourquoi proposer ½× et 2×", "70 BPM et 140 BPM partagent la même grille rythmique. Les boutons ½× et 2× permettent d'ajuster instantanément selon le style musical."],
      ["Détection automatique ou Tap Tempo", "L'analyse locale convient aux morceaux réguliers ; le Tap Tempo à la barre Espace est idéal pour un concert ou une chanson écoutée en streaming."]
    ],
    faqs: [
      ["Pourquoi le BPM détecté est-il parfois doublé ou divisé par deux ?", "C'est une ambiguïté classique ; cliquez simplement sur ½× ou 2×."],
      ["Puis-je mesurer un BPM sans fichier ?", "Oui, grâce au Tap Tempo manuel avec le bouton ou la touche Espace."],
      ["Mon fichier est-il envoyé en ligne ?", "Non, tout reste local dans votre navigateur."]
    ]
  },
  de: {
    seoTitle: "Song BPM Finder & Tap Tempo Online — Lokale Tempo-Erkennung",
    title: "Song BPM Finder & Tap Tempo",
    description: "Ermittle die BPM lokaler MP3- oder WAV-Dateien im Browser, wechsle zwischen ½×/2× oder nutze Tap Tempo per Leertaste ohne Upload.",
    intro: "Lege eine lokale Audiodatei ab, um die BPM automatisch zu schätzen, oder tippe den Takt mit der Leertaste (Tap Tempo). Mit ½×/2×-Umschaltung und Referenz-Tonart.",
    badge3: "Auto-BPM · Leertasten-Tap",
    ui: {
      bpmLabel: "Geschätztes Tempo", halfLabel: "Halbtempo (½×)", doubleLabel: "Doppeltempo (2×)", keyLabel: "Referenz-Tonart",
      normalBtn: "Erkannt (1×)", halfBtn: "½× nutzen", doubleBtn: "2× nutzen",
      tapTitle: "Manuelles Tap Tempo", tapBtn: "Tippen / Leertaste", tapReset: "Zurücksetzen",
      previewLabel: "Lokale Vorschau"
    },
    steps: [
      "Wähle eine lokale Audiodatei oder nutze direkt das Tap Tempo.",
      "Wechsle bei Bedarf mit ½× oder 2× zwischen Halb- und Doppeltempo.",
      "Prüfe das Ergebnis optional mit dem Klick-Metronom."
    ],
    sections: [
      ["Warum ½× und 2× wichtig sind", "70 BPM und 140 BPM teilen dasselbe Taktraster. Mit ½× und 2× passt du das Ergebnis sofort an dein Genre an."],
      ["Auto-Erkennung vs. Tap Tempo", "Für konstante Studio-Tracks eignet sich die Dateianalyse; für Live-Musik oder Streaming-Songs das Tap Tempo per Leertaste."]
    ],
    faqs: [
      ["Warum zeigt die Analyse manchmal das halbe oder doppelte Tempo?", "Das ist typisch für Beat-Detektoren; nutze einfach ½× oder 2×."],
      ["Kann ich BPM ohne Datei bestimmen?", "Ja, tippe im Tap-Tempo-Bereich einfach mit der Leertaste im Takt mit."],
      ["Bleibt meine Audiodatei privat?", "Ja, die gesamte Analyse erfolgt lokal im Browser."]
    ]
  },
  es: {
    seoTitle: "Detector de BPM online y Tap Tempo — Análisis de audio local",
    title: "Detector de BPM y Tap Tempo",
    description: "Calcula los BPM de archivos MP3 o WAV localmente en tu navegador, alterna ½×/2× o marca el ritmo con la barra espaciadora sin subir archivos.",
    intro: "Arrastra un archivo de audio local para estimar su tempo (BPM) automáticamente, o marca el ritmo con Tap Tempo y la barra espaciadora. Incluye ½×/2× y tonalidad de referencia.",
    badge3: "BPM automático · Tap Tempo",
    ui: {
      bpmLabel: "Tempo estimado", halfLabel: "Mitad (½×)", doubleLabel: "Doble (2×)", keyLabel: "Tonalidad de referencia",
      normalBtn: "Detectado (1×)", halfBtn: "Usar ½×", doubleBtn: "Usar 2×",
      tapTitle: "Tap Tempo manual", tapBtn: "Tocar / Espacio", tapReset: "Reiniciar",
      previewLabel: "Escucha local"
    },
    steps: [
      "Arrastra un archivo de audio local o usa directamente el botón Tap Tempo.",
      "Si el resultado parece la mitad o el doble, pulsa ½× o 2×.",
      "Activa el clic de pulso para confirmar el ritmo de oído."
    ],
    sections: [
      ["Por qué incluir ½× y 2×", "70 BPM y 140 BPM comparten la misma cuadrícula rítmica. Cambiar entre ½× y 2× te da el pulso exacto para tu género."],
      ["Detección automática frente a Tap Tempo", "Usa el análisis de archivo para pistas estables y Tap Tempo con la barra espaciadora para música en directo o en streaming."]
    ],
    faqs: [
      ["¿Por qué a veces detecta la mitad o el doble de BPM?", "Es una ambigüedad habitual en el análisis de ritmo; corrígela al instante con ½× o 2×."],
      ["¿Puedo medir el BPM sin subir un archivo?", "Sí, pulsa el botón Tap Tempo o la barra espaciadora al ritmo de la canción."],
      ["¿Se sube mi audio a un servidor?", "No. Todo se procesa localmente en tu navegador."]
    ]
  }
};

module.exports = { navLabels, commonUi, soundtest, keyfinder, bpmfinder };

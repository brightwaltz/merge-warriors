# Merge Warriors 🗡️

武器マージパズル × RPGバトル × 放置ゲーム

## 概要

武器をドラッグ&ドロップでマージして強化し、自動で敵を攻撃するアイドルRPGです。

## 特徴

- 🗡️ **武器マージシステム**: 同じ武器をマージして上位武器に進化
- ⚔️ **自動バトル**: マージした武器が自動で敵を攻撃
- 🌙 **放置報酬**: オフライン時間に応じてゴールドを獲得
- 📈 **強化システム**: ゴールドで各種アップグレード
- 👑 **ボス戦**: 10ステージごとに強力なボスが登場
- 📱 **PWA対応**: オフラインプレイ可能

## 技術仕様

- **エンジン**: PixiJS 7
- **言語**: Vanilla JavaScript (ES6+)
- **永続化**: localStorage
- **広告SDK**: Poki SDK / CrazyGames SDK 対応
- **サイズ**: < 8MB (Poki要件準拠)

## ファイル構成

```
merge-warriors/
├── index.html          # メインHTML
├── manifest.json       # PWAマニフェスト
├── sw.js              # Service Worker
├── src/
│   ├── config.js      # 設定・バランス調整
│   ├── utils.js       # ユーティリティ関数
│   ├── assets.js      # 手続き型アセット生成
│   ├── weapons.js     # 武器システム
│   ├── grid.js        # 4x4マージグリッド
│   ├── battle.js      # バトルシステム
│   ├── ui.js          # UI・メニュー
│   ├── save.js        # セーブシステム
│   ├── ads.js         # 広告SDK抽象化
│   └── game.js        # メインゲームクラス
└── assets/
    ├── images/        # (手続き生成のため空)
    └── audio/         # (将来用)
```

## 開発フェーズ

### Phase 1: コアエンジン ✅
- [x] PixiJS基盤
- [x] 16:9レスポンシブ
- [x] 4x4マージグリッド
- [x] 武器ドラッグ&ドロップ
- [x] 手続き型アセット生成

### Phase 2: メタプログレッション ✅
- [x] localStorageセーブ
- [x] 放置報酬計算
- [x] アップグレードシステム
- [x] 指数関数的スケーリング

### Phase 3: SDK統合 ✅
- [x] AdManagerクラス
- [x] Poki SDK対応
- [x] CrazyGames SDK対応
- [x] gameplayStart/Stop フック
- [x] リワード広告UI

### Phase 4: 最終調整 ⏳
- [x] PWA化
- [ ] Vercelデプロイ
- [ ] テスト
- [ ] 難読化
- [ ] Poki審査提出

## ローカル実行

```bash
cd merge-warriors
python3 -m http.server 8080
# ブラウザで http://localhost:8080 を開く
```

## ビルド & デプロイ

### Vercel
```bash
# Vercel CLIをインストール
npm i -g vercel

# デプロイ
cd merge-warriors
vercel
```

### GitHub Pages
1. リポジトリにプッシュ
2. Settings → Pages → Source: main branch

### Poki
1. 全ファイルをZIP圧縮
2. Poki Developers ポータルでアップロード
3. 審査待ち

## 設定調整

`src/config.js` でゲームバランスを調整:

```javascript
BALANCE: {
    BASE_ENEMY_HP: 10,      // 基本敵HP
    ENEMY_HP_SCALE: 1.8,    // ステージ毎HP倍率
    GOLD_PER_KILL: 5,       // 基本ゴールド
    ATTACK_INTERVAL: 1000,  // 攻撃間隔(ms)
}
```

## ライセンス

MIT License

## 作者

Kenichi Shibata

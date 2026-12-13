# MRI Assist

MRI Assist の静的Webアプリです。画面URLはこのフォルダー直下に置き、画面から読み込むファイルは用途別のフォルダーに整理しています。

## ファイル配置

- `index.html`, `console.html`, `learning.html`：アプリ画面。既存URLを保つため直下に置きます。
- `protocol-guide*.html`：プロトコル説明ページ。ブックマークや共有リンクとの互換性のため直下に置きます。
- `data/`：プロトコル、シーケンス、用語、コンソール項目のデータ。
- `js/`：検索、表示、保存、シミュレーションなどの機能コード。
- `styles/`：画面ごとのCSS。
- `tests/`：Node.jsとPlaywrightによるテスト。
- `app-worker.js`, `app-release.js`, `manifest.webmanifest`：PWAの起動・キャッシュ・更新情報。

## よくある更新

- 施設プロトコル：`data/protocol-data.js`
- プロトコルごとの詳しい説明：`data/protocol-detail-data.js` と `data/protocol-explanations.js`
- MRI用語：`data/term-data.js` と `data/term-catalog.js`
- 装置画面の項目：`data/console-data.js` と `data/console-catalog.js`
- 見た目：`styles/`
- 動作：`js/`

PWAのアセット一覧とハッシュを直接編集しないでください。MRIフォルダーのルートから次を実行し、`app-release.js` を再生成します。

```sh
node tests/build-release.cjs
node tests/build-release.cjs --check
node --test tests/models.test.cjs tests/protocol-details.test.cjs
```

変更後はブラウザーテストとPWAテストも実行してください。施設プロトコルや院内画像の保存キー、IndexedDB名・ストア名は、移行処理なしに変更しないでください。

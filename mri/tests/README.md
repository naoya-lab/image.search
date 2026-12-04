# MRI Assist 第2次改善の検証

## 対象と運用

- 元HTMLの74項目と照合。以前ユーザーが削除を指定した「InRx」「撮像時間」の2項目を除き、6カテゴリ・72項目を同じ順序で表示する。収集時間のシミュレーションは利用できる。
- MRI Assistのローカル保存キー、IndexedDBのデータベース名およびストア名は既存のまま。完全バックアップは端末内で作成し、復元では画像の重複IDを避けるため再採番する。画像本体を検証後にIndexedDBの単一トランザクションで追加する。既存の保存キーの書き換えが失敗した場合は前の値を復元し、今回追加した画像を取り除く。復元後も既存の画像本体は削除しない。
- PWAの配信マニフェストは `app-release.js`。HTML・CSS・JavaScript等を変更したら `node mri/tests/build-release.cjs` で更新する。Service Workerは各アセットのSHA-256が一致した場合にだけ新しいバージョンを利用できる状態にする。更新ボタンはキャッシュとページを切り替える。保存データは更新処理の対象外。

## モデルの範囲

- SEは理想90°/180°、IR・FLAIR・STIRは理想反転と有限TR、SPGRは完全スポイリング、TOFはSPGR定常状態と新鮮流入の単純混合とする。FSEは実効TEとETLを用い、刺激エコーや可変フリップ角は計算しない。
- 位相ライン数の近似は `ceil(ceil(位相行列 × オーバーサンプリング倍率 × Partial Fourier比) / R)`。SEでは1ライン/励起、FSEではETLライン/励起として繰り上げる。同期、準備、複数断面のインターリーブ、装置のオーバーヘッドに基づく実機の時間は未検証。
- 画像は連続座標で定義した三次元ファントムを512×512にサンプリングし、スライス法線方向に平均する。折返しは位相周期離れた信号の加算を使い、有限マトリクス、矩形/Hann窓、非対称Partial Fourierマスクを2D FFTの収集マスクで表す。位相補正付きPartial Fourier、コイル感度からの並列展開、MRI装置固有フィルターの同定は対象外。
- 理論SNR・CNRと画像の加法ノイズ標準偏差は、同一のボクセル体積・帯域・NEX・g-factorモデルを参照する。ROIのSDは実測画素内の組織境界・アーチファクトも含み、理論上のノイズと一致する必要はない。設定で複素ノイズの絶対値再構成を選ぶと、背景にノイズ床が現れる。
- 磁場強度は化学シフト周波数差 `42.577 MHz/T × 3.5 ppm × B₀` に使う。入力したT1・T2・T2*・ADCとプロトン密度は磁場切替時も自動変更しない。Rに応じたSNR低下は `1/(g√R)` の統計モデル。参考文献は装置コンソール・用語辞典の関連項目に掲載。

## テストの再実行

プロジェクトルートから実行する。ブラウザーテストはPlaywrightとChromiumを使用し、対象サーバー上の実データへは書き込まない。各テストの施設プロトコルや画像は、一時的なブラウザープロファイルにのみ生成する。

    node mri/tests/build-release.cjs --check
    node --test mri/tests/models.test.cjs
    python -m http.server 3000
    MRI_CHROMIUM=/usr/bin/chromium MRI_WIDTH=320 node mri/tests/browser.cjs
    MRI_CHROMIUM=/usr/bin/chromium MRI_WIDTH=390 node mri/tests/browser.cjs
    MRI_CHROMIUM=/usr/bin/chromium node mri/tests/pwa.cjs

ブラウザーのアドレスは `MRI_URL` で変更できる。PWA更新テストは独自の一時HTTPサーバーを使い、ハッシュ不一致の配信を拒否すること、正しい更新で保存キーが残ること、更新後にオフラインで開けることを確認する。Safari実機、装置の測定値との照合、本番OCR・Geminiへの送信は今回の検証範囲に含まない。

const mriTermCatalog = {
  "T2": {
    "name": "T2",
    "summary": "横磁化が減衰する速さを表す緩和時間です。"
  },
  "DWI": {
    "name": "DWI",
    "summary": "Diffusion-Weighted Imaging（拡散強調画像）。拡散に敏感な傾斜磁場で水分子運動による信号減衰を画像化します。ADCも併せて確認します。"
  },
  "拡散強調": {
    "name": "拡散強調",
    "summary": "DWIのことです。水分子の動きによる信号の減衰差を利用します。"
  },
  "T2 shine-through": {
    "name": "T2 shine-through",
    "summary": "T2成分が長いためDWIでも高信号に見える現象です。真の拡散制限と区別するためADCを併せて見ます。"
  },
  "ADC": {
    "name": "ADC",
    "summary": "Apparent Diffusion Coefficient（見かけの拡散係数）。複数のb値画像から計算し、拡散の程度を表すマップです。"
  },
  "GRE": {
    "name": "GRE",
    "summary": "Gradient Echo（勾配エコー）。傾斜磁場で位相を再整列してエコーを作ります。磁場不均一の影響を受けやすく、T2*強調や高速撮像に使われます。"
  },
  "T1": {
    "name": "T1",
    "summary": "縦磁化が回復する速さを表す緩和時間です。"
  },
  "FSE": {
    "name": "FSE",
    "summary": "Fast Spin Echo（高速スピンエコー）。1回の励起後に複数の再収束パルスでエコー列を取得し、撮像を高速化します。"
  },
  "TI": {
    "name": "TI",
    "summary": "Inversion Time。反転回復法で反転パルスから撮像まで待つ時間です。"
  },
  "SSFP": {
    "name": "SSFP",
    "summary": "Steady-State Free Precession（定常状態自由歳差）。定常状態の横磁化を利用する系列の総称です。"
  },
  "反転回復": {
    "name": "反転回復",
    "summary": "反転パルス後、TIだけ待って撮像します。対象組織の縦磁化がゼロ付近になるTIを選ぶと、その組織の信号を抑えられます。"
  },
  "ti": {
    "name": "ti",
    "summary": "Inversion Time。反転回復法で反転パルスから撮像まで待つ時間です。"
  },
  "T2*": {
    "name": "T2*",
    "summary": "T2減衰に局所磁場不均一の影響が加わった見かけの減衰です。磁化率差に敏感です。"
  },
  "QSM": {
    "name": "QSM",
    "summary": "Quantitative Susceptibility Mapping。GRE位相情報などから組織の磁化率分布を推定する再構成法です。"
  },
  "SPGR": {
    "name": "SPGR",
    "summary": "メーカー：GE HealthCare用語として登録。名称・一般的な原理：spoiled gradient-recalled echo系の呼称。GREを利用し、spoilingで残留横磁化を抑える。通常はシーケンス分類名で、単一の造影特性を意味しない。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/mri-applications/pediatric-mri-for-signa"
      }
    ]
  },
  "Spoiled gradient echo": {
    "name": "Spoiled gradient echo",
    "summary": "spoiled GRE系の撮像です。GRE信号を使い、spoilingで残留横磁化の影響を抑えます。コントラストはTR・TE・フリップ角などに依存します。"
  },
  "ASL": {
    "name": "ASL",
    "summary": "Arterial Spin Labeling。動脈血の水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。"
  },
  "Dixon": {
    "name": "Dixon",
    "summary": "水と脂肪の共鳴周波数差による位相の違いを複数エコーで利用し、水画像・脂肪画像などを分離する方法です。"
  },
  "balanced SSFP": {
    "name": "balanced SSFP",
    "summary": "定常状態自由歳差法の一種です。血液や液体が明るく描出されやすい一方、磁場不均一でバンディングが生じることがあります。"
  },
  "PDFF": {
    "name": "PDFF",
    "summary": "Proton Density Fat Fraction。水・脂肪信号を分離・補正し、組織中の脂肪割合を推定する定量指標です。"
  },
  "MR elastography": {
    "name": "MR elastography",
    "summary": "外部から機械的振動を加え、組織内を伝わる波をMRIで測定し、硬さの分布を推定する方法です。"
  },
  "spoiling": {
    "name": "spoiling",
    "summary": "GREで残留する横磁化の位相をばらし、次のTRへ影響しにくくする処理です。RF spoilingやgradient spoilingなどの実装があります。SPGRの「spoiled」はこの処理を指します。"
  },
  "LAVA / LAVA Flex": {
    "name": "LAVA / LAVA Flex",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：3D T1強調spoiled GRE系。腹部の造影ダイナミックにも使われる。FlexはDixon法による水・脂肪分離を追加する系列。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
      }
    ]
  },
  "VIBRANT / VIBRANT Flex": {
    "name": "VIBRANT / VIBRANT Flex",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：乳房向けの高分解能3D脂肪抑制撮像。造影前後の差分やダイナミック撮像に利用。FlexはDixon水脂肪分離に対応する製品系列。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/vibrant"
      }
    ]
  },
  "Cube": {
    "name": "Cube",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：3D volumetric fast spin echo系。1回の体積撮像から任意断面へ再構成する。T1/T2/FLAIRなどのコントラストは処方・設定によって変わる。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
      }
    ]
  },
  "FIESTA": {
    "name": "FIESTA",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：balanced SSFP（定常状態自由歳差）系。血液や液体が明るく描出されやすく、心臓cineや微細構造の撮像に用いる。磁場不均一によるbandingに注意。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
      }
    ]
  },
  "SWAN": {
    "name": "SWAN",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：multi-echo 3D GRE系。磁化率差を利用して小血管や血液産物を描出する。GRE位相・信号に基づくため、通常のT2強調像とは別のコントラスト。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/swan"
      }
    ]
  },
  "IDEAL / IDEAL IQ": {
    "name": "IDEAL / IDEAL IQ",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：IDEALはchemical-shiftを利用した水・脂肪分離法。IDEAL IQは複数コントラストと定量的な脂肪分率（PDFF）マップを生成する。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/ideal"
      }
    ]
  },
  "MR Touch": {
    "name": "MR Touch",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：MR elastographyの製品名。外部音響振動を組織へ伝え、伝播波から硬さの分布を推定しelastogramを作成する。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/en-in/products/magnetic-resonance-imaging/mr-applications/mr-touch-body"
      }
    ]
  },
  "Smart Prep": {
    "name": "Smart Prep",
    "summary": "メーカー：GE HealthCare。名称・一般的な原理：造影剤通過を指定断面でリアルタイム監視し、設定した造影到達条件で撮像開始をトリガする機能。撮像シーケンス名そのものではない。",
    "category": "メーカー呼称",
    "sources": [
      {
        "title": "メーカー公式技術資料",
        "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
      }
    ]
  }
};

'use strict';

// Public guide descriptions aligned to protocol IDs and registered sequence order.
const PUBLIC_PROTOCOL_EXPLANATIONS = {
  "deck-s1-breast": {
    "purpose": "乳房造影",
    "region": "乳房",
    "references": [
      {
        "title": "CAR Practice Guidelines on Breast MRI (2026)",
        "url": "https://journals.sagepub.com/doi/10.1177/08465371261451249"
      }
    ],
    "sequences": [
      {
        "name": "Sag: T2W FS (Rt, Lt)",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "ρはプロトン密度、TRは繰返し時間、TEはエコー時間です。長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "S₀はb=0相当の信号、bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: DWIBS",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: Dynamic",
        "principle": "造影前後の複数時相を撮り、時間的な造影信号変化を比較します。撮像タイミングと各時相の意味は施設手順に従います。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: CE Vibrant-Flex HR",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "ρはプロトン密度、αはフリップ角、TRは繰返し時間、TEはエコー時間です。短TRとT₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s1-liver-eob": {
    "purpose": "肝臓造影EOB, EOB-MRI, エラストグラフィー",
    "region": "腹部",
    "references": [
      {
        "title": "Diagnosis of Hepatocellular Carcinoma Using Gd-EOB-DTPA MR Imaging",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9199982/"
      }
    ],
    "sequences": [
      {
        "name": "Ax: LAVA-Flex",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T1W DualEcho",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "Δφ(TE)=2π·Δf·TE",
        "guideEquation": {
          "title": "水・脂肪の位相差（多エコー法の基礎）",
          "formula": "Δφ(TE)=2π·Δf·TE",
          "explanation": "TEに応じて水と脂肪の位相差が変化します。複数エコーと信号モデルから水・脂肪を分離します。PDFFはT₁/T₂*やスペクトル等の補正条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: 3D IDEAL IQ",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "IDEAL IQ",
          "GRE"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/ideal"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Dynamic LAVA: Pre, Smart Prep, 70 sec, 120 sec, 3 min, 20 min",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "Smart Prep",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T2W SSFSE",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2",
          "FSE"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "T2W FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: Elast Map",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "MR-Touch",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "equation": "G*=ρ·ω²/k²,  μ=|G*|",
        "guideEquation": {
          "title": "MRエラストグラフィのせん断波モデル",
          "formula": "G*=ρ·ω²/k²,  μ=|G*|",
          "explanation": "ρは密度、ωは角周波数、kは複素波数です。実際の粘弾性推定は波動伝播・反射・反転処理と装置モデルに依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s1-heart": {
    "purpose": "心臓造影, Delayed Enhanced, 心筋遅延造影",
    "region": "心臓",
    "references": [
      {
        "title": "Standardized cardiovascular magnetic resonance imaging protocols: 2020 update",
        "url": "https://jcmr-online.biomedcentral.com/articles/10.1186/s12968-020-00607-1"
      }
    ],
    "sequences": [
      {
        "name": "FIESTA",
        "principle": "バランスドSSFP系の製品名です。方式名はメーカー依存です。",
        "image": "水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。",
        "terms": [
          "FIESTA",
          "SSFP",
          "T2",
          "T1"
        ],
        "equation": "コントラストは概ねT₂/T₁に依存",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
          }
        ],
        "guideEquation": {
          "title": "balanced SSFPのコントラスト概念",
          "formula": "コントラストは概ねT₂/T₁に依存",
          "explanation": "実信号はTR、フリップ角、位相、オフレゾナンスにも依存します。FIESTAはGEのbalanced SSFP呼称です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "バランスドSSFP系の製品名です。水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。方式名はメーカー依存です。"
      },
      {
        "name": "CINE Short axis / 4chamber",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "equation": "I(t₁), I(t₂), …, I(tₙ)",
        "guideEquation": {
          "title": "心電図同期Cine（時系列）",
          "formula": "I(t₁), I(t₂), …, I(tₙ)",
          "explanation": "心周期の複数時相を並べ、壁運動や容積の変化を観察します。取得系列そのものの信号式は実装に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "STIR Short axis / 4chamber",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T1 Map",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TI)=M₀·(1−2·exp(−TI/T₁))",
        "guideEquation": {
          "title": "反転回復によるT₁マッピングの理想化モデル",
          "formula": "M_z(TI)=M₀·(1−2·exp(−TI/T₁))",
          "explanation": "各TIの信号を取得してT₁を推定します。MOLLI等では心拍、読出し、反転効率、補正モデルが推定値に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Perfusion",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Delayed Short axis / Long axis",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁)",
        "guideEquation": {
          "title": "反転回復（遅延造影の信号選択）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁)",
          "explanation": "TIにより組織の縦磁化を調整します。心筋遅延造影ではnullingや位相感度再構成など撮像条件に依存し、この式だけで造影の見え方は決まりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s1-enterography": {
    "purpose": "小腸エンテログラフィー, 小腸MRI",
    "region": "小腸",
    "references": [],
    "sequences": [
      {
        "name": "Cor: Cube T2W FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Cor: T2W SSFSE",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2",
          "FSE"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Cor: T2W FS SSFSE",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2",
          "FSE"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: T2W SSFSE",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2",
          "FSE"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: T1W DualEcho",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "Δφ(TE)=2π·Δf·TE",
        "guideEquation": {
          "title": "水・脂肪の位相差（多エコー法の基礎）",
          "formula": "Δφ(TE)=2π·Δf·TE",
          "explanation": "TEに応じて水と脂肪の位相差が変化します。複数エコーと信号モデルから水・脂肪を分離します。PDFFはT₁/T₂*やスペクトル等の補正条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影時 Dynamic LAVA Cor: Pre, Smart Prep, 70 sec, 120 sec, 3 min, 7 min",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "Smart Prep",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-spine-routine": {
    "purpose": "椎体検査, 脊椎ルーチン, 脊椎MRI",
    "region": "脊椎",
    "references": [],
    "sequences": [
      {
        "name": "Sag: T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: T1W",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: Cube STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "Cube",
          "TI",
          "反転回復"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: T1W",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-spine-contrast": {
    "purpose": "椎体造影, 脊椎造影MRI",
    "region": "脊椎",
    "references": [],
    "sequences": [
      {
        "name": "T1W",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T1W Flex (Water, In)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "脂肪抑制T1W",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-whole-spine-heme": {
    "purpose": "全脊椎, 血液内科, 脂肪髄の確認",
    "region": "全脊椎",
    "references": [],
    "sequences": [
      {
        "name": "2D, 2 Station, Sagのみ",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "terms": [
          "ti"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: T1W Flex (Water, In, Out, Fat)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-whole-spine-neuro": {
    "purpose": "全脊椎, 神経内科, 髄内病変の確認",
    "region": "全脊椎",
    "references": [],
    "sequences": [
      {
        "name": "3 Station, Sag and Ax",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "terms": [
          "ti"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: T2W (2D)",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: T1W (2D)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: STIR (3D)",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W (2D)",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: T1W (2D)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-whole-spine-meta": {
    "purpose": "全脊椎, 転移検索, 播種検索",
    "region": "全脊椎",
    "references": [
      {
        "title": "Multidisciplinary management of spinal metastases: what the radiologist needs to know",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9815745/"
      }
    ],
    "sequences": [
      {
        "name": "2 Station, Sagのみ",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "terms": [
          "ti"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: Cube T1W (3D)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "Cube",
          "T1"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: STIR (2D)",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Axはreformationで作成",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "terms": [
          "ti"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s2-spine-treatment": {
    "purpose": "治療計画, 腫瘍放射線科, IMRT",
    "region": "脊椎",
    "references": [
      {
        "title": "Treatment of Metastatic Spinal Disease: What the Radiologist Needs to Know",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10996317/"
      }
    ],
    "sequences": [
      {
        "name": "3D Ax T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "3D Ax T1W",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "3D Sag Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      }
    ]
  },
  "deck-s3-mediastinum": {
    "purpose": "縦隔, 縦隔病変",
    "region": "胸部",
    "references": [],
    "sequences": [
      {
        "name": "単純 Ax: LAVA (dual, FS), SSFSE, STIR, DWI",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "LAVA",
          "FSE",
          "TI",
          "DWI",
          "反転回復"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Sag: Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "造影: CE LAVA",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s3-chest-other": {
    "purpose": "胸部その他, 胸部病変",
    "region": "胸部",
    "references": [],
    "sequences": [
      {
        "name": "単純 Ax: LAVA (dual, FS), SSFSE, DWI, (T2*, STIR)",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "LAVA",
          "FSE",
          "DWI",
          "T2*",
          "TI",
          "反転回復"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Cor or Sag: STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影: CE LAVA",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s4-mrcp": {
    "purpose": "胆嚢膵臓, MRCP, 胆道・膵管評価",
    "region": "腹部",
    "references": [
      {
        "title": "胆嚢・胆道の標準的撮像法（日本医学放射線学会）",
        "url": "https://jrs-gl.radiology.jp/articles/3287/"
      }
    ],
    "sequences": [
      {
        "name": "Ax: LAVA (dual, FS)",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: SSFSE",
        "principle": "Single-shot fast spin echo系。1回の励起後に高速にエコー列を収集し、動きの影響を抑えやすい反面、空間分解能やぼけとの兼ね合いがあります。",
        "terms": [
          "FSE"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T1W Dual Echo",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "Δφ(TE)=2π·Δf·TE",
        "guideEquation": {
          "title": "水・脂肪の位相差（多エコー法の基礎）",
          "formula": "Δφ(TE)=2π·Δf·TE",
          "explanation": "TEに応じて水と脂肪の位相差が変化します。複数エコーと信号モデルから水・脂肪を分離します。PDFFはT₁/T₂*やスペクトル等の補正条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Cor: Cube T2W FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Cor: 3D MRCP",
        "image": "強いT2強調で長いT2を持つ胆汁・膵液を高信号にし、周囲組織とのコントラストで胆膵管を描出します。",
        "terms": [
          "T2"
        ],
        "equation": "S(TE)≈S₀·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂減衰（強いT₂強調の概念）",
          "formula": "S(TE)≈S₀·exp(−TE/T₂)",
          "explanation": "長いT₂を持つ静止液体が相対的に高信号になります。実際のMRCP/MRUはFSE取得や脂肪抑制などにも依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "強いT2強調で長いT2を持つ胆汁・膵液を高信号にし、周囲組織とのコントラストで胆膵管を描出します。"
      },
      {
        "name": "2D MRCP (Radial, Cine)",
        "image": "強いT2強調で長いT2を持つ胆汁・膵液を高信号にし、周囲組織とのコントラストで胆膵管を描出します。",
        "terms": [
          "T2"
        ],
        "equation": "S(TE)≈S₀·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂減衰（強いT₂強調の概念）",
          "formula": "S(TE)≈S₀·exp(−TE/T₂)",
          "explanation": "長いT₂を持つ静止液体が相対的に高信号になります。実際のMRCP/MRUはFSE取得や脂肪抑制などにも依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "強いT2強調で長いT2を持つ胆汁・膵液を高信号にし、周囲組織とのコントラストで胆膵管を描出します。"
      },
      {
        "name": "obCor: Med TE",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s4-pancreas": {
    "purpose": "膵臓造影, 膵腫瘍造影",
    "region": "腹部",
    "references": [],
    "sequences": [
      {
        "name": "Dynamic LAVA: Pre + 5 Phase (Smart Prep)",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "Smart Prep",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s4-kidney": {
    "purpose": "腎臓・副腎, 腎副腎単純・造影",
    "region": "腹部",
    "references": [],
    "sequences": [
      {
        "name": "単純 Ax: LAVA (dual, FS), SSFSE, T2W FS, DWI, T2*",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "LAVA",
          "FSE",
          "T2",
          "DWI",
          "T2*",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Cor: SSFSE, (FIESTA)",
        "principle": "バランスドSSFP系の製品名です。方式名はメーカー依存です。",
        "image": "水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。",
        "terms": [
          "FSE",
          "FIESTA",
          "SSFP",
          "T2",
          "T1"
        ],
        "equation": "コントラストは概ねT₂/T₁に依存",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
          }
        ],
        "guideEquation": {
          "title": "balanced SSFPのコントラスト概念",
          "formula": "コントラストは概ねT₂/T₁に依存",
          "explanation": "実信号はTR、フリップ角、位相、オフレゾナンスにも依存します。FIESTAはGEのbalanced SSFP呼称です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "バランスドSSFP系の製品名です。水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。方式名はメーカー依存です。"
      },
      {
        "name": "Dynamic LAVA: Pre + 5 Phase (Smart Prep)",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "Smart Prep",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "CE LAVA",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s4-mru": {
    "purpose": "MRU, 尿路評価, 尿路MRI",
    "region": "腹部",
    "references": [],
    "sequences": [
      {
        "name": "Ax: LAVA (dual, FS), SSFSE, T2W FS, DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "LAVA",
          "FSE",
          "T2",
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Cor: SSFSE, 3D MRU, 2D MRU",
        "principle": "尿路内の液体信号を利用する撮像の総称。2D/3Dや水強調の度合いなど方式は登録名・装置設定によって異なります。",
        "terms": [
          "FSE"
        ],
        "equation": "S(TE)≈S₀·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂減衰（強いT₂強調の概念）",
          "formula": "S(TE)≈S₀·exp(−TE/T₂)",
          "explanation": "長いT₂を持つ静止液体が相対的に高信号になります。実際のMRCP/MRUはFSE取得や脂肪抑制などにも依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: 2D MRU (Rt/Lt)",
        "principle": "尿路内の液体信号を利用する撮像の総称。2D/3Dや水強調の度合いなど方式は登録名・装置設定によって異なります。",
        "equation": "S(TE)≈S₀·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂減衰（強いT₂強調の概念）",
          "formula": "S(TE)≈S₀·exp(−TE/T₂)",
          "explanation": "長いT₂を持つ静止液体が相対的に高信号になります。実際のMRCP/MRUはFSE取得や脂肪抑制などにも依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s4-abdomen": {
    "purpose": "腹部その他, 脾臓, 腹部腫瘤",
    "region": "腹部",
    "references": [],
    "sequences": [
      {
        "name": "単純 Ax: LAVA (dual, FS), SSFSE, T2W FS, DWI, T2*",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "LAVA",
          "FSE",
          "T2",
          "DWI",
          "T2*",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Cor: SSFSE, Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "FSE",
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Dynamic LAVA: Pre + 5 Phase (Smart Prep)",
        "principle": "脂肪抑制を含む3D spoiled GRE系の製品名・実装名です。撮像原理の細部や脂肪水分離方式はメーカー・設定に依存します。",
        "terms": [
          "LAVA",
          "Smart Prep",
          "GRE"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/-/media/24a180e81ce34d18a5567a5e42315b64.pdf"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影: CE LAVA or T1W FS",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "LAVA",
          "T1"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s5-pregnancy": {
    "purpose": "妊婦腹部・骨盤部, 妊娠中の腹部・骨盤MRI",
    "region": "骨盤",
    "references": [],
    "sequences": [
      {
        "name": "Ax: T2W, T1W, T1W FS, DWI, LAVA (dual, FS)",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "T2",
          "T1",
          "DWI",
          "LAVA",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Cor: T2W, (FIESTA)",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2",
          "FIESTA"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
          }
        ],
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: Cube T2W, (FIESTA)",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2",
          "FIESTA"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          },
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      }
    ]
  },
  "deck-s5-uterus-ovary": {
    "purpose": "骨盤部, 子宮・卵巣, 卵巣評価",
    "region": "骨盤内臓器",
    "references": [
      {
        "title": "ESUR consensus MRI for endometriosis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12559084/"
      }
    ],
    "sequences": [
      {
        "name": "単純 Ax: T1W, T2W, T1W FS, DWI, LAVA-Flex",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "T1",
          "T2",
          "DWI",
          "LAVA",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Cor: T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "単純 Sag: Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "造影 Ax: T1W FS",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影 Sag: T1W FS",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Dynamic Sag FS: Pre + 5 Phase",
        "principle": "造影前後の複数時相を撮り、時間的な造影信号変化を比較します。撮像タイミングと各時相の意味は施設手順に従います。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s5-prostate-bladder": {
    "purpose": "前立腺・膀胱, 前立腺MRI, 膀胱腫瘍",
    "region": "骨盤内臓器",
    "references": [
      {
        "title": "Evidence-based guideline recommendations on multiparametric MRI in prostate cancer",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8932419/"
      }
    ],
    "sequences": [
      {
        "name": "単純 Ax: T1W, T2W, T2W FS, DWI",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "T1",
          "T2",
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Cor: T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "単純 Sag: Cube T2W",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "DWI Ax: b1000, b1500",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Computed b2000",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Dynamic Ax: Pre + 5 Phase",
        "principle": "造影前後の複数時相を撮り、時間的な造影信号変化を比較します。撮像タイミングと各時相の意味は施設手順に従います。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-rotator-cuff": {
    "purpose": "腱板, 腱板損傷, 腱板断裂",
    "region": "肩関節",
    "references": [
      {
        "title": "Rotator cuff assessment on imaging",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8102769/"
      }
    ],
    "sequences": [
      {
        "name": "Cor: Cube T2W, T2W, PDW FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: T2W, PDW FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: PDW FS",
        "principle": "脂肪抑制の指定。周波数選択、反転回復、水脂肪分離など複数方式があり、表記だけで具体的な方式は決まりません。",
        "terms": [
          "反転回復"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-shoulder-labrum": {
    "purpose": "関節唇, 肩関節脱臼, 関節唇損傷",
    "region": "肩関節",
    "references": [],
    "sequences": [
      {
        "name": "Cor: Cube T2*, T2W, PDW FS, T2*",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "Cube",
          "T2*",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Sag: T2W, PDW FS",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Ax: T2*",
        "principle": "T2*強調GRE系。横緩和に加え局所磁場不均一の影響を受け、磁化率差による信号低下が強調されます。",
        "terms": [
          "T2*",
          "GRE"
        ],
        "equation": "S(TE)≈S₀·exp(−TE/T₂*),  1/T₂*=1/T₂+1/T₂′",
        "guideEquation": {
          "title": "T₂*減衰",
          "formula": "S(TE)≈S₀·exp(−TE/T₂*),  1/T₂*=1/T₂+1/T₂′",
          "explanation": "T₂に静磁場不均一などによる位相分散の影響が加わった見かけの減衰です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-elbow": {
    "purpose": "肘関節, 靱帯・軟骨, 肘靱帯損傷",
    "region": "肘関節",
    "references": [],
    "sequences": [
      {
        "name": "Cor: T2*, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2*",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: T1W, T2*, STIR, T2*(3D)",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "T2*",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-hip": {
    "purpose": "股関節, 股関節痛, 大腿骨頭",
    "region": "股関節",
    "references": [],
    "sequences": [
      {
        "name": "Cor: T2W, T1W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T1W, STIR, DWI",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "TI",
          "DWI",
          "反転回復"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-knee": {
    "purpose": "膝関節, 靱帯損傷, 半月板損傷",
    "region": "膝関節",
    "references": [
      {
        "title": "ESR essentials: MRI of the knee—practice recommendations by ESSR",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11399221/"
      }
    ],
    "sequences": [
      {
        "name": "Sag: Cube PDW, T2*, PDW",
        "principle": "T2*強調GRE系。横緩和に加え局所磁場不均一の影響を受け、磁化率差による信号低下が強調されます。",
        "terms": [
          "Cube",
          "T2*",
          "GRE"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Cor: T2*, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2*",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-acl": {
    "purpose": "靱帯再建後, ACL再建後, 前十字靱帯再建後",
    "region": "膝関節",
    "references": [
      {
        "title": "Magnetic Resonance Imaging of Anterior Cruciate Ligament Injury",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11463185/"
      }
    ],
    "sequences": [
      {
        "name": "ACLに平行なSag: PDW",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ACLに直交するAx: PDW",
        "principle": "登録された撮像名・補助指定です。略語だけでパルス系列や物理原理を一意に定められない場合があるため、施設の正式プロトコル表・装置メーカー資料で確認してください。",
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s6-ankle": {
    "purpose": "足関節, 足部, 足関節痛",
    "region": "足関節・足部",
    "references": [],
    "sequences": [
      {
        "name": "Cor: T1W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag: T1W, T2*, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "T2*",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-hand-mass": {
    "purpose": "手根骨・手指骨, 腫瘤, 手指腫瘤",
    "region": "手関節・手指",
    "references": [],
    "sequences": [
      {
        "name": "Cor or Sag: Cube T2W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "Cube",
          "T2",
          "TI",
          "反転回復"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T1W, T1W FS, T2W, STIR, DWI",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "T2",
          "TI",
          "DWI",
          "反転回復"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "CE: 3D FS",
        "principle": "脂肪抑制の指定。周波数選択、反転回復、水脂肪分離など複数方式があり、表記だけで具体的な方式は決まりません。",
        "terms": [
          "反転回復"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-hand-bone": {
    "purpose": "手根骨・手指骨, 炎症・骨病変",
    "region": "手関節・手指",
    "references": [],
    "sequences": [
      {
        "name": "Cor: T2W, T1W, T1W FS, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W, T1W, STIR, DWI, T2*",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "DWI",
          "T2*",
          "反転回復"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "CE: 3D FS",
        "principle": "脂肪抑制の指定。周波数選択、反転回復、水脂肪分離など複数方式があり、表記だけで具体的な方式は決まりません。",
        "terms": [
          "反転回復"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-extremity-mass": {
    "purpose": "四肢腫瘤, 上腕腫瘤, 前腕腫瘤, 大腿骨腫瘤, 下腿腫瘤",
    "region": "四肢・軟部組織",
    "references": [],
    "sequences": [
      {
        "name": "Cor or Sag: Cube T2W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "Cube",
          "T2",
          "TI",
          "反転回復"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T1W, T1W FS, T2W, STIR, DWI",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "T2",
          "TI",
          "DWI",
          "反転回復"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "CE: 3D FS",
        "principle": "脂肪抑制の指定。周波数選択、反転回復、水脂肪分離など複数方式があり、表記だけで具体的な方式は決まりません。",
        "terms": [
          "反転回復"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-extremity-bone": {
    "purpose": "四肢炎症, 四肢骨病変, 骨髄炎",
    "region": "四肢・軟部組織",
    "references": [],
    "sequences": [
      {
        "name": "Cor: T2W, T1W, T1W FS, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Ax: T2W, T1W, STIR, DWI, T2*",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "DWI",
          "T2*",
          "反転回復"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "CE: 3D FS",
        "principle": "脂肪抑制の指定。周波数選択、反転回復、水脂肪分離など複数方式があり、表記だけで具体的な方式は決まりません。",
        "terms": [
          "反転回復"
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-full-muscle": {
    "purpose": "下肢全長骨格筋, 骨格筋MRI",
    "region": "下肢全長",
    "references": [],
    "sequences": [
      {
        "name": "単純 Cor: T2W, T1W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T2",
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "単純 Ax: T1W, STIR",
        "principle": "反転回復法で脂肪信号を抑える画像。脂肪抑制の均一性を得やすい一方、造影後の評価への使用は施設手順を確認します。",
        "terms": [
          "T1",
          "TI",
          "反転回復"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影 Cor: T1W FS",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "造影 Ax: T1W FS",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s7-body-dwi": {
    "purpose": "Body DWI, 全身DWI",
    "region": "全身",
    "references": [
      {
        "title": "Multiparametric whole-body MRI with DWI and ADC mapping",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6170723/"
      }
    ],
    "sequences": [
      {
        "name": "Ax (体幹部): DWI, T2W",
        "principle": "拡散強調画像。拡散に敏感な傾斜磁場により水分子運動に応じて信号が減衰します。DWI単独ではT2 shine-throughを除けないためADCも確認します。",
        "terms": [
          "DWI",
          "T2",
          "拡散強調",
          "T2 shine-through",
          "ADC"
        ],
        "equation": "S(b)=S₀·exp(−b·ADC)",
        "guideEquation": {
          "title": "拡散減衰（単指数近似）",
          "formula": "S(b)=S₀·exp(−b·ADC)",
          "explanation": "bは拡散感度、ADCは見かけの拡散係数です。複数b値から求める近似で、灌流成分や多成分拡散は含みません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Cor: IR FRFSE, LAVA-Flex (Water, InPhase, OutPhase)",
        "principle": "水・脂肪の位相差を利用する撮像。エコー時間により同位相／逆位相となり、混在ボクセルで信号が変化します。",
        "terms": [
          "FSE",
          "LAVA"
        ],
        "equation": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa"
          }
        ],
        "guideEquation": {
          "title": "反転回復（IR）",
          "formula": "M_z(TI)/M₀≈1−2·exp(−TI/T₁),  TI_null≈T₁·ln2",
          "explanation": "理想的な完全反転・十分な回復を仮定した近似です。STIRは脂肪、FLAIRは髄液など、対象のT₁に合わせてTIを選び信号を抑えます。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "Sag (全脊椎): T1W, SITR",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-ms": {
    "purpose": "多発性硬化症, MS",
    "region": "頭部",
    "references": [
      {
        "title": "Expert Panel Consensus Guidelines on MRI in Multiple Sclerosis (2026)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13522060/"
      }
    ],
    "sequences": [
      {
        "name": "SWAN",
        "principle": "磁化率差に敏感な3D GRE系の撮像（名称・処理はメーカー実装依存）。微小出血や静脈などで磁化率による信号変化が目立つことがあります。",
        "terms": [
          "SWAN",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/swan"
          }
        ],
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T2W Ax 1 mm",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Cube FLAIR 1 mm",
        "principle": "IR法で髄液信号を抑えたT2系画像。水抑制により脳室・脳溝近傍の病変を見やすくする設計です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-als": {
    "purpose": "筋萎縮性側索硬化症, ALS",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "SWAN",
        "principle": "磁化率差に敏感な3D GRE系の撮像（名称・処理はメーカー実装依存）。微小出血や静脈などで磁化率による信号変化が目立つことがあります。",
        "terms": [
          "SWAN",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/swan"
          }
        ],
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T2W Ax 1 mm",
        "principle": "T2強調は横磁化の減衰差を利用します。T2 MapはT2値を推定する定量画像です。",
        "image": "自由水など長いT2成分が高信号になりやすい撮像です。",
        "terms": [
          "T2"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₂強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "長いTRでT₁差を抑え、TEによるT₂減衰差を利用します。FSEでは実効TEやecho trainも信号に影響します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "T2強調は横磁化の減衰差を利用し、自由水など長いT2成分が高信号になりやすい撮像です。T2 MapはT2値を推定する定量画像です。"
      },
      {
        "name": "Cube FLAIR 1 mm",
        "principle": "IR法で髄液信号を抑えたT2系画像。水抑制により脳室・脳溝近傍の病変を見やすくする設計です。",
        "terms": [
          "Cube",
          "T2"
        ],
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/cube"
          }
        ],
        "guideEquation": {
          "title": "名称だけでは式を特定できない系列",
          "formula": "—",
          "explanation": "位置決め・再構成・装置固有名などは、系列名だけでは信号方程式を一意に定められません。対応する撮像方式と装置設定を確認してください。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "内耳FIESTA",
        "principle": "バランスドSSFP系の製品名です。方式名はメーカー依存です。",
        "image": "水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。",
        "terms": [
          "FIESTA",
          "SSFP",
          "T2",
          "T1"
        ],
        "equation": "コントラストは概ねT₂/T₁に依存",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/cardiovascular-imaging-for-signa"
          }
        ],
        "guideEquation": {
          "title": "balanced SSFPのコントラスト概念",
          "formula": "コントラストは概ねT₂/T₁に依存",
          "explanation": "実信号はTR、フリップ角、位相、オフレゾナンスにも依存します。FIESTAはGEのbalanced SSFP呼称です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        },
        "guidePrinciple": "バランスドSSFP系の製品名です。水・血液などの液体が高信号になりやすく、T2/T1比に関連するコントラストを示します。方式名はメーカー依存です。"
      },
      {
        "name": "SPGR Sag",
        "principle": "Spoiled gradient echo系。残留横磁化を抑えたGREの製品呼称で、T1強調や高分解能3D撮像などに用いられます。",
        "terms": [
          "SPGR",
          "Spoiled gradient echo",
          "GRE",
          "T1"
        ],
        "equation": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
        "guideEquation": {
          "title": "spoiled GREの近似",
          "formula": "S∝ρ·sinα·(1−E₁)/(1−E₁cosα)·exp(−TE/T₂*),  E₁=exp(−TR/T₁)",
          "explanation": "短TR・フリップ角・T₁回復が信号に関わる代表式です。メーカー系列の実装、脂肪抑制、水脂肪分離、並列撮像や再構成はこの式だけでは表せません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-pd": {
    "purpose": "パーキンソン病, PD",
    "region": "頭部",
    "references": [
      {
        "title": "Imaging in Parkinson’s disease",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6280219/"
      }
    ],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "SWAN",
        "principle": "磁化率差に敏感な3D GRE系の撮像（名称・処理はメーカー実装依存）。微小出血や静脈などで磁化率による信号変化が目立つことがあります。",
        "terms": [
          "SWAN",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/swan"
          }
        ],
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-parkinsonism": {
    "purpose": "パーキンソン症候群",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-vap": {
    "purpose": "脳血管性パーキンソニズム, VaP",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-drug-parkinsonism": {
    "purpose": "薬剤性パーキンソニズム",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-ad": {
    "purpose": "アルツハイマー型認知症, AD",
    "region": "頭部",
    "references": [
      {
        "title": "Radiological assessment of dementia: inter-society consensus",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9508052/"
      }
    ],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-msa": {
    "purpose": "多系統萎縮症, MSA, MSA-P, MSA-C",
    "region": "頭部",
    "references": [
      {
        "title": "Multiple system atrophy: practical guide to diagnosis and management",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10314081/"
      }
    ],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-cbd": {
    "purpose": "大脳皮質基底核変性症, CBD",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-cbs": {
    "purpose": "大脳皮質基底核症候群, CBS",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-drpla": {
    "purpose": "歯状核赤核淡蒼球ルイ体萎縮症, DRPLA",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-hd": {
    "purpose": "ハンチントン病, HD",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-psp": {
    "purpose": "進行性核上性麻痺, PSP",
    "region": "頭部",
    "references": [
      {
        "title": "Imaging Criteria for the Diagnosis of Progressive Supranuclear Palsy",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10252358/"
      }
    ],
    "sequences": [
      {
        "name": "QSM",
        "principle": "定量的磁化率マッピング。GRE位相データなどから組織の磁化率分布を推定する後処理です。位相処理・背景磁場除去などの影響を受けます。",
        "terms": [
          "QSM",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "SWAN",
        "principle": "磁化率差に敏感な3D GRE系の撮像（名称・処理はメーカー実装依存）。微小出血や静脈などで磁化率による信号変化が目立つことがあります。",
        "terms": [
          "SWAN",
          "GRE"
        ],
        "equation": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
        "references": [
          {
            "title": "メーカー公式資料を開く ↗",
            "url": "https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/swan"
          }
        ],
        "guideEquation": {
          "title": "磁化率と位相の関係（概念式）",
          "formula": "ΔB(r)=B₀·(d*χ)(r),  Δf=γ·ΔB/(2π)",
          "explanation": "位相から局所磁場を求め、双極子場モデルを用いて磁化率分布χを推定します。実装では背景磁場除去と逆問題の正則化が必要です。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "T2W/T1W Sag (小脳)",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T2",
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-et": {
    "purpose": "本態性振戦, ET",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "メラニン画像 T1W 1.5 mm",
        "principle": "T1強調は縦磁化の回復差を利用します。T1 MapはT1値を推定して画素ごとに示す定量画像で、通常のT1強調像とは異なります。",
        "terms": [
          "T1"
        ],
        "equation": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
        "guideEquation": {
          "title": "T₁強調SEの近似",
          "formula": "S∝ρ·(1−exp(−TR/T₁))·exp(−TE/T₂)",
          "explanation": "短いTRでT₁回復差を出しやすくする考え方です。GREや水脂肪分離を併用する実系列では、このSE式はそのまま当てはまりません。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-melas": {
    "purpose": "MELAS, ミトコンドリア病",
    "region": "頭部",
    "references": [
      {
        "title": "CT and MRI imaging of the brain in MELAS syndrome",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3789935/"
      }
    ],
    "sequences": [
      {
        "name": "MRA",
        "principle": "血管撮像の総称です。TOFなら流入効果、位相差法なら速度に応じた位相差、造影MRAなら造影剤によるT1短縮を利用します。登録名だけでは方式を断定できません。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
        "guideEquation": {
          "title": "TOF流入効果（概念）",
          "formula": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
          "explanation": "撮像スラブへ新しく流入する血液は縦磁化が比較的保たれ、血管信号を作ります。流速、流れ方向、スラブ厚、飽和条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ASL",
        "principle": "動脈血水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。造影剤を用いませんが、標識効率や到達時間の影響を受けます。",
        "terms": [
          "ASL"
        ],
        "equation": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
        "guideEquation": {
          "title": "pCASL定量モデル（代表形）",
          "formula": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
          "explanation": "ΔMはlabel/control差、PLDは標識後待ち時間、τは標識時間、αは標識効率です。採用する定量式は取得方式・仮定で異なります。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-epilepsy": {
    "purpose": "てんかん",
    "region": "頭部",
    "references": [
      {
        "title": "ILAE consensus recommendations for structural MRI in epilepsy",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31135062/"
      }
    ],
    "sequences": [
      {
        "name": "MRA",
        "principle": "血管撮像の総称です。TOFなら流入効果、位相差法なら速度に応じた位相差、造影MRAなら造影剤によるT1短縮を利用します。登録名だけでは方式を断定できません。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
        "guideEquation": {
          "title": "TOF流入効果（概念）",
          "formula": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
          "explanation": "撮像スラブへ新しく流入する血液は縦磁化が比較的保たれ、血管信号を作ります。流速、流れ方向、スラブ厚、飽和条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ASL",
        "principle": "動脈血水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。造影剤を用いませんが、標識効率や到達時間の影響を受けます。",
        "terms": [
          "ASL"
        ],
        "equation": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
        "guideEquation": {
          "title": "pCASL定量モデル（代表形）",
          "formula": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
          "explanation": "ΔMはlabel/control差、PLDは標識後待ち時間、τは標識時間、αは標識効率です。採用する定量式は取得方式・仮定で異なります。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-ccf": {
    "purpose": "頸動脈海綿静脈洞瘻, CCF",
    "region": "頭部",
    "references": [
      {
        "title": "Post-traumatic carotid-cavernous fistula: MRI case report",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10070086/"
      }
    ],
    "sequences": [
      {
        "name": "MRA",
        "principle": "血管撮像の総称です。TOFなら流入効果、位相差法なら速度に応じた位相差、造影MRAなら造影剤によるT1短縮を利用します。登録名だけでは方式を断定できません。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
        "guideEquation": {
          "title": "TOF流入効果（概念）",
          "formula": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
          "explanation": "撮像スラブへ新しく流入する血液は縦磁化が比較的保たれ、血管信号を作ります。流速、流れ方向、スラブ厚、飽和条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ASL",
        "principle": "動脈血水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。造影剤を用いませんが、標識効率や到達時間の影響を受けます。",
        "terms": [
          "ASL"
        ],
        "equation": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
        "guideEquation": {
          "title": "pCASL定量モデル（代表形）",
          "formula": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
          "explanation": "ΔMはlabel/control差、PLDは標識後待ち時間、τは標識時間、αは標識効率です。採用する定量式は取得方式・仮定で異なります。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-moyamoya": {
    "purpose": "もやもや病",
    "region": "頭部",
    "references": [
      {
        "title": "Diagnostic Criteria for Moyamoya Disease: 2021 Revised Version",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9357455/"
      }
    ],
    "sequences": [
      {
        "name": "MRA",
        "principle": "血管撮像の総称です。TOFなら流入効果、位相差法なら速度に応じた位相差、造影MRAなら造影剤によるT1短縮を利用します。登録名だけでは方式を断定できません。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
        "guideEquation": {
          "title": "TOF流入効果（概念）",
          "formula": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
          "explanation": "撮像スラブへ新しく流入する血液は縦磁化が比較的保たれ、血管信号を作ります。流速、流れ方向、スラブ厚、飽和条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ASL",
        "principle": "動脈血水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。造影剤を用いませんが、標識効率や到達時間の影響を受けます。",
        "terms": [
          "ASL"
        ],
        "equation": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
        "guideEquation": {
          "title": "pCASL定量モデル（代表形）",
          "formula": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
          "explanation": "ΔMはlabel/control差、PLDは標識後待ち時間、τは標識時間、αは標識効率です。採用する定量式は取得方式・仮定で異なります。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  },
  "deck-s8-stenosis": {
    "purpose": "動脈狭窄, 脳血管狭窄",
    "region": "頭部",
    "references": [],
    "sequences": [
      {
        "name": "MRA",
        "principle": "血管撮像の総称です。TOFなら流入効果、位相差法なら速度に応じた位相差、造影MRAなら造影剤によるT1短縮を利用します。登録名だけでは方式を断定できません。",
        "terms": [
          "T1"
        ],
        "equation": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
        "guideEquation": {
          "title": "TOF流入効果（概念）",
          "formula": "M_z(TR)=M₀·(1−exp(−TR/T₁))",
          "explanation": "撮像スラブへ新しく流入する血液は縦磁化が比較的保たれ、血管信号を作ります。流速、流れ方向、スラブ厚、飽和条件に依存します。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      },
      {
        "name": "ASL",
        "principle": "動脈血水プロトンを磁気標識し、標識画像と対照画像の差から灌流を推定します。造影剤を用いませんが、標識効率や到達時間の影響を受けます。",
        "terms": [
          "ASL"
        ],
        "equation": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
        "guideEquation": {
          "title": "pCASL定量モデル（代表形）",
          "formula": "f ∝ (ΔM/M₀)·exp(PLD/T₁,blood) / [α·T₁,blood·(1−exp(−τ/T₁,blood))]",
          "explanation": "ΔMはlabel/control差、PLDは標識後待ち時間、τは標識時間、αは標識効率です。採用する定量式は取得方式・仮定で異なります。",
          "caution": "近似モデルです。実際の信号・設定は装置と撮像条件で変わります。"
        }
      }
    ]
  }
};

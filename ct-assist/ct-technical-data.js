'use strict';
// Bibliographic navigation only. No protected guideline text is stored.
const ctTechnicalSources = (() => {
 const jsct='https://www.jsct-tech.org/members/';
 const chapter=(code,title,terms)=>({source:'JSCT Technical Guidelines 2024',year:'2024（2025年6月発行）',category:'CT技術',title,terms,url:jsct+'members_only/guideline2024/JSCT_TG2024_'+code+'.pdf',access:'閲覧にパスワードが必要',index:jsct+'guideline.html'});
 return [
 chapter('1','受入・不変性試験','JIS 品質管理 QA QC 受入試験'),
 chapter('2','保守点検','日常点検 保守 装置管理'),
 chapter('3','画質評価','SNR CNR MTF TTF NPS 解像度 ノイズ 低コントラスト'),
 chapter('4','線量評価・最適化','被ばく CTDIvol DLP DRL 線量低減'),
 chapter('5','画像処理','再構成 MPR 画像処理'),
 chapter('6','造影関連','造影剤 注入 タイミング ボーラストラッキング CTA'),
 chapter('7','Multi energy 撮影技術','デュアルエナジー DECT GSI 物質弁別 単色 X線'),
 chapter('8_0','部位別撮影技術：総論','臨床 プロトコル'),
 chapter('8_1','部位別撮影技術：頭部','脳 頭部 CT'),
 chapter('8_2','部位別撮影技術：頭頸部','頸部 顔面 副鼻腔'),
 chapter('8_3','部位別撮影技術：胸部','肺 縦隔'),
 chapter('8_4','部位別撮影技術：腹部','肝臓 膵臓 腎臓 骨盤'),
 chapter('8_5','部位別撮影技術：心臓','冠動脈 CCTA 心電図'),
 chapter('8_6','部位別撮影技術：血管系','CTA 大動脈 血管'),
 chapter('8_7','部位別撮影技術：整形外科','骨 関節 脊椎'),
 chapter('9','小児撮影技術','小児 被ばく 線量'),
 {source:'Japan DRLs 2025',year:'2025',category:'線量管理',title:'日本の診断参考レベル',terms:'CTDIvol DLP 成人 小児 心臓 治療計画 CT 線量最適化',url:'https://j-rime.qst.go.jp/report/JapanDRLs2025_ja.pdf',access:'公開PDF'},
 {source:'日本CT検診学会',year:'2024年3月・第6版',category:'肺がん検診',title:'肺結節の判定基準と経過観察',terms:'低線量 CT 肺癌 肺がん GGN 充実型 部分充実型',url:'https://jscts.org/pdf/guideline/gls6th202403.pdf',access:'公開PDF'},
 {source:'日本CT検診学会',year:'2024年3月',category:'肺がん検診',title:'肺結節の判定・経過観察図',terms:'低線量 CT 肺がん 結節 フローチャート',url:'https://jscts.org/pdf/guideline/gls6thfig202403.pdf',access:'公開PDF'},
 {source:'日本CT検診学会',year:'旧資料',category:'肺がん検診',title:'肺癌検診用MDCT撮影マニュアル',terms:'低線量 肺 CT 撮影条件',url:'https://jscts.org/pdf/guideline/mdct20070502.pdf',access:'公開PDF'},
 {source:'日本CT検診学会',year:'旧資料',category:'肺がん検診',title:'胸部CT検診用CT撮影マニュアル',terms:'肺 検診 撮影条件',url:'https://jscts.org/pdf/guideline/CT2004.pdf',access:'公開PDF'},
 {source:'日本放射線技術学会',year:'2015年の発刊案内',category:'撮影標準化',title:'X線CT撮影における標準化 GALACTIC 改訂2版',terms:'部位別 撮影プロトコル 書籍',url:'https://www.jsrt.or.jp/data/news/21292/',access:'発刊案内・本文は書籍'},
 {source:'ACR',year:'随時改訂',category:'海外資料',title:'CT Practice Parameters and Technical Standards',terms:'米国 撮影技術 安全 品質管理',url:'https://www.acr.org/clinical-resources/clinical-tools-and-reference/practice-parameters-and-technical-standards',access:'公式資料一覧・英語'}
 ];
})();

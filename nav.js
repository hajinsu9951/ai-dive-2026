/* 모든 웹 맨 위에 같은 이동 막대를 넣습니다. 웹이 늘면 WEB 목록에 한 줄만 더하세요.
   쓰는 법: <body> 바로 아래에 <script src="https://hajinsu9951.github.io/ai-dive-2026/nav.js"></script> */
(function(){
  if(self!==top||document.querySelector('.hjnav,nav.pb'))return;
  var D='https://hajinsu9951.github.io/',HUB=D+'ai-dive-2026/connect/';
  var WEB=[
    ['ai-dive-2026/connect/','수업과 학생 사례 잇기'],
    ['ai-dive-2026/','AI-DIVE 수업 자료실'],
    ['ai-dive-2026/lessons/cases/','AI-DIVE 학생 우수 사례'],
    ['ai-dive-2026/gallery/','인공지능 수학 우수 활동 갤러리'],
    ['aifp-2026/portfolio.html','융합프로젝트 포트폴리오'],
    ['aifp-2026/','융합프로젝트 수업 운영실'],
    ['ai-math-pro-lab/six/','인공지능 수학 연수 웹'],
    ['ai-math-pro-lab/','연수 실습 허브']];
  var here=decodeURI(location.pathname).replace(/index\.html$/,'').slice(1);
  /* 바로 위 단계: 위에서부터 맞는 첫 줄을 씁니다. [지금 주소, 위 단계 주소, 단추 이름] */
  var UP=[
    [/^ai-dive-2026\/connect\/$/,'ai-dive-2026/','AI-DIVE 수업 자료실'],
    [/^ai-dive-2026\/lessons\/cases\/./,'ai-dive-2026/lessons/cases/','학생 우수 사례'],
    [/^ai-dive-2026\/gradient-expedition\/(B[12][^\/]*)\/./,'ai-dive-2026/gradient-expedition/$1/','이 수업 첫 화면'],
    [/^ai-dive-2026\/gradient-expedition\/./,'ai-dive-2026/gradient-expedition/','경사하강 탐험'],
    [/^ai-dive-2026\/flood\/./,'ai-dive-2026/flood/','이 수업 첫 화면'],
    [/^ai-dive-2026\/lessons\/$/,'ai-dive-2026/','AI-DIVE 수업 자료실'],
    [/^ai-dive-2026\/(materials|flood|gradient-descent|gradient-expedition|plant-knn)\//,'ai-dive-2026/lessons/','AI-DIVE 수업 목록'],
    [/^aifp-2026\/research\/./,'aifp-2026/research/','연구 자료 목록'],
    [/^aifp-2026\/(lesson|research)/,'aifp-2026/','수업 운영실'],
    [/^ai-math-pro-lab\/six\/([^\/]+)\/./,'ai-math-pro-lab/six/$1/','이 수업 첫 화면'],
    [/^ai-math-pro-lab\/six\/./,'ai-math-pro-lab/six/','인공지능 수학 연수 웹'],
    [/^ai-math-pro-lab\/(rain\/web|flaw|p3)\/./,'ai-math-pro-lab/$1/','이 수업 첫 화면'],
    [/^ai-math-pro-lab\/rain\/web\/$/,'ai-math-pro-lab/six/','인공지능 수학 연수 웹'],
    [/^ai-math-pro-lab\/(?!six\/)./,'ai-math-pro-lab/','연수 실습 허브']];
  var up=[HUB,'수업과 학생 사례 잇기'];
  for(var i=0;i<UP.length;i++){var m=here.match(UP[i][0]);if(m){up=[D+encodeURI(UP[i][1].replace('$1',m[1]||'')),UP[i][2]];break}}
  var css=document.createElement('style');
  css.textContent='.hjnav{all:initial;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#14213D;padding:8px 16px;position:relative;z-index:1000;font:600 15px/1.4 Pretendard,"Malgun Gothic",sans-serif}'+
  '.hjnav *{box-sizing:border-box;font:inherit;letter-spacing:0}'+
  '.hjnav>a,.hjnav>button,.hjnav summary{color:#fff;text-decoration:none;background:none;border:1px solid #8796B8;border-radius:8px;padding:0 14px;min-height:44px;display:inline-flex;align-items:center;cursor:pointer;margin:0;list-style:none;white-space:nowrap;gap:.35em}'+
  '.hjnav .s{display:none}'+
  '.hjnav summary::-webkit-details-marker{display:none}.hjnav>a.up{background:#fff;color:#14213D;border-color:#fff}'+
  '.hjnav details{position:relative;margin:0 0 0 auto;padding:0;border:0;background:none}'+
  '.hjnav details div{position:absolute;right:0;top:50px;width:270px;max-width:calc(100vw - 24px);background:#fff;border:1px solid #14213D;border-radius:8px;padding:6px;box-shadow:0 10px 28px rgba(0,0,0,.28)}'+
  '.hjnav details a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:6px;color:#14213D;text-decoration:none}'+
  '.hjnav details a:hover{background:#E8EDF7}.hjnav details a[aria-current]{background:#14213D;color:#fff}'+
  '.hjnav>a:hover,.hjnav>button:hover,.hjnav summary:hover{text-decoration:underline;text-underline-offset:4px}'+
  '.hjnav a:focus-visible,.hjnav button:focus-visible,.hjnav summary:focus-visible{outline:3px solid #FFB35C;outline-offset:2px}'+
  '@media(max-width:480px){.hjnav .w{display:none}.hjnav .s{display:inline}.hjnav{padding:8px 10px;gap:6px;font-size:14px}.hjnav>a,.hjnav>button,.hjnav summary{padding:0 10px}}@media print{.hjnav{display:none}}';
  document.head.appendChild(css);
  var n=document.createElement('nav');n.className='hjnav';n.setAttribute('aria-label','다른 웹으로 이동');
  n.innerHTML='<button type="button">← 이전</button><a class="up" href="'+up[0]+'" aria-label="상위 단계: '+up[1]+'">↑ <span class="w">'+up[1]+'</span><span class="s">상위</span></a><details><summary>다른 웹 ▾</summary><div>'+
    WEB.map(function(w){return '<a href="'+D+w[0]+'"'+(w[0]===here?' aria-current="page"':'')+'>'+w[1]+'</a>'}).join('')+'</div></details>';
  document.documentElement.insertBefore(n,document.body);
  /* 열자마자 스스로 아래로 내려가는 화면은 맨 위로 돌려 막대가 보이게 합니다. */
  var hash=location.hash,nt=(performance.getEntriesByType('navigation')[0]||{}).type;
  if(!hash&&nt==='navigate')addEventListener('load',function(){setTimeout(function(){if(scrollY<400)scrollTo(0,0)},80)});
  var d=n.querySelector('details');
  n.querySelector('button').onclick=function(){if(document.referrer&&history.length>1)history.back();else location.href=up[0]};
  document.addEventListener('click',function(e){if(!d.contains(e.target))d.open=false});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus()}});
})();

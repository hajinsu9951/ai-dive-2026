{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const W=window.WORKS,C=window.GALLERY,BY=Object.fromEntries(W.map(w=>[w.id,w]));
const TIERS=['대상','최우수상','우수상','장려상'];
const tex=(el,t)=>{try{katex.render(t,el,{displayMode:true,throwOnError:false,strict:false})}catch{el.textContent=t}};
const texAll=r=>r.querySelectorAll('[data-tex]').forEach(e=>tex(e,e.dataset.tex));
const who=w=>C.showNames&&window.NAMES?.[w.id]?.name||'';
/* 이미지 주소. 미리보기판(PACK이 있을 때)에서는 묶음 파일에서 꺼내 씁니다. */
const K=window.PACK,src=(k,id)=>K?`data-k="${k}/${id}"`:`src="assets/${k}/${id}.webp"`,job={};
const pack=k=>job[K[k]]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`packs/${K[k]}.js`;s.onload=ok;s.onerror=no;document.head.append(s)});
const fill=r=>{if(K)for(const e of r.querySelectorAll('img[data-k]'))pack(e.dataset.k).then(()=>{e.src=window.PK[e.dataset.k]}).catch(()=>{})};
const img=w=>src(w.ps?'thumbs':'shots',w.id),big=w=>w.ps?src('posters',w.id):img(w);
const links=w=>(w.links||[]).map((l,i)=>({...l,u:l.u||(C.showNames&&window.NAMES?.[w.id]?.urls[i])||''}));
const st={tier:'전체',cat:'',q:'',topic:'',kind:'지금 볼 수 있는 것',all:false};

$('cnt').textContent=`대상 10편, 최우수상 20편, 우수상 30편, 장려상 ${W.filter(w=>w.tier==='장려상').length}편`;
$('tn').textContent=$('tn2').textContent=C.tierNote;
const pic=w=>`<span class="ph${w.ps?'':' sc'}"><img ${img(w)} alt="" loading="lazy"></span>`;
const card=(w,k)=>k===0?`<button class="card" data-id="${w.id}">${pic(w)}<span><span class="meta">${E(w.cat)}${who(w)?', '+E(who(w)):''}</span><h4>${E(w.title)}</h4><span class="prin">${E(w.principle)}</span><span class="why">${E(w.why)}</span><span class="tex" data-tex="${E(w.f[0]?.[0]||'')}"></span></span></button>`
 :k===3?`<button class="card" data-id="${w.id}"><span class="meta">${E(w.cat)}${who(w)?', '+E(who(w)):''}</span><h4>${E(w.title)}</h4><span class="prin">${E(w.principle)}</span></button>`
 :`<button class="card" data-id="${w.id}">${pic(w)}<span class="meta">${E(w.cat)}${who(w)?', '+E(who(w)):''}</span><h4>${E(w.title)}</h4><span class="prin">${E(w.principle)}</span></button>`;
$('shelf').innerHTML=W.filter(w=>w.tier==='대상').map(w=>`<button data-id="${w.id}"><span class="fr"><img ${img(w)} alt="${E(w.title)} 포스터"></span><b>${E(w.title)}</b><small>${E(w.q)}</small></button>`).join('');
const step=d=>{const s=$('shelf');s.scrollBy({left:d*(s.firstChild.offsetWidth+24)*2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);

const TOP=[...new Set(W.flatMap(w=>w.topics))].map(t=>[t,W.filter(w=>w.topics.includes(t)).length]).sort((a,b)=>b[1]-a[1]);
const CAT=[...new Set(W.map(w=>w.cat))].sort((a,b)=>a.localeCompare(b,'ko'));
$('cat').innerHTML='<option value="">모든 분야</option>'+CAT.map(c=>`<option>${E(c)}</option>`).join('');
const text=new Map(W.map(w=>[w,[w.title,w.q,w.cat,w.region,w.problem,w.data,w.principle,w.why,w.product,...w.models,...w.topics,who(w)].join(' ').toLowerCase()]));
let shown=W;
function draw(){
 const words=st.q.toLowerCase().split(/\s+/).filter(Boolean);
 const base=W.filter(w=>(!st.cat||w.cat===st.cat)&&(!st.topic||w.topics.includes(st.topic))&&words.every(x=>text.get(w).includes(x)));
 shown=base.filter(w=>st.tier==='전체'||w.tier===st.tier);
 $('tier').innerHTML=['전체',...TIERS].map(t=>`<button data-t="${t}" aria-pressed="${st.tier===t}">${t}<span>${t==='전체'?base.length:base.filter(w=>w.tier===t).length}</span></button>`).join('');
 $('topics').innerHTML=TOP.map(([t,n])=>`<button data-p="${E(t)}" aria-pressed="${st.topic===t}">${E(t)}<span>${n}</span></button>`).join('');
 const f=st.cat||st.topic||st.q;
 $('hit').innerHTML=shown.length?(f?`${shown.length}편을 찾았습니다.<button id="clr">조건 지우기</button>`:''):`맞는 작품이 없습니다.<button id="clr">조건 지우기</button>`;
 $('list').innerHTML=TIERS.map((t,k)=>{const L=shown.filter(w=>w.tier===t);return L.length?`<h3 class="tierh">${t}<span>${L.length}편</span></h3><div class="g${k}">${L.map(w=>card(w,k)).join('')}</div>`:''}).join('');
 texAll($('list'));fill($('list'));
}
$('tier').onclick=e=>{const b=e.target.closest('[data-t]');if(b){st.tier=b.dataset.t;draw()}};
$('topics').onclick=e=>{const b=e.target.closest('[data-p]');if(b){const x=$('topics').scrollLeft;st.topic=st.topic===b.dataset.p?'':b.dataset.p;draw();$('topics').scrollLeft=x}};
$('cat').onchange=e=>{st.cat=e.target.value;draw()};$('q').oninput=e=>{st.q=e.target.value;draw()};
$('hit').onclick=e=>{if(e.target.id==='clr'){st.cat=st.topic=st.q='';$('cat').value='';$('q').value='';draw()}};

/* 산출물 */
const P=W.filter(w=>w.run||w.links);
const ready=w=>w.run||links(w).some(l=>l.u&&l.s==='열림 확인');
const KIND={'지금 볼 수 있는 것':ready,'깃허브':w=>links(w).some(l=>l.k==='깃허브'),'클로드':w=>links(w).some(l=>l.k==='클로드'),'앱스크립트':w=>links(w).some(l=>l.k==='앱스크립트'),'그 밖의 웹앱':w=>links(w).some(l=>l.k==='웹앱'||l.k==='코랩'),'전체':()=>true};
const WHY={'비공개':'비공개 상태','주소 보류':'주소 보류'};
const acts=w=>(w.run?`<button class="go" data-run="${w.id}">바로 실행</button>`:'')+links(w).map(l=>l.u?`<a href="${E(l.u)}" target="_blank" rel="noopener">${l.k}${l.s==='학교 계정 전용'?' (학교 계정)':l.s==='열림 미확인'?' (미확인)':''}</a>`:`<span>${l.k}, ${WHY[l.s]||l.s}</span>`).join('');
function apps(){
 $('kind').innerHTML=Object.entries(KIND).map(([k,f])=>`<button data-k="${k}" aria-pressed="${st.kind===k}">${k}<span>${P.filter(f).length}</span></button>`).join('');
 const L=P.filter(KIND[st.kind]),n=st.all?L.length:12;
 $('apps').innerHTML=L.slice(0,n).map(w=>`<div class="app"><button class="sh${ready(w)?'':' dim'}" ${w.run?`data-run="${w.id}"`:`data-id="${w.id}"`} aria-label="${E(w.title)} ${w.run?'실행':'설명 보기'}"><img ${w.run===1?src('shots',w.id):img(w)} alt="" loading="lazy"></button><h4>${E(w.title)}</h4><p>${E(w.product||w.principle)}</p><div class="act">${acts(w)}</div></div>`).join('');
 fill($('apps'));$('apps').nextElementSibling?.remove();
 if(L.length>n){const b=document.createElement('button');b.className='more';b.textContent=`${L.length-n}편 더 보기`;b.onclick=()=>{st.all=true;apps()};$('apps').after(b)}
}
$('kind').onclick=e=>{const b=e.target.closest('[data-k]');if(b){st.kind=b.dataset.k;st.all=false;apps()}};

/* 상세 */
const dlg=$('dlg'),view=$('view');let cur=null,ctx=W;
function open(id){const w=BY[id];if(!w)return;cur=w;
 $('dtier').textContent=[w.tier,w.cat,who(w)].filter(Boolean).join(', ');
 $('body').innerHTML=`<div class="pside"><button data-zoom="${w.id}" aria-label="크게 보기"><img ${big(w)} ${w.ps?`width="${w.ps[0]}" height="${w.ps[1]}" style="height:auto"`:''} alt="${E(w.title)} ${w.ps?'포스터':'화면'}"></button><span class="note">누르면 크게 볼 수 있습니다</span></div>
<div class="dt"><h2 id="dt">${E(w.title)}</h2><p class="qs">${E(w.q)}</p>
<div class="whybox"><h3>${w.tier} 수상 이유</h3><b>${E(w.principle)}</b><p>${E(w.why)}</p></div>
${w.m.length?`<h3>핵심 결과</h3><div class="mt">${w.m.map(m=>`<div><b>${E(m[1])}</b><span>${E(m[0])}</span></div>`).join('')}</div>`:''}
<h3>쓰인 수식</h3>${w.f.map(f=>`<div class="fm"><b>${E(f[1])}</b><div class="tex" data-tex="${E(f[0])}"></div><p>${E(f[2])}</p></div>`).join('')}
<h3>문제</h3><p>${E(w.problem)}</p><h3>자료</h3><p>${E(w.data)}</p><h3>모델</h3><p>${E(w.models.join(', '))}</p>
${w.limits?`<h3>한계</h3><p>${E(w.limits)}</p>`:''}
${w.product||w.run||w.links?`<h3>산출물</h3><p>${E(w.product)}</p><div class="act">${acts(w)}</div>`:''}</div>`;
 texAll($('body'));fill($('body'));if(!dlg.open)dlg.showModal();$('body').scrollTop=0;
 try{history.replaceState(null,'','#w-'+id)}catch{}}
const move=d=>{const i=ctx.indexOf(cur);open(ctx[(i+d+ctx.length)%ctx.length].id)};
$('dp').onclick=()=>move(-1);$('dn').onclick=()=>move(1);$('dx').onclick=()=>dlg.close();$('vx').onclick=()=>view.close();
dlg.addEventListener('close',()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch{}});
view.addEventListener('close',()=>{$('vb').innerHTML=''});
for(const d of[dlg,view])d.addEventListener('click',e=>{if(e.target===d)d.close()});
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)});
document.addEventListener('click',e=>{const r=e.target.closest('[data-run]'),z=e.target.closest('[data-zoom]'),c=e.target.closest('[data-id]');
 if(r){const w=BY[r.dataset.run];$('vt').textContent=w.title;$('vb').innerHTML=`<iframe ${K?'':`src="assets/apps/${w.id}.html"`} sandbox="allow-scripts allow-forms allow-popups allow-modals" title="${E(w.title)}"></iframe>`;view.showModal();if(K)pack('apps/'+w.id).then(()=>{const f=$('vb').querySelector('iframe');if(f)f.srcdoc=window.PK['apps/'+w.id]})}
 else if(z){const w=BY[z.dataset.zoom];$('vt').textContent=w.title;$('vb').innerHTML=`<img ${big(w)} alt="${E(w.title)} 포스터">`;fill($('vb'));view.showModal()}
 else if(c){ctx=c.closest('#list')?shown:c.closest('#shelf')?W.filter(w=>w.tier==='대상'):c.closest('#apps')?P.filter(KIND[st.kind]):W;open(c.dataset.id)}});

/* AI-DIVE */
$('pipe').innerHTML=[['1일차','역사','재난은 왜 반복되는가?','경신대기근과 정림동 홍수, 유등교를 놓고 재난의 원인을 나눕니다.','재난 연표와 원인 범주표'],['1일차','화학','검증 가능한 질문은 어떻게 만들까?','독립, 종속, 통제 변인을 세워 유등교 부등침하를 살핍니다.','모둠 탐구 설계서'],['2일차','국어','뉴스는 재난을 어떻게 재현하는가?','빅카인즈로 화재 기사를 좁히고 기사의 신뢰성을 판단합니다.','핵심 키워드와 탐구 질문'],['2일차','정보','기준이 바뀌면 결론도 바뀔까?','화재 통계에서 ‘미상’을 빼면 부주의 비율이 32.75%에서 34.65%로 바뀝니다.','정제 데이터셋'],['3일차','수학B','센서 판단을 어디까지 믿을까?','조도센서 야간등이 경계에서 깜빡이는 문제를 퍼지집합과 극한, 연속으로 풉니다.','센서 실측 1차 자료'],['3일차','수학A','자주 나온 단어가 중요한 단어일까?','TF-IDF를 손으로 계산합니다. 이상치 한 점에 상관계수가 0.06에서 0.57로 바뀝니다.','핵심 변수와 결론 카드'],['4일차','수학C','어떻게 반복하여 최적값에 도달할까?','학습률에 따른 수렴과 발산을 확인하고 y = 0.5x + 1.1을 얻습니다.','예측 모델과 행동 제안'],['4일차','통합 발표','지역 사회에 무엇을 제안할까?','2인 1조 20모둠이 앞 차시의 산출물을 근거로 발표하고 동료 평가를 합니다.','대응방안 포스터']].map(m=>`<li><small>${m[0]}</small><h3>${m[1]}</h3><b>${m[2]}</b><p>${m[3]}</p><em>${m[4]}</em></li>`).join('');
const R='https://hajinsu9951.github.io/ai-dive-2026/';
$('divelinks').innerHTML=[['lessons/','교과별 수업 자료와 기록','16차시 융합 수업의 교과별 활동을 봅니다.'],['gradient-descent/','경사하강법 탐구실','손실함수에서 결정계수까지 세 차시를 조작하며 배웁니다.'],['gradient-expedition/','기울기 원정대','경사하강법과 역전파를 단계별로 익힙니다.'],['plant-knn/','k-NN 스마트 화분','k-NN으로 식물의 적정 생장 조건을 찾습니다.']].map(l=>`<a href="${R+l[0]}" target="_blank" rel="noopener"><b>${l[1]}</b><span>${l[2]}</span></a>`).join('');
/* L(a)=11(a-0.8)^2+0.248 : x=1..5, y=1.5,2.1,2.9,2.9,3.6 의 평균제곱오차 */
function gd(){const s=$('gd'),w=s.clientWidth,h=s.clientHeight,al=+$('lr').value,r=1-22*al,L=a=>11*(a-.8)**2+.248;if(!w)return;
 const X=a=>40+(a+.2)/2*(w-64),Y=l=>h-40-l/11.4*(h-70);let c='';for(let a=-.2;a<=1.8;a+=.02)c+=(c?'L':'M')+X(a).toFixed(1)+' '+Y(L(a)).toFixed(1);
 let a=0,p=[[a,L(a)]];for(let i=0;i<24;i++){a=.8+(a-.8)*r;if(a<-.2||a>1.8)break;p.push([a,L(a)])}
 s.innerHTML=`<path d="${c}" fill="none" stroke="var(--key)" stroke-width="3"/><path d="${p.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="#ff6a4d" stroke-width="2"/>${p.map((q,i)=>`<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="${i?5:7}" fill="#ff6a4d"/>`).join('')}<line x1="40" x2="${w-24}" y1="${h-34}" y2="${h-34}" stroke="var(--soft)"/><text x="${X(.8)}" y="${h-13}" text-anchor="middle" fill="var(--ink)" font-size="14">최솟값 a = 0.8</text><text x="${X(0)+12}" y="${Y(L(0))+2}" fill="var(--ink)" font-size="14">출발 a = 0</text><text x="${w-24}" y="${h-13}" text-anchor="end" fill="var(--soft)" font-size="14">기울기 a</text><text x="40" y="22" fill="var(--soft)" font-size="14">손실 L(a)</text>`;
 $('lro').textContent=al.toFixed(3);$('lrm').textContent=Math.abs(r)>1?`한 번 갱신할 때 최솟값과의 거리가 ${Math.abs(r).toFixed(2)}배로 커져 발산합니다.`:r<0?`최솟값을 넘나들며 거리가 ${Math.abs(r).toFixed(2)}배로 줄어듭니다.`:`최솟값과의 거리가 매번 ${r.toFixed(2)}배로 줄어듭니다.`}
$('lr').oninput=gd;
/* 머리 배경: 이차 손실 L = x² + 7y² 의 등고선과 학습률 0.13 으로 실제 계산한 경사하강 경로 */
function field(){const s=$('field'),w=s.clientWidth,h=s.clientHeight,m=w<=1080,cx=w*(m?.92:.9),cy=m?84:128,k=m?w/5:Math.min(w,1700)/6,t=-.13,R=(x,y)=>[cx+k*(x*Math.cos(t)-y*Math.sin(t)),cy+k*(x*Math.sin(t)+y*Math.cos(t))];
 let o='';for(let i=1;i<34;i++){const r=.17*i*(1+i*.045)*(m?1.5:1);o+=`<ellipse cx="${cx}" cy="${cy}" rx="${(r*k).toFixed(1)}" ry="${(r*k/Math.sqrt(7)).toFixed(1)}" transform="rotate(${(t*180/Math.PI).toFixed(2)} ${cx} ${cy})" fill="none" stroke="#fff" stroke-opacity="${Math.max(.07,.36-.011*i).toFixed(3)}" stroke-width="1.2"/>`}
 let x=m?-1.75:-2.25,y=m?.3:.34,p=[];for(let i=0;i<16;i++){p.push(R(x,y));x*=1-.26;y*=1-1.82}
 o+=`<path d="${p.map((q,i)=>(i?'L':'M')+q.map(v=>v.toFixed(1)).join(' ')).join('')}" fill="none" stroke="#ff6a4d" stroke-width="${m?2:2.5}"/>`+p.map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${m?3:4.5}" fill="#ff6a4d"/>`).join('');s.innerHTML=o}
const go=()=>{fill($('shelf'));draw();apps();gd();field();texAll($('dive'));new ResizeObserver(()=>{gd();field()}).observe(document.body);const m=location.hash.match(/^#w-(\w+)$/);if(m)open(m[1])};
if(C.showNames){const s=document.createElement('script');s.src='names.js';s.onload=s.onerror=go;document.head.append(s)}else go();
}

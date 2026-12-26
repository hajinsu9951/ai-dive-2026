/* 모둠이 부르는 값을 강사가 적으면 한 그림에 모인다. k=mm 처음의 수, m3 38과 견주기, sp 스펀지, ln 직선 */
(() => {
const $ = id => document.getElementById(id), KEY = 'flood-group', q = new URLSearchParams(location.search), K = { mm: '처음의 수', m3: '처음의 수와 38mm', sp: '스펀지', ln: '직선 견주기' };
let k = K[q.get('k')] ? q.get('k') : 'mm', st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
if (q.get('embed') === '1') { document.body.classList.add('embed'); addEventListener('keydown', e => { const c = { PageDown: 'next', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ rain: c }, '*'); } }); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const nums = t => (String(t || '').match(/-?\d+(\.\d+)?/g) || []).map(Number), f = (x, n = 1) => Calc.fix(x, n);
const cell = (n, l) => `<input class="n" inputmode="decimal" autocomplete="off" data-n="${n}" value="${st[n] === undefined ? '' : String(st[n]).replace(/[^\d.\-]/g, '')}" aria-label="${l}">`;
const V = {
  mm: { h: '모둠마다 고른 수', p: '세 시간 동안 비가 몇 mm 오면 막을까요? 모둠이 부르는 수를 빈칸으로 띄어 적으세요.', i: () => `<input class="t" id="mm" inputmode="decimal" autocomplete="off" placeholder="30 50 50 80" aria-label="모둠의 수" value="${nums(st.mm).join(' ')}">` },
  m3: { h: '첫 시간의 수와 견주기', p: '흰 점이 첫 시간에 모둠이 고른 수입니다. 기록이 없으면 지금 적어도 됩니다.', i: () => V.mm.i() },
  sp: { h: '세 모둠의 값', p: '흘러나온 물(mL)을 적으세요. 예상과 다른 값도 그대로 적습니다.', i: () => `<div class="tw"><table><thead><tr><th>먼저 적신 물</th><th>1모둠</th><th>2모둠</th><th>3모둠</th><th>평균</th></tr></thead><tbody>${[0, 20, 40].map(w => `<tr><th>${w}mL</th>${[1, 2, 3].map(g => `<td>${cell(`s${w}_${g}`, `${w}mL ${g}모둠`)}</td>`).join('')}<td><b data-avg="${w}"></b></td></tr>`).join('')}</tbody></table></div>` },
  ln: { h: '모둠마다 그은 직선', p: '직선이 지나는 두 높이를 읽어 적습니다. 왼쪽은 x = 0, 오른쪽은 x = 5일 때의 높이(m)입니다.', i: () => `<div class="tw"><table><thead><tr><th></th>${[1, 2, 3, 4].map(g => `<th>${g}모둠</th>`).join('')}</tr></thead><tbody>${[[0, 'x = 0'], [5, 'x = 5']].map(([x, n]) => `<tr><th>${n}</th>${[1, 2, 3, 4].map(g => `<td>${cell(`l${x}_${g}`, `${g}모둠 ${n}`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><button class="btn w" id="err" aria-pressed="${st.err ? 'true' : 'false'}">오차 보기</button></p>` }
};
function draw() {
  if (k === 'mm' || k === 'm3') { const L = nums(st.mm).filter(v => v >= 0 && v <= 100), s = [...L].sort((a, b) => a - b); $('agg').innerHTML = (NumLine(k === 'm3' ? [[28, '알린다 28'], [38, '막는다 38']] : [], L.length ? L : [-99])) + (L.length ? `<p class="mid">모둠 ${L.length}곳. 가장 작은 수 <b>${s[0]}</b>, 가장 큰 수 <b>${s[s.length - 1]}</b></p>` : ''); return; }
  const v = n => st[n] === undefined || st[n] === '' || isNaN(st[n]) ? null : +st[n];
  if (k === 'sp') { const A = [0, 20, 40].map(w => { const L = [1, 2, 3].map(g => v(`s${w}_${g}`)).filter(x => x !== null); const m = L.length ? L.reduce((a, b) => a + b, 0) / L.length : null; document.querySelector(`[data-avg="${w}"]`).textContent = m === null ? '' : f(m) + 'mL'; return [w, L, m]; }); const top = Math.max(10, ...A.flatMap(a => a[1])), T = Math.ceil(top / 20) * 20, p = Plot({ x: [0, 46], y: [0, T * 1.05], xt: [20, 40], yt: [T / 2, T], xl: '먼저 적신 물 (mL)', yl: '흘러나온 물 (mL)', w: 640, label: '먼저 적신 물과 흘러나온 물' }); $('agg').innerHTML = p.svg(A.map(([w, L, m]) => L.map(y => p.dot(w, y, '#fff')).join('') + (m === null ? '' : p.dot(w, m, '#111', 6))).join('') + (A.every(a => a[2] !== null) ? p.line(A.map(a => [a[0], a[2]])) : '')) + '<p class="mid sm">흰 점은 모둠의 값, 검은 점은 평균입니다.</p>'; return; }
  const p = Plot({ x: [0, 6], y: [0, 4.6], xt: [1, 2, 3, 4, 5], yt: [1, 2, 3, 4], xl: 'x (10mm)', yl: 'y (m)', grid: 1, label: '모둠마다 그은 직선' }), D4 = ['', '9 5', '3 4', '12 4 3 4'];
  const L = [1, 2, 3, 4].map(g => [g, v(`l0_${g}`), v(`l5_${g}`)]).filter(a => a[1] !== null && a[2] !== null).map(([g, b, t]) => [g, (t - b) / 5, b]);
  $('agg').innerHTML = p.svg(L.map(([g, a, b]) => p.line([[0, b], [5.6, a * 5.6 + b]], `stroke-dasharray="${D4[g - 1]}"`) + p.txt(5.6, a * 5.6 + b, g, 'start', 4, 5)).join('') + Data.five.map(q => p.dot(...q)).join('')) + (st.err && L.length ? `<p class="mid">${L.map(([g, a, b]) => `${g}모둠 <b>${f(Calc.sse(Data.five, x => a * x + b), 3)}</b>`).join(' &nbsp; ')}</p><p class="mid sm">다섯 점의 오차를 제곱해 더한 값입니다. 2번에서 뜻을 봅니다.</p>` : '');
}
function show() {
  document.querySelector('.plain').classList.toggle('side2', k === 'sp' || k === 'ln'); $('gt').innerHTML = Object.entries(K).map(([a, n]) => `<button data-k="${a}" aria-current="${a === k}">${n}</button>`).join(''); $('gh').textContent = V[k].h; $('gp').textContent = V[k].p; $('gi').innerHTML = V[k].i();
  $('gi').querySelectorAll('input').forEach(i => i.oninput = () => { st[i.id === 'mm' ? 'mm' : i.dataset.n] = i.value; save(); draw(); });
  const e = $('err'); if (e) e.onclick = () => { st.err = !st.err; save(); e.setAttribute('aria-pressed', st.err); draw(); }; draw();
}
$('gt').onclick = e => { const b = e.target.closest('button'); if (b) { k = b.dataset.k; show(); } }; show();
})();

/* 우리 기록으로 식을 구하고, 기준이 되는 x와 믿을 수 있는 범위를 보인다 */
(() => {
const $ = id => document.getElementById(id), KEY = 'flood-tool', F = ['xy', 'xn', 'yn', 'y0', 'hd'], f = (x, n = 3) => Calc.fix(x, n), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
if (/embed=1/.test(location.search)) { document.body.classList.add('embed'); addEventListener('keydown', e => { const c = { PageDown: 'next', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ rain: c }, '*'); } }); }
const EX = { meal: { xy: '1, 2\n2, 5\n3, 6\n4, 9\n5, 10\n2, 4\n3, 7\n5, 11', xn: '줄 선 학급 수', yn: '기다린 시간 (분)', y0: '8', hd: '3' }, river: { xy: '1, 1.5\n2, 2.1\n3, 2.9\n4, 2.9\n5, 3.6\n1.5, 1.8\n2.5, 2.5\n4.5, 3.2', xn: '세 시간 비 (10mm)', yn: '수위 (m)', y0: '3', hd: '3' }, none: { xy: '', xn: '', yn: '', y0: '', hd: '' } };
const fit = (P, o) => { const r = Calc.fit(P, o); return [r.a, r.b]; };
const josa = (t, a, b) => { const s = t.replace(/\s*\([^)]*\)\s*$/, ''), c = s.charCodeAt(s.length - 1) - 44032; return s + (c >= 0 && c < 11172 ? (c % 28 ? a : b) : b); };
const nice = m => { const e = 10 ** Math.floor(Math.log10(m || 1)), r = m / e; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * e; };
function run() {
  try { localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(F.map(k => [k, $(k).value])), org: $('org').checked })); } catch (e) { /* 저장이 막힌 브라우저 */ }
  const rows = $('xy').value.split('\n').map(s => s.trim()).filter(Boolean), all = rows.map(s => s.split(/[\s,;]+/).filter(Boolean).map(Number)), P = all.filter(r => r.length === 2 && r.every(Number.isFinite)), bad = rows.length - P.length, h = Math.min(Math.max(0, parseInt($('hd').value) || 0), Math.max(0, P.length - 3)), A = P.slice(0, P.length - h), H = P.slice(P.length - h), o = $('org').checked, y0 = $('y0').value.trim() === '' ? null : +$('y0').value;
  const msg = bad ? `<p class="msg bad">읽지 못한 줄이 ${bad}개 있습니다. 빈 날은 줄째로 빼고, 한 줄에 수를 두 개만 적으세요.</p>` : '';
  if (A.length < 3) { $('out').innerHTML = msg + '<p>세 줄 이상 적으면 식이 나옵니다. 탐구라면 여덟 줄 넘게 모으세요.</p>'; return; }
  if (new Set(A.map(p => p[0])).size < 2) { $('out').innerHTML = msg + '<p class="msg bad">바꾸는 것의 값이 모두 같습니다. 다른 값을 넣어야 직선을 그을 수 있습니다.</p>'; return; }
  const [a, b] = fit(A, o), xs = A.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), r2 = Calc.r2(A, x => a * x + b), x0 = y0 === null || Math.abs(a) < 1e-9 ? null : (y0 - b) / a, out = x0 !== null && (x0 < lo || x0 > hi);
  const all2 = P.concat(x0 !== null && Math.abs(x0) < hi * 3 ? [[x0, y0]] : y0 !== null ? [[lo, y0]] : []), X = Math.max(...all2.map(p => p[0])), Y = Math.max(...all2.map(p => p[1])), xm = Math.min(0, ...all2.map(p => p[0])), ym = Math.min(0, ...all2.map(p => p[1])), sx = nice((X - xm) / 5), sy = nice((Y - ym) / 4), rg = (m, M, s) => { const L = []; for (let v = Math.ceil(m / s) * s; v <= M + 1e-9; v += s) if (Math.abs(v) > 1e-9) L.push(+v.toFixed(6)); return L; };
  const p = Plot({ x: [xm, X * 1.12 || 1], y: [ym, Y * 1.15 || 1], xt: rg(xm, X, sx), yt: rg(ym, Y, sy), xl: '', yl: '', grid: 1, w: 640, h: 380, label: '기록과 직선' });
  const g = p.svg(p.fn(x => a * x + b, xm, X * 1.1) + (y0 === null ? '' : p.line([[xm, y0], [X * 1.1, y0]], 'stroke-dasharray="5 4"')) + (x0 === null ? '' : p.line([[x0, ym], [x0, y0]], 'stroke-dasharray="3 3"')) + A.map(q => p.dot(...q)).join('') + H.map(q => p.dot(q[0], q[1], '#fff')).join(''));
  const loo = A.length > 3 && x0 !== null ? A.map((_, i) => { const B = A.filter((_, j) => j !== i); if (new Set(B.map(q => q[0])).size < 2) return null; const [c, d] = fit(B, o); return (y0 - d) / c; }).filter(v => v !== null && Number.isFinite(v)) : [];
  const xn = esc($('xn').value || 'x'), yn = esc($('yn').value || 'y');
  $('out').innerHTML = msg + `<figure>${g}<figcaption>가로 ${xn}, 세로 ${yn}. 검은 점은 식을 만든 날${h ? ', 흰 점은 덮어 둔 날' : ''}</figcaption></figure><div class="tw"><table><tbody>
<tr><th class="l">식</th><td class="l"><b>y = ${f(a)}x ${b < 0 ? '-' : '+'} ${f(Math.abs(b))}</b></td></tr>
<tr><th class="l">말로 풀면</th><td class="l">${josa(xn, '이', '가')} 1 늘 때마다 ${josa(yn, '은', '는')} ${f(Math.abs(a))}만큼 ${a < 0 ? '줄어듭니다' : '늘어납니다'}. 이 기록에서는 그렇습니다.</td></tr>
${x0 === null ? '' : `<tr><th class="l">기준 ${y0}이 되는 x</th><td class="l"><b>${f(x0, 2)}</b>${out ? ` <span class="msg bad">재 본 범위 ${lo}~${hi}의 바깥입니다. 그대로 믿지 마세요.</span>` : ''}</td></tr>`}
<tr><th class="l">믿을 수 있는 범위</th><td class="l">재 본 ${lo}부터 ${hi}까지</td></tr><tr><th class="l">R²</th><td class="l">${f(r2)}. 평균만 말할 때보다 제곱한 오차의 합이 ${f(r2 * 100, 1)}% 줄었습니다.</td></tr>
${loo.length ? `<tr><th class="l">하루씩 빼고 다시 구한 x</th><td class="l">${loo.map(v => f(v, 2)).join(', ')}</td></tr>` : ''}</tbody></table></div>${h ? `<h3>덮어 둔 날로 점검하기</h3><div class="tw"><table><thead><tr><th>x</th><th>실제</th><th>예측</th><th>차이</th></tr></thead><tbody>${H.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td><td>${f(a * x + b, 2)}</td><td>${f(Math.abs(y - a * x - b), 2)}</td></tr>`).join('')}</tbody></table></div>` : ''}<p class="sm">제안서에는 식, 기준이 되는 x, 믿을 수 있는 범위, 이 식을 쓰면 안 되는 때를 함께 적습니다.</p><p class="noprint"><button class="btn w" onclick="print()">인쇄하기</button></p>`;
}
const put = v => { F.forEach(k => { $(k).value = v[k] || ''; }); $('org').checked = !!v.org; run(); };
F.forEach(k => $(k).addEventListener('input', run)); $('org').addEventListener('change', run); document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => put(EX[b.dataset.s]));
let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; } put(s || EX.none);
})();

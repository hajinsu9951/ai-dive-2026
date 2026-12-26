/* 진행 화면. 한 단계를 묻기, 하기, 맞추기, 돌아보기의 차례로 한 장씩 띄운다.
   ?m=t 연수(돌아보기 있음), ?m=c 수업(없음), ?view=notes 강사 창
   ?c=7 일곱 시간, 4 네 시간, 3 연수 세 시간, 1 15분 소개 */
(() => {
const G = window.GUIDE, PD = window.PD, $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const NOTES = Q.get('view') === 'notes', M = Q.get('m') === 'c' ? 'c' : 't', CS = G.course[Q.get('c')] ? Q.get('c') : '7', CO = G.course[CS], KEY = `flood-run-${M}${CS}`, CMD = `flood-cmd-${M}${CS}`, TITLE = '침수를 묻고, 재고, 예측하기';
const PH = ['', '묻기', '하기', '맞추기', '돌아보기'], BOOK = G.books;
const NM = { s: '화면', w: '활동지', d: '직접 하기', a: '답 맞추기', g: '모둠 답 모으기', t: '도구에 넣기', v: 'AI-DIVE 웹 실습', q: '문항지로 하기', why: '만든 까닭', pin: '자료를 이렇게 만든 까닭', watch: '자주 나오는 답과 살필 것', open: '여는 화면', plan: '이 차시를 이렇게 짠 까닭', prep: '수업 전 준비', more: '더 볼 것', cover: '여는 화면', reason: '이 수업을 하게 된 이유', flow: '일곱 시간이 이어지는 과정', fit: '쓸 수 있는 시간에 맞추기', end: '마칩니다' };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* 차시와 단계와 화면을 한 줄로 편다 */
const fr = x => { const k = x[0], v = x.slice(1); return { p: { s: 1, w: 2, d: 2, t: 2, v: 2, q: 2, a: 3, g: 3 }[k], t: k, v }; };
const tb = (p, a) => a.map(v => ({ p, t: 'tb', v }));
function build() {
  const out = [], one = CS === '1', st0 = [{ p: 1, t: 'cover' }];
  if (M === 't' && !one) st0.push({ p: 4, t: 'reason' }, { p: 4, t: 'flow' }, ...tb(4, ['role', 'say', 'fast', 'safe'])); if (M === 'c') st0.push(...tb(1, ['role']));
  out.push({ name: '시작', steps: [{ name: '시작', fr: st0 }] });
  G.L.filter(l => (!l.mode || l.mode === M) && (l.id !== '8' || CS === '7')).forEach(l => {
    const pick = l.steps.map((s, i) => i).filter(i => !CO[2] || CO[2].includes(l.id) || CO[2].includes(`${l.id}-${i + 1}`)); if (!pick.length) return;
    const mini = pick.length < 2; let at = 0;
    const rows = pick.map(i => { const r = PD.lessons[l.pd].rows[i], n = CO[3] && CO[3][`${l.id}-${i + 1}`] || r.t - r.f, o = { ...r, f: at, t: at + n }; at += n; return o; });
    const full = l.id === '8' ? l.name : `${l.id}차시 ${l.name}`, steps = mini ? [] : [{ name: '여는 화면', fr: [{ p: 1, t: 'open' }].concat(M === 't' ? [{ p: 4, t: 'plan' }, { p: 4, t: 'prep' }] : []) }];
    pick.forEach((n, j) => {
      const s = l.steps[n], f = [...s.ask.map(x => ({ ...fr(x), p: 1 })), ...s.do.map(x => ({ ...fr(x), p: 2 })), ...s.chk.map(x => ({ ...fr(x), p: 3 }))];
      if (M === 't' && s.why.length && !one) { f.push({ p: 4, t: 'why' }); s.pins.forEach((_, q) => f.push({ p: 4, t: 'pin', v: q })); if (s.watch.length || s.carry) f.push({ p: 4, t: 'watch' }); }
      steps.push({ name: rows[j].act, r: rows[j], s, fr: f });
    });
    if (l.more && CS === '7') steps.push({ name: '더 하기 (선택)', more: l.more, fr: [...l.more.ask.map(fr), { p: M === 't' ? 4 : 1, t: 'more' }] });
    out.push({ name: full, l, rows, steps, mini });
  });
  if (M === 't') out.push({ name: '마무리', steps: [{ name: '마무리', fr: one ? [{ p: 4, t: 'flow' }, { p: 4, t: 'fit' }] : [{ p: 4, t: 'fit' }, ...tb(4, ['weeks', 'card', 'sos', 'm15']), { p: 4, t: 's', v: '45' }, { p: 4, t: 'end' }] }] });
  return out;
}
const T = build();
let L = 0, i = 0, f = 0, k = 0, left = 0, end = 0, run = false, wn = null;
const les = () => T[L], step = () => les().steps[i], cur = () => step().fr[f], secs = s => s.r ? (s.r.t - s.r.f) * 60 : 0;
const subs = x => x.t === 'pin' ? step().s.pins[x.v][1].length : 1;
const nm = x => x.t === 'tb' ? G.tb[x.v][0] : x.t === 'v' ? G.web[x.v][0] : x.t === 's' ? (x.v === '1' ? '여는 화면' : G.slides[x.v - 1]) : NM[x.t];
const mm = s => (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');
const now = () => run ? Math.round((end - Date.now()) / 1000) : left;

/* 자리 옮기기 */
function go(a, b, c, d) {
  const was = `${L}.${i}`; L = Math.max(0, Math.min(a, T.length - 1)); i = Math.max(0, Math.min(b || 0, les().steps.length - 1)); f = Math.max(0, Math.min(c || 0, step().fr.length - 1)); k = d || 0;
  if (was !== `${L}.${i}` || !init) { left = secs(step()); if (run && left) end = Date.now() + left * 1000; else run = false; }
  init = true; paint(); share();
}
let init = false;
const at = n => { let a = L, b = i, c = f + n; if (c >= T[a].steps[b].fr.length) { c = 0; b++; if (b >= T[a].steps.length) { b = 0; a++; if (a >= T.length) return null; } } else if (c < 0) { b--; if (b < 0) { a--; if (a < 0) return null; b = T[a].steps.length - 1; } c = T[a].steps[b].fr.length - 1; } return [a, b, c]; };
const next = () => { if (k < subs(cur()) - 1) { k++; paint(); share(); return; } const n = at(1); if (n) go(...n); };
const prev = () => { if (k > 0) { k--; paint(); share(); return; } const n = at(-1); if (n) go(...n); };
const play = () => { if (!secs(step())) return; if (run) { left = now(); run = false; } else { end = Date.now() + left * 1000; run = true; } tick(); share(); };
const plus = () => { if (run) end += 60000; else left += 60; tick(); share(); };

/* 화면 그리기 */
const img = (src, alt, sz) => `<img src="${src}" alt="${esc(alt)}"${sz ? ` width="${sz[0]}" height="${sz[1]}"` : ''}>`;
const slide = n => img(`img/s/${n}.webp`, `진행 화면 ${n}. ${G.slides[n - 1]}`, [1600, 900]);
const books = b => b && b.length ? `<p class="bk">원고에서 보기 ${b.map(n => `<button class="lk" data-book="${n}">${n}쪽</button>`).join(' ')}</p>` : '';
const links = a => a && a.length ? `<ul class="lks">${a.map(x => `<li><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul>` : '';
const pics = a => `<div class="pics n${Math.min(a.length, 3)}">${a.slice(0, 3).map(p => `<figure>${img(`img/m/${p[0]}.webp`, p[1], G.size[p[0]])}<figcaption>${esc(p[1])}</figcaption></figure>`).join('')}</div>`;
const prints = l => { const a = [], n = +l.id; if (n < 7) { if (CS === '3' || CS === '4') { if (n === 2) a.push(['256', '2, 5, 6차시 활동지를 한 번에']); } else a.push([n, `${n}차시 활동지${M === 't' ? '' : '와 읽기 자료'}`]); } else if (l.pd !== '7c') a.push(['7', '읽기 9와 더 깊이']); return a.length ? `<p class="prt"><b>인쇄할 것</b>${a.map(([k, t]) => `<a href="files/s${k}.pdf" target="_blank">${t} (학생용)</a>${k === '7' ? '' : `<a href="files/a${k}.pdf" target="_blank">답이 연하게 인쇄된 것 (연수용)</a>`}`).join('')}${[2, 4, 5, 6].includes(n) ? '<a href="files/flood.xlsx">실습 엑셀</a>' : ''}</p>` : ''; };
const task = (x, body) => { const r = step().r; return `<div class="task"><div class="ask"><p class="lab">${r ? '활동지 ' + esc(r.sheet) : '선택 활동'}</p>${r ? `<p class="q">${esc(r.ask)}</p>` : ''}${r && x.p === 2 ? '<button class="big" data-play></button>' : ''}${x.t === 'a' ? '<button class="btn w" data-hide aria-pressed="false">답 가리기</button>' : ''}</div><div class="body">${body}</div></div>`; };
const sheet = (id, ans) => `<div class="paper">${img(`img/w/${id}.webp`, `활동지 문항 ${id}`, G.sheet[id])}${ans ? `<img class="over" src="img/a/${id}.webp" alt="답을 채운 활동지 문항 ${id}">` : ''}</div>`;
const V = {
  s: x => `<div class="slide">${slide(x.v)}</div>`,
  w: x => task(x, sheet(x.v)), a: x => task(x, sheet(x.v, 1)),
  d: x => `<iframe title="직접 하기" src="class.html?embed=1&pd=1#${x.v}"></iframe>`,
  g: x => `<iframe title="모둠 답 모으기" src="group.html?embed=1&k=${x.v}"></iframe>`, t: () => '<iframe title="우리 기록으로 기준값 찾기" src="tool.html?embed=1"></iframe>',
  v: x => { const [n, u, a, b] = G.web[x.v]; return `<div class="task site"><div class="ask"><p class="lab">AI-DIVE 웹 실습</p><p class="q">${esc(n)}</p><ol>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ol><p class="ck"><b>확인</b> ${esc(b)}</p><p><a class="btn w" href="${u}" target="_blank" rel="noopener">새 창으로 크게</a></p>${step().r ? '<button class="big" data-play></button>' : ''}</div><iframe title="${esc(n)}" src="${u}" loading="lazy"></iframe></div>`; },
  q: () => `<div class="test"><p class="lab">${esc(step().r.act)}</p><h1>${esc(step().r.ask)}</h1><p>${esc(step().s.note)}</p><button class="big" data-play></button></div>`,
  why: () => { const s = step().s, sl = s.ask.find(x => x[0] === 's'), first = s.do.find(x => x[0] === 'w'); return `<div class="look two2"><div><h2>왜 이 활동을 넣었나</h2>${s.why.map(p => `<p>${esc(p)}</p>`).join('')}${links(s.links)}${books(s.book)}</div>${s.photos.length ? pics(s.photos) : `<div class="pics n1"><figure>${sl ? slide(sl.slice(1)) : first ? sheet(first.slice(1)) : ''}<figcaption>${sl ? '이 단계의 진행 화면' : '이 단계의 자료'}</figcaption></figure></div>`}</div>`.replace(/<div class="pics n1"><figure><figcaption>.*$/, '</div>'); },
  pin: x => { const [id, P] = step().s.pins[x.v]; return `<div class="look pinned"><div class="paper">${img(`img/w/${id}.webp`, `활동지 문항 ${id}`, G.sheet[id])}${P.map((p, j) => `<button class="pin" data-pin="${j}" aria-label="${j + 1}번 설명" style="left:${p[0]}%;top:${p[1]}%"${j === k ? ' aria-current="true"' : ''}>${j + 1}</button>`).join('')}</div><div><h2>자료를 이렇게 만든 까닭</h2><ol class="pl">${P.map((p, j) => `<li data-pin="${j}"${j === k ? ' aria-current="true"' : ''}><b>${j + 1}</b><span>${esc(p[2])}</span></li>`).join('')}</ol></div></div>`; },
  watch: () => { const s = step().s; return `<div class="look one"><h2>${s.watch.length ? '자주 나오는 답과 살필 것' : '다음으로 이어지는 곳'}</h2>${s.watch.length ? `<dl class="wt">${s.watch.map(w => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>` : ''}${s.carry ? `<p class="carry">${s.watch.length ? '<b>이어지는 곳</b>' : ''}${esc(s.carry)}</p>` : ''}${books(s.book)}</div>`; },
  more: () => { const m = step().more; return `<div class="look two2"><div><h2>더 볼 것</h2>${m.text.map(p => `<p>${esc(p)}</p>`).join('')}${links(m.links)}${M === 't' ? books(m.book) : ''}</div>${pics(m.photos)}</div>`; },
  open: () => { const l = les().l, R = les().rows; return `<div class="opn" style="--bg:url('img/bg_${l.id}.jpg')"><div><p class="k">${les().name}</p><h1>${esc(l.q)}</h1>${l.pd !== '7c' ? `<div class="qr">${img('img/qr_student.png', '학생 활동 화면 QR', [444, 444])}<span>학생 화면<br>hajinsu9951.github.io/<br>ai-dive-2026/flood</span></div>` : ''}</div><ol>${R.map((r, j) => `<li style="flex-grow:${r.t - r.f}"><button data-step="${j + 1}"><span>${r.t - r.f}분</span>${esc(r.act)}</button></li>`).join('')}</ol></div>`; },
  plan: () => { const l = les().l; return `<div class="look one"><h2>이 차시를 이렇게 짠 까닭</h2><p class="ld">${esc(l.why)}</p><dl class="wt"><div><dt>꼭 할 활동</dt><dd>${esc(l.must)}</dd></div><div><dt>시간이 모자라면</dt><dd>${esc(l.short)}</dd></div><div><dt>앞에서 받는 것</dt><dd>${esc(l.get)}</dd></div><div><dt>다음으로 넘기는 것</dt><dd>${esc(l.give)}. ${esc(l.to)} 씁니다.</dd></div></dl>${books(l.book)}</div>`; },
  prep: () => { const l = les().l; return `<div class="look one"><h2>수업 전 준비</h2><ul class="tick">${l.prep.map((p, j) => { const k = `flood-prep-${l.pd}-${j}`; let on = ''; try { on = localStorage.getItem(k); } catch (e) { on = ''; } return `<li><label><input type="checkbox" data-prep="${k}"${on ? ' checked' : ''}><span>${esc(p)}</span></label></li>`; }).join('')}</ul>${prints(l)}<p class="ld">시간, 발문, 넘어가도 되는 때를 한 장으로 뽑으려면 <a href="plan.html?m=${M}&c=${CS}#${l.pd}" target="_blank">수업 준비 쪽</a>을 여세요.</p></div>`; },
  tb: x => { const [h, p, th, R, bk] = G.tb[x.v]; return `<div class="look one"><h2>${esc(h)}</h2>${p ? `<p class="ld">${esc(p)}</p>` : ''}<table><thead><tr>${th.map(t => `<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map((c, j) => j ? `<td class="l">${esc(c)}</td>` : `<th class="l">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>${M === 't' ? books(bk) : ''}</div>`; },
  cover: () => `<div class="opn cov" style="--bg:url('img/hero.jpg')"><div><h1>침수를 묻고,<br>재고, 예측하기</h1><p>역사 · 국어 · 정보 · 과학 · 수학이 한 질문으로 잇는 시간${CS === '7' ? '' : `. ${esc(CO[0])}`}</p></div><small>1987년 홍수로 무너진 미국 스코하리 크리크 다리 (USGS, 퍼블릭 도메인)</small></div>`,
  reason: () => `<div class="look two2"><div><h2>이 수업을 하게 된 이유</h2><p>세 시간 동안 비가 몇 mm 오면 우리 동네 하천 산책로를 막아야 할까요? 누가 어떤 수를 적어도 틀렸다고 말할 수 없습니다. 아직 근거가 없기 때문입니다.</p><p>「같은 비, 다른 말」에서는 침수를 다룬 기사와 논문의 말을 견주었습니다. 기사의 1위 단어는 지원과 대책, 논문의 1위 단어는 예측이었습니다. 이번에는 논문이 하던 예측을 학생이 직접 해 봅니다.</p><p>11월 캠프에서는 날마다 다룬 재난이 달라 앞 시간과 뒤 시간이 잘 이어지지 않았습니다. 그래서 대상을 하천 산책로 하나로 맞추고, 앞 시간에 만든 것을 다음 시간에 쓰도록 순서를 다시 짰습니다.</p>${books([6, 7])}</div>${pics([['4_1', '앞 시간에 만든 것이 다음 시간의 재료가 된다']])}</div>`,
  flow: () => `<div class="look one wide"><h2>일곱 시간이 이어지는 과정</h2><p class="ld">화살표가 끊긴 곳이 없는지 봅니다. 선생님 교과가 들어온다면 어느 네모일까요?</p><ol class="flow">${G.flow.map(x => `<li><small>${x[0]}</small><b>${esc(x[1])}</b><span>${esc(x[2])}</span><em>${esc(x[3])}</em></li>`).join('')}</ol>${books([8])}</div>`,
  fit: () => `<div class="look one"><h2>쓸 수 있는 시간에 맞추기</h2><table><thead><tr><th>시간</th><th>할 활동</th><th>빼는 것</th><th></th></tr></thead><tbody>${G.fit.map(r => `<tr><th class="l">${r[0]}</th><td class="l">${r[1]}</td><td class="l">${r[2]}</td><td><a href="lesson.html?m=${M}&c=${r[3]}">이 순서로 열기</a></td></tr>`).join('')}</tbody></table>${books([8])}</div>`,
  end: () => `<div class="look one"><h2>마칩니다</h2><p class="ld">첫 시간에 할 활동 하나와 날짜를 정했으면 충분합니다.</p><ul class="lks big2"><li><a href="plan.html?m=c&c=7" target="_blank">수업 준비 쪽 인쇄하기</a></li><li><a href="index.html#files" target="_blank">활동지와 엑셀 받기</a></li><li><a href="tool.html" target="_blank">우리 기록으로 기준값 찾기</a></li><li><a href="https://hajinsu9951.github.io/ai-dive-2026/" target="_blank" rel="noopener">AI-DIVE 수업 자료실</a></li></ul></div>`
};

/* 강사 안내. 강사 창과 옆 칸이 함께 쓴다 */
function guide() {
  const s = step(), r = s.r, x = cur(), d = s.s, li = (p, h, b) => b ? `<section class="${p === x.p ? 'on' : ''}"><h3>${h}</h3>${b}</section>` : '';
  if (!r) return `<section class="on"><h3>${esc(nm(x))}</h3><p>${les().l ? (s.more ? '시간이 남거나 관심 있는 반에서 고릅니다. 모두 하지 않아도 됩니다.' : `${les().name}. ${esc(les().l.q)}`) : '차례로 넘기며 이야기합니다.'}</p>${les().l && !s.more ? `<p>꼭 할 활동: ${esc(les().l.must)}</p><p>${esc(les().l.short)}</p>` : ''}</section>${les().l && !s.more ? `<section><h3>준비할 것</h3><ul>${les().l.prep.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${prints(les().l)}<p><b>앞에서 받는 것</b> ${esc(les().l.get)}</p></section>` : ''}`;
  const ans = (r.ids || []).map(id => PD.ans[id]).filter(Boolean), tip = r.hint;
  return li(1, '할 말', `<p class="say">${esc(d.say)}</p><p><b>발문</b> ${esc(r.ask)}</p>${r.expect ? `<p><b>예상 반응</b> ${esc(r.expect)}</p>` : ''}`) + li(2, '막힐 때', tip ? `<p>${esc(tip)}</p>` : '') + li(3, '답', ans.map(a => `<p>${esc(a)}</p>`).join('')) + (r.ok ? `<section class="okk"><h3>넘어가도 되는 때</h3><p>${esc(r.ok)}</p></section>` : '') + (M === 'c' && d.watch.length ? li(3, '자주 나오는 답', d.watch.map(w => `<p><b>${esc(w[0])}</b><br>${esc(w[1])}</p>`).join('')) : '') + (M === 't' && d.why.length ? li(4, '의도를 말할 때', d.why.filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('') + (d.carry ? `<p><b>이어지는 곳</b> ${esc(d.carry)}</p>` : '')) : '');
}
const thumb = x => x.t === 's' ? slide(x.v) : (x.t === 'w' || x.t === 'a' || x.t === 'pin') ? img(`img/${x.t === 'a' ? 'a' : 'w'}/${x.t === 'pin' ? step().s.pins[x.v][0] : x.v}.webp`, '') : `<span>${esc(nm(x))}</span>`;
const nextName = () => { if (k < subs(cur()) - 1) return `${k + 2}번 설명`; const n = at(1); if (!n) return ''; const s = T[n[0]].steps[n[1]]; return n[0] !== L ? T[n[0]].name : n[1] !== i ? s.name : nm(s.fr[n[2]]); };

function paint() {
  const x = cur(), s = step(), pp = [...new Set(s.fr.map(y => y.p))].filter(Boolean).sort();
  $('act').textContent = s.name === les().name ? TITLE : s.name; $('les').textContent = les().name;
  if (NOTES) { const n = at(1); $('stage').innerHTML = `<div class="nt"><div class="gd">${guide()}</div><div class="pv"><h3>지금 화면</h3><div class="th">${thumb(x)}</div><p>${PH[x.p]}, ${esc(nm(x))}</p><h3>다음</h3><p>${esc(nextName()) || '마지막 화면입니다.'}</p><p class="ctl"><button class="btn w" data-play2>시간 시작, 멈춤</button> <button class="btn w" data-plus>1분 더</button></p></div></div>`; }
  else { $('stage').innerHTML = V[x.t](x); if (!$('side').hidden) $('side').innerHTML = guide(); }
  document.body.dataset.p = x.p; document.body.dataset.t = x.t;
  $('phase').innerHTML = pp.length > 1 && (s.r || s.more) ? pp.map(p => `<li${p === x.p ? ' aria-current="step"' : ''}><button data-ph="${p}">${PH[p]}</button></li>`).join('') : '';
  $('dots').innerHTML = s.fr.map((y, j) => `<button data-f="${j}" class="p${y.p}${j && s.fr[j - 1].p !== y.p ? ' br' : ''}" aria-label="${esc(PH[y.p] + ', ' + nm(y))}" title="${esc(nm(y))}"${j === f ? ' aria-current="true"' : ''}></button>`).join('') + (x.t === 'd' ? '<button class="ic" id="fill">계산 답 채우기</button>' : '');
  const n = nextName(); $('next').innerHTML = n ? `다음<span>${esc(n)}</span>` : '끝'; $('next').disabled = !n; $('prev').disabled = !at(-1) && !k;
  $('stage').scrollTop = 0; tick(); try { history.replaceState(null, '', `#${L}-${i}-${f}`); } catch (e) { /* 주소를 못 바꾸는 곳 */ }
  const nx = at(1); if (nx && !NOTES) { const y = T[nx[0]].steps[nx[1]].fr[nx[2]], u = { s: 's', w: 'w', a: 'a' }[y.t]; if (u) new Image().src = `img/${u}/${y.v}.webp`; }
}
function tick() {
  const S = secs(step()), t = now(), txt = S ? mm(t) : ''; $('tm').hidden = !S; $('tm').innerHTML = `<b>${txt}</b><span>${run ? '멈추기' : '시작'}</span>`; $('tm').setAttribute('aria-label', `남은 시간 ${txt}. ${run ? '멈추기' : '시작'}`); $('tm').classList.toggle('over', t < 0);
  $('prog').style.width = S ? Math.min(100, Math.max(0, (S - t) / S * 100)) + '%' : '0';
  document.querySelectorAll('[data-play]').forEach(b => { b.innerHTML = `<b>${txt}</b><span>${run ? '눌러서 멈추기' : '눌러서 시작'}</span>`; b.classList.toggle('over', t < 0); });
}

/* 강사 창과 맞추기. 저장소와 창 사이 알림을 함께 쓴다 */
function share() { if (NOTES) return; const v = { rain: 'state', L, i, f, k, left: now(), run, end }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 저장이 막힌 브라우저 */ } if (wn && !wn.closed) wn.postMessage(v, '*'); }
const CM = { next, prev, play, plus };
function take(v) { if (!v || (init && v.L === L && v.i === i && v.f === f && v.k === k && v.run === run && v.end === end && (v.run || v.left === left))) return; ({ L, i, f, k, left, run, end } = v); init = true; paint(); }
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
let sent = 0;
const ask = c => { const m = { rain: c, id: Date.now() + '.' + (++sent) }; if (window.opener && !window.opener.closed) { window.opener.postMessage(m, '*'); return; } try { localStorage.setItem(CMD, JSON.stringify(m)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const act = c => NOTES ? ask(c) : CM[c]();
addEventListener('message', e => { const d = e.data; if (!d || !d.rain) return; if (NOTES) { if (e.source === window.opener && d.rain === 'state') take(d); return; } const kid = document.querySelector('#stage iframe'); if (!(wn && e.source === wn) && !(kid && e.source === kid.contentWindow)) return; if (d.rain === 'hello') share(); else if (CM[d.rain]) CM[d.rain](); });
document.addEventListener('change', e => { const k = e.target.dataset.prep; if (!k) return; try { if (e.target.checked) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch (x) { /* 저장이 막힌 브라우저 */ } });
addEventListener('storage', e => { if (NOTES && e.key === KEY) take(read()); if (!NOTES && e.key === CMD && e.newValue) { const m = JSON.parse(e.newValue); if (CM[m.rain]) CM[m.rain](); } });

/* 누르기 */
const dlg = $('dlg'), openD = h => { dlg.innerHTML = `<button class="ic x" data-x>닫기</button>${h}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const book = n => { const j = BOOK.indexOf(n); openD(`<div class="bkp"><p><button class="btn w" data-book="${BOOK[j - 1]}"${j < 1 ? ' disabled' : ''}>앞쪽</button> <b>원고 ${n}쪽</b> <button class="btn w" data-book="${BOOK[j + 1]}"${j >= BOOK.length - 1 ? ' disabled' : ''}>뒤쪽</button></p>${img(`img/b/${n}.webp`, `교재 원고 ${n}쪽`)}</div>`); };
const map = () => openD(`<h2>순서</h2><div class="mp">${T.map((l, a) => `<section><h3>${l.name}</h3><ol>${l.steps.map((s, b) => `<li><button data-go="${a}-${b}"${a === L && b === i ? ' aria-current="true"' : ''}>${esc(s.name)}<span>${s.r ? s.r.t - s.r.f + '분' : ''}</span></button></li>`).join('')}</ol></section>`).join('')}</div><p class="sw">지금은 ${M === 't' ? '연수' : '수업'} 진행, ${esc(CO[0])}입니다. <a href="lesson.html?m=${M === 't' ? 'c' : 't'}&c=${CS}">${M === 't' ? '수업 진행으로 바꾸기' : '연수 진행으로 바꾸기'}</a> <a href="plan.html?m=${M}&c=${CS}" target="_blank">수업 준비 쪽</a> <a href="index.html">첫 화면</a></p><p class="sw">시간 바꾸기 ${Object.entries(G.course).sort((a, b) => b[0] - a[0]).map(([k, v]) => k === CS ? `<b>${v[0]}</b>` : `<a href="lesson.html?m=${M}&c=${k}">${v[0]}</a>`).join(' ')}</p>`);
const help = () => openD(`<h2>쓰는 법</h2><ul class="hp"><li>「다음」만 누르면 차례대로 갑니다. 글쇠 →, 스페이스, 발표용 리모컨도 됩니다. ← 는 앞으로 돌아갑니다.</li><li>한 단계는 묻기, 하기, 맞추기${M === 't' ? ', 돌아보기' : ''}의 차례입니다.${M === 't' ? ' 앞의 셋은 학생이 되어 해 보고, 바탕이 누렇게 바뀌는 돌아보기에서는 교사로 돌아와 만든 까닭을 봅니다.' : ''}</li><li>「강사 창」은 따로 뜹니다. 할 말, 예상 반응, 답, 넘어가도 되는 때가 거기에만 나오니 노트북 화면에 두고, 이 화면은 프로젝터로 보내세요.</li><li>화면이 하나뿐이면 「안내 보기」를 누르거나 N을 누르세요. 안내가 옆에 열리고, 참가자에게도 보입니다.</li><li>오른쪽 위 시간을 누르면 시작하고 멈춥니다. 시작해 두면 단계가 바뀔 때 새 시간으로 이어집니다.</li><li>활동지나 사진을 누르면 크게 봅니다.</li><li>F는 전체 화면, M은 순서입니다.</li></ul>`);
const notes = () => { const s = $('side'); s.hidden = !s.hidden; $('nt').setAttribute('aria-pressed', !s.hidden); document.body.classList.toggle('sided', !s.hidden); if (!s.hidden) s.innerHTML = guide(); };
const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
document.addEventListener('fullscreenchange', () => { $('fs').textContent = document.fullscreenElement ? '전체 화면 끝' : '전체 화면'; });
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-pin],a'); if (!b) { if (e.target === dlg) dlg.close(); else if (!NOTES && e.target.matches('.paper img, .pics img')) { const o = e.target.closest('.paper')?.querySelector('.over:not(.off)'); openD(`<div class="zoom">${img((o || e.target).getAttribute('src'), e.target.alt)}</div>`); } return; } const d = b.dataset;
  if (d.book) book(+d.book); else if ('x' in d) dlg.close(); else if (d.go) { dlg.close(); const [a, c] = d.go.split('-'); go(+a, +c); } else if (d.step) go(L, +d.step); else if (d.f) go(L, i, +d.f); else if (d.ph) go(L, i, step().fr.findIndex(y => y.p === +d.ph)); else if (d.pin) { k = +d.pin; paint(); share(); } else if ('play' in d || 'play2' in d) act('play'); else if ('plus' in d) act('plus'); else if ('hide' in d) { const o = document.querySelector('.over'), h = o.classList.toggle('off'); b.textContent = h ? '답 보기' : '답 가리기'; b.setAttribute('aria-pressed', h); } else if (b.id === 'fill') { const q = document.querySelector('#stage iframe'); q.contentWindow.postMessage({ rain: 'fill' }, '*'); }
  if (['BUTTON'].includes(b.tagName) && !dlg.open && !d.play) b.blur();
});
$('next').onclick = () => act('next'); $('prev').onclick = () => act('prev'); $('tm').onclick = () => act('play'); $('map').onclick = map; $('hp').onclick = help; $('fs').onclick = full; $('nt').onclick = notes;
$('wn').onclick = () => { wn = window.open(`lesson.html?m=${M}&c=${CS}&view=notes`, 'flood-notes-' + M + CS, 'width=1100,height=760'); if (!wn && $('side').hidden) notes(); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || dlg.open) return; if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === ' ' && /BUTTON|A/.test(e.target.tagName)) return;
  const c = { ArrowRight: 'next', PageDown: 'next', ' ': 'next', ArrowLeft: 'prev', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); act(c); return; }
  const w = e.code; if (NOTES) return; if (w === 'KeyF') full(); if (w === 'KeyN') notes(); if (w === 'KeyM') map();
});
document.body.classList.add(NOTES ? 'notes' : 'main', 'm' + M); if (NOTES) document.title = '강사 창, ' + TITLE;
const h = location.hash.slice(1).split('-').map(Number);
if (NOTES) { const v = read(); if (v) take(v); else go(0, 0, 0); if (window.opener) window.opener.postMessage({ rain: 'hello' }, '*'); setInterval(() => { if (!window.opener) take(read()); }, 700); }
else { if (/^#l\w+$/.test(location.hash)) go(Math.max(0, T.findIndex(x => x.l && 'l' + x.l.id === location.hash.slice(1))), 0, 0); else if (h.length === 1 && h[0] && T[h[0]]) go(h[0], 0, 0); else if (h.length === 3 && h.every(n => n >= 0)) go(...h); else go(0, 0, 0); }
addEventListener('hashchange', () => { const q = location.hash.slice(1).split('-').map(Number); if (!NOTES && location.hash && q.every(n => n >= 0) && `${q[0]}-${q[1] || 0}-${q[2] || 0}` !== `${L}-${i}-${f}`) go(q[0], q[1], q[2]); });
setInterval(tick, 500);
})();

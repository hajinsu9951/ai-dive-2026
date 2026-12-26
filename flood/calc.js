/* 직선 맞추기, 경사하강, 가까운 이웃. 브라우저와 node에서 함께 쓴다 */
(function (root) {
  const sum = a => a.reduce((s, x) => s + x, 0), mean = a => sum(a) / a.length;
  const C = {
    sum, mean,
    fit(P, o) { if (o) { const a = sum(P.map(p => p[0] * p[1])) / sum(P.map(p => p[0] ** 2)); return { a, b: 0 }; } const mx = mean(P.map(p => p[0])), my = mean(P.map(p => p[1])), a = sum(P.map(p => (p[0] - mx) * (p[1] - my))) / sum(P.map(p => (p[0] - mx) ** 2)); return { a, b: my - a * mx }; },
    sse: (P, f) => sum(P.map(p => (f(p[0]) - p[1]) ** 2)),
    r2(P, f) { const m = mean(P.map(p => p[1])); return 1 - C.sse(P, f) / C.sse(P, () => m); },
    E: a => 11 * a * a - 11 * a + 2.778, d: a => 22 * a - 11, step: (a, h) => a - h * (22 * a - 11),
    /* 점을 모두 지나는 다항식 */
    poly: (P, x) => sum(P.map((p, i) => p[1] * P.reduce((m, q, j) => i === j ? m : m * (x - q[0]) / (p[0] - q[0]), 1))),
    near: (days, q, s) => days.map(d => ({ n: d[0], c: d[3], d: (d[1] - q[0]) ** 2 + (s * (d[2] - q[1])) ** 2 })).sort((a, b) => Math.abs(a.d - b.d) < 1e-9 ? (a.n < b.n ? -1 : 1) : a.d - b.d),
    vote: (L, k) => sum(L.slice(0, k).map(x => x.c)) * 2 > k ? 1 : 0,
    loo: (days, k) => days.filter(d => C.vote(C.near(days.filter(x => x !== d), [d[1], d[2]], 1), k) === d[3]).length,
    /* 절편을 b로 둘 때 절댓값의 합이 가장 작은 기울기 */
    absFit(P, b) { const L = P.map(p => [(p[1] - b) / p[0], p[0]]).sort((x, y) => x[0] - y[0]), h = sum(L.map(x => x[1])) / 2; let s = 0; for (const x of L) { s += x[1]; if (s >= h) return x[0]; } },
    fixFit: (P, b) => sum(P.map(p => p[0] * (p[1] - b))) / sum(P.map(p => p[0] ** 2)),
    z: t => 100 * (3 - t * t) / (3 * (2 - t)),
    flips: L => L.slice(1).filter((x, i) => x !== L[i]).length,
    fix(x, n) { if (x === null || !isFinite(x)) return '구할 수 없음'; const s = Number(x.toFixed(n === undefined ? 3 : n)); return String(Object.is(s, -0) ? 0 : s); }
  };
  if (typeof module !== 'undefined') module.exports = C; else root.Calc = C;
})(this);

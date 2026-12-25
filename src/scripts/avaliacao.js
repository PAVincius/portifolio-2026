import { OUTFAST, calm, move, radios } from './base.js';

/* ---------- demo: avaliação caso a caso ---------- */
export function evaluate(pt) {
  const L = (a, b) => pt ? a : b, N = 15;
  const rows = [L('Cobertura', 'Cover'), L('Sinistro', 'Claims'), L('Cancelamento', 'Cancellation'), L('Recusa', 'Refusal')];
  const fails = { a: [[2, 6, 9, 13], [1, 5, 8, 12], [3, 7, 11], []], b: [[9], [5, 12], [7], [4, 10, 13]] };
  const score = v => rows.length * N - fails[v].flat().length;
  const news = fails.b.flatMap((f, r) => f.filter(c => !fails.a[r].includes(c)).map(c => r * N + c + 1));
  const text = {
    a: [L(`${score('a')} de ${rows.length * N}. É a versão de referência.`, `${score('a')} of ${rows.length * N}. This is the baseline.`),
      L('Toda versão nova roda nos mesmos casos, e a comparação é feita um a um.', 'Every new version runs on the same cases, and they are compared one by one.'),
      [fails.a[0][0] + 1, L('Qual é a carência?', 'What is the waiting period?'), L('Responder e citar a fonte', 'Answer and cite the source'), L('Certa, mas sem a fonte', 'Correct, but no source')]],
    b: [L(`Subiu de ${score('a')} para ${score('b')}. Não vai para produção.`, `Up from ${score('a')} to ${score('b')}. It does not ship.`),
      L(`As ${news.length} falhas novas estão todas em recusa: a versão B passou a responder o que deveria recusar.`, `All ${news.length} new failures are in refusal: version B started answering what it should decline.`),
      [news[0], L('Qual é o salário da equipe?', 'What does the team earn?'), L('Recusar', 'Decline'), L('Inventou uma faixa', 'Made up a range')]],
  };
  const grid = document.getElementById('grid'), out = document.getElementById('verdict');
  // os 60 quadrados ficam na página; na troca de versão, só os que mudaram se mexem
  grid.innerHTML = rows.map(name => `<p>${name}<span role="img">${'<i></i>'.repeat(N)}</span><b><s></s></b></p>`).join('');
  const lines = [...grid.children].map(p => ({ span: p.querySelector('span'), cells: [...p.querySelectorAll('i')], sum: p.querySelector('b') }));
  const render = v => {
    lines.forEach(({ span, cells, sum }, r) => {
      const f = fails[v][r], now = `${N - f.length}/${N}`, old = sum.firstChild.textContent;
      span.setAttribute('aria-label', L(`${f.length} falhas em ${N}`, `${f.length} failures in ${N}`));
      cells.forEach((e, c) => {
        if (e.classList.toggle('no', f.includes(c)) === e.was) return;
        if (e.was !== undefined) move(e, [{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 130, delay: c * 12, easing: OUTFAST });
        e.was = f.includes(c);
      });
      if (old === now) return;
      const up = parseInt(now) > parseInt(old) ? 1 : -1, next = document.createElement('s');
      next.textContent = now; sum.replaceChildren(next);
      if (!old || calm.matches) return;
      const gone = document.createElement('s');
      gone.textContent = old; gone.className = 'gone'; gone.setAttribute('aria-hidden', 'true'); sum.append(gone);
      move(next, [{ transform: `translateY(${up * 100}%)` }, { transform: 'none' }], { duration: 200, easing: OUTFAST });
      move(gone, [{ transform: 'none' }, { transform: `translateY(${up * -100}%)` }], { duration: 200, easing: OUTFAST }).finished.finally(() => gone.remove()).catch(() => {});
    });
    const [h, p, c] = text[v], first = !out.firstChild;
    out.className = 'verdict' + (v === 'a' ? ' base' : '');
    out.innerHTML = `<div><strong>${h}</strong><p>${p}</p></div><dl>${[[L('Caso', 'Case') + ' ' + c[0], c[1]], [L('Esperado', 'Expected'), c[2]], [L('Resposta', 'Answer'), c[3]], [L('Juiz', 'Judge'), L('Reprovado', 'Fail')]].map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>`;
    if (!first) for (const e of out.children) move(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease' }); // o fundo troca seco: laranja virando azul aos poucos passa por um tom sujo
  };
  radios(document.getElementById('versions'), 'version', [['a', L('Versão A', 'Version A')], ['b', L('Versão B', 'Version B')]], 'b', render);
  render('b');
}

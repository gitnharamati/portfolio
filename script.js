// The cloakroom rail: a small, honest version of what Duplicate Finder does.
// Each file's "contents" are its drawing. Files match only if the drawings are identical.
(() => {
  const line = 'fill="none" stroke="#24123f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const shape = (d, fill) => `<path d="${d}" fill="${fill}" stroke="#24123f" stroke-width="3" stroke-linejoin="round"/>`;

  const umbrella = band =>
    `<path d="M60 44V14a9 9 0 0 1 18 0v5" ${line}/>` +
    shape('M44 46q16-10 32 0L63 116h-6z', '#3d6be0') + shape('M47.500 62h25l-2.200 12h-20.600z', band) +
    `<path d="M60 42v74M60 116v10" ${line}/>`;
  const hat =
    `<path d="M60 4v34" ${line}/>` + shape('M32 82c0-34 8-46 28-46s28 12 28 46z', '#ff6a3d') +
    shape('M32 68h56v14H32z', '#24123f') + shape('M12 86c0-8 96-8 96 0 0 14-96 14-96 0z', '#ff6a3d');
  const suitcase =
    `<path d="M46 50V32q0-6 6-6h16q6 0 6 6v18M60 4v22" ${line}/>` + shape('M16 50h88v62H16z', '#1f9d6b') +
    shape('M32 50h9v62h-9zM79 50h9v62h-9z', '#ffd84a') + shape('M53 72h14v11H53z', '#ffffff');
  const glove =
    `<path d="M60 4v20" ${line}/>` + shape('M42 24h36v20H42z', '#ffffff') +
    shape('M42 44h36l4 40c2 38-44 38-44 2l-12-14c-7-9 5-17 12-8l3 4z', '#8b5cf0');

  const FILES = [
    { path: 'Pictures\\umbrella.jpg', year: 2019, art: umbrella('#ffd84a') },
    { path: 'Phone\\IMG_0417.jpg', year: 2020, art: hat },
    { path: 'Backup\\suitcase.jpg', year: 2018, art: suitcase },
    { path: 'Phone\\glove.jpg', year: 2021, art: glove },
    { path: 'Backup\\umbrella.jpg', year: 2022, art: umbrella('#ffd84a') },
    { path: 'Pictures\\umbrella-2.jpg', year: 2020, art: umbrella('#ff6a3d') },
    { path: 'Pictures\\hat.jpg', year: 2023, art: hat },
    { path: 'Desktop\\suitcase (1).jpg', year: 2024, art: suitcase },
  ];
  FILES.forEach((f, id) => { f.id = id; [f.folder, f.name] = f.path.split('\\'); });

  const rail = document.getElementById('rail');
  const tray = document.getElementById('tray');
  const action = document.getElementById('action');
  const status = document.getElementById('status');
  let phase = 'hung';                                  // hung -> checked -> moved -> hung

  // Ticket number: made from the contents alone, never from the name.
  function ticketNumber(contents) {
    let h = 2166136261;
    for (const c of contents) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return String((h >>> 0) % 9000 + 1000);
  }

  function duplicateSets() {
    const byContents = new Map();
    for (const f of FILES) byContents.set(f.art, [...(byContents.get(f.art) || []), f]);
    return [...byContents.values()].filter(set => set.length > 1);
  }

  function keeper(set) {
    const rule = document.querySelector('input[name=keep]:checked').value;
    const score = { oldest: f => f.year, newest: f => -f.year, shortest: f => f.path.length }[rule];
    return set.reduce((best, f) => (score(f) < score(best) ? f : best));
  }

  // Same naming as the real tool: the source folder goes in brackets.
  const dupsName = f => f.name.replace(/(\.\w+)$/, ` [${f.folder}]$1`);

  function render() {
    const sets = duplicateSets();
    const setOf = new Map(sets.flatMap((set, i) => set.map(f => [f, { n: i + 1, keep: keeper(set) }])));
    const checked = phase !== 'hung';
    const spare = f => setOf.has(f) && setOf.get(f).keep !== f;
    const spares = FILES.filter(spare);

    rail.innerHTML = FILES.map(f => {
      if (phase === 'moved' && spare(f)) return `<li class="peg"><p class="gone">${f.name} moved</p></li>`;
      const set = setOf.get(f);
      const verdict = !checked ? 'Not checked' : !set ? 'No match' : spare(f) ? 'Spare copy' : 'Keep';
      return `<li class="peg"><div class="item ${checked && set ? `set-${set.n}` : ''}" style="view-transition-name:file-${f.id}">
        <svg viewBox="0 0 120 130" aria-hidden="true">${f.art}</svg>
        <div class="tag"><span class="num">${checked ? ticketNumber(f.art) : '&nbsp;'}</span><b>${f.name}</b><span>${f.folder}, ${f.year}</span><span class="verdict">${verdict}</span></div>
      </div></li>`;
    }).join('');

    tray.innerHTML = phase === 'moved'
      ? spares.map(f => `<li class="set-${setOf.get(f).n}" style="view-transition-name:file-${f.id}">${dupsName(f)}</li>`).join('')
      : '<li>Empty</li>';

    document.querySelector('fieldset').disabled = phase === 'moved';
    action.textContent = { hung: 'Find duplicates', checked: 'Move the spare copies', moved: 'Put them back' }[phase];
    status.textContent = {
      hung: '',
      checked: `${sets.length} sets match. umbrella-2.jpg doesn’t: its band is orange. Nothing has moved yet.`,
      moved: `${spares.length} spare copies moved. One of each is still on the rail.`,
    }[phase];
  }

  function update() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !still) document.startViewTransition(render);
    else render();
  }

  action.addEventListener('click', () => {
    phase = { hung: 'checked', checked: 'moved', moved: 'hung' }[phase];
    update();
  });
  document.querySelectorAll('input[name=keep]').forEach(r => r.addEventListener('change', update));
  render();
})();

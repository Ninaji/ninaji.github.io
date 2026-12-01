(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  function el(tag, cls, text) {           // cria elemento sem interpretar HTML
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- boot estilo BIOS ---------- */
  const bootLines = [
    'NOIR/OS BIOS v4.20  (C) 2017-2026',
    'CPU: curiosidade @ 9 anos de VR ........ OK',
    'Memory test: 640K defesa cibernética .... OK',
    'Detecting drives: FIAP_2026  UNIP_2021 .. OK',
    'Loading blue_team.sys ................... OK',
    'Mounting /home/brian .................... OK',
    '',
    'Starting desktop...'
  ];
  async function boot() {
    const box = $('#boot'), pre = $('#bootText');
    if (reduce || sessionStorageGet('booted')) { box.remove(); return; }
    for (const l of bootLines) { pre.textContent += l + '\n'; await sleep(140); }
    await sleep(350);
    box.classList.add('done');
    sessionStorageSet('booted', '1');
    setTimeout(() => box.remove(), 600);
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} }
  boot();
  $('#boot')?.addEventListener('click', e => e.currentTarget.remove());

  /* ---------- certificados (ícones + janela de propriedades) ---------- */
  const certs = [
    { t: 'Securing the Hybrid Workforce with SASE', f: 'fortinet_sase.cer', i: 'Fortinet', r: 'raro',
      d: 'Como proteger quem trabalha de qualquer lugar: SASE junta rede e segurança na nuvem, com acesso Zero Trust no lugar da VPN tradicional.' },
    { t: 'Foundations of Cybersecurity', f: 'google_foundations.cer', i: 'Google', r: 'comum',
      d: 'A base da área: tipos de ataque, papéis de um time de segurança, frameworks e o dia a dia de um analista.' },
    { t: 'Play It Safe: Manage Security Risks', f: 'google_play_it_safe.cer', i: 'Google', r: 'comum',
      d: 'Gestão de riscos: identificar ameaças, priorizar o que importa e usar frameworks como o NIST CSF e ferramentas SIEM.' },
    { t: 'Programming for Everybody (Python)', f: 'michigan_python.cer', i: 'University of Michigan', r: 'comum',
      d: 'Primeiros passos em Python: variáveis, condições, laços e funções — a base para automatizar tarefas de segurança.' },
    { t: 'Python Data Structures', f: 'michigan_data_struct.cer', i: 'University of Michigan', r: 'comum',
      d: 'Listas, dicionários, tuplas e leitura de arquivos em Python — útil para analisar logs e tratar dados.' },
    { t: 'Red Hat System Administration I (RH124)', f: 'redhat_rh124.cer', i: 'Red Hat', r: 'raro',
      d: 'Administração de Linux (RHEL): terminal, usuários e permissões, processos, serviços e rede.' },
    { t: 'Red Hat System Administration II (RH134)', f: 'redhat_rh134.cer', i: 'Red Hat', r: 'épico',
      d: 'Linux avançado: shell script, agendamento, SELinux, discos e LVM, firewall e automação com Ansible.' },
    { t: 'Fundamentos de Segurança da Informação e Pentest', f: 'solyd_pentest.cer', i: 'Solyd Offensive Security', r: 'comum',
      img: 'assets/certs/solyd-pentest.png',
      d: 'Os pilares da segurança da informação e o roteiro de um teste de intrusão: reconhecimento, exploração e relatório.' }
  ];
  const grid = $('#certIcons');
  certs.forEach((c, n) => {
    const b = el('button', 'ficon');
    b.type = 'button';
    b.append(el('span', 'big-ico i-cert'), el('span', 'lbl', c.f));
    b.setAttribute('aria-label', `${c.t} — ${c.i}. Abrir propriedades.`);
    b.style.animationDelay = n * 90 + 'ms';
    b.addEventListener('click', () => openCert(c, b));
    grid.appendChild(b);
  });

  const modal = $('#modal');
  let lastFocus = null;
  function openCert(c, from) {
    lastFocus = from;
    $('#mTitle').textContent = 'Propriedades de ' + c.f;
    $('#mIssuer').textContent = c.i;
    $('#mRare').textContent = c.r;
    $('#mDesc').textContent = c.d;
    const box = $('#mImg'); box.replaceChildren();
    if (c.img) { const im = el('img'); im.src = c.img; im.alt = 'Certificado ' + c.t; box.appendChild(im); }
    else { box.appendChild(el('span', 'big-ico i-cert')); box.appendChild(el('b', null, c.t)); }
    modal.hidden = false;
    $('#mOk').focus();
  }
  function closeModal() { modal.hidden = true; lastFocus?.focus(); }
  ['#mOk', '#mClose'].forEach(s => {
    $(s).addEventListener('click', closeModal);
    $(s).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeModal(); } });
  });
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ---------- barra de tarefas ---------- */
  const stages = $$('.stage');
  const tasks = $('#tasks');
  const shortNames = { 's-whoami': 'whoami', 's-osint': 'osint', 's-enum': 'enum', 's-scan': 'nmap',
    's-exploit': 'exploit', 's-loot': 'loot', 's-pivot': 'pivot', 's-privesc': 'privesc', 's-contato': 'root' };
  const tabLinks = {};
  stages.forEach(s => {
    const a = el('a'); a.href = '#' + s.id;
    a.append(el('span', 'ico i-term'), el('span', 't', shortNames[s.id] || s.id));
    tasks.appendChild(a); tabLinks[s.id] = a;
  });
  const clock = $('#clock');
  const tick = () => { const d = new Date(); clock.textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 15000);

  /* ---------- fases da invasão (troca de paleta conforme o scroll) ---------- */
  const phaseName = $('#phaseName'), taskCount = $('#taskCount'), roomFill = $('#roomFill');
  const solved = new Set();
  function setPhase(s) {
    document.body.dataset.phase = s.dataset.phase;
    phaseName.textContent = s.dataset.label;
    Object.values(tabLinks).forEach(a => a.classList.remove('on'));
    const a = tabLinks[s.id]; a.classList.add('on');
    a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* resposta (flag) digitada sozinha */
  async function solve(ans) {
    if (!ans || ans.dataset.done) return;
    ans.dataset.done = 1;
    const field = ans.querySelector('.field');
    for (const ch of ans.dataset.flag) { field.textContent += ch; await sleep(28); }
    ans.classList.add('solved');
    solved.add(ans);
    taskCount.textContent = solved.size;
    roomFill.style.width = (solved.size / 8 * 100) + '%';
  }

  /* ---------- terminal xterm que digita sozinho ---------- */
  const body = $('#termBody');
  const cursor = el('span', 'cursor');
  const prompt = () => body.append(el('span', 'p-user', '┌──(brian㉿kali)-[~]'), '\n', el('span', 'p-user', '└─$'), ' ');
  const queue = []; let busy = false; let promptOpen = false;
  const bottom = () => { body.scrollTop = body.scrollHeight; };
  async function run() {
    if (busy) return; busy = true;
    while (queue.length) {
      const [cmd, out] = queue.shift();
      cursor.remove();
      if (!promptOpen) prompt();          // reaproveita o prompt que ficou esperando
      promptOpen = false;
      const line = el('span'); body.append(line, cursor);
      for (const ch of cmd) { line.textContent += ch; bottom(); await sleep(30 + Math.random() * 40); }
      await sleep(200); cursor.remove();
      body.append('\n', el('span', 'out', out), '\n', cursor); bottom();
      await sleep(320);
    }
    cursor.remove(); prompt(); promptOpen = true; body.appendChild(cursor); bottom();
    busy = false;
  }
  const termMin = $('#termMin');
  const toggleTerm = () => $('#term').classList.toggle('min');
  termMin.addEventListener('click', toggleTerm);
  termMin.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTerm(); } });
  if (matchMedia('(max-width: 760px)').matches) $('#term').classList.add('min');

  /* ---------- efeitos de cada seção ---------- */
  const effects = {
    's-osint': s => s.querySelector('.graph').classList.add('on'),
    's-loot': s => s.querySelectorAll('.ficon').forEach(b => b.classList.add('pop')),
    's-privesc': () => typeHex()
  };
  async function typeHex() {
    const hex = $('#hex'); if (hex.dataset.done) return; hex.dataset.done = 1;
    const txt = 'descompilação → recompilação → porting (Rust)';
    const bytes = [...new TextEncoder().encode(txt)];
    for (let i = 0; i < bytes.length; i += 12) {
      const chunk = bytes.slice(i, i + 12);
      const hexs = chunk.map(b => b.toString(16).padStart(2, '0')).join(' ').padEnd(36, ' ');
      const ascii = chunk.map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : '.').join('');
      hex.textContent += i.toString(16).padStart(8, '0') + ': ' + hexs + ' ' + ascii + '\n';
      await sleep(120);
    }
  }

  const seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const s = e.target;
    setPhase(s);
    if (seen.has(s.id)) return;
    seen.add(s.id);
    s.classList.add('in');
    try { JSON.parse(s.dataset.cmds).forEach(c => queue.push(c)); } catch (_) {}
    while (body.childNodes.length > 400) body.removeChild(body.firstChild);
    run();
    effects[s.id]?.(s);
    setTimeout(() => solve(s.querySelector('.answer')), reduce ? 0 : 1200);
  }), { threshold: 0, rootMargin: '-45% 0px -45% 0px' });   // conta como "atual" quando cruza o meio da tela
  stages.forEach(s => io.observe(s));

  /* ---------- scroll contínuo: nmap, paralaxe do logo, glitch ---------- */
  const scan = $('#s-scan'), rows = $$('#ports tbody tr'), bar = $('#scanBar'), pct = $('#scanPct'), done = $('#scanDone');
  const mask = $('.wall-mask');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const r = scan.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height * .7)));
    bar.style.setProperty('--p', p.toFixed(3));
    pct.textContent = Math.round(p * 100) + '%';
    rows.forEach((tr, i) => tr.classList.toggle('on', p >= (i + 1) / (rows.length + 1)));
    done.classList.toggle('on', p >= .99);
    const max = document.documentElement.scrollHeight - innerHeight;
    mask.style.setProperty('--par', (max > 0 ? scrollY / max : 0).toFixed(3));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (reduce) { bar.style.setProperty('--p', 1); rows.forEach(r => r.classList.add('on')); done.classList.add('on'); pct.textContent = '100%'; }

  const g = $('.glitch');
  if (!reduce) setInterval(() => { g.classList.remove('go'); void g.offsetWidth; g.classList.add('go'); }, 3800);
})();

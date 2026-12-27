// эффекты: dock, наклон карточки, расшифровка названия, прогресс трека, ScoreSaber
(() => {
const $ = (q) => document.querySelector(q);
const audio = $('#bg-music'), card = $('#main-card') || mainCard, name = $('#song-name'), dock = $('.dock');
const mouse = matchMedia('(hover: hover)').matches;

if (mouse) {
  // dock: иконки растут под курсором
  const items = [...dock.children];
  dock.addEventListener('mousemove', (e) => {
    const sizes = items.map((el) => { const r = el.getBoundingClientRect(); return 56 + 18 * Math.max(0, 1 - Math.abs(e.clientX - r.x - r.width / 2) / 110); });
    items.forEach((el, i) => { el.style.width = el.style.height = sizes[i] + 'px'; el.firstElementChild.style.scale = sizes[i] / 56; });
  });
  dock.addEventListener('mouseleave', () => items.forEach((el) => { el.style.width = el.style.height = el.firstElementChild.style.scale = ''; }));

  // наклон карточки
  card.style.transition = 'transform .25s ease-out';
  addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const k = (v) => Math.max(-1, Math.min(1, v));
    const x = k((e.clientX - r.x) / r.width * 2 - 1), y = k((e.clientY - r.y) / r.height * 2 - 1);
    card.style.transform = e.target.closest('input') ? '' : `perspective(1200px) rotateX(${-4 * y}deg) rotateY(${4 * x}deg)`;
  });
}

// расшифровка названия при смене трека
let timer;
audio.addEventListener('loadstart', () => {
  clearInterval(timer);
  const walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push([walk.currentNode, walk.currentNode.nodeValue]);
  let step = 0;
  timer = setInterval(() => {
    step++;
    for (const [node, text] of nodes) node.nodeValue = [...text].map((c, i) => (c === ' ' || i < step ? c : 'abcdefghijklmnopqrstuvwxyz#%&*'[Math.random() * 30 | 0])).join('');
    if (nodes.every(([, t]) => step >= t.length)) clearInterval(timer);
  }, 35);
});

// прогресс и перемотка
const seek = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 1000, value: 0 });
seek.setAttribute('aria-label', 'Track position');
seek.id = 'seek';
const thumb = 'appearance:none;-webkit-appearance:none;width:10px;height:10px;margin:0;border:0;border-radius:50%;background:#fff;box-shadow:none';
document.head.insertAdjacentHTML('beforeend', `<style>
#seek{display:block;appearance:none;-webkit-appearance:none;width:0;min-width:100%;height:10px;margin:3px 0 0;padding:0;border:0;cursor:pointer;
  background:linear-gradient(90deg,rgba(255,255,255,.8) var(--p,0%),rgba(255,255,255,.18) var(--p,0%)) center/100% 3px no-repeat}
#seek::-webkit-slider-thumb{${thumb}}
#seek::-moz-range-thumb{${thumb}}
#seek::-moz-range-track{background:transparent}
</style>`);
const fill = () => seek.style.setProperty('--p', seek.value / 10 + '%');
$('#song-inner').append(seek);
seek.addEventListener('click', (e) => e.stopPropagation());
seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; fill(); });
audio.addEventListener('timeupdate', () => { seek.value = audio.duration ? audio.currentTime / audio.duration * 1000 : 0; fill(); });
audio.addEventListener('emptied', () => { seek.value = 0; fill(); });

// ScoreSaber: stats.json обновляет GitHub Actions
fetch('stats.json', { cache: 'no-cache' }).then((r) => r.json()).then((s) => {
  const p = document.createElement('p');
  p.className = 'mono text-[11px] text-white/60 mb-3';
  p.textContent = `ScoreSaber · Global #${s.rank.toLocaleString('en')} · ${s.country || 'country'} #${s.countryRank.toLocaleString('en')} · ${Math.round(s.pp).toLocaleString('en')}pp`;
  dock.before(p);
}).catch(() => {});
})();

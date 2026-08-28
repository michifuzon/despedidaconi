// ══════════════════════════════════════════════════════════
// DESPEDIDA CONI — libro.js (tapa + mensajes)
// ══════════════════════════════════════════════════════════

// ── CONFIG: completa los textos editables ──────────────────
(function applyConfig() {
  if (!window.CONFIG) return;
  document.querySelectorAll('[data-cfg]').forEach(el => {
    const key = el.dataset.cfg;
    if (CONFIG[key] !== undefined) el.textContent = CONFIG[key];
  });
  document.querySelectorAll('[data-cfg-html]').forEach(el => {
    const key = el.dataset.cfgHtml;
    if (CONFIG[key] !== undefined) {
      el.innerHTML = escapeHtml(CONFIG[key]).replace(/\n/g, '<br>');
    }
  });
  document.title = `Despedida ${CONFIG.nombre || ''} 🧳`.trim();
})();

// ── DOM ──────────────────────────────────────────────────────────────
const book      = document.getElementById('book');
const cover     = document.getElementById('bookCover');
const clickText = document.getElementById('clickText');

const loadingState = document.getElementById('loadingState');
const emptyState   = document.getElementById('emptyState');
const errorState    = document.getElementById('errorState');
const bookPage      = document.getElementById('bookPage');

let currentPage = 0;
let bookPages   = [];

function abrirLibro() {
  if (book.classList.contains('open')) return;
  book.classList.add('open');
  clickText.classList.add('hidden');
}

cover.addEventListener('click', abrirLibro);
cover.addEventListener('touchstart', function (e) {
  e.preventDefault();
  abrirLibro();
}, { passive: false });

clickText.addEventListener('click', abrirLibro);
clickText.addEventListener('touchstart', function (e) {
  e.preventDefault();
  abrirLibro();
}, { passive: false });

const COLORS = ['#D62839', '#E8A93A', '#C1663B', '#7A1220', '#D68A2B'];
const TAPE_ROTATIONS  = ['-3deg', '-1deg', '2deg', '4deg', '-2deg', '1deg', '-4deg', '3deg'];
const PHOTO_ROTATIONS = ['-2deg', '2deg', '-1deg', '3deg', '-3deg', '1deg', '2.5deg', '-1.5deg'];

async function cargarMensajes() {
  loadingState.style.display = 'block';
  emptyState.style.display   = 'none';
  errorState.style.display   = 'none';
  bookPage.style.display     = 'none';

  try {
    const response = await fetch('/.netlify/functions/mensajes', {
      method: 'GET',
      cache: 'no-store',
    });

    if (!response.ok) throw new Error('No se pudieron cargar los mensajes');

    const mensajes = await response.json();

    loadingState.style.display = 'none';

    prepararPaginas(mensajes);
  } catch (err) {
    loadingState.style.display = 'none';
    emptyState.style.display   = 'none';
    bookPage.style.display     = 'none';
    errorState.style.display   = 'block';

    console.error(err);
  }
}

function prepararPaginas(mensajes) {
  if (!mensajes || mensajes.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  bookPages = [
    { type: 'intro', totalMessages: mensajes.length },
    ...mensajes.map((mensaje, index) => ({ type: 'message', data: mensaje, index })),
    { type: 'closing' },
  ];

  currentPage = 0;

  renderCurrentPage();
}

function renderCurrentPage() {
  const page = bookPages[currentPage];

  bookPage.style.display = 'block';
  bookPage.innerHTML = '';

  if (page.type === 'intro')   renderIntroPage(page);
  if (page.type === 'message') renderMessagePage(page);
  if (page.type === 'closing') renderClosingPage();
}

function renderIntroPage(page) {
  bookPage.innerHTML = `
    <div class="single-page-content intro-page">

      <div class="top-title book-page-title">
        <h1>${escapeHtml(CONFIG.libroTitle)}</h1>
        <p>${escapeHtml(CONFIG.libroSubtitle)}</p>
      </div>

      <div class="intro-route">
        <span class="city">${escapeHtml(CONFIG.rutaOrigen)}</span>
        <span class="path"><span class="plane">✈️</span></span>
        <span class="city">${escapeHtml(CONFIG.rutaDestino)}</span>
      </div>

      <div class="intro-decoration">
        <span>❤️</span>
        <span>✨</span>
        <span>🧳</span>
      </div>

      <div class="intro-text">
        <p>
          ${escapeHtml(CONFIG.libroIntroPrefix)}
          <strong>${page.totalMessages}</strong>
          mensaje${page.totalMessages === 1 ? '' : 's'}
          ${escapeHtml(CONFIG.libroIntroSuffix)}
        </p>
        <p>${escapeHtml(CONFIG.libroIntroSub)}</p>
      </div>

      ${renderNav()}

    </div>
  `;
}

function renderMessagePage(page) {
  const entry = page.data;
  const i = page.index;

  const color = COLORS[i % COLORS.length];
  const tapeR = TAPE_ROTATIONS[i % TAPE_ROTATIONS.length];
  const photoR = PHOTO_ROTATIONS[i % PHOTO_ROTATIONS.length];

  bookPage.innerHTML = `
    <div class="single-page-content message-page">

      <div class="entry-card one-message-card" style="--entry-color:${color}">
        <div class="entry-tape" style="--tape-r:${tapeR}"></div>

        <div class="entry-num" style="background:${color}">
          ${i + 1}
        </div>

        <div class="entry-name">
          ${escapeHtml(entry.nombre)}
        </div>

        <div class="entry-text">${escapeHtml(entry.mensaje).trim()}</div>

        ${
          entry.cancion
            ? `<div class="entry-song">🎵 ${escapeHtml(entry.cancion)}</div>`
            : ''
        }

        ${
          entry.fotoUrl
            ? `
              <div class="entry-photo" style="--photo-r:${photoR}">
                <img
                  src="${escapeHtml(entry.fotoUrl)}"
                  alt="Foto de ${escapeHtml(entry.nombre)}"
                />
              </div>
            `
            : ''
        }
      </div>

      ${renderNav()}

    </div>
  `;
}

function renderClosingPage() {
  bookPage.innerHTML = `
    <div class="single-page-content">
      <div class="closing-page">
        <span class="closing-icon">✈️</span>
        <h1>${escapeHtml(CONFIG.closingTitle)}</h1>
        <p>${escapeHtml(CONFIG.closingText)} ${escapeHtml(CONFIG.closingHeart)}</p>
        <div class="closing-stripe"></div>
      </div>
      ${renderNav()}
    </div>
  `;
}

function renderNav() {
  const isFirst = currentPage === 0;
  const isLast  = currentPage === bookPages.length - 1;

  return `
    <div class="page-navigation">

      <button class="page-btn" onclick="previousPage()" ${isFirst ? 'disabled' : ''}>
        ← Anterior
      </button>

      <span class="page-counter">
        Página ${currentPage + 1} de ${bookPages.length}
      </span>

      ${isLast
        ? `<button class="page-btn page-btn--cerrar" onclick="cerrarLibro()">Cerrar libro ✕</button>`
        : `<button class="page-btn" onclick="nextPage()">Siguiente →</button>`
      }

    </div>
  `;
}

function cerrarLibro() {
  book.classList.remove('open');
  clickText.classList.remove('hidden');
}

function nextPage() {
  if (currentPage < bookPages.length - 1) {
    currentPage++;
    animatePageChange();
  }
}

function previousPage() {
  if (currentPage > 0) {
    currentPage--;
    animatePageChange();
  }
}

function animatePageChange() {
  bookPage.classList.remove('page-turn');
  void bookPage.offsetWidth;
  bookPage.classList.add('page-turn');

  renderCurrentPage();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

cargarMensajes();

// ── STARFIELD (chispas doradas) ─────────────────────────────────────
(function () {
  const canvas = document.getElementById('stars');
  const ctx    = canvas.getContext('2d');
  let stars    = [];

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }

  function init() {
    stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.3 + 0.3,
      phase: Math.random() * Math.PI * 2,
      freq:  Math.random() * 0.5 + 0.1
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = performance.now() * 0.001;
    stars.forEach(s => {
      const a = 0.12 + 0.2 * Math.sin(s.phase + t * s.freq) + 0.12;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,201,51,${a.toFixed(2)})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  window.addEventListener('resize', () => { resize(); init(); });
}());

// ── PARTICULAS FLOTANTES ────────────────────────────────────────────
(function () {
  const FLOATIES = ['❤️', '✈️', '⭐', '🌻', '🎫', '🧳'];
  FLOATIES.forEach((emoji, i) => {
    const el = document.createElement('div');
    el.className = 'float-particle';
    el.textContent = emoji;
    el.style.cssText = [
      `left:${8 + i * 16}%`,
      `animation-duration:${14 + i * 2.5}s`,
      `animation-delay:${i * 2.2}s`,
      `font-size:${0.75 + (i % 3) * 0.2}rem`
    ].join(';');
    document.body.appendChild(el);
  });
}());

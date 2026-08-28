// ══════════════════════════════════════════════════════════
// DESPEDIDA CONI — index.js (tapa + formulario)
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

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── DOM ───────────────────────────────────────────────────────────────
const book        = document.getElementById('book');
const cover       = document.getElementById('bookCover');
const clickText   = document.getElementById('clickText');
const scene       = document.querySelector('.scene');
const form        = document.getElementById('guestForm');
const submitBtn   = form.querySelector('.btn-submit');
const thanksModal = document.getElementById('thanksModal');
const closeThanks = document.getElementById('closeThanks');
const thanksIcon  = document.getElementById('thanksIcon');
const thanksTitle = document.getElementById('thanksTitle');
const thanksText  = document.getElementById('thanksText');
const bookContent = document.querySelector('.book-content');

let isSending         = false;
let esPopupValidacion = false;

// Mantiene el formulario inerte (no enfocable) mientras la tapa está cerrada
bookContent.setAttribute('inert', '');

// ── STARFIELD (chispas doradas) ─────────────────────────────────────
(function () {
  const canvas = document.getElementById('stars');
  const ctx    = canvas.getContext('2d');
  let stars    = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function init() {
    stars = Array.from({ length: 90 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * canvas.height,
      r:     Math.random() * 1.3 + 0.3,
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

// ── CHARACTER COUNTER ─────────────────────────────────────────────────
const textarea  = document.getElementById('mensaje');
const charCount = document.getElementById('charCount');

if (textarea) {
  textarea.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = this.scrollHeight + 'px';
    if (charCount) charCount.textContent = this.value.length;
  });
}

// ── BUSCADOR DE CANCIÓN (SPOTIFY) ───────────────────────────────────
const cancionSearch = document.getElementById('cancionSearch');
const songResults   = document.getElementById('songResults');
const songSelected  = document.getElementById('songSelected');
const songCover     = document.getElementById('songCover');
const songName      = document.getElementById('songName');
const songArtist    = document.getElementById('songArtist');
const songClear     = document.getElementById('songClear');
const cancionText   = document.getElementById('cancionText');
const cancionUri    = document.getElementById('cancionUri');
let   searchTimer   = null;

cancionSearch.addEventListener('input', function () {
  clearTimeout(searchTimer);
  const q = this.value.trim();
  songResults.classList.remove('open');
  if (q.length < 2) return;
  songResults.innerHTML = '<p class="song-no-results song-loading">Buscando…</p>';
  songResults.classList.add('open');
  searchTimer = setTimeout(() => buscarCancion(q), 420);
});

document.addEventListener('click', e => {
  if (!e.target.closest('.song-wrap')) songResults.classList.remove('open');
});

async function buscarCancion(q) {
  try {
    const res  = await fetch(`/.netlify/functions/spotify-search?q=${encodeURIComponent(q)}`);
    const data = await res.json();

    if (data.error) {
      songResults.innerHTML = `<p class="song-no-results">Error: ${escapeHtml(data.error)}</p>`;
      songResults.classList.add('open');
      return;
    }

    if (!Array.isArray(data) || !data.length) {
      songResults.innerHTML = '<p class="song-no-results">Sin resultados</p>';
    } else {
      songResults.innerHTML = data.map(t => `
        <button type="button" class="song-result"
          data-uri="${escapeAttr(t.uri)}"
          data-name="${escapeAttr(t.name)}"
          data-artist="${escapeAttr(t.artist)}"
          data-cover="${escapeAttr(t.cover || '')}">
          ${t.cover
            ? `<img src="${escapeAttr(t.cover)}" alt="" class="result-cover">`
            : '<span class="result-cover result-cover--empty">♪</span>'}
          <span class="result-info">
            <span class="result-name">${escapeHtml(t.name)}</span>
            <span class="result-artist">${escapeHtml(t.artist)}</span>
          </span>
        </button>`).join('');
      songResults.querySelectorAll('.song-result').forEach(btn =>
        btn.addEventListener('click', () => seleccionarCancion(btn))
      );
    }
    songResults.classList.add('open');
  } catch (err) {
    songResults.innerHTML = `<p class="song-no-results">Sin conexión con Spotify</p>`;
    songResults.classList.add('open');
  }
}

function seleccionarCancion(btn) {
  const name   = btn.dataset.name;
  const artist = btn.dataset.artist;
  const uri    = btn.dataset.uri;
  const cover  = btn.dataset.cover;
  cancionText.value      = `${artist} — ${name}`;
  cancionUri.value       = uri;
  songName.textContent   = name;
  songArtist.textContent = artist;
  if (cover) { songCover.src = cover; songCover.style.display = 'block'; }
  else        { songCover.style.display = 'none'; }
  songResults.classList.remove('open');
  songSelected.classList.add('show');
  cancionSearch.value = '';
  cancionSearch.closest('.field-float').classList.remove('focused', 'filled');
}

songClear.addEventListener('click', () => {
  cancionText.value = ''; cancionUri.value = '';
  songSelected.classList.remove('show');
  songCover.src = ''; songCover.style.display = 'none';
});

function escapeAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// ── INFO MODAL ──────────────────────────────────────────────────────
const infoBtn = document.getElementById('infoBtn');
if (infoBtn) {
  const infoModal = document.getElementById('infoModal');
  const infoClose = document.getElementById('infoClose');
  let   infoFirstClose = true;

  function abrirInfoModal() {
    infoModal.classList.add('show');
    scene.classList.add('behind-modal');
  }

  function cerrarInfoModal() {
    infoModal.classList.remove('show');
    scene.classList.remove('behind-modal');
    if (infoFirstClose) {
      infoFirstClose = false;
      scene.classList.add('visible');
    }
  }

  infoBtn.addEventListener('click',   abrirInfoModal);
  infoClose.addEventListener('click', cerrarInfoModal);
  infoModal.addEventListener('click', e => {
    if (e.target === infoModal) cerrarInfoModal();
  });

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(abrirInfoModal, 200);
  });
}

// ── FLOATING PARTICLES ────────────────────────────────────────────────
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

// ── 3D BOOK TILT (solo desktop) ─────────────────────────────────────
if (window.innerWidth > 900) {
  let tiltActive = true;
  document.addEventListener('mousemove', e => {
    if (!tiltActive || book.classList.contains('open')) return;
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    book.style.transform = `perspective(1400px) rotateY(${dx * 7}deg) rotateX(${-dy * 4}deg)`;
  });
  document.addEventListener('mouseleave', () => {
    book.style.transform = '';
  });
  cover.addEventListener('click', () => {
    tiltActive = false;
    book.style.transform = '';
  });
}

// ── FLOATING LABELS ───────────────────────────────────────────────────
document.querySelectorAll('.field-float').forEach(wrap => {
  const el = wrap.querySelector('input, textarea');
  if (!el) return;
  const sync = () => wrap.classList.toggle('filled', el.value.trim().length > 0);
  el.addEventListener('focus', () => wrap.classList.add('focused'));
  el.addEventListener('blur',  () => { wrap.classList.remove('focused'); sync(); });
  el.addEventListener('input', sync);
  sync();
});

// ── BOOK OPEN ─────────────────────────────────────────────────────────
function abrirLibro() {
  book.classList.add('open');
  clickText.classList.add('hidden');
  bookContent.removeAttribute('inert');
  const isMobile  = window.innerWidth <= 900;
  const baseDelay = isMobile ? 0.75 : 1.45;
  const items     = document.querySelectorAll('.form-section .top-title, .form-section .field-group, .form-section .btn-submit');
  items.forEach((el, i) => {
    el.style.transitionDelay = `${baseDelay + i * 0.11}s`;
  });
  book.classList.add('fields-ready');
}

cover.addEventListener('click', abrirLibro);

// ── PHOTO PREVIEW + DRAG & DROP ───────────────────────────────────────
const uploadArea = document.getElementById('uploadArea');

['dragenter', 'dragover'].forEach(ev =>
  uploadArea.addEventListener(ev, e => { e.preventDefault(); uploadArea.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach(ev =>
  uploadArea.addEventListener(ev, e => { e.preventDefault(); uploadArea.classList.remove('drag-over'); })
);
uploadArea.addEventListener('drop', e => {
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    const dt = new DataTransfer();
    dt.items.add(file);
    document.getElementById('fotoInput').files = dt.files;
    previewPhoto(document.getElementById('fotoInput'));
  }
});

function previewPhoto(input) {
  const img  = document.getElementById('preview-img');
  const area = document.getElementById('uploadArea');
  const lbl  = area.querySelector('.upload-row-label');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      img.src = e.target.result;
      area.classList.add('has-file');
      if (lbl) lbl.textContent = input.files[0].name;
    };
    reader.readAsDataURL(input.files[0]);
  }
}

// ── BUTTON RIPPLE ─────────────────────────────────────────────────────
submitBtn.addEventListener('pointerdown', function (e) {
  const rect = this.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const rip  = document.createElement('span');
  rip.className = 'btn-ripple';
  rip.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px`;
  this.appendChild(rip);
  rip.addEventListener('animationend', () => rip.remove());
});

// ── FORM SUBMIT ───────────────────────────────────────────────────────
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (isSending) return;

  const nombreVal  = document.getElementById('nombre').value.trim();
  const mensajeVal = document.getElementById('mensaje').value.trim();
  if (!nombreVal || !mensajeVal) {
    esPopupValidacion = true;
    thanksIcon.textContent  = CONFIG.thanksIconValidacion;
    thanksTitle.textContent = CONFIG.thanksTitleValidacion;
    thanksText.textContent  = CONFIG.thanksTextValidacion;
    thanksModal.classList.add('show');
    return;
  }

  isSending = true;
  submitBtn.disabled = true;
  submitBtn.classList.add('sending');
  submitBtn.textContent = 'Enviando mensaje…';

  try {
    const res = await fetch('/', { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) });
    if (!res.ok) throw new Error();
    mostrarPopupGracias();
    lanzarConfetti();
    lanzarEmojiRain();
  } catch {
    mostrarPopupError();
  } finally {
    isSending = false;
  }
});

// ── POPUPS ────────────────────────────────────────────────────────────
function mostrarPopupGracias() {
  thanksIcon.textContent  = CONFIG.thanksIconOk;
  thanksTitle.textContent = CONFIG.thanksTitleOk;
  thanksText.textContent  = CONFIG.thanksTextOk;
  cerrarLibroYMostrarPopup();
}

function mostrarPopupError() {
  thanksIcon.textContent  = CONFIG.thanksIconErr;
  thanksTitle.textContent = CONFIG.thanksTitleErr;
  thanksText.textContent  = CONFIG.thanksTextErr;
  cerrarLibroYMostrarPopup();
}

function cerrarLibroYMostrarPopup() {
  book.classList.remove('open');
  setTimeout(() => { thanksModal.classList.add('show'); }, 950);
}

function reiniciarIndex() {
  bookContent.setAttribute('inert', '');
  form.reset();
  const img = document.getElementById('preview-img');
  img.src = ''; img.style.display = 'none';
  thanksModal.classList.remove('show');
  submitBtn.disabled = false;
  submitBtn.classList.remove('sending');
  submitBtn.textContent = CONFIG.btnSubmit;
  clickText.classList.remove('hidden');
  textarea.style.height = '';
  charCount.textContent = '0';
  document.getElementById('uploadArea').classList.remove('has-file');
  const ulbl = document.querySelector('#uploadArea .upload-row-label');
  if (ulbl) ulbl.textContent = CONFIG.fotoLabel;
  cancionText.value = ''; cancionUri.value = '';
  songSelected.classList.remove('show');
  songCover.src = ''; songCover.style.display = 'none';
  songResults.classList.remove('open');
  document.querySelectorAll('.field-float').forEach(w => w.classList.remove('filled', 'focused'));
}

closeThanks.addEventListener('click', () => {
  if (esPopupValidacion) {
    esPopupValidacion = false;
    thanksModal.classList.remove('show');
  } else {
    reiniciarIndex();
  }
});

// ── CONFETTI ──────────────────────────────────────────────────────────
function lanzarConfetti() {
  const COLORS = ['#D62839', '#FFC933', '#E8A93A', '#FFF6E4', '#8C1226'];
  for (let i = 0; i < 100; i++) {
    const el   = document.createElement('div');
    const size = 4 + Math.random() * 9;
    el.className = 'confetti-piece';
    el.style.cssText = [
      `left:${Math.random() * 100}vw`,
      `width:${size}px`,
      `height:${size}px`,
      `background:${COLORS[i % COLORS.length]}`,
      `border-radius:${Math.random() > 0.45 ? '50%' : '2px'}`,
      `animation-duration:${1.1 + Math.random() * 1.8}s`,
      `animation-delay:${Math.random() * 0.7}s`,
      `transform:rotate(${Math.random() * 360}deg)`
    ].join(';');
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

// ── EMOJI RAIN ────────────────────────────────────────────────────────
function lanzarEmojiRain() {
  const EMOJIS = ['✈️', '❤️', '🎉', '🧳', '🌻', '⭐', '🎫', '🥳', '☀️'];
  for (let i = 0; i < 45; i++) {
    const el    = document.createElement('div');
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const size  = 1.2 + Math.random() * 1.5;
    el.className = 'emoji-rain-piece';
    el.textContent = emoji;
    el.style.cssText = [
      `left:${Math.random() * 100}vw`,
      `font-size:${size}rem`,
      `animation-duration:${2.2 + Math.random() * 2}s`,
      `animation-delay:${Math.random() * 1.2}s`
    ].join(';');
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

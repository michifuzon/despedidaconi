// ══════════════════════════════════════════════════════════
// DESPEDIDA CONI — configuración central de textos y datos
// Cambiá acá cualquier frase, nombre o texto del sitio.
// Los elementos con data-cfg="clave" en el HTML se completan
// automáticamente con estos valores al cargar la página.
// ══════════════════════════════════════════════════════════

window.CONFIG = {

  nombre: "Coni",
  ruta: "Córdoba → España",
  fechaEntrega: "domingo 30 de agosto",

  // ── Tapa del libro ──────────────────────────────────────
  rutaOrigen: "Córdoba",
  rutaDestino: "España",
  tituloCover: "Despedida\nConi",
  subtituloCover: "un pedacito de casa para llevarte a España",
  clickText: "Tocá para abrir el libro",

  // ── Formulario (index.html) ─────────────────────────────
  formTitle: "¡Escribile algo a Coni!",
  privacyNote: "Solo ella va a leer este mensaje",
  nombreLabel: "Tu nombre:",
  mensajeLabel: "Tu mensaje para Coni:",
  mensajeHint: "Antes de que empiece a decir “vosotros”, dejale unas palabras",
  cancionLabel: "Una canción para su playlist de viaje (opcional):",
  cancionHint: "Un tema que le recuerde a casa, o que le quede bien a España",
  fotoLabel: "Una foto con ella (opcional)",
  fotoSub: "Hacé clic para subir o arrastrá la foto acá",
  btnSubmit: "Enviar mi mensaje",
  noLimitNote: "No hay límite de caracteres",

  // ── Popup de confirmación ───────────────────────────────
  thanksIconOk: "✈️",
  thanksTitleOk: "¡Mensaje enviado!",
  thanksTextOk: "Ya quedó guardado en el libro para que Coni lo lea antes de viajar.",

  thanksIconErr: "😢",
  thanksTitleErr: "No se pudo enviar",
  thanksTextErr: "Probá de nuevo en un ratito.",

  thanksIconValidacion: "✏️",
  thanksTitleValidacion: "Faltó algo",
  thanksTextValidacion: "No podés mandar el mensaje vacío. Completá al menos tu nombre y tu mensaje.",

  closeThanksBtn: "Cerrar",

  // ── Modal informativo ────────────────────────────────────
  infoTitle: "Sobre este libro",
  infoText1: "Esta página reúne mensajes y fotos de todas las personas que quieren a Coni.",
  infoText2: "Lo que escribas queda guardado en un libro que se va a poder llevar con ella a España, para abrirlo cada vez que extrañe Córdoba.",
  deadlineNote: "El libro se cierra el domingo 30 de agosto, así que no te quedes sin dejar el tuyo ✈️",

  // ── Libro de mensajes (libro.html) ──────────────────────
  libroTitle: "Mensajes para Coni",
  libroSubtitle: "Cada página de este libro tiene algo especial que alguien escribió para vos.",
  libroIntroPrefix: "Hay",
  libroIntroSuffix: "esperándote.",
  libroIntroSub: "Pasá las páginas y disfrutá cada uno. Equipaje de mano: recuerdos, mensajes y un poquito de casa.",

  emptyTitle: "Todavía no hay mensajes",
  emptyText: "Este libro todavía está esperando sus primeros mensajes",

  errorLoadTitle: "No se pudieron cargar los mensajes",
  errorLoadText: "Probá abrir el libro de nuevo más tarde",

  closingTitle: "Buen viaje, Coni",
  closingText: "No importa cuántos kilómetros haya, llevate esto con vos.",
  closingHeart: "❤️",

  // Debe coincidir con el atributo name="mensajes-coni" del <form>
  netlifyFormName: "mensajes-coni",
};

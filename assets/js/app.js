function dnEnviar() {
  const nombre = document.getElementById('dn-nombre').value.trim();
  const email  = document.getElementById('dn-email').value.trim();
  const causa  = document.getElementById('dn-causa').value;
  const monto  = document.getElementById('dn-monto').value.trim();
  if (!nombre || !email || !causa || !monto) {
    alert('Por favor completa los campos obligatorios (*).');
    return;
  }
  document.getElementById('modal-pago').style.display = 'flex';
}

function cerrarPago() {
  document.getElementById('modal-pago').style.display = 'none';
}

function abrirPago(metodo) {
  cerrarPago();
  if (metodo === 'breb') {
    showPage('breb');
    return;
  }
  var urls = { paypal: 'https://www.paypal.com/donate', pse: 'https://www.achcolombia.com.co/pse' };
  window.open(urls[metodo], '_blank', 'noopener');
}

function voOpenModal(nombre) {
  var overlay = document.getElementById('vo-modal-overlay');
  var msg     = document.getElementById('vo-modal-nombre-msg');
  if (msg) {
    msg.innerHTML = '¡Gracias, <strong>' + nombre + '</strong>! Hemos recibido tu solicitud para unirte como voluntario. Nuestro equipo revisará tu información y te contactará pronto.';
  }
  if (overlay) {
    overlay.classList.add('vo-modal-open');
    document.body.style.overflow = 'hidden';
  }
}

function voCloseModal() {
  var overlay = document.getElementById('vo-modal-overlay');
  if (overlay) {
    overlay.classList.remove('vo-modal-open');
    document.body.style.overflow = '';
  }
}

function voEnviar() {
  var nombre   = document.getElementById('vo-nombre').value.trim();
  var apellido = document.getElementById('vo-apellido').value.trim();
  var email    = document.getElementById('vo-email').value.trim();
  var tel      = document.getElementById('vo-tel').value.trim();
  var notas    = document.getElementById('vo-notas').value.trim();

  if (!nombre || !email) {
    alert('Por favor completa los campos obligatorios (*).');
    return;
  }

  var btn = document.querySelector('.vo-submit');
  var label = document.querySelector('.vo-submit-label');
  btn.disabled = true;
  label.textContent = 'Enviando…';

  fetch('https://formspree.io/f/mrejjeeq', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      nombre:   nombre + ' ' + apellido,
      email:    email,
      telefono: tel || '(no indicado)',
      mensaje:  notas || '(sin notas)'
    })
  })
  .then(function(res) {
    if (res.ok) {
      label.textContent = '¡Enviado!';
      setTimeout(function() {
        document.getElementById('vo-nombre').value   = '';
        document.getElementById('vo-apellido').value = '';
        document.getElementById('vo-email').value    = '';
        document.getElementById('vo-tel').value      = '';
        document.getElementById('vo-notas').value    = '';
        btn.disabled = false;
        label.textContent = 'Enviar';
        voOpenModal(nombre);
      }, 800);
    } else {
      throw new Error('Error en el envío');
    }
  })
  .catch(function() {
    alert('Hubo un problema al enviar. Por favor intenta de nuevo o escríbenos directamente.');
    btn.disabled = false;
    label.textContent = 'Enviar';
  });
}



/* ── Copiar llave Bre-B ── */
function brebCopyLlave() {
  var llave = document.getElementById('breb-llave-text').textContent.trim();
  var btn   = document.getElementById('breb-copy-btn');
  if (!navigator.clipboard) {
    // Fallback para navegadores sin clipboard API
    var ta = document.createElement('textarea');
    ta.value = llave;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } else {
    navigator.clipboard.writeText(llave);
  }
  btn.classList.add('copied');
  btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> ¡Copiada!';
  setTimeout(function() {
    btn.classList.remove('copied');
    btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copiar';
  }, 2200);
}

// ── Nuestro Impacto (fundamás style) — fade-up + conteo animado al scroll ──
  (function(){
    // Función de conteo: ease-out quart, 2 000 ms, separador de miles configurable
    function icAnimate(el) {
      if (el.dataset.animated) return;
      el.dataset.animated = '1';
      const target    = parseInt(el.dataset.target, 10);
      const sep       = el.dataset.separator !== undefined ? el.dataset.separator : '.';
      const duration  = 1200;
      const startTs   = performance.now();

      function fmt(n) {
        const s = String(Math.floor(n));
        if (!sep) return s;
        // separador de miles manual — sin toLocaleString (costoso)
        return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      }

      function step(now) {
        const p      = Math.min((now - startTs) / duration, 1);
        const eased  = 1 - Math.pow(1 - p, 4);
        el.textContent = p < 1 ? fmt(eased * target) : fmt(target);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const heading = document.querySelector('.impact-careon-heading');
    const cards   = Array.from(document.querySelectorAll('.impact-careon-card'));
    const targets = [heading, ...cards].filter(Boolean);

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const idx = targets.indexOf(e.target);
          const delay = idx * 40;
          setTimeout(() => {
            requestAnimationFrame(() => {
              e.target.classList.add('ic-visible');
              e.target.querySelectorAll('.ic-counter').forEach(icAnimate);
            });
          }, delay);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10px 0px' });

    targets.forEach(t => obs.observe(t));

    // Precargar imágenes de fondo para evitar lag al entrar en viewport
    ['img/impacto/impacto1.jpg','img/impacto/impacto2.jpg','img/impacto/impacto3.jpg']
      .forEach(src => { const i = new Image(); i.src = src; });
  })();

  // ── Programas — cambio de imagen sincronizado con scroll ──
  (function(){
    const cards    = Array.from(document.querySelectorAll('.cp-card'));
    const imgFront = document.querySelector('.cp-img-front');
    if (!cards.length || !imgFront) return;

    const imgMid  = document.querySelector('.cp-img-mid');
    const imgBack = document.querySelector('.cp-img-back');
    const srcs = [
      imgFront.getAttribute('src'),
      imgMid  ? imgMid.getAttribute('src')  : imgFront.getAttribute('src'),
      imgBack ? imgBack.getAttribute('src') : imgFront.getAttribute('src'),
    ];

    let currentIdx = -1;

    function setImage(idx) {
      if (idx === currentIdx) return;
      currentIdx = idx;
      const src = srcs[Math.min(idx, srcs.length - 1)];
      imgFront.style.opacity = '0';
      setTimeout(() => {
        imgFront.setAttribute('src', src);
        imgFront.style.opacity = '1';
      }, 150);
    }

    function getActiveIdx() {
      // Cambia cuando el tope de la card cruza el 40% del viewport
      const anchor = window.innerHeight * 0.40;
      let active = 0;
      cards.forEach((card, i) => {
        const top = card.getBoundingClientRect().top;
        if (top <= anchor) active = i;
      });
      return active;
    }

    const section = document.getElementById('programas');

    let scrollRAF = false;
    window.addEventListener('scroll', function() {
      if (scrollRAF) return;
      scrollRAF = true;
      requestAnimationFrame(function() {
        scrollRAF = false;
        if (!section) return;
        const r = section.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        setImage(getActiveIdx());
      });
    }, { passive: true });

    setImage(0);
  })();

  // ── Navbar scroll + sección activa ──
  const navbar = document.getElementById('navbar');
  let navRAF = false;
  window.addEventListener('scroll', () => {
    if (navRAF) return;
    navRAF = true;
    requestAnimationFrame(() => {
      navRAF = false;
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  });

  // Mapa sección → botón navbar
  const sectionBtnMap = {
    'hero-anchor':    'btn-home',
    'nuestro-impacto':'btn-impacto',
    'quienes-somos':  'btn-sobrenosotros',
    'programas':      'btn-programas',
    'blog':           'btn-blog',
  };

  function setActiveBtn(btnId) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('nav-active'));
    const btn = document.getElementById(btnId);
    if (btn) btn.classList.add('nav-active');
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const btnId = sectionBtnMap[entry.target.id];
        if (btnId) setActiveBtn(btnId);
      }
    });
  }, { threshold: 0.35 });

  // Asignar ID al hero y observar todas las secciones
  ['hero-anchor','nuestro-impacto','quienes-somos','programas','blog'].forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // ── Scroll fade-up observer para cards Quiénes Somos ──
  (function(){
    const qsEls = document.querySelectorAll('.qs-reveal');
    if (!qsEls.length) return;
    const qsObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('qs-visible');
          qsObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    qsEls.forEach(el => qsObs.observe(el));
  })();

  // ══════════════════════════════════════════════════════════
  //  DATOS DE PROGRAMAS — enriquecidos estilo fundamás cause-detail
  //  Rutas de imagen: img/programas/ventana1…8.jpg
  //  (fallback a programas1/2/3.jpg si no existen)
  // ══════════════════════════════════════════════════════════
  const programasData = {

    'prog-brigadas': {
      tag:   'SALUD COMUNITARIA',
      image: 'img/programas/programas1.jpg',
      imageFallback: 'img/programas/programas1.jpg',
      date:  'Activo desde 2012',
      title: 'Brigadas Integrales de la Solidaridad',
      raisedLabel: 'Atenciones 2025',
      raised: '783',
      goalLabel: 'Histórico total',
      goal: '14.476',
      cardSubtitle: 'Salud al alcance de todos: únete y transforma vidas',
      sections: [
        {
          heading: '',
          body: `<p>Las Brigadas Integrales de la Solidaridad representan la esencia y el corazón social de Fundamás. Nacieron de la convicción de que la salud no debe ser un privilegio, sino un derecho accesible para todos. Durante más de una década de trabajo ininterrumpido, hemos llevado atención médica, odontológica y acompañamiento psicosocial gratuito a comunidades vulnerables de Buga y diferentes municipios del Valle del Cauca.</p>
          <p>Cada jornada reúne a decenas de profesionales voluntarios que entregan su tiempo, conocimiento y vocación de servicio para atender a quienes más lo necesitan. Más que una actividad asistencial, cada brigada es un acto de solidaridad, dignidad y compromiso con las comunidades.</p>`
        },
        {
          heading: 'Una jornada completa de cuidado',
          body: `<p>Nuestras brigadas ofrecen un portafolio de servicios orientado a la atención integral del ser humano. Creemos que el bienestar no se limita únicamente a la salud física, por eso cada jornada incorpora diferentes áreas de acompañamiento y cuidado:</p>
          <ul>
            <li><span class="li-content"><strong>Medicina general y especializada:</strong> consultas, toma de presión arterial, control de glicemia y valoraciones básicas.</span></li>
            <li><span class="li-content"><strong>Odontología:</strong> limpiezas, extracciones y educación en higiene oral.</span></li>
            <li><span class="li-content"><strong>Psicología y trabajo social:</strong> orientación emocional, acompañamiento y activación de redes de apoyo.</span></li>
            <li><span class="li-content"><strong>Peluquería y cuidado personal:</strong> porque el bienestar y la dignidad también se reflejan en el cuidado personal.</span></li>
            <li><span class="li-content"><strong>Asesoría jurídica:</strong> orientación sobre derechos, rutas legales y acceso a servicios institucionales.</span></li>
            <li><span class="li-content"><strong>Entrega de medicamentos:</strong> suministro de medicamentos esenciales gracias al apoyo de aliados y donantes.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>Las barreras de acceso al sistema de salud para muchas familias de estratos 1 y 2 siguen siendo profundas: costos de desplazamiento, trámites complejos y largas esperas limitan la atención oportuna. Las Brigadas Integrales de la Solidaridad buscan romper esas barreras llevando los servicios directamente a las comunidades, generando un impacto inmediato, cercano y transformador.</p>
          <p>Detrás de cada atención existe una historia de vida: el adulto mayor que vuelve a recibir atención médica después de años, el niño que encuentra alivio a una condición de salud no tratada, o el joven que recibe orientación y acompañamiento en un momento crucial de su vida.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Sé voluntario:</strong> si eres profesional de la salud, el derecho, el trabajo social u otra área de servicio, puedes unirte a nuestras jornadas.</span></li>
            <li><span class="li-content"><strong>Dona insumos:</strong> medicamentos, materiales médicos e implementos de higiene son fundamentales para cada brigada.</span></li>
            <li><span class="li-content"><strong>Difunde:</strong> comparte las fechas y lugares de las jornadas en tu comunidad.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> cada aporte contribuye a cubrir costos de logística, transporte, alimentación e insumos para llegar a más personas.</span></li>
          </ul>`,
          stats: [
            { num: '783',    label: 'Atenciones 2025' },
            { num: '14.476', label: 'Histórico total' },
            { num: '12+',    label: 'Años de labor' }
          ]
        }
      ]
    },

    'prog-acciones': {
      tag:   'SOLIDARIDAD',
      image: 'img/programas/programas2.jpg',
      imageFallback: 'img/programas/programas2.jpg',
      date:  'Activo desde 2013',
      title: 'Acciones Solidarias',
      raisedLabel: 'Personas beneficiadas 2025',
      raised: '1.655',
      goalLabel: 'Histórico total',
      goal: '58.621',
      cardSubtitle: 'La solidaridad en movimiento: acción colectiva para el bien común',
      sections: [
        {
          heading: '',
          body: `<p>Acciones Solidarias es un programa creado para fortalecer la cooperación interinstitucional, el trabajo comunitario y las iniciativas ciudadanas orientadas al bienestar colectivo. A través de este programa, Fundamás articula voluntarios, organizaciones, líderes sociales y aliados estratégicos para desarrollar acciones de impacto social en diferentes sectores de Buga y el Valle del Cauca.</p>
          <p>Creemos que las comunidades se transforman cuando las personas trabajan unidas por objetivos comunes. Por eso impulsamos actividades que promueven la solidaridad, el sentido de pertenencia y la recuperación de espacios para la convivencia.</p>`
        },
        {
          heading: 'Lo que hacemos juntos',
          body: `<p>El programa desarrolla diferentes acciones comunitarias orientadas al mejoramiento social, ambiental y comunitario de los territorios:</p>
          <ul>
            <li><span class="li-content"><strong>Jornadas de embellecimiento y recuperación de espacios públicos:</strong> actividades de limpieza, pintura, recuperación de parques, adecuación de zonas comunes e intervención de espacios comunitarios para fortalecer el entorno y la convivencia ciudadana.</span></li>
            <li><span class="li-content"><strong>Jornadas de servicio comunitario:</strong> apoyo logístico y humano en actividades sociales, comunitarias y solidarias desarrolladas junto a organizaciones y líderes locales.</span></li>
            <li><span class="li-content"><strong>Apoyo a eventos y programas sociales:</strong> acompañamiento a iniciativas culturales, recreativas, educativas y comunitarias impulsadas por otras organizaciones o colectivos ciudadanos.</span></li>
            <li><span class="li-content"><strong>Articulación de ayudas y donaciones:</strong> gestión y distribución de ropa, alimentos, insumos y diferentes apoyos destinados a personas y comunidades en condición de vulnerabilidad.</span></li>
            <li><span class="li-content"><strong>Movilización de voluntariado:</strong> integración de voluntarios y aliados estratégicos en actividades de impacto social y fortalecimiento comunitario.</span></li>
            <li><span class="li-content"><strong>Fortalecimiento de redes de apoyo:</strong> generación de alianzas y trabajo colaborativo entre instituciones, organizaciones sociales y ciudadanía para ampliar el alcance de las acciones solidarias.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>La transformación social no ocurre únicamente a través de grandes proyectos; también nace de las pequeñas acciones que mejoran la vida cotidiana de las comunidades. Recuperar un parque, apoyar una actividad comunitaria o acompañar una jornada solidaria puede fortalecer la convivencia, recuperar el tejido social y generar mayor sentido de pertenencia en los territorios.</p>
          <p>Acciones Solidarias busca precisamente eso: convertir la solidaridad en acciones concretas que impacten positivamente los espacios, las comunidades y las personas.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Únete como voluntario:</strong> participa en jornadas comunitarias, actividades de embellecimiento y acciones de apoyo social.</span></li>
            <li><span class="li-content"><strong>Dona materiales o ayudas:</strong> herramientas, pintura, ropa, alimentos o insumos pueden beneficiar directamente a las comunidades.</span></li>
            <li><span class="li-content"><strong>Conviértete en aliado:</strong> empresas, colectivos y organizaciones pueden apoyar iniciativas comunitarias y actividades sociales.</span></li>
            <li><span class="li-content"><strong>Difunde las actividades:</strong> compartir las jornadas fortalece la participación ciudadana y el trabajo colectivo.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> cada aporte permite desarrollar más acciones solidarias y ampliar el impacto comunitario.</span></li>
          </ul>`,
          stats: [
            { num: '1.655',  label: 'Personas 2025' },
            { num: '58.621', label: 'Histórico total' },
            { num: '60+',    label: 'Organizaciones aliadas' }
          ]
        }
      ]
    },

    'prog-animal': {
      tag:   'BIENESTAR ANIMAL',
      image: 'img/programas/programas3.jpg',
      imageFallback: 'img/programas/programas3.jpg',
      date:  'Activo desde 2015',
      title: 'Festival Canino y Felino',
      raisedLabel: 'Animales atendidos 2025',
      raised: '700',
      goalLabel: 'Histórico total',
      goal: '6.480',
      cardSubtitle: 'Porque ellos también merecen cuidado y dignidad',
      sections: [
        {
          heading: '',
          body: `<p>El Festival Canino y Felino es un programa orientado a promover el bienestar animal, la tenencia responsable y la sensibilización comunitaria frente al cuidado de perros y gatos. A través de jornadas realizadas en diferentes barrios y comunidades, Fundamás desarrolla espacios de atención, educación y acompañamiento dirigidos a familias y cuidadores de animales de compañía.</p>
          <p>Este programa nace de la necesidad de fortalecer la cultura del respeto y la protección animal, entendiendo que el bienestar de los animales también refleja el bienestar y la responsabilidad de las comunidades.</p>`
        },
        {
          heading: 'Servicios y actividades',
          body: `<p>El Festival Canino y Felino desarrolla jornadas comunitarias enfocadas en la atención básica y el cuidado preventivo de perros y gatos:</p>
          <ul>
            <li><span class="li-content"><strong>Atención veterinaria básica:</strong> valoración general y orientación sobre el cuidado adecuado de las mascotas.</span></li>
            <li><span class="li-content"><strong>Desparasitación:</strong> jornadas preventivas para mejorar la salud y calidad de vida de perros y gatos.</span></li>
            <li><span class="li-content"><strong>Vitaminización:</strong> apoyo nutricional básico para fortalecer el bienestar animal.</span></li>
            <li><span class="li-content"><strong>Entrega de alimento:</strong> distribución de concentrado y apoyo alimentario para familias y cuidadores con limitaciones económicas.</span></li>
            <li><span class="li-content"><strong>Sensibilización sobre tenencia responsable:</strong> actividades educativas orientadas al cuidado adecuado, la protección y la convivencia responsable con los animales.</span></li>
            <li><span class="li-content"><strong>Jornadas comunitarias en barrios y sectores vulnerables:</strong> acercamos estos servicios directamente a comunidades con acceso limitado a atención veterinaria.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>El bienestar animal también es una responsabilidad social y comunitaria. Promover el cuidado responsable de perros y gatos contribuye a generar comunidades más conscientes, empáticas y comprometidas con su entorno.</p>
          <p>Cada jornada representa una oportunidad para educar, prevenir enfermedades y fortalecer el vínculo entre las familias y sus animales de compañía, promoviendo una cultura de respeto, protección y cuidado responsable.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Sé voluntario:</strong> puedes apoyar las jornadas de atención, logística, sensibilización y acompañamiento comunitario.</span></li>
            <li><span class="li-content"><strong>Apoya el bienestar animal:</strong> dona alimento, medicamentos veterinarios, implementos o ayudas para perros y gatos.</span></li>
            <li><span class="li-content"><strong>Promueve la tenencia responsable:</strong> comparte información y fomenta el cuidado adecuado de los animales en tu comunidad.</span></li>
            <li><span class="li-content"><strong>Conviértete en aliado:</strong> veterinarias, empresas y organizaciones pueden sumarse apoyando las jornadas y campañas educativas.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> tu aporte contribuye a realizar más jornadas de atención y prevención animal.</span></li>
          </ul>`,
          stats: [
            { num: '700',   label: 'Animales 2025' },
            { num: '6.480', label: 'Histórico total' },
            { num: '20+',   label: 'Barrios visitados' }
          ]
        }
      ]
    },

    'prog-late': {
      tag:   'POBLACIÓN VULNERABLE',
      image: 'img/programas/programas4.jpg',
      imageFallback: 'img/programas/programas4.jpg',
      date:  'Activo desde 2018',
      title: 'LATE, Llevar Ayuda a Tiempo y con Empatía',
      raisedLabel: 'Personas beneficiadas 2025',
      raised: '445',
      goalLabel: 'Histórico total',
      goal: '4.119',
      cardSubtitle: 'LATE, Llevar Ayuda a Tiempo y con Empatía',
      sections: [
        {
          heading: '',
          body: `<p>LATE "Llevar Ayuda a Tiempo y con Empatía", es un programa orientado a la atención de personas y comunidades en condición de vulnerabilidad, especialmente habitantes de calle, adultos mayores en abandono y niños en situación de riesgo social. A través de diferentes jornadas y acciones solidarias, Fundamás busca brindar apoyo inmediato, acompañamiento humano y espacios de atención digna para quienes más lo necesitan.</p>
          <p>Este programa nace del compromiso de acercarse a realidades que muchas veces pasan desapercibidas, promoviendo acciones de solidaridad, prevención y fortalecimiento comunitario.</p>`
        },
        {
          heading: '¿Cómo respondemos?',
          body: `<p>Las acciones desarrolladas por LATE están enfocadas en atender necesidades básicas y generar espacios de acompañamiento social y comunitario:</p>
          <ul>
            <li><span class="li-content"><strong>Entrega de alimentación:</strong> jornadas de suministro de alimentos y apoyo básico para personas y familias en condición de vulnerabilidad.</span></li>
            <li><span class="li-content"><strong>Entrega de ropa y apoyo humanitario:</strong> donación de prendas de vestir y elementos esenciales para personas en situación de abandono o necesidad.</span></li>
            <li><span class="li-content"><strong>Acciones de prevención y salubridad:</strong> actividades orientadas al cuidado personal, la promoción de hábitos saludables y la prevención de riesgos sociales.</span></li>
            <li><span class="li-content"><strong>Acompañamiento comunitario:</strong> espacios de escucha, atención y cercanía humana dirigidos a poblaciones vulnerables.</span></li>
            <li><span class="li-content"><strong>Atención a habitantes de calle y adulto mayor:</strong> acciones enfocadas en brindar apoyo y acompañamiento a personas en situación de exclusión social.</span></li>
            <li><span class="li-content"><strong>Fortalecimiento del vínculo comunitario:</strong> actividades solidarias que promueven la empatía, la integración y el apoyo colectivo.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>Muchas personas enfrentan diariamente condiciones de abandono, exclusión y vulnerabilidad que afectan su bienestar y calidad de vida. LATE busca acercar ayuda oportuna y humana a quienes atraviesan estas situaciones, entendiendo que cada persona merece atención, respeto y dignidad.</p>
          <p>Más allá de la asistencia inmediata, el programa busca fortalecer el sentido de solidaridad y compromiso social dentro de las comunidades, promoviendo acciones que contribuyan al cuidado y acompañamiento de las poblaciones más vulnerables.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Únete como voluntario:</strong> participa en jornadas de entrega de ayudas, acompañamiento comunitario y actividades solidarias.</span></li>
            <li><span class="li-content"><strong>Dona ropa, alimentos o implementos:</strong> las ayudas humanitarias permiten apoyar a personas en situación de vulnerabilidad.</span></li>
            <li><span class="li-content"><strong>Comparte información y rutas de apoyo:</strong> ayudar a visibilizar estas acciones fortalece las redes de solidaridad.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> cada aporte contribuye a financiar jornadas de atención, transporte, logística y ayudas comunitarias.</span></li>
            <li><span class="li-content"><strong>Genera alianzas solidarias:</strong> empresas y organizaciones pueden apoyar campañas y actividades dirigidas a poblaciones vulnerables.</span></li>
          </ul>`,
          stats: [
            { num: '445',   label: 'Personas 2025' },
            { num: '4.119', label: 'Histórico total' },
            { num: '7+',    label: 'Años de presencia' }
          ]
        }
      ]
    },

    'prog-comunarte': {
      tag:   'ARTE Y CULTURA',
      image: 'img/programas/programas5.jpg',
      imageFallback: 'img/programas/programas5.jpg',
      date:  'Activo desde 2016',
      title: 'Comunarte',
      raisedLabel: 'Beneficiarios 2025',
      raised: '820',
      goalLabel: 'Histórico total',
      goal: '3.995',
      cardSubtitle: 'El arte como camino hacia comunidades más libres y creativas',
      sections: [
        {
          heading: '',
          body: `<p>Comunarte es un programa orientado a fortalecer el arte, la cultura, la educación y la recreación como herramientas de transformación social para niños, jóvenes y familias de comunidades vulnerables. A través de espacios lúdicos, culturales y formativos, Fundamás busca promover la creatividad, la participación y el desarrollo integral de las nuevas generaciones.</p>
          <p>Creemos que el acceso a experiencias artísticas y culturales no solo estimula el talento y la imaginación, sino que también fortalece la autoestima, la convivencia y el sentido de pertenencia dentro de las comunidades.</p>`
        },
        {
          heading: 'Nuestras expresiones',
          body: `<p>Comunarte desarrolla diferentes actividades culturales y recreativas enfocadas en el aprendizaje, la integración y el fortalecimiento de habilidades creativas:</p>
          <ul>
            <li><span class="li-content"><strong>Cine infantil:</strong> jornadas de proyección audiovisual orientadas al entretenimiento, la reflexión y el aprendizaje de niños y jóvenes.</span></li>
            <li><span class="li-content"><strong>Ciclo de cuenteros:</strong> espacios de narración oral y lectura que fomentan la imaginación, la escucha y el amor por las historias.</span></li>
            <li><span class="li-content"><strong>Pintura y artes plásticas:</strong> talleres creativos donde los participantes exploran el dibujo, el color y la expresión artística.</span></li>
            <li><span class="li-content"><strong>Teatro y expresión corporal:</strong> actividades orientadas al trabajo en equipo, la comunicación, la confianza y la creatividad escénica.</span></li>
            <li><span class="li-content"><strong>Música y actividades recreativas:</strong> espacios de integración cultural y artística a través del ritmo, el juego y la participación colectiva.</span></li>
            <li><span class="li-content"><strong>Jornadas culturales comunitarias:</strong> encuentros dirigidos a niños, jóvenes y familias para promover la convivencia y el acceso a experiencias culturales.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>El arte y la cultura cumplen un papel fundamental en el desarrollo social y emocional de las comunidades. Los espacios culturales permiten fortalecer habilidades de comunicación, creatividad, trabajo colectivo y participación comunitaria, especialmente en niños y jóvenes.</p>
          <p>Comunarte busca generar entornos seguros y positivos donde las nuevas generaciones puedan descubrir sus talentos, fortalecer su confianza y construir relaciones más sanas con su comunidad y su entorno.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Sé voluntario o tallerista:</strong> artistas, docentes, gestores culturales y voluntarios pueden compartir sus conocimientos y talentos con niños y jóvenes.</span></li>
            <li><span class="li-content"><strong>Apoya actividades culturales:</strong> dona materiales artísticos, instrumentos, libros o elementos recreativos para las jornadas.</span></li>
            <li><span class="li-content"><strong>Comparte espacios y experiencias:</strong> instituciones y aliados pueden apoyar la realización de talleres, presentaciones y encuentros culturales.</span></li>
            <li><span class="li-content"><strong>Difunde el programa:</strong> ayúdanos a llegar a más niños, jóvenes y familias compartiendo nuestras actividades culturales.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> tu aporte permite desarrollar más talleres, jornadas artísticas y espacios recreativos comunitarios.</span></li>
          </ul>`,
          stats: [
            { num: '820',   label: 'Beneficiarios 2025' },
            { num: '3.995', label: 'Histórico total' },
            { num: '5',     label: 'Disciplinas artísticas' }
          ]
        }
      ]
    },

    'prog-mercaton': {
      tag:   'SEGURIDAD ALIMENTARIA',
      image: 'img/programas/programas6.jpg',
      imageFallback: 'img/programas/programas6.jpg',
      date:  'Activo desde 2014',
      title: 'Mercatón Solidaria',
      raisedLabel: 'Familias beneficiadas 2025',
      raised: '185',
      goalLabel: 'Prendas entregadas',
      goal: '279',
      cardSubtitle: 'Que ninguna familia llegue vacía a la mesa en Navidad',
      sections: [
        {
          heading: '',
          body: `<p>La Mercatón Solidaria es una campaña comunitaria orientada a la recolección y entrega de ayudas para familias en condición de vulnerabilidad durante todo el año, pero, especialmente durante la temporada navideña. A través de esta iniciativa, Fundamás moviliza ciudadanos, voluntarios, empresas y organizaciones aliadas para llevar alimentos, ropa, calzado y regalos a hogares de estratos 1 y 2 en zonas urbanas y rurales de Buga y el Valle del Cauca.</p>
          <p>Más que una jornada de donación, la Mercatón Solidaria busca fortalecer la empatía, la unión comunitaria y el compromiso social durante una época significativa para las familias.</p>`
        },
        {
          heading: 'Lo que entregamos',
          body: `<p>La campaña desarrolla diferentes acciones solidarias enfocadas en brindar apoyo y bienestar a familias vulnerables:</p>
          <ul>
            <li><span class="li-content"><strong>Mercados y alimentos no perecederos:</strong> recolección y entrega de ayudas alimentarias para apoyar a familias durante la temporada navideña.</span></li>
            <li><span class="li-content"><strong>Ropa y calzado:</strong> donación de prendas y zapatos para niños, jóvenes y adultos en condición de necesidad.</span></li>
            <li><span class="li-content"><strong>Juguetes para niños y niñas:</strong> entrega de regalos que buscan llevar alegría y esperanza durante las celebraciones decembrinas.</span></li>
            <li><span class="li-content"><strong>Apoyo comunitario en sectores urbanos y rurales:</strong> jornadas de entrega realizadas directamente en comunidades con mayores necesidades sociales.</span></li>
            <li><span class="li-content"><strong>Movilización solidaria y voluntariado:</strong> articulación de ciudadanos, empresas y aliados que contribuyen a hacer posible cada jornada de entrega.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>La Mercatón Solidaria busca brindar acompañamiento y apoyo a quienes más lo necesitan, promoviendo acciones concretas de solidaridad y fortaleciendo el sentido de comunidad a través del compartir y la ayuda colectiva.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Dona alimentos no perecederos:</strong> cada mercado entregado representa apoyo y alivio para una familia vulnerable.</span></li>
            <li><span class="li-content"><strong>Entrega ropa, calzado o juguetes:</strong> tus donaciones ayudan a llevar bienestar y alegría durante la temporada navideña.</span></li>
            <li><span class="li-content"><strong>Sé voluntario:</strong> participa en jornadas de recolección, clasificación y entrega de ayudas comunitarias.</span></li>
            <li><span class="li-content"><strong>Conviértete en aliado:</strong> empresas y organizaciones pueden apoyar campañas de donación y actividades solidarias.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> los aportes económicos ayudan a ampliar la cobertura de las entregas y beneficiar a más familias.</span></li>
          </ul>`,
          stats: [
            { num: '185', label: 'Familias 2025' },
            { num: '279', label: 'Prendas entregadas' },
            { num: '10+', label: 'Años de tradición' }
          ]
        }
      ]
    },

    'prog-semillero': {
      tag:   'LIDERAZGO JUVENIL',
      image: 'img/programas/programas7.jpg',
      imageFallback: 'img/programas/programas7.jpg',
      date:  'Activo desde 2019',
      title: 'Escuela de Liderazgo Social',
      raisedLabel: 'Jóvenes participantes 2025',
      raised: '21',
      goalLabel: 'Encuentros realizados',
      goal: '28',
      cardSubtitle: 'Formando los líderes comunitarios del mañana, hoy',
      sections: [
        {
          heading: '',
          body: `<p>La Escuela de Liderazgo Social es un programa orientado a la formación de jóvenes líderes comprometidos con el servicio social, la participación comunitaria y la transformación positiva de sus entornos. A través de encuentros formativos, espacios de reflexión y actividades de liderazgo, buscamos brindar herramientas que fortalezcan las capacidades personales, sociales y comunitarias de las nuevas generaciones.</p>
          <p>Este programa nace de la convicción de que los jóvenes tienen un papel fundamental en la construcción de comunidades más solidarias, participativas y conscientes de sus realidades sociales.</p>`
        },
        {
          heading: 'Lo que desarrollamos en cada joven',
          body: `<p>La Escuela de Liderazgo Social promueve procesos formativos enfocados en el crecimiento personal, el liderazgo y el compromiso comunitario:</p>
          <ul>
            <li><span class="li-content"><strong>Formación en liderazgo y servicio social:</strong> espacios orientados al desarrollo de habilidades para liderar iniciativas y participar activamente en la comunidad.</span></li>
            <li><span class="li-content"><strong>Reflexión sobre problemáticas sociales:</strong> actividades que fomentan el análisis de situaciones que afectan la vida, la familia y el entorno comunitario.</span></li>
            <li><span class="li-content"><strong>Habilidades de comunicación y trabajo en equipo:</strong> fortalecimiento de capacidades de diálogo, escucha, participación y construcción colectiva.</span></li>
            <li><span class="li-content"><strong>Participación comunitaria:</strong> integración de los jóvenes en actividades sociales y acciones solidarias desarrolladas por FUNDAMÁS.</span></li>
            <li><span class="li-content"><strong>Construcción de proyecto de vida:</strong> acompañamiento en procesos de crecimiento personal, responsabilidad y compromiso con su entorno.</span></li>
            <li><span class="li-content"><strong>Encuentros formativos y experiencias grupales:</strong> jornadas periódicas que fortalecen el aprendizaje, la convivencia y el liderazgo juvenil.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>Las comunidades necesitan jóvenes con sentido social, capacidad de liderazgo y compromiso con el bienestar colectivo. La Escuela de Liderazgo Social busca sembrar en cada participante valores como la empatía, la responsabilidad, el servicio y la participación activa dentro de la sociedad.</p>
          <p>Cada joven que participa en este proceso fortalece su capacidad de convertirse en agente de cambio dentro de su familia, su comunidad y los diferentes espacios donde se desarrolla.</p>
          <p>Tal como lo plantea el programa, el propósito es "plantar semillas desde la labor social para fortalecer la formación de líderes de impacto en la sociedad".</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Sé mentor o voluntario:</strong> si eres profesional, líder social, docente o cuentas con experiencia en formación, liderazgo o trabajo comunitario, puedes acompañar los procesos de aprendizaje y crecimiento de los jóvenes participantes.</span></li>
            <li><span class="li-content"><strong>Comparte oportunidades y conocimientos:</strong> puedes apoyar mediante talleres, charlas, actividades formativas o experiencias que fortalezcan las capacidades de liderazgo y servicio social.</span></li>
            <li><span class="li-content"><strong>Difunde el programa:</strong> ayúdanos a llegar a más jóvenes compartiendo las actividades, encuentros y convocatorias en tu comunidad.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> cada aporte contribuye a cubrir materiales formativos, transporte, logística, alimentación y el desarrollo de actividades para los participantes.</span></li>
            <li><span class="li-content"><strong>Conviértete en aliado:</strong> empresas, instituciones y organizaciones pueden sumarse apoyando espacios de formación, encuentros juveniles y proyectos de impacto comunitario.</span></li>
          </ul>`,
          stats: [
            { num: '21', label: 'Jóvenes 2025' },
            { num: '28', label: 'Encuentros' },
            { num: '6+', label: 'Años de programa' }
          ]
        }
      ]
    },

    'prog-padrinos': {
      tag:   'NIÑEZ',
      image: 'img/programas/programas8.jpg',
      imageFallback: 'img/programas/programas8.jpg',
      date:  'Activo desde 2013',
      title: 'Padrinos Solidarios',
      raisedLabel: 'Niños apadrinados 2025',
      raised: '427',
      goalLabel: 'Juguetes entregados',
      goal: '512',
      cardSubtitle: 'Una infancia feliz es un derecho — ayúdanos a hacerlo realidad',
      sections: [
        {
          heading: '',
          body: `<p>Padrinos Solidarios es un programa orientado a brindar acompañamiento y apoyo a niños y niñas en condición de vulnerabilidad, especialmente durante la temporada navideña. A través de esta iniciativa, conectamos personas, familias, empresas y voluntarios con niños previamente identificados en comunidades vulnerables, promoviendo acciones de solidaridad, bienestar y esperanza.</p>
          <p>El programa está dirigido a niños entre 1 y 12 años de edad en situación de vulnerabilidad o condición especial, previamente caracterizados mediante el trabajo articulado con líderes comunitarios y organizaciones sociales.</p>`
        },
        {
          heading: '¿Cómo funciona el programa?',
          body: `<p>El programa desarrolla diferentes etapas para garantizar una atención organizada y cercana a cada niño y familia beneficiaria:</p>
          <ul>
            <li><span class="li-content"><strong>Identificación y caracterización de beneficiarios:</strong> se realiza un proceso de acompañamiento y priorización de niños en condición de vulnerabilidad.</span></li>
            <li><span class="li-content"><strong>Convocatoria de padrinos solidarios:</strong> personas, familias y empresas se vinculan realizando donaciones de juguetes, ropa o ayudas para los niños.</span></li>
            <li><span class="li-content"><strong>Entrega de regalos y jornadas comunitarias:</strong> se desarrollan encuentros y actividades recreativas donde se entregan juguetes, ropa y apoyos a los beneficiarios.</span></li>
            <li><span class="li-content"><strong>Acompañamiento y articulación social:</strong> las familias beneficiadas pueden ser vinculadas a otros programas y actividades desarrolladas por Fundamás.</span></li>
          </ul>`
        },
        {
          heading: '¿Por qué importa?',
          body: `<p>La infancia es una etapa fundamental para el desarrollo emocional, social y humano de cada persona. Para muchos niños en condición de vulnerabilidad, recibir un regalo, una prenda de vestir o participar en una jornada recreativa representa una experiencia significativa de alegría, inclusión y esperanza.</p>
          <p>Padrinos Solidarios busca fortalecer esos momentos a través de acciones concretas de solidaridad, promoviendo el compromiso ciudadano y el acompañamiento comunitario hacia quienes más lo necesitan.</p>
          <p>Además del impacto en los niños y sus familias, el programa también fortalece la empatía y la participación social de las personas y organizaciones que deciden convertirse en padrinos solidarios.</p>`
        },
        {
          heading: '¿Cómo puedes participar?',
          body: `<ul>
            <li><span class="li-content"><strong>Conviértete en padrino solidario:</strong> puedes donar juguetes, ropa, calzado o detalles para niños y niñas en condición de vulnerabilidad.</span></li>
            <li><span class="li-content"><strong>Dona regalos o ayudas:</strong> empresas, familias y ciudadanos pueden sumarse con aportes para las jornadas de entrega.</span></li>
            <li><span class="li-content"><strong>Sé voluntario:</strong> participa en actividades de logística, organización y acompañamiento durante las jornadas comunitarias.</span></li>
            <li><span class="li-content"><strong>Difunde la campaña:</strong> compartir la iniciativa permite llegar a más padrinos y beneficiar a más niños.</span></li>
            <li><span class="li-content"><strong>Apoya económicamente:</strong> cada aporte ayuda a cubrir costos de transporte, logística, actividades recreativas y entregas comunitarias.</span></li>
          </ul>`,
          stats: [
            { num: '427', label: 'Niños apadrinados' },
            { num: '512', label: 'Juguetes entregados' },
            { num: '854', label: 'Prendas de vestir' }
          ]
        }
      ]
    }

  }; // fin programasData

  // ══════════════════════════════════════════════════════════
  //  DATOS DE BLOG
  // ══════════════════════════════════════════════════════════
  const blogsData = {

    'blog-1': {
      tag:   'IMPACTO SOCIAL',
      image: 'img/blog/blog1.jpg',
      imageFallback: 'img/blog/blog1.jpg',
      date:  'Jul 25, 2025',
      readTime: '4 min',
      title: 'Cuatro programas, un solo corazón: jornada simultánea de Fundamás en Buga',
      cardTitle: 'Cuatro programas, un solo corazón: jornada simultánea de Fundamás en Buga',
      sections: [
        {
          heading: 'Una jornada simultánea en toda la ciudad',
          body: `<p>El 25 de julio de 2025, Fundamás desarrolló una jornada simultánea en distintos puntos de Buga, llevando bienestar, alegría y acompañamiento comunitario a través de sus cuatro programas sociales.</p>`
        },
        {
          heading: 'Brigadas Integrales de la Solidaridad',
          body: `<p>Las <strong>Brigadas Integrales de la Solidaridad</strong> hicieron presencia en el Biosaludable del Norte, donde se brindó atención en salud gratuita, reafirmando el compromiso de la fundación con el cuidado y la prevención para las familias que más lo requieren.</p>`
        },
        {
          heading: 'Festival Canino y Felino',
          body: `<p>De manera paralela, el <strong>Festival Canino y Felino</strong> se convirtió en un espacio de bienestar para los animales de compañía, ofreciendo servicios gratuitos de desparasitación y vitaminización, promoviendo el cuidado responsable y la salud de perros y gatos en la comunidad.</p>`
        },
        {
          heading: 'Mercatón Solidaria y el Salpicón Solidario',
          body: `<p>Así mismo, el programa <strong>Mercatón Solidaria</strong> acompañó la jornada desde el Biosaludable El Vergel, donde se realizó el tradicional Salpicón Solidario, una iniciativa que además de compartir un momento agradable con la comunidad, permitió recaudar fondos para fortalecer los proyectos sociales de Fundamás.</p>`
        },
        {
          heading: 'Late Chocolate en La Revolución',
          body: `<p><strong>Late Chocolate</strong> llegó al barrio La Revolución con una tarde recreativa que incluyó bingo familiar, pintucaritas y actividades lúdicas, generando espacios de integración y participación comunitaria.</p>
          <p>Esta jornada reflejó el alcance y la vocación solidaria de Fundamás, consolidando su presencia en el territorio y reafirmando su compromiso con la transformación social a través de acciones cercanas y humanas.</p>`,
          stats: [
            { num: '4',  label: 'Programas activos' },
            { num: '4',  label: 'Puntos de la ciudad' },
            { num: '1',  label: 'Día de impacto total' }
          ]
        }
      ]
    },

    'blog-2': {
      tag:   'COMUNIDAD',
      image: 'img/blog/blog2.jpg',
      imageFallback: 'img/blog/blog2.jpg',
      date:  'Ago 31, 2025',
      readTime: '3 min',
      title: 'Jornada comunitaria en Pueblo Nuevo: bienestar familiar y cuidado animal',
      cardTitle: 'Jornada comunitaria en Pueblo Nuevo: bienestar familiar y cuidado animal',
      sections: [
        {
          heading: 'Un día para las familias de Pueblo Nuevo',
          body: `<p>El pasado 31 de agosto, Fundamás llegó al sector de <strong>Pueblo Nuevo</strong>, donde se desarrolló una jornada comunitaria enfocada en el bienestar integral de las familias y el cuidado de sus animales de compañía.</p>`
        },
        {
          heading: 'Servicios y acciones de impacto',
          body: `<p>Durante la actividad, se brindaron servicios gratuitos orientados a fortalecer la salud y la calidad de vida de la comunidad, en un ambiente marcado por la participación, la cercanía y la solidaridad. Así mismo, se promovieron acciones de cuidado responsable hacia perros y gatos, reconociendo el papel fundamental que cumplen dentro del núcleo familiar.</p>`
        },
        {
          heading: 'Un espacio de encuentro y alegría',
          body: `<p>La jornada se vivió como un espacio de encuentro y alegría, reafirmando el compromiso de Fundamás con la construcción de iniciativas que aporten al bienestar social y comunitario.</p>`
        }
      ]
    },

    'blog-3': {
      tag:   'SOLIDARIDAD',
      image: 'img/blog/blog3.jpg',
      imageFallback: 'img/blog/blog3.jpg',
      date:  'Feb 9, 2025',
      readTime: '3 min',
      title: 'Mercatón Solidaria llega al corregimiento La María',
      cardTitle: 'Mercatón Solidaria llega al corregimiento La María',
      sections: [
        {
          heading: 'Solidaridad que recorre la ciudad',
          body: `<p>A través de nuestro programa <strong>Mercatón Solidaria</strong>, Fundamás continuó recorriendo distintos sectores de la ciudad, llevando apoyo directo a las comunidades y promoviendo un mensaje de solidaridad, cercanía y esperanza.</p>`
        },
        {
          heading: 'Una jornada en La María',
          body: `<p>En esta oportunidad, la jornada se desarrolló en el <strong>corregimiento La María</strong>, donde el equipo de Fundamás realizó actividades orientadas a acompañar a las familias del sector, reafirmando el compromiso institucional con el bienestar comunitario y el fortalecimiento del tejido social.</p>`
        },
        {
          heading: 'Presencia activa en el territorio',
          body: `<p>La visita permitió seguir sumando voluntades, consolidando espacios de encuentro y ratificando la importancia de mantener una presencia activa en los territorios que más requieren apoyo y acompañamiento.</p>`
        }
      ]
    },

    'blog-4': {
      tag:   'ALIANZAS',
      image: 'img/blog/blog4.jpg',
      imageFallback: 'img/blog/blog4.jpg',
      date:  'Nov 22, 2025',
      readTime: '3 min',
      title: 'Visita institucional a Buenaventura: alianza con Huellas de Progreso',
      cardTitle: 'Visita institucional a Buenaventura: alianza con Huellas de Progreso',
      sections: [
        {
          heading: 'Fortaleciendo lazos de cooperación',
          body: `<p>Fundamás realizó una visita institucional a Buenaventura con el propósito de fortalecer lazos de cooperación junto a la <strong>Corporación Huellas de Progreso</strong>, en un encuentro orientado a consolidar alianzas estratégicas y avanzar en acciones conjuntas a favor del desarrollo comunitario.</p>`
        },
        {
          heading: 'Un espacio de diálogo y acción conjunta',
          body: `<p>Durante la jornada, ambas organizaciones compartieron experiencias, analizaron necesidades del territorio y reafirmaron su compromiso con el trabajo articulado como herramienta clave para ampliar el alcance de los procesos sociales y generar un impacto sostenible en las comunidades.</p>`
        },
        {
          heading: 'Construyendo juntos',
          body: `<p>Este espacio de diálogo permitió ratificar la importancia de sumar esfuerzos entre organizaciones que comparten una visión solidaria, enfocada en la transformación de realidades y la construcción de oportunidades para las familias de Buenaventura.</p>`,
          stats: [
            { num: '2',    label: 'Organizaciones aliadas' },
            { num: '1',    label: 'Territorio fortalecido' },
            { num: '100%', label: 'Visión compartida' }
          ]
        }
      ]
    },

    'blog-5': {
      tag:   'SALUD',
      image: 'img/blog/blog5.jpg',
      imageFallback: 'img/blog/blog5.jpg',
      date:  'Feb 28, 2025',
      readTime: '4 min',
      title: 'Jornada de Salud Preventiva: un inicio de año con impacto comunitario',
      cardTitle: 'Jornada de Salud Preventiva: un inicio de año con impacto comunitario',
      sections: [
        {
          heading: 'Un inicio de año con impacto',
          body: `<p>Fundamás llevó a cabo la primera jornada de salud preventiva del año, contando con la participación de más de 40 profesionales de la salud voluntarios y el valioso respaldo de instituciones aliadas. La jornada superó ampliamente las expectativas, logrando brindar atención integral a <strong>312 familias en un solo día</strong>, reafirmando nuestro compromiso con el bienestar y la calidad de vida de las comunidades.</p>`
        },
        {
          heading: 'Servicios ofrecidos durante la jornada',
          body: `<ul>
            <li><strong>Medicina general:</strong> consultas médicas, toma de presión arterial y glucometría.</li>
            <li><strong>Odontología:</strong> revisión, limpieza y orientación en hábitos de higiene bucal.</li>
            <li><strong>Psicología:</strong> acompañamiento emocional y orientación profesional.</li>
            <li><strong>Optometría:</strong> exámenes visuales y entrega de gafas.</li>
            <li><strong>Entrega de medicamentos:</strong> distribución de más de 800 unidades para apoyar tratamientos prioritarios.</li>
          </ul>`
        },
        {
          heading: 'Proyección para 2026',
          body: `<p>Como parte de nuestro plan de acción, Fundamás tiene programadas tres jornadas adicionales durante el año 2025, con el objetivo de continuar fortaleciendo el acceso a servicios de salud preventiva y acompañamiento comunitario.</p>`,
          stats: [
            { num: '312',  label: 'Familias atendidas' },
            { num: '40+',  label: 'Profesionales voluntarios' },
            { num: '800+', label: 'Medicamentos entregados' }
          ]
        }
      ]
    },

    'blog-6': {
      tag:   'COMUNIDAD',
      image: 'img/blog/blog6.jpg',
      imageFallback: 'img/blog/blog6.jpg',
      date:  'Sep 20, 2025',
      readTime: '4 min',
      title: 'Jornada de Solidaridad en el barrio Alto Bonito',
      cardTitle: 'Jornada de Solidaridad en el barrio Alto Bonito',
      sections: [
        {
          heading: 'Una tarde llena de vida',
          body: `<p>El sábado en horas de la tarde, el barrio Alto Bonito fue escenario de una jornada llena de vida, alegría y compromiso social, liderada por la Fundación Amigos Solidarios – Fundamás. A través de nuestras <strong>Brigadas Integrales de la Solidaridad</strong>, brindamos atención y apoyo directo a la comunidad, acercando servicios esenciales y promoviendo el bienestar integral de las familias, reafirmando nuestro compromiso con el cuidado y la dignidad de cada hogar.</p>`
        },
        {
          heading: 'Comunarte: arte y creatividad para la comunidad',
          body: `<p>La cultura y la creatividad también hicieron parte de esta experiencia gracias a <strong>Comunarte</strong>, un espacio de expresión artística que reunió a niños, niñas y jóvenes, fortaleciendo el talento, la participación y la construcción de comunidad.</p>`
        },
        {
          heading: 'Festival Canino y Felino',
          body: `<p>Reconociendo que los animales de compañía son parte fundamental de muchas familias, se llevó a cabo el <strong>Festival Canino y Felino</strong>, en el cual se ofrecieron jornadas de desparasitación y vitaminización, contribuyendo al cuidado y la salud de nuestros "peludos".</p>`
        },
        {
          heading: 'Unidos por la solidaridad',
          body: `<p>Fue una tarde marcada por la unión, la participación ciudadana y el espíritu solidario que caracteriza a nuestras comunidades. En Fundamás, seguimos construyendo puentes de solidaridad que transforman realidades.</p>`,
          stats: [
            { num: '3',    label: 'Programas activos' },
            { num: '1',    label: 'Barrio impactado' },
            { num: '100%', label: 'Compromiso comunitario' }
          ]
        }
      ]
    }

  }; // fin blogsData

  // ── Renderiza detalle de blog ──────────────────────────────
  function renderBlogDetalle(blogId, data) {
    // Hero oscuro
    document.getElementById('bd-hero-tag').textContent  = data.tag   || 'BLOG';
    document.getElementById('bd-hero-h1').textContent   = data.title || '';
    document.getElementById('bd-hero-date').textContent = data.date  || '';

    // Imagen de fondo desenfocada del hero
    const bgDiv = document.getElementById('bd-hero-bg');
    if (bgDiv) {
      const imgSrc = data.image || data.imageFallback || '';
      bgDiv.style.backgroundImage = imgSrc ? 'url("' + imgSrc + '")' : 'none';
    }

    // Imagen editorial
    const heroImg = document.getElementById('bd-hero-img');
    heroImg.src = data.image;
    heroImg.alt = data.title;
    heroImg.style.display = 'block';
    heroImg.onerror = function() { this.style.display = 'none'; this.onerror = null; };

    // Contenido editorial — columna única
    const contentEl = document.getElementById('bd-content');
    let html = '';
    if (data.sections) {
      data.sections.forEach(function(sec) {
        html += '<div class="pd-section">';
        if (sec.heading) html += '<h5>' + esc(sec.heading) + '</h5>';
        if (sec.body)    html += DOMPurify.sanitize(sec.body, { USE_PROFILES: { html: true } });
        if (sec.stats && sec.stats.length) {
          html += '<div class="pd-stats-row">';
          sec.stats.forEach(function(st) {
            html += '<div class="pd-stat-item"><span class="pd-stat-num">' + st.num + '</span><span class="pd-stat-label">' + st.label + '</span></div>';
          });
          html += '</div>';
        }
        html += '</div>';
      });
    }
    contentEl.innerHTML = html;

    // Blogs similares — cards estilo landing (blancas, igual que blog-cards-row)
    const allIds = Object.keys(blogsData);
    const currentIdx = allIds.indexOf(blogId);
    const others = [];
    for (let i = 1; others.length < 3 && i < allIds.length; i++) {
      others.push(allIds[(currentIdx + i) % allIds.length]);
    }
    let simHtml = '';
    others.forEach(function(sid) {
      const sd = blogsData[sid];
      simHtml += `
        <a class="blog-card" href="#" onclick="showBlog('${sid}'); return false;">
          <div class="blog-card-img">
            <img src="${sd.image}" alt="${sd.title}" loading="lazy"
              onerror="this.parentElement.style.background='#e8e4df'; this.style.display='none';">
          </div>
          <div class="blog-card-body">
            <h5 class="blog-card-title">${sd.title}</h5>
            <p class="blog-card-date">${sd.date}</p>
          </div>
        </a>`;
    });
    document.getElementById('bd-similar-grid').innerHTML = simHtml;
  }

  function showBlog(blogId) {
    if (!blogsData[blogId]) return;
    hideAll();
    renderBlogDetalle(blogId, blogsData[blogId]);
    document.getElementById('page-blog-detalle').classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function hideAll() {
    document.getElementById('landing').style.display = 'none';
    document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
  }

  function showLanding() {
    hideAll();
    document.getElementById('landing').style.display = 'block';
    var nav = document.getElementById('navbar');
    if (nav) nav.classList.remove('scrolled');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function qsAnimateCounters() {
    document.querySelectorAll('.qs-counter:not([data-qs-animated])').forEach(function(el) {
      el.dataset.qsAnimated = '1';
      const target = parseInt(el.dataset.target, 10);
      const duration = 2000;
      const startTs = performance.now();
      function fmt(n) { return Math.floor(n).toLocaleString('es-CO').replace(/,/g, '.'); }
      function step(now) {
        const p = Math.min((now - startTs) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = p < 1 ? fmt(eased * target) : fmt(target);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // ── Renderiza la página de detalle de un programa ──────────────────
  function renderProgramaDetalle(pageId, data, fromPage) {
    const imgSrc = data.image || data.imageFallback;

    // 1. Imagen hero nítida (recuadro centrado)
    const heroImg = document.getElementById('pd-hero-img');
    heroImg.src = imgSrc;
    heroImg.alt = data.title;
    heroImg.onerror = function() {
      this.src = data.imageFallback;
      this.onerror = null;
    };

    // 1b. Imagen borrosa de fondo (div con background-image)
    const heroBg = document.getElementById('pd-hero-bg');
    if (heroBg) {
      var bgSrc = imgSrc;
      var testImg = new Image();
      testImg.onload  = function() { heroBg.style.backgroundImage = 'url("' + bgSrc + '")'; };
      testImg.onerror = function() {
        var fb = data.imageFallback || '';
        if (fb) heroBg.style.backgroundImage = 'url("' + fb + '")';
      };
      testImg.src = bgSrc;
    }

    // 2. Textos del hero
    document.getElementById('pd-hero-tag').textContent = data.tag || 'PROGRAMAS';
    document.getElementById('pd-hero-title').textContent = data.title;
    document.getElementById('pd-hero-date').textContent = data.date || '';

    // 3. Tarjeta sidebar — imagen del programa (misma que hero)
    const cardImg = document.getElementById('pd-card-img');
    if (cardImg) {
      cardImg.src = data.image || data.imageFallback;
      cardImg.alt = data.title;
      cardImg.onerror = function() {
        this.src = data.imageFallback;
        this.onerror = null;
      };
    }

    // 4. Tag y subtitle del sidebar
    const tagLabel = document.getElementById('pd-card-tag-label');
    if (tagLabel) tagLabel.textContent = data.tag || 'PROGRAMA';

    document.getElementById('pd-card-subtitle').textContent = data.cardSubtitle || data.title;
    document.getElementById('pd-raised-label').textContent = data.raisedLabel || 'Atenciones 2025';
    document.getElementById('pd-raised-val').textContent = data.raised || '—';
    document.getElementById('pd-goal-label').textContent = data.goalLabel || 'Histórico total';
    document.getElementById('pd-goal-val').textContent = data.goal || '—';

    // 5. Barra de progreso fundamás-style
    // Intenta calcular un porcentaje significativo desde los datos (raised/goal como números)
    (function() {
      const bar = document.getElementById('pd-progress-bar');
      const pct = document.getElementById('pd-progress-pct');
      if (!bar || !pct) return;
      // Extrae números de los strings (elimina puntos de miles y comas)
      function parseNum(str) {
        if (!str) return 0;
        return parseFloat(String(str).replace(/\./g,'').replace(',','.')) || 0;
      }
      const raised = parseNum(data.raised);
      const goal   = parseNum(data.goal);
      let pctVal = 0;
      if (raised > 0 && goal > 0) {
        pctVal = Math.min(Math.round((raised / goal) * 100), 100);
      } else if (raised > 0) {
        // Sin goal numérico: estima visualmente (año actual vs histórico)
        pctVal = 40; // progreso simbólico
      }
      // Si no hay datos numéricos útiles, ocultamos la barra
      const wrap = document.getElementById('pd-progress-wrap');
      if (pctVal === 0 && wrap) {
        wrap.style.display = 'none';
      } else {
        if (wrap) wrap.style.display = 'block';
        pct.textContent = pctVal + '%';
        // Anima la barra con un pequeño delay para que el CSS transition funcione
        setTimeout(function() { bar.style.width = pctVal + '%'; }, 120);
      }
    })();

    // 6. Recordar de dónde vino el usuario (para volver)
    window.pdBackTarget = fromPage || null;

    // 5. Contenido editorial
    const contentEl = document.getElementById('pd-content');
    let html = '';
    if (data.sections) {
      data.sections.forEach(function(sec) {
        html += '<div class="pd-section">';
        if (sec.heading) html += '<h5>' + sec.heading + '</h5>';
        if (sec.body)    html += sec.body;
        if (sec.stats && sec.stats.length) {
          html += '<div class="pd-stats-row">';
          sec.stats.forEach(function(st) {
            html += '<div class="pd-stat-item"><span class="pd-stat-num">' + st.num + '</span><span class="pd-stat-label">' + st.label + '</span></div>';
          });
          html += '</div>';
        }
        html += '</div>';
      });
    }
    contentEl.innerHTML = html;

    // Envolver contenido de cada li en un span para que fluya inline correctamente
    contentEl.querySelectorAll('ul li').forEach(function(li) {
      var inner = li.innerHTML;
      li.innerHTML = '<span class="li-content">' + inner + '</span>';
    });

    // 6. Similar programs — los 3 más próximos en orden circular, excluyendo el actual
    const allIds = Object.keys(programasData);
    const currentIdx = allIds.indexOf(pageId);
    const others = [];
    for (let i = 1; others.length < 3 && i < allIds.length; i++) {
      const idx = (currentIdx + i) % allIds.length;
      others.push(allIds[idx]);
    }
    const similarGrid = document.getElementById('pd-similar-grid');
    const imgOrder = ['img/programas/programas1.jpg','img/programas/programas2.jpg','img/programas/programas3.jpg',
                      'img/programas/programas4.jpg','img/programas/programas5.jpg','img/programas/programas6.jpg',
                      'img/programas/programas7.jpg','img/programas/programas8.jpg'];
    const fallbacks = ['img/programas/programas1.jpg','img/programas/programas2.jpg','img/programas/programas3.jpg'];
    let simHtml = '';
    others.forEach(function(sid, i) {
      const sd = programasData[sid];
      const imgSrc = sd.image || imgOrder[i % imgOrder.length];
      const fbSrc  = sd.imageFallback || fallbacks[i % 3];
      simHtml += `
        <article class="pp-card">
          <div class="pp-card-img">
            <img src="${imgSrc}" alt="${sd.title}" loading="lazy"
              onerror="this.src='${fbSrc}'; this.onerror=null;">
          </div>
          <div class="pp-card-body">
            <h3 class="pp-card-title">${sd.title}</h3>
            <div class="pp-amounts">
              <div class="pp-amount-col">
                <span class="pp-amount-label">${sd.raisedLabel || 'Atenciones 2025'}</span>
                <h5 class="pp-amount-val">${sd.raised || '—'}</h5>
              </div>
              <div class="pp-amount-col right">
                <span class="pp-amount-label">${sd.goalLabel || 'Histórico total'}</span>
                <h5 class="pp-amount-val">${sd.goal || '—'}</h5>
              </div>
            </div>
            <a class="cp-btn" href="#" onclick="showPage('${sid}'); return false;">
              <span>Conoce más</span>
              <span class="arrow-spin-hover">
                <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
                  <path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/>
                </svg>
              </span>
            </a>
          </div>
        </article>`;
    });
    similarGrid.innerHTML = simHtml;
  }

  // ══════════════════════════════════════════════════════════
  //  BlurReveal — efecto blur+fade letra×letra, reutilizable
  //  ─────────────────────────────────────────────────────────
  //  BlurReveal.run(el, opts)
  //    Anima un elemento: wrap cada carácter en <span> y los
  //    revela desde opacity:0+blur(8px) con delay escalonado.
  //    opts: { dur, step, delay, blurIn, blurOut, ease }
  //
  //  BlurReveal.runGroup(els, opts)
  //    Anima un array/NodeList de elementos con delay acumulado
  //    entre ellos (efecto bienvenida en grids de cards).
  //    opts extra: { groupStep } — ms entre el inicio de cada el.
  //
  //  BlurReveal.buildChars(word) / animateIn(chars) / animateOut(chars,cb)
  //    Usados internamente por el rotador de palabras del hero.
  // ══════════════════════════════════════════════════════════
  var BlurReveal = (function () {
    var EASE    = 'cubic-bezier(0.12, 0.23, 0.5, 1)';
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Envuelve cada carácter de el.innerHTML en un <span> invisible ──
    function wrapChars(el) {
      if (el.dataset.originalHtml !== undefined) {
        el.innerHTML = el.dataset.originalHtml;
      } else {
        el.dataset.originalHtml = el.innerHTML;
      }
      var raw = el.innerHTML, wrapped = '', inTag = false;
      for (var i = 0; i < raw.length; i++) {
        var ch = raw[i];
        if (ch === '<') { inTag = true;  wrapped += ch; continue; }
        if (ch === '>') { inTag = false; wrapped += ch; continue; }
        if (inTag || ch === ' ') { wrapped += ch; continue; }
        wrapped += '<span class="h1-char" style="display:inline-block;opacity:0;filter:blur(8px);will-change:opacity,filter;">' + ch + '</span>';
      }
      el.innerHTML = wrapped;
      return el.querySelectorAll('.h1-char');
    }

    // ── Anima un elemento individual ──
    function run(el, opts) {
      if (!el || reduced) return;
      opts = opts || {};
      var dur   = opts.dur   !== undefined ? opts.dur   : 0.5;
      var step  = opts.step  !== undefined ? opts.step  : 0.04;
      var delay = opts.delay !== undefined ? opts.delay : 0.05;
      var ease  = opts.ease  || EASE;
      var spans = wrapChars(el);
      spans.forEach(function (span, i) {
        setTimeout(function () {
          span.style.transition = 'opacity ' + dur + 's ' + ease + ', filter ' + dur + 's ' + ease;
          span.style.opacity    = '1';
          span.style.filter     = 'blur(0px)';
        }, (delay + i * step) * 1000);
      });
    }

    // ── Anima un grupo de elementos con delay acumulado (texto letra×letra) ──
    function runGroup(els, opts) {
      if (!els || reduced) return;
      opts = opts || {};
      var groupStep = opts.groupStep !== undefined ? opts.groupStep : 80;
      var baseDelay = opts.delay     !== undefined ? opts.delay     : 0.05;
      var arr = Array.prototype.slice.call(els);
      arr.forEach(function (el, gi) {
        var extraDelay = baseDelay + (gi * groupStep) / 1000;
        run(el, Object.assign({}, opts, { delay: extraDelay }));
      });
    }

    // ── Anima un elemento como unidad: fade + rise, sin tocar su innerHTML ──
    // Ideal para cards completas. opts: { dur, delay, rise, ease }
    function fadeUp(el, opts) {
      if (!el || reduced) return;
      opts = opts || {};
      var dur   = opts.dur   !== undefined ? opts.dur   : 0.45;
      var delay = opts.delay !== undefined ? opts.delay : 0;
      var rise  = opts.rise  !== undefined ? opts.rise  : '18px';
      var ease  = opts.ease  || EASE;
      el.style.opacity    = '0';
      el.style.transform  = 'translateY(' + rise + ')';
      el.style.willChange = 'opacity, transform';
      setTimeout(function () {
        el.style.transition = 'opacity ' + dur + 's ' + ease + ', transform ' + dur + 's ' + ease;
        el.style.opacity    = '1';
        el.style.transform  = 'translateY(0)';
        // Una vez terminada la animacion, limpiar todos los estilos inline
        // para que el CSS de hover quede libre (transform, transition, opacity)
        setTimeout(function () {
          el.style.opacity    = '';
          el.style.transform  = '';
          el.style.transition = '';
          el.style.willChange = '';
        }, (dur + 0.05) * 1000);
      }, delay * 1000);
    }

    // ── Anima un grupo de elementos con fadeUp escalonado ──
    function fadeUpGroup(els, opts) {
      if (!els || reduced) return;
      opts = opts || {};
      var groupStep = opts.groupStep !== undefined ? opts.groupStep : 80;
      var baseDelay = opts.delay     !== undefined ? opts.delay     : 0.05;
      var arr = Array.prototype.slice.call(els);
      arr.forEach(function (el, gi) {
        fadeUp(el, Object.assign({}, opts, { delay: baseDelay + (gi * groupStep) / 1000 }));
      });
    }

    // ── Primitivas para el rotador de palabras ──
    function buildChars(word) {
      return word.split('').map(function (ch) {
        var s = document.createElement('span');
        if (ch === ' ') {
          s.className = 'h1-space';
          s.textContent = '\u00a0';
          s.style.cssText = 'display:inline;';
        } else {
          s.className = 'h1-char';
          s.textContent = ch;
          s.style.cssText = 'display:inline-block;opacity:0;filter:blur(8px);will-change:opacity,filter;';
        }
        return s;
      });
    }

    function animateIn(chars, opts) {
      if (reduced) { chars.forEach(function(s){ s.style.opacity='1'; s.style.filter='blur(0px)'; }); return; }
      opts = opts || {};
      var dur  = opts.dur  !== undefined ? opts.dur  : 0.5;
      var step = opts.step !== undefined ? opts.step : 40;
      var ease = opts.ease || EASE;
      chars.forEach(function (span, i) {
        setTimeout(function () {
          span.style.transition = 'opacity ' + dur + 's ' + ease + ', filter ' + dur + 's ' + ease;
          span.style.opacity    = '1';
          span.style.filter     = 'blur(0px)';
        }, i * step);
      });
    }

    function animateOut(chars, cb) {
      if (reduced) { cb(); return; }
      var reversed = chars.slice().reverse();
      reversed.forEach(function (span, i) {
        setTimeout(function () {
          span.style.transition = 'opacity 0.25s ' + EASE + ', filter 0.25s ' + EASE;
          span.style.opacity    = '0';
          span.style.filter     = 'blur(6px)';
        }, i * 25);
      });
      setTimeout(cb, reversed.length * 25 + 280);
    }

    return { run: run, runGroup: runGroup, fadeUp: fadeUp, fadeUpGroup: fadeUpGroup, buildChars: buildChars, animateIn: animateIn, animateOut: animateOut };
  })();

  // Alias retrocompatible — usado en la secuencia de aparición del hero home
  function heroTitleAnim(el, fast) {
    // Solo anima la parte estática "Juntos." — no toca el hero-word-wrap
    var staticEl = el ? el.querySelector('.hero-static') : null;
    if (staticEl) {
      BlurReveal.run(staticEl, fast ? { dur: 0.3, step: 0.025 } : undefined);
    } else {
      BlurReveal.run(el, fast ? { dur: 0.3, step: 0.025 } : undefined);
    }
  }

  // ── showPage principal ─────────────────────────────────────────────
  function showPage(pageId, fromPage) {
    hideAll();

    if (pageId.startsWith('prog-') && programasData[pageId]) {
      // Renderizar la vista de detalle de programa
      renderProgramaDetalle(pageId, programasData[pageId], fromPage);
      document.getElementById('page-programa-detalle').classList.add('active');

      // Resetear navbar a transparente — la página de programa tiene hero oscuro
      var nav = document.getElementById('navbar');
      if (nav) nav.classList.remove('scrolled');

    } else {
      const el = document.getElementById('page-' + pageId);
      if (el) el.classList.add('active');
    }

    if (pageId === 'quienes-somos') setTimeout(qsAnimateCounters, 200);

    // Efecto de entrada en el h1 del hero según page
    var heroH1Map = {
      'quienes-somos':   '#page-quienes-somos .bd-hero-h1',
      'todos-programas': '#page-todos-programas .bd-hero-h1',
      'blog':            '#page-blog .bl-hero-h1',
      'donar':           '#page-donar .dn-hero-h1',
      'breb':            '#page-breb .breb-hero-h1',
      'voluntario':      '#page-voluntario .vo-hero-h1',
      'privacidad':      '#page-privacidad .legal-hero-h1',
      'cookies':         '#page-cookies .legal-hero-h1'
    };
    if (heroH1Map[pageId]) {
      requestAnimationFrame(function() {
        BlurReveal.run(document.querySelector(heroH1Map[pageId]), { dur: 0.3, step: 0.025 });
      });
    }

    // Efecto bienvenida en cards/elementos de cada page
    requestAnimationFrame(function() {
      if (pageId === 'todos-programas') {
        BlurReveal.fadeUpGroup(
          document.querySelectorAll('#page-todos-programas .pp-card'),
          { dur: 0.65, delay: 0.15, groupStep: 100 }
        );
      } else if (pageId === 'blog') {
        BlurReveal.fadeUpGroup(
          document.querySelectorAll('#page-blog .blog-card'),
          { dur: 0.65, delay: 0.15, groupStep: 100 }
        );
      } else if (pageId === 'donar') {
        BlurReveal.fadeUpGroup(
          document.querySelectorAll('#page-donar .dn-steps-col, #page-donar .dn-card'),
          { dur: 0.65, delay: 0.25, groupStep: 160 }
        );
      } else if (pageId === 'breb') {
        BlurReveal.fadeUpGroup(
          document.querySelectorAll('#page-breb .breb-steps-col, #page-breb .breb-card'),
          { dur: 0.65, delay: 0.25, groupStep: 160 }
        );
      } else if (pageId === 'voluntario') {
        BlurReveal.fadeUpGroup(
          document.querySelectorAll('#page-voluntario .vo-img-wrap, #page-voluntario .vo-info-item, #page-voluntario .vo-card'),
          { dur: 0.65, delay: 0.15, groupStep: 80 }
        );
      }
    });

    // Scroll al inicio del page-view correspondiente — inmediato para que el
    // listener de scroll del navbar parta desde scrollTop=0
    var pvDetalle = document.getElementById('page-programa-detalle');
    if (pvDetalle && pvDetalle.classList.contains('active')) {
      pvDetalle.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── Inyectar footer en landing y en cada page-view al cargar el DOM ── */
  document.addEventListener('DOMContentLoaded', function () {
    var tpl = document.getElementById('footer-tpl');
    if (!tpl) return;
    var targets = document.querySelectorAll('#landing, .page-view');
    targets.forEach(function (pv) {
      pv.appendChild(tpl.content.cloneNode(true));
    });
  });

  // Control de visibilidad del Login en navbar según ancho de pantalla
  (function() {
    function actualizarLoginNavbar() {
      var login = document.getElementById('nav-login-desktop');
      if (!login) return;
      if (window.innerWidth > 768) {
        login.style.cssText = 'display: inline-flex !important';
      } else {
        login.style.cssText = 'display: none !important';
      }
    }
    document.addEventListener('DOMContentLoaded', actualizarLoginNavbar);
    window.addEventListener('resize', actualizarLoginNavbar);
  })();


  function goToProgramas() {
    // Abre la ventana "Todos los Programas" — réplica del sistema /causes de fundamás
    hideAll();
    const el = document.getElementById('page-todos-programas');
    if (el) {
      el.classList.add('active');
      el.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Estado inicial del navbar: transparente sobre el hero oscuro
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.remove('scrolled');
    // Efecto de entrada en el h1 del hero + cards
    requestAnimationFrame(function() {
      BlurReveal.run(document.querySelector('#page-todos-programas .bd-hero-h1'), { dur: 0.3, step: 0.025 });
      BlurReveal.fadeUpGroup(
        document.querySelectorAll('#page-todos-programas .pp-card'),
        { dur: 0.65, delay: 0.15, groupStep: 100 }
      );
    });
  }

  // ── Scroll listener para el navbar dentro de cada page-view
  //    (page-view tiene overflow-y:auto, por eso window.scrollY siempre es 0) ──
  document.querySelectorAll('.page-view').forEach(pv => {
    let pvRAF = false;
    pv.addEventListener('scroll', () => {
      if (pvRAF) return;
      pvRAF = true;
      requestAnimationFrame(() => {
        pvRAF = false;
        const nav = document.getElementById('navbar');
        if (!nav) return;
        nav.classList.toggle('scrolled', pv.scrollTop > 60);
      });
    }, { passive: true });
  });


// ── Seguridad: helper de escape HTML ──
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
  // ── Seguridad: allowlist de rutas internas ──
  var RUTAS_INTERNAS = {
    voluntario: './assets/appplaneacion/index.html',
    escuela:    './assets/escueladeformacion/index.html'
  };

// ── Mobile menu ──
  function toggleMobileMenu() {
    var menu = document.getElementById('mobile-menu');
    var nav  = document.getElementById('navbar');
    if (!menu) return;
    if (menu.classList.contains('open')) {
      menu.classList.remove('open');
    } else {
      menu.classList.toggle('transparent', !nav.classList.contains('scrolled'));
      menu.classList.add('open');
    }
  }

  function closeMobileMenu() {
    var menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.remove('open');
  }

  // Cerrar con clic fuera o Escape
  document.addEventListener('click', function(e) {
    var menu = document.getElementById('mobile-menu');
    var hamburger = document.querySelector('.nav-hamburger');
    if (!menu || !menu.classList.contains('open')) return;
    if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
      menu.classList.remove('open');
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeMobileMenu();
  });


// ══ PORTAL DE ACCESO ══
function abrirPortal() {
  var m = document.getElementById('modal-portal');
  m.style.display = 'flex';
}

function cerrarPortal() {
  document.getElementById('modal-portal').style.display = 'none';
}

function playInstitucionalSound() {
  try {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    var master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.03);
    master.gain.setValueAtTime(0.18, ctx.currentTime + 0.12);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
    master.connect(ctx.destination);

    var convolver = ctx.createConvolver();
    var bufLen = ctx.sampleRate * 1.2;
    var revBuf = ctx.createBuffer(2, bufLen, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = revBuf.getChannelData(ch);
      for (var i = 0; i < bufLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 2.5);
      }
    }
    convolver.buffer = revBuf;
    var revGain = ctx.createGain();
    revGain.gain.setValueAtTime(0.18, ctx.currentTime);
    convolver.connect(revGain);
    revGain.connect(ctx.destination);

    var freqs = [220, 329.63, 440];
    var delays = [0, 0.04, 0.08];
    freqs.forEach(function(freq, i) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime(i === 1 ? 4 : 0, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime + delays[i]);
      gain.gain.linearRampToValueAtTime(0.55 - i * 0.08, ctx.currentTime + delays[i] + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.3);
      osc.connect(gain);
      gain.connect(master);
      gain.connect(convolver);
      osc.start(ctx.currentTime + delays[i]);
      osc.stop(ctx.currentTime + 1.5);
    });

    var sub = ctx.createOscillator();
    var subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, ctx.currentTime);
    subGain.gain.setValueAtTime(0, ctx.currentTime);
    subGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(ctx.currentTime);
    sub.stop(ctx.currentTime + 1.0);
  } catch(e) {}
}

function playSbLogoAnim() {
 var mr = document.getElementById("sb-mr"), cg = document.getElementById("sb-cg"), pp = document.getElementById("sb-pp");
 if (mr && cg && pp) {
  var raf, start, mDur = 900, pDelay = .75, pDur = 600, ccx = 986.7, ccy = 44, cx = 724.78, cy = 542.99, sA = 42, ov = -9, revealW = 1327;
  cancelAnimationFrame(raf), start = null, mr.setAttribute("width", 0), setPlus(0, 42),
  setCircle(0, 1), setTimeout(function() {
   raf = requestAnimationFrame(animate);
  }, 50);
 }
 function eOut(t) {
  return 1 - Math.pow(1 - t, 3);
 }
 function eIO(t) {
  return t < .5 ? 2 * t * t : (4 - 2 * t) * t - 1;
 }
 function getAngle(p) {
  return p <= .75 ? 42 + -51 * eOut(p / .75) : 9 * eOut((p - .75) / .25) - 9;
 }
 function setPlus(o, a) {
  pp.setAttribute("opacity", o), pp.setAttribute("transform", "rotate(" + a + "," + cx + "," + cy + ") translate(-103.22,-39.51)");
 }
 function setCircle(o, sy) {
  cg.setAttribute("opacity", o), cg.setAttribute("transform", "translate(986.7,44) scale(1," + sy + ") translate(" + -ccx + "," + "-44)");
 }
 function animate(ts) {
  start || (start = ts);
  var elapsed = ts - start, p, e = eIO(Math.min(elapsed / 900, 1));
  mr.setAttribute("width", 1327 * e);
  var pStart = 675, pEnd = 1500, pP = Math.max(0, Math.min((elapsed - 675) / 825, 1)), ePP = eIO(pP);
  setPlus(ePP, getAngle(pP)), setCircle(ePP, 1), elapsed < 1500 ? raf = requestAnimationFrame(animate) : (mr.setAttribute("width", 1327),
  setPlus(1, 0), setCircle(1, 1), setTimeout(wink, 300));
 }
 function wink() {
  var ws = null, wd = 380;
  function f(ts) {
   ws || (ws = ts);
   var t = Math.min((ts - ws) / wd, 1), sy;
   setCircle(1, sy = t < .4 ? 1 - eOut(t / .4) : t < .7 ? 1.15 * eOut((t - .4) / .3) : 1.15 - .15 * eOut((t - .7) / .3)),
   t < 1 ? requestAnimationFrame(f) : (setCircle(1, 1), window.location.href = 'assets/appplaneacion/index.html');
  }
  requestAnimationFrame(f);
 }
}

function irAVoluntario() {
  cerrarPortal();

  var overlay = document.getElementById('pre-overlay');
  overlay.style.display = 'flex';
  overlay.style.opacity = '1';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.location.href = RUTAS_INTERNAS.voluntario;
    return;
  }

  requestAnimationFrame(function() {
    playInstitucionalSound();
    playSbLogoAnim();
  });
}

function irAEscuela() {
  window.location.href = RUTAS_INTERNAS.escuela;
}



  /* ── Nuestra Historia: sticky timeline con progreso de línea ── */
  (function () {
    var nhInited = false;

    function initNH() {
      if (nhInited) return;
      var pageView = document.getElementById('page-quienes-somos');
      if (!pageView) return;

      var stickyCol = pageView.querySelector('.nh-sticky-col');
      var track     = document.getElementById('nh-track');
      var progress  = document.getElementById('nh-progress');
      var items     = Array.prototype.slice.call(pageView.querySelectorAll('[data-nh-item]'));
      if (!track || !progress || !items.length || !stickyCol) return;

      nhInited = true;

      /* ── Fade-up imágenes: observer sin root (viewport real) ── */
      function initImgObserver() {
        var imgWraps = Array.prototype.slice.call(pageView.querySelectorAll('.nh-img-wrap'));
        if (!imgWraps.length) return;
        if ('IntersectionObserver' in window) {
          var imgObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('nh-img-visible');
                imgObs.unobserve(entry.target);
              }
            });
          }, { root: null, rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
          imgWraps.forEach(function (wrap) { imgObs.observe(wrap); });
        } else {
          imgWraps.forEach(function (w) { w.classList.add('nh-img-visible'); });
        }
      }
      /* Ejecutar después de que el page-view sea visible */
      setTimeout(initImgObserver, 100);

      /* ── Sticky manual ── 
         page-view tiene overflow-y:auto por lo que CSS sticky no funciona.
         Aplicamos position:sticky directamente sobre el scroll container correcto. */
      stickyCol.style.position  = 'sticky';
      stickyCol.style.top       = '96px';
      stickyCol.style.alignSelf = 'flex-start';

      function onScroll() {
        var trackRect  = track.getBoundingClientRect();
        var pvRect     = pageView.getBoundingClientRect();
        var trackHeight = trackRect.height;
        if (trackHeight === 0) return;

        /* Referencia: 55% del área visible del page-view */
        var viewMid  = pvRect.top + pvRect.height * 0.55;
        var traveled = viewMid - trackRect.top;
        var pct      = Math.max(0, Math.min(1, traveled / trackHeight));
        progress.style.height = (pct * 100) + '%';

        items.forEach(function (item) {
          var node = item.querySelector('.nh-node');
          if (!node) return;
          var nr      = node.getBoundingClientRect();
          var nodeMid = nr.top + nr.height / 2;
          if (nodeMid <= viewMid) {
            item.classList.add('is-active');
          } else {
            item.classList.remove('is-active');
          }
        });
      }

      pageView.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    var _orig = window.showPage;
    if (typeof _orig === 'function') {
      window.showPage = function (pageId) {
        _orig.apply(this, arguments);
        if (pageId === 'quienes-somos') {
          nhInited = false;
          setTimeout(initNH, 300);
        }
      };
    }

    document.addEventListener('DOMContentLoaded', function () {
      var pv = document.getElementById('page-quienes-somos');
      if (pv && pv.classList.contains('active')) {
        setTimeout(initNH, 100);
      }
    });
  })();

  /* ── Hero: palabra rotatoria — usa BlurReveal.buildChars/animateIn/animateOut ── */
  (function () {
    var words   = ['Actuamos.', 'Transformamos.', 'Somos Más.'];
    var current = 0;
    var wrap    = document.querySelector('.hero-word-wrap');
    if (!wrap) return;

    var INTERVAL = 2800;

    function startRotator() {
      wrap.innerHTML = '';
      var initChars = BlurReveal.buildChars(words[0]);
      initChars.forEach(function(s) { wrap.appendChild(s); });
      BlurReveal.animateIn(initChars);
      setInterval(next, INTERVAL);
    }

    function next() {
      var currentChars = Array.from(wrap.querySelectorAll('.h1-char'));
      BlurReveal.animateOut(currentChars, function() {
        current = (current + 1) % words.length;
        wrap.innerHTML = '';
        var newChars = BlurReveal.buildChars(words[current]);
        newChars.forEach(function(s) { wrap.appendChild(s); });
        BlurReveal.animateIn(newChars);
      });
    }

    // Arranca en sincronía con heroTitleAnim (550ms) + duración de BlurReveal (~600ms)
    setTimeout(startRotator, 900);
  })();


  document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item.is-open').forEach(el => el.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
    });
  });

  // ══════════════════════════════════════════════════════════
  //  HERO APPEAR — CORRECCIÓN
  //  Movido aquí donde heroTitleAnim ya está definida.
  //  Estado inicial garantizado síncronamente antes del primer
  //  paint. Secuencia: bg → tagline → h1 → desc → btn1 → btn2
  // ══════════════════════════════════════════════════════════
  (function() {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var heroBg  = document.getElementById('hero-bg');
    var tagline = document.getElementById('ha-tagline');
    var desc    = document.getElementById('ha-desc');
    var btn1    = document.getElementById('ha-btn1');
    var btn2    = document.getElementById('ha-btn2');
    var h1El    = document.querySelector('.slide-h1');

    // Sin animación: revelar body y elementos de inmediato
    if (reducedMotion) {
      document.body.classList.add('pg-loaded');
      if (heroBg)  { heroBg.style.transform  = 'none'; }
      if (tagline) { tagline.style.opacity = '1'; tagline.style.transform = 'none'; }
      if (desc)    { desc.style.opacity    = '1'; desc.style.transform    = 'none'; }
      if (btn1)    { btn1.style.opacity    = '1'; btn1.style.transform    = 'none'; }
      if (btn2)    { btn2.style.opacity    = '1'; btn2.style.transform    = 'none'; }
      return;
    }

    // ── Page fade-in: dispara en el siguiente frame para que el browser
    //    pinte primero el body invisible + hero-bg en scale(1.13),
    //    luego el fade revela el zoom en movimiento — efecto fundamás ──
    requestAnimationFrame(function() {
      document.body.classList.add('pg-loaded');
    });

    var EASE      = 'cubic-bezier(0.12, 0.23, 0.5, 1)';
    var EASE_SLOW = 'cubic-bezier(0.25, 1, 0.5, 1)';

    // ── Estado inicial síncrono — el browser no llega a pintar el estado visible ──
    if (heroBg)  { heroBg.style.transform  = 'scale(1.13)'; heroBg.style.willChange  = 'transform'; }
    if (tagline) { tagline.style.opacity = '0'; tagline.style.transform = 'translateY(21px)'; tagline.style.willChange = 'opacity, transform'; }
    if (desc)    { desc.style.opacity    = '0'; desc.style.transform    = 'translateY(21px)'; desc.style.willChange    = 'opacity, transform'; }
    if (btn1)    { btn1.style.opacity    = '0'; btn1.style.transform    = 'translateY(21px)'; btn1.style.willChange    = 'opacity, transform'; }
    if (btn2)    { btn2.style.opacity    = '0'; btn2.style.transform    = 'translateY(21px)'; btn2.style.willChange    = 'opacity, transform'; }

    function appear(el, delay, dur, ease) {
      if (!el) return;
      setTimeout(function() {
        el.style.transition = 'opacity ' + dur + 's ' + (ease || EASE) + ', transform ' + dur + 's ' + (ease || EASE);
        el.style.opacity    = '1';
        el.style.transform  = 'none';
        setTimeout(function() { el.style.willChange = 'auto'; }, (dur + 0.1) * 1000);
      }, delay * 1000);
    }

    // Imagen de fondo: scale 1.13→1, dur 3s — rAF garantiza que la
    // transition se registra en el frame siguiente al estado inicial
    requestAnimationFrame(function() {
      if (heroBg) {
        heroBg.style.transition = 'transform 3s ' + EASE_SLOW;
        heroBg.style.transform  = 'scale(1)';
        setTimeout(function() { heroBg.style.willChange = 'auto'; }, 3100);
      }
    });

    // Tagline: delay 0.3s, dur 0.5s
    appear(tagline, 0.3, 0.5);

    // H1 letra×letra: arranca en 0.55s — después del tagline
    setTimeout(function() { heroTitleAnim(h1El); }, 550);

    // Descripción: delay 0.85s
    appear(desc, 0.85, 0.5);

    // Botón primario: delay 1.0s
    appear(btn1, 1.0, 0.45);

    // Botón secundario: delay 1.15s
    appear(btn2, 1.15, 0.45);

  })();

// ── Sistema de Cookies GDPR / Ley 1581 ─────────────────────
  (function () {
    var STORAGE_KEY = 'fundamas_cookie_consent';
    var banner  = document.getElementById('cookie-banner');
    var overlay = document.getElementById('cb-modal-overlay');

    /* ── helpers ── */
    function hideBanner()  { banner.classList.add('cb-hidden'); }
    function showBanner()  { banner.classList.remove('cb-hidden'); }
    function saveAndHide(prefs) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      hideBanner();
      cbCloseModal();
      applyConsent(prefs);
    }

    /* Aplica el consentimiento (aquí se activarían/desactivarían scripts reales) */
    function applyConsent(prefs) {
      // prefs: { essential: true, analytics: bool, marketing: bool, functional: bool }
      // Ejemplo: if (prefs.analytics) { /* activar GA */ }
      // [Seguridad] console.info eliminado en producción
    }

    /* ── Muestra el banner si no hay decisión previa ── */
    var stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      setTimeout(showBanner, 900);
    } else {
      try { applyConsent(JSON.parse(stored)); } catch(e) {}
    }

    /* ── Precarga checkboxes con preferencias guardadas ── */
    function loadCheckboxes() {
      try {
        var prefs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        document.getElementById('cb-chk-analytics').checked  = !!prefs.analytics;
        document.getElementById('cb-chk-marketing').checked  = !!prefs.marketing;
        document.getElementById('cb-chk-functional').checked = !!prefs.functional;
      } catch(e) {}
    }

    /* ── API pública ── */

    // Aceptar todo
    window.cbAccept = function () {
      saveAndHide({ essential: true, analytics: true, marketing: true, functional: true });
    };

    // Solo esenciales
    window.cbReject = function () {
      saveAndHide({ essential: true, analytics: false, marketing: false, functional: false });
    };

    // Abrir modal de personalización
    window.cbOpenModal = function () {
      loadCheckboxes();
      overlay.classList.add('cb-modal-open');
      document.body.style.overflow = 'hidden';
    };

    // Cerrar modal (sin guardar)
    window.cbCloseModal = function () {
      overlay.classList.remove('cb-modal-open');
      document.body.style.overflow = '';
    };

    // Guardar selección personalizada
    window.cbSaveCustom = function () {
      saveAndHide({
        essential:  true,
        analytics:  document.getElementById('cb-chk-analytics').checked,
        marketing:  document.getElementById('cb-chk-marketing').checked,
        functional: document.getElementById('cb-chk-functional').checked
      });
    };

    // Aceptar todo desde el modal
    window.cbAcceptAllFromModal = function () {
      ['analytics','marketing','functional'].forEach(function(id){
        document.getElementById('cb-chk-' + id).checked = true;
      });
      window.cbSaveCustom();
    };

    // Solo esenciales desde el modal
    window.cbRejectFromModal = function () {
      ['analytics','marketing','functional'].forEach(function(id){
        document.getElementById('cb-chk-' + id).checked = false;
      });
      window.cbSaveCustom();
    };

    // Restablecer (llamado desde "Gestionar cookies" en el footer)
    window.cbReset = function () {
      localStorage.removeItem(STORAGE_KEY);
      showBanner();
    };

    // Cerrar modal al hacer clic fuera
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) window.cbCloseModal();
    });

    // Cerrar con Escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && overlay.classList.contains('cb-modal-open')) {
        window.cbCloseModal();
      }
    });

    // Cerrar vo-modal al hacer clic fuera o Escape
    var voOverlay = document.getElementById('vo-modal-overlay');
    if (voOverlay) {
      voOverlay.addEventListener('click', function(e) {
        if (e.target === voOverlay) voCloseModal();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && voOverlay.classList.contains('vo-modal-open')) voCloseModal();
      });
    }

    // Cerrar dn-modal al hacer clic fuera o Escape
    var dnOverlay = document.getElementById('dn-modal-overlay');
    if (dnOverlay) {
      dnOverlay.addEventListener('click', function(e) {
        if (e.target === dnOverlay) dnCloseModal();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && dnOverlay.classList.contains('dn-modal-open')) dnCloseModal();
      });
    }
  })();
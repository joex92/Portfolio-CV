import type { PortfolioData } from './schema';

export const SEED_SVG_FILES: Record<string, string> = {
  'seed-avatar.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" stroke-width="1"/>
    </pattern>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#f43f5e"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="#0b0d12"/>
  <rect width="400" height="400" fill="url(#g)"/>
  <circle cx="200" cy="185" r="112" fill="none" stroke="url(#accent)" stroke-width="2.5"/>
  <circle cx="200" cy="185" r="82" fill="#111520" stroke="#334155" stroke-width="1.5"/>
  <circle cx="200" cy="185" r="24" fill="#f8fafc"/>
  <circle cx="200" cy="185" r="7" fill="#0b0d12"/>
  <path d="M 145 185 A 55 55 0 0 0 200 240" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
  <path d="M 132 185 A 68 68 0 0 0 200 253" fill="none" stroke="#38bdf8" stroke-width="1.5" opacity="0.5"/>
  <line x1="60" y1="330" x2="340" y2="330" stroke="#334155" stroke-width="1"/>
  <text x="200" y="358" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="15" font-weight="bold" letter-spacing="4">JxM! // GYE · EC</text>
</svg>`,

  'seed-xyvi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#1d2b24"/>
    </pattern>
    <radialGradient id="glow" cx="50%" cy="50%" r="48%">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#090d0c" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="750" fill="#090d0c"/>
  <rect width="1200" height="750" fill="url(#dots)"/>
  <rect width="1200" height="750" fill="url(#glow)"/>
  <line x1="80" y1="375" x2="1120" y2="375" stroke="#1f3b2e" stroke-width="1"/>
  <line x1="600" y1="90" x2="600" y2="660" stroke="#1f3b2e" stroke-width="1"/>
  <g fill="none" stroke-linecap="round">
    <path d="M 600 155 C 830 155, 920 265, 920 375 C 920 485, 830 595, 600 595 C 370 595, 280 485, 280 375 C 280 265, 370 155, 600 155 Z" stroke="#34d399" stroke-width="2.5" opacity="0.9"/>
    <path d="M 280 375 C 420 120, 780 630, 920 375 C 780 120, 420 630, 280 375 Z" stroke="#38bdf8" stroke-width="2.5" opacity="0.85"/>
    <ellipse cx="600" cy="375" rx="220" ry="110" stroke="#a7f3d0" stroke-width="1.5" opacity="0.55" transform="rotate(25 600 375)"/>
    <ellipse cx="600" cy="375" rx="220" ry="110" stroke="#a7f3d0" stroke-width="1.5" opacity="0.55" transform="rotate(-25 600 375)"/>
  </g>
  <rect x="44" y="44" width="1112" height="662" fill="none" stroke="#1e362b" stroke-width="1.5"/>
  <text x="72" y="92" fill="#34d399" font-family="monospace" font-size="18" letter-spacing="3">AUDIO.01 // XYVI — SÍNTESIS VECTORIAL &amp; OSCILOSCOPIO XY</text>
  <text x="72" y="676" fill="#6ee7b7" font-family="monospace" font-size="14" opacity="0.8">CYCLING '74 MAX/MSP · RNBO · VST3 / AUDIOUNIT · OSCILOSCOPIO XY</text>
</svg>`,

  'seed-exo-vacio.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <pattern id="bp" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#122947" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="750" fill="#071426"/>
  <rect width="1200" height="750" fill="url(#bp)"/>
  <g stroke="#00d9ff" fill="none">
    <rect x="170" y="190" width="230" height="370" stroke-width="1.8"/>
    <rect x="485" y="190" width="230" height="370" stroke-width="1.8"/>
    <rect x="800" y="190" width="230" height="370" stroke-width="1.8"/>
    <circle cx="285" cy="315" r="46" stroke-width="2"/>
    <circle cx="600" cy="375" r="56" stroke-width="2" stroke="#f59e0b"/>
    <circle cx="915" cy="435" r="46" stroke-width="2"/>
    <line x1="331" y1="315" x2="544" y2="375" stroke-dasharray="8 6" stroke-width="1.6"/>
    <line x1="656" y1="375" x2="869" y2="435" stroke-dasharray="8 6" stroke-width="1.6"/>
  </g>
  <g fill="#7dd3fc" font-family="monospace" font-size="13">
    <text x="195" y="222">NODE_01 // ARDUINO</text>
    <text x="510" y="222">NODE_02 // NEOPIXEL</text>
    <text x="825" y="222">NODE_03 // SENSORES</text>
  </g>
  <rect x="44" y="44" width="1112" height="662" fill="none" stroke="#163b66" stroke-width="1.5"/>
  <text x="72" y="92" fill="#00d9ff" font-family="monospace" font-size="18" letter-spacing="3">HW.02 // HARDWARE ABIERTO, CIRCUITOS Y DISPOSITIVOS INTERACTIVOS</text>
  <text x="72" y="676" fill="#60a5fa" font-family="monospace" font-size="14">ARDUINO · RASPBERRY PI · NEOPIXEL · RESONAR.EC · MZ14 CIF</text>
</svg>`,

  'seed-escenicas.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <linearGradient id="beam1" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#0d0b08" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beam2" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0d0b08" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="750" fill="#0d0b08"/>
  <polygon points="360,110 150,650 570,650" fill="url(#beam1)"/>
  <polygon points="840,110 630,650 1050,650" fill="url(#beam2)"/>
  <path d="M 110 470 Q 210 350 310 470 T 510 470 T 710 470 T 910 470 T 1090 470" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
  <path d="M 110 505 Q 210 410 310 505 T 510 505 T 710 505 T 910 505 T 1090 505" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity="0.75"/>
  <rect x="44" y="44" width="1112" height="662" fill="none" stroke="#332818" stroke-width="1.5"/>
  <text x="72" y="92" fill="#f59e0b" font-family="monospace" font-size="18" letter-spacing="3">ESCENA.03 // SONIDO EN VIVO, ILUMINACIÓN Y ARTES ESCÉNICAS</text>
  <text x="72" y="676" fill="#bfa070" font-family="monospace" font-size="14">TEATRO · DMX / LEDS · DISEÑO SONORO · LEUA &amp; DOT_GO · FIAVL</text>
</svg>`,

  'seed-web-carto.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1b2232" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="750" fill="#0b0f17"/>
  <rect width="1200" height="750" fill="url(#grid)"/>
  <g stroke="#38bdf8" fill="none" opacity="0.75">
    <polyline points="170,510 340,360 510,420 680,240 850,310 1030,210" stroke-width="2"/>
    <polyline points="220,250 430,310 600,480 820,420 980,530" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="8 6"/>
  </g>
  <g>
    <circle cx="340" cy="360" r="8" fill="#38bdf8"/>
    <circle cx="680" cy="240" r="9" fill="#34d399"/>
    <circle cx="600" cy="480" r="8" fill="#f43f5e"/>
    <circle cx="850" cy="310" r="7" fill="#fbbf24"/>
    <circle cx="680" cy="240" r="24" fill="none" stroke="#34d399" stroke-width="1.5" opacity="0.6"/>
    <circle cx="600" cy="480" r="22" fill="none" stroke="#f43f5e" stroke-width="1.5" opacity="0.6"/>
  </g>
  <rect x="44" y="44" width="1112" height="662" fill="none" stroke="#222b3d" stroke-width="1.5"/>
  <text x="72" y="92" fill="#e2e8f0" font-family="monospace" font-size="18" letter-spacing="3">WEB.04 // CARTOGRAFÍAS INTERACTIVAS Y PLATAFORMAS CULTURALES</text>
  <text x="72" y="676" fill="#94a3b8" font-family="monospace" font-size="14">HTML5 · JAVASCRIPT · PYTHON · BOTS DE TELEGRAM · DOT_GO · HOMES</text>
</svg>`,
};

/** Returns the default Spanish portfolio dataset for José Andrés Medina Ochoa used on first boot. */
export function createSeedPortfolio(): PortfolioData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    meta: {
      siteTitle: 'José Andrés Medina Ochoa — Portafolio de Arte y Tecnología',
      defaultTheme: 'studio-dark',
      share: {
        title: 'José Andrés Medina Ochoa — Arte Interdisciplinar, Audio y Nuevos Medios',
        description:
          'Licenciado en Producción Musical y Sonora especializado en arte interdisciplinar, hardware abierto, programación creativa, sonido e iluminación escénica en Guayaquil, Ecuador.',
        imageUrl: '',
        squareImageUrl: '',
        iconUrl: '',
        siteName: 'José Andrés Medina Ochoa (JxM!)',
        canonicalUrl: '',
        twitterCard: 'summary_large_image',
        twitterHandle: '@joex92',
        themeColor: '#38bdf8',
      },
    },
    customThemes: [],
    i18n: {
      defaultLanguage: process.env.DEFAULT_LANGUAGE?.trim() || 'es',
      visitorDefaultLanguage: 'original',
      autoTranslateEnabled: true,
      translations: {},
    },
    profile: {
      name: 'José Andrés Medina Ochoa',
      tagline: 'Productor Musical y Sonoro · Arte Interdisciplinar y Nuevos Medios',
      roles: [
        'Producción Musical y Sonora',
        'Arte Interdisciplinar',
        'Programación Web y Hardware',
        'Sonido e Iluminación Escénica',
      ],
      bioMarkdown: `Licenciado en **Producción Musical y Sonora** por la **Universidad de las Artes** (Guayaquil, Ecuador), con formación previa en Ciencias Computacionales y Redes en la **ESPOL**.

Mi práctica cruza el **arte interdisciplinar**, los **nuevos medios**, la **electrónica y hardware abierto** (Arduino, Raspberry Pi, NeoPixel), el **desarrollo web** y la **producción sonora e iluminación escénica** para teatro, instalaciones interactivas y muestras de arte contemporáneo. Colaboro activamente con **Mediaco Lab (UArtes)**, **Resonar.EC**, el colectivo interdisciplinar **DOT_GO** y mi proyecto independiente **JxM! Productions**.`,
      avatarUrl: '/uploads/seed-avatar.svg',
      location: 'Guayaquil, Ecuador',
      availability: {
        show: true,
        status: 'available',
        label: 'Disponible para proyectos, comisiones y colaboraciones',
      },
      email: 'jamedinao@gmail.com',
      website: 'https://linktr.ee/jxm92',
      links: [
        { id: 'lnk-gh', label: 'GitHub', url: 'https://github.com/joex92', icon: 'github' },
        {
          id: 'lnk-li',
          label: 'LinkedIn',
          url: 'https://www.linkedin.com/in/jxm92/',
          icon: 'linkedin',
        },
        { id: 'lnk-yt', label: 'YouTube', url: 'https://youtube.com/c/joex92', icon: 'youtube' },
        {
          id: 'lnk-ig',
          label: 'Instagram',
          url: 'https://www.instagram.com/j03x92',
          icon: 'instagram',
        },
        { id: 'lnk-tw', label: 'Twitch', url: 'https://twitch.tv/joex92', icon: 'twitch' },
        { id: 'lnk-tg', label: 'Telegram', url: 'https://t.me/joex92', icon: 'telegram' },
        {
          id: 'lnk-wa',
          label: 'WhatsApp',
          url: 'https://api.whatsapp.com/send?phone=593989998830',
          icon: 'whatsapp',
        },
        { id: 'lnk-x', label: 'X', url: 'https://x.com/joex92', icon: 'x' },
        {
          id: 'lnk-sub',
          label: 'Substack',
          url: 'https://substack.com/@joex92',
          icon: 'substack',
        },
        { id: 'lnk-itch', label: 'itch.io', url: 'https://joex92.itch.io', icon: 'itchio' },
        {
          id: 'lnk-joex',
          label: 'Joe X! (Artístico)',
          url: 'https://linktr.ee/joex92',
          icon: 'linktree',
        },
        {
          id: 'lnk-dotgo',
          label: 'Colectivo DOT_GO',
          url: 'https://linktr.ee/dot_go.ec',
          icon: 'linktree',
        },
      ],
    },
    categories: [
      'Audio y Síntesis',
      'Hardware e Interactivo',
      'Escénicas e Iluminación',
      'Web y Cartografías',
    ],
    projects: [
      {
        id: 'proj-xyvi',
        title: 'XYVI — Instrumento Virtual para Osciloscopio XY',
        year: '2026',
        role: 'Creador y Programador DSP',
        category: 'Audio y Síntesis',
        tags: ['Max/MSP', 'RNBO', 'VST3', 'AudioUnit', 'Oscilloscope Music'],
        summary:
          'Paquete de instrumentos virtuales desarrollados en Cycling ’74 Max/MSP y RNBO para síntesis y visualización geométrica directa en osciloscopio XY.',
        descriptionMarkdown: `**XYVI** es una colección de instrumentos virtuales (VST3 / AudioUnit) codificados en **Max/MSP** mediante **RNBO**, concebidos para generar formas vectoriales directamente desde señales de audio en un **osciloscopio XY**.

### Aspectos Técnicos
- Síntesis estéreo en tiempo real orientada a dibujo vectorial y figuras de Lissajous.
- Exportación multiplataforma como plugins compatibles con DAWs modernos (Ableton Live, Pro Tools, Logic, FL Studio).`,
        coverImage: '/uploads/seed-xyvi.svg',
        gallery: [],
        links: [
          {
            id: 'pl-xyvi-gh',
            label: 'Repositorio GitHub',
            url: 'https://github.com/joex92/XYVI',
            type: 'github',
          },
          {
            id: 'pl-xyvi-vid',
            label: 'Demo en YouTube',
            url: 'https://youtu.be/WFMSBGinrq0',
            type: 'video',
          },
        ],
        featured: true,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-exo-vacio',
        title: 'Exo Vacío',
        year: '2026',
        role: 'Programación y Construcción de Circuitos · Resonar.EC',
        category: 'Hardware e Interactivo',
        tags: ['Electrónica', 'Circuitos', 'Hardware Abierto', 'Resonar.EC', 'MZ14 CIF'],
        summary:
          'Obra interdisciplinar con programación y construcción de circuitos interactivos presentada en el CIF del edificio MZ14 de la Universidad de las Artes.',
        descriptionMarkdown: `Desarrollo electrónico y programación de circuitos a medida para la obra interdisciplinar **Exo Vacío**, producida junto a **Resonar.EC** y exhibida en febrero de 2026 en el Centro de Innovación y Fabricación (CIF) del edificio **MZ14** en Guayaquil.

### Aporte
- Diseño, armado y programación de circuitos electrónicos para respuesta escénica e interactiva.`,
        coverImage: '/uploads/seed-exo-vacio.svg',
        gallery: [],
        links: [],
        featured: true,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-bingo',
        title: 'BINGO: 10 escenas para armar una obra de arte',
        year: '2025',
        role: 'Co-productor, Sonidista e Iluminación · LEUA & DOT_GO',
        category: 'Escénicas e Iluminación',
        tags: ['Teatro', 'Sonido en Vivo', 'Iluminación', 'Co-producción', 'DOT_GO'],
        summary:
          'Obra escénica interdisciplinar presentada en gira por diversos teatros de Quito en colaboración con LEUA y el colectivo DOT_GO.',
        descriptionMarkdown: `**BINGO: 10 escenas para armar una obra de arte** es una propuesta escénica modular desarrollada junto a **LEUA** y el colectivo **DOT_GO**, presentada en gira por teatros de Quito en mayo de 2025.

### Participación
- Co-producción general del montaje y operación técnica.
- Diseño y operación de sonido en vivo e iluminación escénica.`,
        coverImage: '/uploads/seed-escenicas.svg',
        gallery: [],
        links: [
          {
            id: 'pl-bingo-yt',
            label: 'Registro 2025 (YouTube)',
            url: 'https://www.youtube.com/watch?v=NiKr6ocXd14',
            type: 'video',
          },
          {
            id: 'pl-bingo-dotgo',
            label: 'Colectivo DOT_GO',
            url: 'https://linktr.ee/dot_go.ec',
            type: 'other',
          },
        ],
        featured: true,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-homes',
        title: 'Proyecto HOMeS',
        year: '2025',
        role: 'Programador Web · La Fábrica – Cuerpo y Espacio',
        category: 'Web y Cartografías',
        tags: ['Desarrollo Web', 'HTML5', 'JavaScript', 'Archivo Digital', 'Guayaquil'],
        summary:
          'Programación y evolución de las plataformas web del Proyecto HOMeS (ediciones 2020–2021 y 2024–2025) junto a La Fábrica – Cuerpo y Espacio.',
        descriptionMarkdown: `Diseño y programación web para **Proyecto HOMeS** en Guayaquil junto a **La Fábrica – Cuerpo y Espacio**, abarcando tanto la primera edición web (2020–2021, actualmente archivada en versión *legacy*) como la nueva plataforma lanzada entre octubre de 2024 y enero de 2025.`,
        coverImage: '/uploads/seed-web-carto.svg',
        gallery: [],
        links: [
          {
            id: 'pl-homes-new',
            label: 'Sitio Web Actual',
            url: 'https://www.proyectohomes.com/',
            type: 'demo',
          },
          {
            id: 'pl-homes-old',
            label: 'Versión Legacy',
            url: 'https://legacy.proyectohomes.com/',
            type: 'other',
          },
        ],
        featured: true,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-automata',
        title: 'El Autómata',
        year: '2024',
        role: 'Co-autor y Sonidista · LEUA & DOT_GO',
        category: 'Escénicas e Iluminación',
        tags: ['Teatro', 'Diseño Sonoro', 'FIAVL Loja', 'DOT_GO', 'Co-autoría'],
        summary:
          'Obra teatral interdisciplinar presentada en el Festival Internacional de Artes Vivas de Loja (UTPL, 2024) y en su versión v1.2 en Guayaquil (2023).',
        descriptionMarkdown: `Co-autoría y diseño/operación sonora para la obra **El Autómata** junto a **LEUA** y **DOT_GO**.

### Recorrido
- **Noviembre 2024:** Festival Internacional de Artes Vivas de Loja (Universidad Técnica Particular de Loja).
- **Octubre 2023:** Estreno de *El Autómata v1.2* en Guayaquil.`,
        coverImage: '/uploads/seed-escenicas.svg',
        gallery: [],
        links: [
          {
            id: 'pl-auto-yt',
            label: 'Registro 2023 (YouTube)',
            url: 'https://www.youtube.com/watch?v=oxQtvSxvhCY',
            type: 'video',
          },
          {
            id: 'pl-auto-gh',
            label: 'Repositorio DOT_GO',
            url: 'https://github.com/dotgoec/el-automata',
            type: 'github',
          },
        ],
        featured: false,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-brava-somos',
        title: 'Brava Somos, Ecuador',
        year: '2024',
        role: 'Co-autor, Logística y Programador Web · DOT_GO',
        category: 'Web y Cartografías',
        tags: ['Cartografía Interactiva', 'JavaScript', 'Bot de Telegram', 'Arte Intermedial', 'DOT_GO'],
        summary:
          'Propuesta intermedial y cartografía web participativa para registrar celebraciones del fútbol en Ecuador, conectada con un bot de Telegram.',
        descriptionMarkdown: `**Brava Somos, Ecuador** (enero 2024, Edificio Landívar, Guayaquil) es una propuesta intermedial del colectivo **DOT_GO** donde los participantes geolocalizan sitios emblemáticos donde han celebrado partidos de fútbol y comparten sus testimonios mediante un **Bot de Telegram** vinculado al mapa interactivo.`,
        coverImage: '/uploads/seed-web-carto.svg',
        gallery: [],
        links: [
          {
            id: 'pl-brava-web',
            label: 'Mapa Interactivo',
            url: 'https://dotgoec.alwaysdata.net/bravasomosec',
            type: 'demo',
          },
        ],
        featured: false,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-narcolombia',
        title: 'En cualquier parte de Guayaquil roban… (NarColombia)',
        year: '2023',
        role: 'Co-autor, Logística y Programador Web · DOT_GO & ILIA',
        category: 'Web y Cartografías',
        tags: ['Cartografía Urbana', 'Web', 'Bot de Telegram', 'MZ14', 'DOT_GO & ILIA'],
        summary:
          'Cartografía participativa y anónima de robos urbanos en Guayaquil exhibida en la Universidad de las Artes (MZ14) dentro de Mirarnos en el espejo de NarColombia.',
        descriptionMarkdown: `Plataforma cartográfica colaborativa desarrollada con **DOT_GO** e **ILIA** para la muestra *Mirarnos en el espejo de NarColombia* (octubre 2023, MZ14 – Universidad de las Artes). Permite ubicar puntos en el mapa de Guayaquil de forma anónima o con seudónimo y narrar experiencias mediante un bot de Telegram.`,
        coverImage: '/uploads/seed-web-carto.svg',
        gallery: [],
        links: [
          {
            id: 'pl-narco-web',
            label: 'Cartografía Web',
            url: 'https://dotgoec.alwaysdata.net/narcolombia',
            type: 'demo',
          },
        ],
        featured: false,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-hardware-instalaciones',
        title: 'Instalaciones LED, NeoPixel y Dispositivos Interactivos',
        year: '2024',
        role: 'Programador de Hardware y Electrónica · Resonar.EC / Fe y Alegría',
        category: 'Hardware e Interactivo',
        tags: ['NeoPixel', 'Arduino', 'Raspberry Pi', 'LEDs', 'Electrónica Interactiva'],
        summary:
          'Serie de sistemas electrónicos e iluminación programada: Mi reloj en tu tiempo (Galería Q, USFQ), Tierra3 (NYC), Cuarto Sensorial (Fe y Alegría) y Aya Huma.',
        descriptionMarkdown: `Conjunto de desarrollos en **hardware abierto, electrónica interactiva y control LED** realizados entre 2018 y 2026:

- **El Gritadero (2026):** Sonidista, iluminación y programación de luces LED (Universidad Casa Grande, Resonar.EC).
- **Remodelación Fachada City Mall (2025):** Programación de iluminación arquitectónica (Guayaquil, Resonar.EC).
- **Mi reloj en tu tiempo (2024):** Programación y desarrollo de tiras **NeoPixel** (Galería Q, USFQ, Quito).
- **Tierra3 (2023):** Programación de hardware electrónico para muestra en Nueva York (EE. UU.).
- **Cuarto Sensorial (2022):** Programación de dispositivos interactivos para niños con discapacidad psicomotriz (Fe y Alegría, U.E. Francisco Garate).
- **Aya Huma (2018 – Actualidad):** Co-creación y diseño electrónico (Biblioteca de las Artes, RIA, Resonar.EC).`,
        coverImage: '/uploads/seed-exo-vacio.svg',
        gallery: [],
        links: [],
        featured: false,
        hidden: false,
        includeInExport: true,
      },
      {
        id: 'proj-joex-maxmsp',
        title: 'JoeX Max/MSP Package',
        year: '2025',
        role: 'Autor y Desarrollador Open Source',
        category: 'Audio y Síntesis',
        tags: ['Max/MSP', 'JavaScript', 'Cycling ’74', 'Audio DSP', 'Open Source'],
        summary:
          'Paquete abierto de patches, herramientas de audio y extensiones JavaScript para Max/MSP originado durante proyectos musicales de tesis universitaria.',
        descriptionMarkdown: `Paquete reutilizable para **Cycling ’74 Max 8 / 9** que agrupa utilidades, objetos y \`jsextensions\` en JavaScript desarrollados durante la investigación de titulación en la Universidad de las Artes y mantenidos de forma continua para la comunidad de audio interactivo.`,
        coverImage: '/uploads/seed-xyvi.svg',
        gallery: [],
        links: [
          {
            id: 'pl-max-gh',
            label: 'Repositorio GitHub',
            url: 'https://github.com/joex92/JoeX-Max-MSP-Package',
            type: 'github',
          },
        ],
        featured: false,
        hidden: false,
        includeInExport: true,
      },
    ],
    cvSections: [
      {
        id: 'sec-experience',
        type: 'experience',
        title: 'Experiencia Laboral',
        showOnWeb: true,
        includeInExport: true,
        items: [
          {
            id: 'exp-mediaco',
            title: 'Personal de Apoyo 2 — Mediaco Lab (Departamento Transversal)',
            organization: 'Universidad de las Artes (MZ14)',
            location: 'Guayaquil, Ecuador',
            period: 'Mayo 2026 — Presente',
            descriptionMarkdown:
              'Soporte técnico, mediación tecnológica y acompañamiento en proyectos interdisciplinarios y laboratorios de medios en el edificio MZ14.',
            url: '',
            tags: ['Mediaco Lab', 'UArtes', 'MZ14'],
            hidden: false,
          },
          {
            id: 'exp-recinto',
            title: 'Personal de Apoyo 2 — Recinto Lab (Departamento Transversal)',
            organization: 'Universidad de las Artes (MZ14)',
            location: 'Guayaquil, Ecuador',
            period: 'Julio 2024 — Febrero 2025',
            descriptionMarkdown:
              'Apoyo técnico y operativo en laboratorios transversales de producción, experimentación artística y tecnología en la Universidad de las Artes.',
            url: '',
            tags: ['Recinto Lab', 'UArtes', 'MZ14'],
            hidden: false,
          },
          {
            id: 'exp-jxm-prod',
            title: 'Productor Audiovisual y Sonoro (Autónomo)',
            organization: 'JxM! Productions',
            location: 'Guayaquil, Ecuador',
            period: 'Marzo 2020 — Actualidad',
            descriptionMarkdown:
              'Servicios integrales de producción audiovisual, sonido en vivo, grabación, edición y programación de transmisiones en directo (streaming).',
            url: 'https://linktr.ee/jxm92',
            tags: ['Producción Audiovisual', 'Streaming', 'Audio'],
            hidden: false,
          },
          {
            id: 'exp-resonar',
            title: 'Programador de Hardware, Web, Iluminación y Sonido',
            organization: 'Resonar.EC',
            location: 'Guayaquil / Quito / NYC',
            period: 'Julio 2018 — Presente',
            descriptionMarkdown: `- **Electrónica e Iluminación:** *Exo Vacío* (2026), *El Gritadero* (2026), fachada *City Mall* (2025), *Estela 3000* (2025), *Mi reloj en tu tiempo* con tiras NeoPixel en USFQ (2024), *Tierra3* en NYC (2023) y *Aya Huma* (2018 – actualidad).
- **Aplicaciones Web para Escena y Museos:** *Obra Costa Pacífico* (MZ14, 2023) y *Proyecto HTTPSIS* (Museo Municipal de Guayaquil, 2022).`,
            url: '',
            tags: ['Resonar.EC', 'Hardware', 'Iluminación', 'Web'],
            hidden: false,
          },
          {
            id: 'exp-dotgo',
            title: 'Co-autor, Co-productor, Sonidista y Programador Web',
            organization: 'Colectivo DOT_GO & LEUA',
            location: 'Guayaquil / Quito / Loja',
            period: 'Septiembre 2022 — Presente',
            descriptionMarkdown: `- **Artes Escénicas:** *BINGO: 10 escenas para armar una obra de arte* (Gira Quito, 2025), *El Autómata* (FIAVL Loja 2024 y v1.2 Guayaquil 2023).
- **Cartografías e Intermedialidad:** *Brava Somos, Ecuador* (2024), *En cualquier parte de Guayaquil roban… / NarColombia* con ILIA (2023) y *(Re)creaciones 04: Galería CIF* (2022).`,
            url: 'https://linktr.ee/dot_go.ec',
            tags: ['DOT_GO', 'Teatro', 'Cartografías'],
            hidden: false,
          },
          {
            id: 'exp-homes',
            title: 'Programador Web — Proyecto HOMeS',
            organization: 'La Fábrica – Cuerpo y Espacio',
            location: 'Guayaquil, Ecuador',
            period: 'Octubre 2020 — Enero 2025',
            descriptionMarkdown:
              'Desarrollo y actualización de las plataformas web del Proyecto HOMeS (ediciones Oct 2020 – Ene 2021 y Oct 2024 – Ene 2025).',
            url: 'https://www.proyectohomes.com/',
            tags: ['Web', 'HTML5', 'JavaScript'],
            hidden: false,
          },
          {
            id: 'exp-jxm-services',
            title: 'Técnico de Mantenimiento de Hardware y Software (Autónomo)',
            organization: 'JxM! Services & Apps',
            location: 'Guayaquil, Ecuador',
            period: 'Marzo 2010 — Marzo 2024',
            descriptionMarkdown:
              'Diagnóstico, instalación, configuración y mantenimiento de equipos, redes LAN/WAN y sistemas operativos Windows, macOS y Linux.',
            url: '',
            tags: ['Hardware', 'Linux', 'Soporte TI'],
            hidden: false,
          },
          {
            id: 'exp-mz14-admin',
            title: 'Asistente de Gestión — Administración Edificio MZ14',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: 'Junio 2019 — Septiembre 2019',
            descriptionMarkdown:
              'Apoyo administrativo y logístico para la gestión operativa del edificio MZ14.',
            url: '',
            tags: ['Gestión Cultural', 'UArtes'],
            hidden: false,
          },
          {
            id: 'exp-adelhaid',
            title: 'Grabación y Edición — Álbum “Estela de un Viaje”',
            organization: 'Adelhaid (Universidad de las Artes)',
            location: 'Guayaquil, Ecuador',
            period: 'Septiembre 2018 — Enero 2019',
            descriptionMarkdown:
              'Ingeniería de grabación y edición de audio para la producción discográfica de la banda Adelhaid.',
            url: '',
            tags: ['Grabación', 'Edición de Audio'],
            hidden: false,
          },
          {
            id: 'exp-roadie',
            title: 'Roadie y Logística Escénica en Festivales y Eventos',
            organization: 'Universidad de las Artes · Convergentes · Irina López',
            location: 'Guayaquil, Ecuador',
            period: '2017 — 2018',
            descriptionMarkdown:
              'Montaje técnico y soporte en escenario para *INTERACTOS 2017* (Parque Forestal), *INTERACTOS 2018* (UArtes), *Párame Bola 2018* y *Jardín de las Delicias 2018*.',
            url: '',
            tags: ['Eventos', 'Audio en Vivo'],
            hidden: false,
          },
          {
            id: 'exp-medina8a',
            title: 'Dibujante de Planos Arquitectónicos, Eléctricos y Sanitarios',
            organization: 'Medina8a Arquitectos',
            location: 'Guayaquil, Ecuador',
            period: 'Marzo 2004 — Marzo 2007',
            descriptionMarkdown:
              'Elaboración técnica de planos arquitectónicos, instalaciones eléctricas y sanitarias en AutoCAD.',
            url: '',
            tags: ['AutoCAD', 'Planos Eléctricos'],
            hidden: false,
          },
          {
            id: 'exp-otros',
            title: 'Experiencia Complementaria (Asistencia Administrativa y Servicio)',
            organization: 'Universidad de Guayaquil (Fac. Arquitectura) · Zeebest Inc. (Florida, EE. UU.)',
            location: 'Guayaquil, EC / Panama City Beach, USA',
            period: '2009 · 2015',
            descriptionMarkdown:
              'Asistente de Secretaría en Facultad de Arquitectura UG (marzo 2009) y programa laboral internacional en Zeebest Inc., Florida, EE. UU. (marzo – abril 2015).',
            url: '',
            tags: [],
            hidden: true,
          },
        ],
        skillGroups: [],
      },
      {
        id: 'sec-exhibitions',
        type: 'exhibitions',
        title: 'Obras, Muestras y Montajes Destacados',
        showOnWeb: true,
        includeInExport: true,
        items: [
          {
            id: 'exh-2026-exo',
            title: 'Exo Vacío (Obra Interdisciplinar) & El Gritadero (Teatro)',
            organization: 'Resonar.EC · MZ14 CIF / Universidad Casa Grande',
            location: 'Guayaquil, Ecuador',
            period: 'Enero — Marzo 2026',
            descriptionMarkdown:
              'Programación y construcción de circuitos para *Exo Vacío* (feb. 2026) y sonido, iluminación y programación LED para *El Gritadero* (ene.–mar. 2026).',
            url: '',
            tags: ['Circuitos', 'LEDs', 'Sonido'],
            hidden: false,
          },
          {
            id: 'exh-2025-city-estela',
            title: 'Remodelación Fachada City Mall & Obra Estela 3000',
            organization: 'Resonar.EC · City Mall / Teatro Las Cámaras',
            location: 'Guayaquil, Ecuador',
            period: 'Octubre — Diciembre 2025',
            descriptionMarkdown:
              'Programación de luces en inauguración de fachada del City Mall (dic. 2025) y sonido e iluminación en *Estela 3000* (oct. 2025).',
            url: '',
            tags: ['Iluminación', 'Teatro'],
            hidden: false,
          },
          {
            id: 'exh-2025-bingo',
            title: 'BINGO: 10 escenas para armar una obra de arte',
            organization: 'LEUA & DOT_GO — Gira en teatros de Quito',
            location: 'Quito, Ecuador',
            period: 'Mayo 2025',
            descriptionMarkdown: 'Co-producción, sonido en vivo e iluminación.',
            url: 'https://www.youtube.com/watch?v=NiKr6ocXd14',
            tags: ['Gira', 'Teatro'],
            hidden: false,
          },
          {
            id: 'exh-2024-automata-reloj',
            title: 'El Autómata (FIAVL) · Mi reloj en tu tiempo · Brava Somos',
            organization: 'UTPL Loja · Galería Q USFQ Quito · Edificio Landívar Guayaquil',
            location: 'Loja / Quito / Guayaquil',
            period: 'Enero — Noviembre 2024',
            descriptionMarkdown:
              'Presentación en el Festival Internacional de Artes Vivas de Loja, programación NeoPixel en Galería Q (USFQ) y muestra intermedial *Brava Somos*.',
            url: 'https://dotgoec.alwaysdata.net/bravasomosec',
            tags: ['FIAVL', 'NeoPixel', 'Cartografía'],
            hidden: false,
          },
          {
            id: 'exh-2023-tierra3-narco',
            title: 'Tierra3 (NYC) · Cartografías de robos · Costa Pacífico · Sin la sal de la vida',
            organization: 'Resonar.EC · DOT_GO & ILIA · Lalo Santi',
            location: 'Nueva York / Guayaquil / Quito',
            period: 'Febrero — Octubre 2023',
            descriptionMarkdown:
              'Programador de hardware electrónico para *Tierra3* (NYC), cartografía web en MZ14, app web para *Costa Pacífico* y sonido/logística para *Sin la sal de la vida*.',
            url: 'https://dotgoec.alwaysdata.net/narcolombia',
            tags: ['Internacional', 'Hardware', 'Web'],
            hidden: false,
          },
          {
            id: 'exh-2022-cuarto-httpsis',
            title: 'Cuarto Sensorial · Proyecto HTTPSIS · (Re)creaciones 04',
            organization: 'Fe y Alegría · Museo Municipal · Galería CIF (MZ14)',
            location: 'Guayaquil, Ecuador',
            period: 'Febrero — Octubre 2022',
            descriptionMarkdown:
              'Dispositivos interactivos para el Cuarto Sensorial de niños con discapacidad psicomotriz (U.E. Francisco Garate), app web para *HTTPSIS* y co-autoría en *(Re)creaciones 04*.',
            url: '',
            tags: ['Accesibilidad', 'Museo', 'Interactivo'],
            hidden: false,
          },
          {
            id: 'exh-2021-mari4',
            title: 'Lanzamiento del Single “Mari4” — La Máquina Camaleón',
            organization: 'La Máquina Camaleón',
            location: 'Ecuador',
            period: 'Julio 2021',
            descriptionMarkdown: 'Programación web de la plataforma de lanzamiento (`laemece.com`).',
            url: '',
            tags: ['Música', 'Web'],
            hidden: false,
          },
        ],
        skillGroups: [],
      },
      {
        id: 'sec-education',
        type: 'education',
        title: 'Educación',
        showOnWeb: true,
        includeInExport: true,
        items: [
          {
            id: 'edu-uartes',
            title: 'Licenciado en Producción Musical y Sonora',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: '2017 — 2023',
            descriptionMarkdown: 'Registro de título `#1082-2023-2774604`.',
            url: '',
            tags: ['Educación Superior'],
            hidden: false,
          },
          {
            id: 'edu-espol-redes',
            title: 'Licenciatura en Redes y Sistemas Operativos (3.er semestre aprobado)',
            organization: 'ESPOL — Facultad de Ingeniería en Electricidad y Computación (FIEC)',
            location: 'Guayaquil, Ecuador',
            period: '2016',
            descriptionMarkdown: '',
            url: '',
            tags: ['Redes', 'Sistemas Operativos'],
            hidden: false,
          },
          {
            id: 'edu-espol-comp',
            title: 'Ingeniería en Ciencias Computacionales (4.to semestre aprobado)',
            organization: 'ESPOL — Facultad de Ingeniería en Electricidad y Computación (FIEC)',
            location: 'Guayaquil, Ecuador',
            period: '2014',
            descriptionMarkdown: '',
            url: '',
            tags: ['Ciencias Computacionales'],
            hidden: false,
          },
          {
            id: 'edu-javier',
            title: 'Bachiller en Especialización Físico-Matemático',
            organization: 'Unidad Educativa Javier',
            location: 'Guayaquil, Ecuador',
            period: '2004 — 2009',
            descriptionMarkdown: '',
            url: '',
            tags: ['Secundaria'],
            hidden: false,
          },
        ],
        skillGroups: [],
      },
      {
        id: 'sec-courses',
        type: 'custom',
        title: 'Cursos, Talleres y Ponencias',
        showOnWeb: true,
        includeInExport: true,
        items: [
          {
            id: 'crs-foro-minecraft',
            title: 'Ponencia: “Minecraft como herramienta de (re)imaginación del Patrimonio Urbano Teatral de Guayaquil”',
            organization: 'V Foro Red de Investigadores en Diseño · Colectivo DOT_GO',
            location: 'Ecuador',
            period: 'Febrero 2026',
            descriptionMarkdown: '',
            url: '',
            tags: ['Ponencia', 'Investigación', 'DOT_GO'],
            hidden: false,
          },
          {
            id: 'crs-estres',
            title: 'Taller “Gestión del Estrés y de las Relaciones Interpersonales”',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: 'Octubre 2026',
            descriptionMarkdown: '',
            url: '',
            tags: [],
            hidden: false,
          },
          {
            id: 'crs-moodle',
            title: 'Curso “Entornos virtuales de aprendizaje: Moodle”',
            organization: 'UNLP (Argentina) · UPEC · Red Ecuatoriana de Pedagogía',
            location: 'Online',
            period: 'Marzo 2025',
            descriptionMarkdown: '',
            url: '',
            tags: ['Moodle', 'Educación'],
            hidden: false,
          },
          {
            id: 'crs-sistematizacion',
            title: 'Curso “Sistematización de Experiencias y Exploración en Proyectos Artísticos Experimentales”',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: 'Julio — Agosto 2024',
            descriptionMarkdown: '',
            url: '',
            tags: ['Arte Experimental'],
            hidden: false,
          },
          {
            id: 'crs-espectral',
            title: 'Taller “La Orquesta Espectral”',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: 'Noviembre 2022',
            descriptionMarkdown: '',
            url: '',
            tags: ['Audio'],
            hidden: false,
          },
          {
            id: 'crs-audio-2017-2018',
            title: 'Capacitación Consola Yamaha QL1 · Taller de Música de la India · Preparación de Batería',
            organization: 'Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: '2017 — 2018',
            descriptionMarkdown: '',
            url: '',
            tags: ['Yamaha QL1', 'Audio en Vivo'],
            hidden: false,
          },
        ],
        skillGroups: [],
      },
      {
        id: 'sec-skills',
        type: 'skills',
        title: 'Informática, Tecnología, Audio e Idiomas',
        showOnWeb: true,
        includeInExport: true,
        items: [],
        skillGroups: [
          {
            id: 'sk-audio',
            label: 'Producción Musical y Procesamiento de Audio',
            skills: [
              'Cycling ’74 Max/MSP',
              'RNBO',
              'SuperCollider',
              'Avid Pro Tools',
              'Ableton Live',
              'Logic Pro',
              'FL Studio',
              'Propellerhead Reason',
              'Audacity',
              'Consola Yamaha QL1',
            ],
          },
          {
            id: 'sk-hw',
            label: 'Hardware Abierto, Electrónica y Directos',
            skills: [
              'Arduino',
              'Raspberry Pi',
              'Tiras NeoPixel / LEDs',
              'Construcción de Circuitos',
              'Iluminación Escénica',
              'Streaming en Vivo (Avanzado)',
            ],
          },
          {
            id: 'sk-code',
            label: 'Programación, Sistemas y Redes',
            skills: [
              'Python',
              'HTML5',
              'JavaScript',
              'Java',
              'Linux (Ubuntu, Arch, Fedora, RedHat, Raspbian, Kali)',
              'Windows / macOS',
              'Redes LAN / WAN',
              'Moodle',
            ],
          },
          {
            id: 'sk-tools-lang',
            label: 'Diseño, Ofimática, Habilidades e Idiomas',
            skills: [
              'AutoCAD',
              'Adobe Photoshop',
              'Adobe Premiere',
              'Adobe Dreamweaver',
              'Microsoft Office / Project',
              'Español (Nativo)',
              'Inglés (Nivel B2)',
              'Trabajo en Equipo',
              'Rápida Adaptación a Nuevos Softwares',
            ],
          },
        ],
      },
      {
        id: 'sec-references',
        type: 'custom',
        title: 'Referencias Personales',
        showOnWeb: false,
        includeInExport: true,
        items: [
          {
            id: 'ref-ripalda',
            title: 'Ing. Juan José Ripalda',
            organization: 'Docente Universidad de las Artes · CEO Resonar.ec',
            location: 'Guayaquil, Ecuador',
            period: '',
            descriptionMarkdown: 'Contacto telefónico disponible bajo solicitud.',
            url: '',
            tags: [],
            hidden: false,
          },
          {
            id: 'ref-chavez',
            title: 'Lcdo. Geovanny Chávez',
            organization: 'Asistente de Dirección de Transversal, Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: '',
            descriptionMarkdown: 'Contacto telefónico disponible bajo solicitud.',
            url: '',
            tags: [],
            hidden: false,
          },
          {
            id: 'ref-santi',
            title: 'Lcdo. Rafael Eduardo Santi',
            organization: 'Docente Universidad de las Artes',
            location: 'Guayaquil, Ecuador',
            period: '',
            descriptionMarkdown: 'Contacto telefónico disponible bajo solicitud.',
            url: '',
            tags: [],
            hidden: false,
          },
          {
            id: 'ref-fuentes',
            title: 'Mgtr. Andrea Fuentes',
            organization: 'Docente ITB (Instituto Superior Universitario Bolivariano de Tecnología)',
            location: 'Guayaquil, Ecuador',
            period: '',
            descriptionMarkdown: 'Contacto telefónico disponible bajo solicitud.',
            url: '',
            tags: [],
            hidden: false,
          },
        ],
        skillGroups: [],
      },
    ],
  };
}

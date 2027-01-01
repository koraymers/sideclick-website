import type { SiteTranslations } from '../types';
import { en } from './en';

export const es: SiteTranslations = {
  ...en,
  meta: {
    home: {
      title: 'SideClick — Suite nativa de productividad para macOS todo en uno',
      description:
        'Reemplaza diez utilidades de Mac con una sola app Swift 6 100% local: remapeo de ratón, scroll fluido 120 Hz, App Wheel, gestor de ventanas, Cmd+Tab, vista previa del Dock, Text Bar y herramientas del sistema. Gratis y MIT.',
    },
    features: {
      title: '11 espacios de trabajo y comparativa — SideClick para macOS',
      description:
        'Explora los 11 espacios de trabajo nativos de SideClick v2.3.0 con capturas reales y descubre cómo sustituye a Rectangle, AltTab, Mos, LinearMouse, BetterMouse, DockDoor y PopClip.',
    },
    download: {
      title: 'Descargar SideClick para macOS (Apple Silicon)',
      description:
        'Descarga el último DMG de SideClick directamente desde GitHub Releases o instálalo con Homebrew Cask. Verifica SHA-256 y requisitos del sistema.',
    },
    privacy: {
      title: 'Privacidad, permisos y seguridad — SideClick',
      description:
        'Procesamiento 100% local, cero telemetría y cero IA en segundo plano. Explicación transparente de System & App Protection Override (macOS 27+) y grabación de pantalla opcional.',
    },
    support: {
      title: 'Soporte, FAQ y comunidad — SideClick',
      description:
        'Consulta las 10 preguntas más frecuentes, envía comentarios rápidos, abre un issue o PR en GitHub o escribe al desarrollador.',
    },
  },
  nav: {
    home: 'Inicio',
    howItWorks: 'Cómo funciona',
    automations: 'Automatización',
    features: 'Funciones',
    download: 'Descargar',
    privacy: 'Privacidad',
    support: 'Soporte',
    downloadCta: 'Descargar',
    switchToDark: 'Cambiar a modo oscuro',
    switchToLight: 'Cambiar a modo claro',
    languageLabel: 'Idioma',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
  },
  heroLight: {
    ...en.heroLight,
    h1Start: 'Tu',
    h1EndRegular: 'en una sola',
    h1EndSerif: 'suite.',
    subtitle:
      'Una aplicación nativa en Swift 6 que unifica 11 herramientas diarias de macOS. 100% local, cero telemetría, cero suscripciones — creada para Apple Silicon.',
    primaryCta: 'Descargar para macOS',
    secondaryCta: 'Explorar 11 espacios',
    badgeText: '100% GRATIS Y CÓDIGO ABIERTO MIT',
    badgeSub: 'Apple Silicon · macOS 13.0+ Ventura',
    brewHint: 'Copiar comando de Homebrew',
    copied: '¡Copiado!',
  },
  heroDark: {
    ...en.heroDark,
    eyebrow: 'ONCE ESPACIOS DE MACOS, EN',
    cutoutWords: ['UNA', 'SUITE'],
    h2Line1: 'Instala una app nativa.',
    h2Line2: 'Sustituye diez utilidades en segundo plano.',
    subtitle:
      'Remapea cualquier ratón, activa scroll suave de 120 Hz, organiza ventanas, mejora Cmd+Tab, previsualiza el Dock y usa herramientas de texto locales — gratis y MIT.',
    primaryCta: 'Descargar último DMG',
    badgeText: 'GRATIS · MIT · CERO TELEMETRÍA',
    cardTitle: '¿Aplicar perfil de VS Code?',
    cardButtonIdle: 'Activar',
    cardButtonActive: 'Activo',
    cardConfirmed: 'Perfil activo localmente · 0 bytes enviados a la nube',
    cardReset: 'Probar de nuevo',
  },
  comparison: {
    ...en.comparison,
    h2Line1: 'Ya tienes las herramientas.',
    h2Line2: 'Pero sigues gestionando diez apps distintas.',
    toggleBefore: 'Sin SideClick',
    toggleAfter: 'Con SideClick',
    punchlineBefore: 'Diez procesos en segundo plano. Diez permisos. Tú haces de pegamento.',
    punchlineAfter: 'Una suite nativa tranquila. Cero suscripciones. Todo en tu Mac.',
  },
  suite: {
    ...en.suite,
    h2: 'Un motor nativo. Once espacios de trabajo.',
    subtitle:
      'Todo funciona de forma nativa en macOS con soporte Reduce Motion, permisos mínimos y cero dependencias en la nube.',
  },
  automations: {
    ...en.automations,
    h2Line1: 'Haz que lo útil',
    h2Line2: 'sea repetible.',
    description:
      'Configura reglas una sola vez por app o dispositivo. SideClick resuelve Aplicación > Dispositivo > Global y respalda todo en .sideclick.json.',
    languagesCaption: 'Disponible de fábrica en 8 idiomas — detecta tu idioma de macOS automáticamente:',
  },
  receipt: {
    ...en.receipt,
    h2Line1: 'Una descarga.',
    h2Line2: 'sin suscripción.',
    eyebrow: 'CÓDIGO ABIERTO · LICENCIA MIT',
    stamp: 'GRATIS SIEMPRE',
    downloadBtn: 'Descargar DMG',
    brewBtn: 'Copiar comando Homebrew',
    copied: '¡Comando copiado!',
    gatekeeperToggle: 'Comando Gatekeeper (primer inicio)',
    seeDownload: 'Guía completa de descarga y SHA-256',
    coffeeLink: 'Apoyar en Buy Me a Coffee',
  },
  faq: {
    eyebrow: 'PREGUNTAS FRECUENTES',
    title: 'Las 10 preguntas más populares.',
    subtitle: 'Compatibilidad, privacidad, permisos de macOS 27 e instalación explicados con claridad.',
    items: [
      {
        id: 'free-mit',
        question: '¿SideClick es realmente 100% gratis y de código abierto?',
        answer:
          'Sí. SideClick se distribuye bajo licencia MIT, sin suscripciones, sin planes de pago ni claves de licencia. Es un proyecto sin ánimo de lucro con apoyo opcional en Buy Me a Coffee.',
      },
      {
        id: 'gatekeeper',
        question: '¿Por qué macOS muestra un aviso de Gatekeeper al abrirla por primera vez?',
        answer:
          'Al ser una app independiente de código abierto con firma ad-hoc (sin certificado de notarización de pago), macOS pone el DMG en cuarentena. Tras arrastrar SideClick.app a Aplicaciones, ejecuta este comando una vez (o instala con Homebrew --no-quarantine).',
        command: 'xattr -dr com.apple.quarantine "/Applications/SideClick.app"',
      },
      {
        id: 'supported-macs',
        question: '¿Qué Mac y versiones de macOS son compatibles? ¿Funciona en Intel?',
        answer:
          'SideClick requiere macOS 13.0 (Ventura) o posterior en Mac con Apple Silicon (M1, M2, M3, M4+ arm64). Los Mac con Intel (x86_64) NO son compatibles.',
      },
      {
        id: 'system-app-protection-override',
        question: '¿Por qué se requiere “System & App Protection Override” en macOS 27+?',
        answer:
          'Lo más importante primero: SideClick NUNCA accede, lee, escanea ni registra tus Fotos ni datos personales en ningún lugar. Este permiso forma parte de una nueva capa de seguridad introducida en macOS 27. Como macOS no permite conceder subpermisos de forma selectiva (es todo o nada de una sola vez), SideClick debe solicitarlo completo para ejecutar sus funciones locales de ventanas y entrada. Si tienes dudas sobre privacidad o LLMs en segundo plano, puedes auditar el proyecto entero línea por línea en GitHub: es 100% código abierto.',
      },
      {
        id: 'screen-audio-recording',
        question: '¿Por qué pide permiso de “Screen & System Audio Recording”?',
        answer:
          'Solo se utiliza para mostrar miniaturas en vivo de ventanas en Cmd+Tab, Dock Preview y Layout Helper. Es completamente opcional: puedes dejarlo desactivado y seguir usando los modos Títulos e Iconos y el resto de espacios sin problemas.',
      },
      {
        id: 'privacy-telemetry-ai',
        question: '¿SideClick ejecuta IA en segundo plano o recopila telemetría?',
        answer:
          'No. Todo el procesamiento es 100% local en tu Mac: cero telemetría, cero cuentas, cero analíticas y cero IA en segundo plano. La IA opcional de Text Bar está desactivada por defecto y solo se ejecuta si añades tu propia clave API.',
      },
      {
        id: 'trackpad-magic-mouse',
        question: '¿Afectará al Trackpad de mi MacBook o al Magic Mouse?',
        answer:
          'No. SideClick aísla exclusivamente los ratones externos por IORegistry/IOHID, dejando intactos los gestos y la dirección natural del Trackpad y el Magic Mouse.',
      },
      {
        id: 'supported-mice',
        question: '¿Qué ratones externos son compatibles?',
        answer:
          'Funciona con ratones USB y Bluetooth estándar o multibotón (M3, M4, M5 y botones 5–31), detección Zero-TCC, perfiles por app y un módulo opcional de Logitech.',
      },
      {
        id: 'install-updates',
        question: '¿Conviene instalar con DMG o Homebrew Cask?',
        answer:
          'Ambos instalan exactamente la misma app. El DMG incluye verificación SHA-256; Homebrew evita el aviso de Gatekeeper y facilita las actualizaciones con un solo comando.',
        command: 'brew install --cask --no-quarantine koraymers/tap/sideclick',
      },
      {
        id: 'pause-uninstall',
        question: '¿Cómo pauso, respaldo o desinstalo SideClick?',
        answer:
          'Pulsa ⌃⌥⌘P para activar la pausa global y restaurar los valores nativos de macOS. Exporta tus ajustes en .sideclick.json; para desinstalar, cierra la app y muévela a la Papelera.',
      },
    ],
  },
  feedback: {
    ...en.feedback,
    eyebrow: 'COMENTARIOS Y COMUNIDAD',
    title: 'Envía comentarios en segundos.',
    subtitle: 'Sin bases de datos ni rastreadores. Escribe tu nota aquí y abre un Issue en GitHub o envíala por correo.',
    openIssueBtn: 'Abrir Issue en GitHub',
    sendEmailBtn: 'Enviar por correo',
    copyBtn: 'Copiar texto',
    copiedBtn: '¡Copiado!',
    pledgeTitle: 'Compromiso de revisión en 1 semana',
    pledgeBody: 'Cada informe de error, sugerencia o Pull Request se revisa en un máximo de 1 semana.',
  },
  featuresPage: {
    ...en.featuresPage,
    eyebrow: '11 ESPACIOS DE TRABAJO',
    h1: 'Todas las herramientas de tu Mac, unificadas.',
    subtitle: 'Explora las 11 capturas reales de v2.3.0 y compara SideClick frente a mantener diez utilidades independientes.',
    comparisonTitle: 'Una app ligera en lugar de diez.',
  },
  downloadPage: {
    ...en.downloadPage,
    eyebrow: 'ÚLTIMA VERSIÓN',
    h1: 'Descarga SideClick para macOS.',
    subtitle: 'Apunta siempre automáticamente al último DMG publicado en GitHub Releases.',
    dmgBtn: 'Descargar DMG',
    intelWarning: 'Importante: Los Mac con procesador Intel (x86_64) NO son compatibles.',
  },
  privacyPage: {
    ...en.privacyPage,
    eyebrow: 'PRIVACIDAD Y SEGURIDAD',
    h1: 'Confianza a plena vista.',
    overrideDeepDiveTitle: 'Nota detallada: “System & App Protection Override” (macOS 27+)',
    overrideDeepDiveBody: [
      'Lo primero y más claro: SideClick NO accede, lee, escanea ni registra tus Fotos ni archivos personales en ningún lugar.',
      'Este permiso pertenece a la capa unificada de seguridad de macOS 27. Como Apple solo permite concederlo todo o nada en lugar de elegir subpermisos individuales, SideClick debe solicitarlo una vez para ejecutar las funciones locales principales.',
      'Si tienes cualquier duda sobre privacidad o LLMs en segundo plano, puedes revisar todo el código fuente en GitHub: es 100% abierto.',
    ],
    audioDeepDiveTitle: 'Nota detallada: “Screen & System Audio Recording”',
    audioDeepDiveBody: [
      'Se utiliza únicamente para mostrar miniaturas en vivo de ventanas. Nunca se graba ni se transmite nada.',
      'Es totalmente opcional y puede desactivarse en cualquier momento sin afectar el resto de funciones.',
    ],
  },
  supportPage: {
    ...en.supportPage,
    eyebrow: 'SOPORTE Y COMUNIDAD',
    h1: 'Ayuda directa del desarrollador.',
    pledgeHeading: 'Cada issue y PR se revisa en un máximo de 1 semana.',
  },
  closing: {
    line1: 'Sustituye diez utilidades.',
    line2: 'Protege tu privacidad.',
    line3: 'Haz tuyo tu Mac.',
    primaryCta: 'Descargar para macOS',
    secondaryCta: 'Dar estrella en GitHub',
    microcopy: 'Gratis · MIT · Desarrollado por Koray Mersinli · Apple Silicon (macOS 13+)',
  },
  footer: {
    ...en.footer,
    tagline: 'Suite nativa de productividad para macOS centrada en la privacidad.',
    notAffiliated: 'Cero telemetría · Cero IA en segundo plano · Solo Apple Silicon (sin soporte Intel).',
  },
};

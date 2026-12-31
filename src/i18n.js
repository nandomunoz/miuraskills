// Textos de la página en cada idioma. El español es el de partida y no lleva
// prefijo en la dirección: /illo/, /en/illo/ y /ar/illo/. El árabe se escribe de
// derecha a izquierda.
import { computed } from "vue";
import { useRoute } from "vue-router";

export const LANGS = { es: "Español", en: "English", ar: "العربية" };
export const LOCALES = { es: "es_ES", en: "en_GB", ar: "ar_AR" };
export const dirOf = (lang) => (lang === "ar" ? "rtl" : "ltr");
// Un comando dentro de un texto árabe: sin aislarlo, la barra saltaría al otro lado.
const ltr = (text) => `\u{2066}${text}\u{2069}`;
export const withCommands = (text, lang) => (lang === "ar" ? text.replace(/(?<![\w/])\/[a-z0-9-]+/g, ltr) : text);
const skillsInArabic = (n) => {
  if (n === 0) return "لا توجد مهارات";
  if (n === 1) return "مهارة واحدة";
  if (n === 2) return "مهارتان";
  return n % 100 >= 3 && n % 100 <= 10 ? `${n} مهارات` : `${n} مهارة`;
};
export const pathTo = (lang, name = "") => `${lang === "es" ? "" : `/${lang}`}/${name ? `${name}/` : ""}`;

export const TEXTS = {
  es: {
    home: "miuraskills, inicio", site: "Sitio", skills: "Skills", language: "Idioma", mode: (now, next) => `Modo de color: ${now}. Cambiar a ${next}`,
    modes: { dark: "oscuro", light: "claro", "high-contrast": "alto contraste" }, skip: "Saltar al contenido",
    tagline: ["Las skills que de verdad necesitas", "sencillas, directas y eficaces."],
    seeSkills: "Ver las skills",
    homeTitle: "miuraskills: skills para Claude Code y agentes de IA",
    homeDescription: "Skills gratis para Claude Code y otros agentes de IA. Copia un prompt, pégalo en tu agente y él la instala. Código a la vista y licencia MIT.",
    missingTitle: "Página no encontrada", missing: "Esta página no existe. Puede que la skill haya cambiado de nombre: búscala aquí abajo.",
    count: (n) => `${n} ${n === 1 ? "skill" : "skills"}`,
    more: "Ver más skills", copy: "Copiar prompt", copied: "Copiado", notCopied: "No se ha podido",
    copiedSay: "Prompt copiado. Pégalo en tu LLM.", notCopiedSay: "No se ha podido copiar. Selecciona el texto que ha aparecido.",
    playVideo: "Ver el ejemplo en vídeo", playFilm: "Ver el vídeo de miuraskills", closeFilm: "Cerrar el vídeo", filmAlt: "Un toro con ojos de despiste y una margarita en la boca es tu agente de IA: le piden un vídeo y contesta «muuu». Llega miuraskills, se vuelve bravo y embiste contra la pantalla. Se come las skills y hace un truco con cada una: /illo, /video, /voz, /16-61 y /pr. Aparece una estampida, «y vienen más», y el toro acaba con gafas de sol: gratis; copia, pega y listo.", showImage: "Ver el ejemplo", closeExample: "Cerrar el ejemplo y volver al toro",
    progress: "Avance del vídeo", enlarge: "Ampliar el vídeo", play: "Reproducir el vídeo", pause: "Pausar el vídeo", mute: "Quitar el sonido y ver los subtítulos", unmute: "Activar el sonido", captions: "Subtítulos", example: "Vídeo de ejemplo",
    seconds: (a, b) => `${a} de ${b} segundos`,
    all: "Todas las skills", search: "Buscar", searchLabel: "Buscar skills", filter: "Filtrar por etiqueta", every: "Todas", chosen: "Skill elegida",
    tech: "Más info", use: "Cómo se usa", install: "Prompt para instalarla", techOf: (c) => `Ficha técnica de ${c}`, close: "Cerrar",
    licences: "Licencias", thisSkill: "Esta skill", partOf: (c) => `Forma parte de ${c}.`, dependencies: "Dependencias", optional: "opcional",
    noDependencies: "Ninguna: solo necesitas tu agente.", unknown: "Sin indicar.",
    page: "Ver la ficha", copyOf: (c) => `Copiar prompt de ${c}`, pageOf: (c) => `Ver la ficha de ${c}`,
    none: "Ninguna skill coincide con esa búsqueda.", made: "Diseño con LUZ", licence: "Licencia MIT", privacy: "Privacidad", privacyUrl: "https://nandomunoz.com/privacidad/", faq: "Preguntas frecuentes",
    about: "Quiénes somos",
    aboutText: [
      "Detrás de miuraskills está Nando Muñoz, tech lead de frontend, entre Cádiz y Madrid. Son más de diez años construyendo productos para grandes marcas.",
      "Aquí están sus skills para agentes de IA, gratis y con el código a la vista, para que las uses, las leas y las cambies. La web está hecha con LUZ, su sistema de diseño.",
    ],
    questions: [
      ["¿Qué es miuraskills?", "Una colección gratuita de skills para agentes de IA, hecha por Nando Muñoz. Cada skill tiene su página con un prompt: lo pegas en tu agente y él la instala."],
      ["¿Qué es una skill?", "Una carpeta con instrucciones que tu agente de IA lee cuando las necesita. Le enseña a hacer una tarea concreta, siempre de la misma manera."],
      ["¿Cómo la instalo?", "Pulsa «Copiar prompt», pégalo en tu agente y envíalo. Él descarga los archivos, los guarda en su carpeta de skills y te explica cómo se usa. Si la skill necesita otros programas, los verás en «Más info»."],
      ["¿Qué es /miura y cómo se usa?", "Es la skill que te ayuda a elegir entre las de miuraskills. Solo busca en este catálogo: no propone ni instala skills de otros sitios. Instálala una vez, como cualquier otra, y luego escribe en tu agente <code>/miura</code> y lo que quieres hacer; por ejemplo, <code>/miura quiero enseñar mi web en un vídeo</code>. Primero lee el catálogo del momento, así que también ve las skills que han salido después. Luego mira cuáles tienes ya: te lo dice y no las vuelve a descargar ni las sobrescribe sin preguntarte. Al final te propone las que te convienen y por qué, marcas las que quieras y te las instala. Si ninguna te sirve, también te lo dice."],
      ["¿Con qué agentes funciona?", "Con los que usan carpetas de skills y pueden guardar archivos en tu ordenador, como Claude Code. Un chat que solo contesta con texto no puede instalarlas."],
      ["¿En qué idioma responden?", "En español, salvo que pidas otro. Las instrucciones de dentro están escritas en inglés."],
      ["¿Puedo ver qué hace antes de instalarla?", "Sí. El prompt dice qué archivos se van a descargar, o enlaza la lista si son muchos, y puedes leerlos todos en GitHub. Si ya tienes una skill con ese nombre, el agente te pregunta antes de reemplazarla."],
      ["¿Cómo la quito?", "Borra su carpeta. En Claude Code está en <code>~/.claude/skills/</code>, con el nombre de la skill."],
      ["¿Cuánto cuesta?", "Nada: las skills son gratis y tienen licencia MIT. Si una usa piezas de otros, en «Más info» verás con qué licencia. Tu agente sí puede tener su propio precio."],
    ],
  },
  en: {
    home: "miuraskills, home", site: "Site", skills: "Skills", language: "Language", mode: (now, next) => `Colour mode: ${now}. Switch to ${next}`,
    modes: { dark: "dark", light: "light", "high-contrast": "high contrast" }, skip: "Skip to content",
    tagline: ["The skills you really need", "simple, direct and effective."],
    seeSkills: "See the skills",
    homeTitle: "miuraskills: skills for Claude Code and AI agents",
    homeDescription: "Free skills for Claude Code and other AI agents. Copy a prompt, paste it into your agent and it installs the skill. Readable code, MIT licence.",
    missingTitle: "Page not found", missing: "This page does not exist. The skill may have a new name: look for it below.",
    count: (n) => `${n} ${n === 1 ? "skill" : "skills"}`,
    more: "See more skills", copy: "Copy prompt", copied: "Copied", notCopied: "Could not copy",
    copiedSay: "Prompt copied. Paste it into your LLM.", notCopiedSay: "Could not copy. Select the text that has appeared.",
    playVideo: "Watch the example", playFilm: "Watch the miuraskills video", closeFilm: "Close the video", filmAlt: "A bull with dopey eyes and a daisy in its mouth is your AI agent: asked for a video, it answers “moo”. miuraskills arrives, it turns wild and charges at the screen. It eats the skills and does a trick with each one: /illo, /video, /voz, /16-61 and /pr. A stampede appears, “more are coming”, and the bull ends up in sunglasses: free; copy, paste, done.", showImage: "See the example", closeExample: "Close the example and go back to the bull",
    progress: "Video progress", enlarge: "Enlarge the video", play: "Play the video", pause: "Pause the video", mute: "Turn the sound off and show captions", unmute: "Turn the sound on", captions: "Captions", example: "Example video",
    seconds: (a, b) => `${a} of ${b} seconds`,
    all: "All the skills", search: "Search", searchLabel: "Search skills", filter: "Filter by tag", every: "All", chosen: "Chosen skill",
    tech: "More info", use: "How to use it", install: "Prompt to install it", techOf: (c) => `Technical details of ${c}`, close: "Close",
    licences: "Licences", thisSkill: "This skill", partOf: (c) => `Part of ${c}.`, dependencies: "Dependencies", optional: "optional",
    noDependencies: "None: you only need your agent.", unknown: "Not stated.",
    page: "See its page", copyOf: (c) => `Copy prompt for ${c}`, pageOf: (c) => `See the page of ${c}`,
    none: "No skill matches that search.", made: "Designed with LUZ", licence: "MIT licence", privacy: "Privacy", privacyUrl: "https://nandomunoz.com/en/privacy/", faq: "Frequently asked questions",
    about: "Who we are",
    aboutText: [
      "Behind miuraskills is Nando Muñoz, a frontend tech lead between Cádiz and Madrid, with more than ten years building products for big brands.",
      "These are Nando’s skills for AI agents, free and with the code in plain sight, for you to use, read and change. The site is made with LUZ, Nando’s design system.",
    ],
    questions: [
      ["What is miuraskills?", "A free collection of skills for AI agents, made by Nando Muñoz. Each skill has its own page with a prompt: you paste it into your agent and it installs the skill."],
      ["What is a skill?", "A folder of instructions that your AI agent reads when it needs them. It teaches the agent to do one task, the same way every time."],
      ["How do I install one?", "Press “Copy prompt”, paste it into your agent and send it. The agent downloads the files, saves them in its skills folder and tells you how to use the skill. If the skill needs other programs, you will find them under “More info”."],
      ["What is /miura and how do I use it?", "It is the skill that helps you choose among those of miuraskills. It only searches this catalogue: it does not suggest or install skills from anywhere else. Install it once, like any other, and then type <code>/miura</code> in your agent followed by what you want to do; for example, <code>/miura I want to show my website in a video</code>. First it reads the catalogue as it is at that moment, so it also sees the skills that came out later. Then it checks which ones you already have: it tells you, and it does not download them again or overwrite them without asking. Finally it suggests the ones that suit you and why, you tick the ones you want and it installs them. If none of them helps, it tells you that too."],
      ["Which agents does it work with?", "Those that use skills folders and can save files on your computer, such as Claude Code. A chat that only answers with text cannot install them."],
      ["Which language do they answer in?", "Spanish, unless you ask for another one. The instructions inside are written in English."],
      ["Can I see what it does before I install it?", "Yes. The prompt says which files it will download, or links to the list if there are many, and you can read them all on GitHub. If you already have a skill with that name, the agent asks before replacing it."],
      ["How do I remove one?", "Delete its folder. In Claude Code it is in <code>~/.claude/skills/</code>, under the name of the skill."],
      ["How much does it cost?", "Nothing: the skills are free, under the MIT licence. If one uses other people’s work, “More info” says under which licence. Your agent may have its own price."],
    ],
  },
  ar: {
    home: "miuraskills، الصفحة الرئيسية", site: "الموقع", skills: "المهارات", language: "اللغة", mode: (now, next) => `وضع الألوان: ${now}. التبديل إلى ${next}`,
    modes: { dark: "داكن", light: "فاتح", "high-contrast": "تباين عالٍ" }, skip: "الانتقال إلى المحتوى",
    tagline: ["المهارات التي تحتاجها حقًا", "بسيطة ومباشرة وفعّالة."],
    seeSkills: "عرض المهارات",
    homeTitle: "miuraskills: مهارات Claude Code ووكلاء الذكاء الاصطناعي",
    homeDescription: "مهارات مجانية لـ Claude Code ووكلاء الذكاء الاصطناعي الآخرين. انسخ الموجّه وألصقه في وكيلك، فيثبّت المهارة لك. الشيفرة متاحة وبرخصة MIT.",
    missingTitle: "الصفحة غير موجودة", missing: "هذه الصفحة غير موجودة. ربما تغيّر اسم المهارة: ابحث عنها في الأسفل.",
    count: skillsInArabic,
    more: "المزيد من المهارات", copy: "نسخ الموجّه", copied: "تم النسخ", notCopied: "تعذّر النسخ",
    copiedSay: "تم نسخ الموجّه. ألصقه في نموذجك اللغوي.", notCopiedSay: "تعذّر النسخ. حدّد النص الذي ظهر وانسخه.",
    playVideo: "مشاهدة المثال بالفيديو", playFilm: "مشاهدة فيديو miuraskills", closeFilm: "إغلاق الفيديو", filmAlt: "ثور بعينين شاردتين وفي فمه زهرة أقحوان يمثّل وكيلك الذكي: يُطلب منه فيديو فيجيب «مووو». تصل miuraskills فيصبح جامحًا وينطلق نحو الشاشة. يأكل المهارات ويؤدي حيلة بكل واحدة: illo وvideo وvoz و16-61 وpr. ثم يظهر قطيع مندفع، «والمزيد قادم»، وينتهي الثور بنظارة شمسية: مجانًا، انسخ وألصق وانتهى.", showImage: "عرض المثال", closeExample: "إغلاق المثال والعودة إلى الثور",
    progress: "تقدّم الفيديو", enlarge: "تكبير الفيديو", play: "تشغيل الفيديو", pause: "إيقاف الفيديو مؤقتًا", mute: "كتم الصوت وعرض الترجمة النصية", unmute: "تشغيل الصوت", captions: "الترجمة النصية", example: "فيديو توضيحي",
    seconds: (a, b) => `الثانية ${a} من ${b}`,
    all: "كل المهارات", search: "بحث", searchLabel: "البحث في المهارات", filter: "التصفية حسب الوسم", every: "الكل", chosen: "المهارة المختارة",
    tech: "مزيد من المعلومات", use: "طريقة الاستخدام", install: "موجّه التثبيت", techOf: (c) => `البطاقة التقنية: ${ltr(c)}`, close: "إغلاق",
    licences: "الرخص", thisSkill: "هذه المهارة", partOf: (c) => `جزء من ${c}.`, dependencies: "المتطلبات", optional: "اختياري",
    noDependencies: "لا شيء: يكفي وكيلك.", unknown: "غير محدد.",
    page: "عرض الصفحة", copyOf: (c) => `نسخ الموجّه: ${ltr(c)}`, pageOf: (c) => `عرض الصفحة: ${ltr(c)}`,
    none: "لا توجد مهارة تطابق هذا البحث.", made: "التصميم بنظام LUZ", licence: "رخصة MIT", privacy: "الخصوصية", privacyUrl: "https://nandomunoz.com/ar/privacy/", faq: "الأسئلة الشائعة",
    about: "من نحن",
    aboutText: [
      "مشروع miuraskills من Nando Muñoz: قيادة تقنية لفرق الواجهات الأمامية، بين قادس ومدريد، وأكثر من عشر سنوات في بناء منتجات لعلامات تجارية كبرى.",
      "هنا مهارات لوكلاء الذكاء الاصطناعي، مجانية وشيفرتها متاحة للجميع، للاستخدام والقراءة والتعديل. والموقع مبني بنظام التصميم LUZ، وهو أيضًا من Nando.",
    ],
    questions: [
      ["ما هو miuraskills؟", "مجموعة مجانية من المهارات لوكلاء الذكاء الاصطناعي، من صنع Nando Muñoz. لكل مهارة صفحة فيها موجّه: ألصقه في وكيلك فيثبّتها."],
      ["ما هي المهارة (skill)؟", "مجلد فيه تعليمات يقرؤها وكيل الذكاء الاصطناعي عندما يحتاج إليها. تعلّمه كيف ينجز مهمة محددة بالطريقة نفسها في كل مرة."],
      ["كيف أثبّتها؟", "اضغط «نسخ الموجّه»، وألصقه في وكيلك ثم أرسله. ينزّل الوكيل الملفات ويحفظها في مجلد المهارات ويشرح لك طريقة الاستخدام. وإذا كانت المهارة تحتاج إلى برامج أخرى، فستجدها في «مزيد من المعلومات»."],
      ["ما هي /miura وكيف أستخدمها؟", 'هي المهارة التي تساعدك على الاختيار من مهارات miuraskills. تبحث في هذا الفهرس فقط، ولا تقترح مهارات من مواقع أخرى ولا تثبّتها. ثبّتها مرة واحدة كأي مهارة أخرى، ثم اكتب في وكيلك <code dir="ltr">/miura</code> وبعدها ما تريد فعله، مثل: «أريد عرض موقعي في فيديو». تقرأ أولًا الفهرس كما هو في تلك اللحظة، فترى أيضًا المهارات التي صدرت لاحقًا. ثم تتحقق من المهارات الموجودة لديك: تخبرك بها، ولا تنزّلها من جديد ولا تستبدلها دون أن تسألك. وفي النهاية تقترح ما يناسبك مع ذكر السبب، فتختار ما تريد وتثبّته لك. وإذا لم تكن أي مهارة مفيدة لك، فستخبرك بذلك أيضًا.'],
      ["مع أي وكلاء تعمل؟", "مع الوكلاء الذين يستخدمون مجلدات المهارات ويمكنهم حفظ ملفات على جهازك، مثل Claude Code. أما المحادثة التي تجيب بالنص فقط فلا يمكنها تثبيت المهارات."],
      ["بأي لغة تجيب؟", "بالإسبانية، ما لم تطلب لغة أخرى. والتعليمات في داخلها مكتوبة بالإنجليزية."],
      ["هل يمكنني معرفة ما تفعله قبل تثبيتها؟", "نعم. يذكر الموجّه الملفات التي ستُنزَّل، أو يضع رابطًا لقائمتها إذا كانت كثيرة، ويمكنك قراءتها كلها على GitHub. وإذا كانت لديك مهارة بالاسم نفسه، يسألك الوكيل قبل استبدالها."],
      ["كيف أزيلها؟", 'احذف مجلدها. في Claude Code تجده في <code dir="ltr">~/.claude/skills/</code> باسم المهارة.'],
      ["كم تكلّف؟", "لا شيء: المهارات مجانية وبرخصة MIT. وإذا استخدمت إحداها عملًا لآخرين، فستجد رخصته في «مزيد من المعلومات». أما وكيلك فقد يكون له سعره الخاص."],
    ],
  },
};

// Las etiquetas se escriben en español en cada skill. Si falta una aquí, sale tal cual.
export const TAGS = {
  en: { animación: "animation", audio: "audio", automatización: "automation", catálogo: "catalogue", código: "code", entrevista: "interview", escritura: "writing", explicar: "explaining", git: "git", github: "github", idiomas: "languages", instalar: "installing", planificación: "planning", público: "audience", revisión: "review", vídeo: "video", voz: "voice" },
  ar: { animación: "تحريك", audio: "صوتيات", automatización: "أتمتة", catálogo: "فهرس", código: "برمجة", entrevista: "مقابلة", escritura: "كتابة", explicar: "شرح", git: "git", github: "github", idiomas: "لغات", instalar: "تثبيت", planificación: "تخطيط", público: "جمهور", revisión: "مراجعة", vídeo: "فيديو", voz: "صوت" },
};

export const localize = (skill, lang) =>
  lang === "es" ? skill : { ...skill, ...skill[lang], tags: skill.tags.map((tag) => TAGS[lang][tag] ?? tag) };

// El idioma de la página lo dice su ruta.
export function useLang() {
  const route = useRoute();
  const lang = computed(() => route.meta.lang ?? "es");
  return {
    lang,
    t: computed(() => TEXTS[lang.value]),
    to: (name) => pathTo(lang.value, name),
  };
}

import * as THREE from "./assets/three.module.min.js";

function bootPortfolioRuntime() {
const root = document.documentElement;
const canvas = document.getElementById("magic-canvas");
if (!canvas || canvas.dataset.runtimeActive === "true") return;
canvas.dataset.runtimeActive = "true";
const stage = document.getElementById("sigil-anchor");
const languageToggle = document.getElementById("language-toggle");
const languageLabel = languageToggle?.querySelector("[data-language-label]");
const themeToggle = document.getElementById("theme-toggle");
const reveals = document.querySelectorAll("[data-reveal]");
const chapterLinks = document.querySelectorAll("[data-section-target]");
const sectionNodes = [...document.querySelectorAll("[data-section]")];
const magneticItems = document.querySelectorAll(".magnetic");
const runtimeController = new AbortController();
const runtimeSignal = runtimeController.signal;
const languageGlyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#$%&*+";
let languageScrambleToken = 0;
let textScrambleToken = 0;
let revealObserver = null;
let animationFrame = 0;
let scrollUpdateFrame = 0;
let resizeFrame = 0;
let themeTransitionTimer = 0;
let textScrambleFrame = 0;
let textScrambleUnlockTimer = 0;
let renderer = null;
let disposed = false;
let visualsPaused = document.hidden;
const introReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const introStartedAt = Number(root.dataset.homeIntroStartedAt);
let introProgress = root.dataset.homeIntro === "true" ? 0 : 1;
const routeMotion = {
  phase: root.dataset.routeTransitionPhase || "idle",
  direction: root.dataset.routeTransitionDirection || "forward",
  startedAt: Number(root.dataset.routeTransitionStartedAt) || performance.now(),
};
const routeDurations = { leaving: 1550, arriving: 1250 };

function hasMajorGraphicsCaveat() {
  const probe = document.createElement("canvas");
  try {
    const contextOptions = { failIfMajorPerformanceCaveat: true };
    const context = probe.getContext("webgl2", contextOptions) || probe.getContext("webgl", contextOptions);
    if (!context) return true;
    const debugInfo = context.getExtension("WEBGL_debug_renderer_info");
    const rendererName = debugInfo
      ? context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : context.getParameter(context.RENDERER);
    const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|microsoft basic render|mesa offscreen/i.test(String(rendererName));
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return softwareRenderer;
  } catch {
    return true;
  }
}

const resourceLimited = Boolean(navigator.connection?.saveData);
let visualQuality = hasMajorGraphicsCaveat() ? "software" : resourceLimited ? "balanced" : "full";

const TAU = Math.PI * 2;
const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
const lerp = (from, to, alpha) => from + (to - from) * alpha;
const smoothstep = (edge0, edge1, value) => {
  const x = clamp((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
};

const copy = {
  pt: {
    "nav.hero": "Início",
    "nav.services": "Fluxo",
    "nav.cases": "Casos",
    "nav.ecommerce": "Lojas",
    "nav.about": "Sobre",
    "nav.contact": "Contato",
    "header.cta": "Falar sobre projeto",
    "hero.kicker": "Rickson de Oliveira · Desenvolvedor de software",
    "hero.title": "Sistemas sob medida.",
    "hero.body": "Desenvolvo sistemas web sob medida para organizar processos e reduzir tarefas manuais. Também crio lojas virtuais para negócios venderem online.",
    "hero.primary": "Ver projetos",
    "hero.secondary": "Conversar sobre um sistema",
    "hero.scroll": "Role para explorar",
    "services.label": "// 02. Fluxo",
    "services.title": "Meu fluxo de trabalho.",
    "services.body": "Trabalho em etapas simples: entendo o problema, organizo o fluxo, construo uma primeira versão e ajusto com feedback até a solução ficar clara, funcional e pronta para uso.",
    "services.one.title": "Entendo o desafio",
    "services.one.body": "Conheço seu cenário, sua rotina e o problema que realmente precisa ser resolvido.",
    "services.two.title": "Entendo como tudo funciona",
    "services.two.body": "Analiso como o trabalho acontece hoje e identifico o que pode funcionar melhor.",
    "services.three.title": "Defino o primeiro passo",
    "services.three.body": "Organizo as prioridades e defino com você o que faz sentido construir primeiro.",
    "services.four.title": "Construo a primeira versão",
    "services.four.body": "Desenvolvo o essencial, conecto as partes principais e entrego algo funcional para você testar.",
    "services.five.title": "Refino e entrego",
    "services.five.body": "Ajusto a experiência com base no feedback e preparo o sistema para uso no dia a dia.",
    "cases.label": "// 03. Projetos",
    "cases.title": "Projetos pensados para funcionar no mundo real.",
    "cases.body": "Cada projeto parte de um desafio diferente, mas segue a mesma ideia: entender bem o problema e construir algo que faça sentido no dia a dia.",
    "cases.all": "Ver todos os projetos",
    "cases.cta": "Vamos falar sobre seu projeto",
    "cases.one.client": "Projeto para a Silver3",
    "cases.one.title": "Gestão de chamados",
    "cases.one.body": "Plataforma de gestão de chamados de TI criada para centralizar solicitações, responsáveis, SLAs, histórico e comunicação.",
    "cases.one.cta": "Ver estudo de caso",
    "cases.two.title": "Tifuns",
    "cases.two.body": "Projeto autoral de um portal sobre games, animes e e-sports, criado para explorar identidade visual, organização de conteúdo e uma experiência responsiva de leitura.",
    "cases.two.meta": "Projeto autoral · Em desenvolvimento",
    "cases.two.cta": "Visitar projeto",
    "cases.three.title": "Café Aqua",
    "cases.three.body": "Loja virtual de purificadores, refis e acessórios, com layout personalizado, catálogo organizado e navegação adaptada para computador e celular.",
    "cases.three.meta": "Loja virtual · Tray",
    "cases.three.cta": "Visitar loja",
    "ecommerce.label": "// 04. Lojas online",
    "ecommerce.title": "Lojas online pensadas para o seu negócio.",
    "ecommerce.body": "Desenvolvo e personalizo lojas online para apresentar seus produtos, facilitar a navegação e ajudar seus clientes a comprar com praticidade.",
    "ecommerce.cta": "Falar sobre minha loja no WhatsApp",
    "ecommerce.whatsapp.message": "Olá, Rick! Vim pelo seu site e gostaria de conversar sobre uma loja online.",
    "ecommerce.card.brand": "Identidade visual",
    "ecommerce.card.catalog": "Catálogo",
    "ecommerce.card.payment": "Pagamento e frete",
    "ecommerce.card.devices": "Em qualquer tela",
    "ecommerce.list.brand": "Personalização visual alinhada à sua marca.",
    "ecommerce.list.catalog": "Organização do catálogo e das páginas de produtos.",
    "ecommerce.list.payment": "Configuração de recursos de pagamento e frete.",
    "ecommerce.list.devices": "Uma experiência adaptada para computador e celular.",
    "about.label": "// 05. Sobre",
    "about.title": "Olá, sou o Rickson, desenvolvedor de software.",
    "about.body": "Crio sistemas web sob medida para ajudar empresas e profissionais a organizarem melhor seus processos, centralizarem informações e reduzirem tarefas manuais no dia a dia.",
    "about.detail": "Gosto de entender de perto a rotina de cada cliente antes de desenvolver qualquer solução. Assim, consigo transformar problemas reais em ferramentas simples, funcionais e fáceis de usar.",
    "about.close": "Meu trabalho é transformar rotinas confusas em sistemas que as pessoas realmente conseguem usar no dia a dia.",
    "contact.label": "// 06. Contato",
    "contact.title": "Vamos tirar sua ideia do papel?",
    "contact.body": "Se você tem algum projeto em mente, um processo lento ou uma rotina manual, posso te ajudar a transformar isso numa solução clara e funcional.",
    "contact.schedule": "Agendar uma conversa",
    "contact.schedule.note": "Escolha um horário de 30 minutos para falarmos sobre seu projeto.",
    "contact.email": "Falar por e-mail",
    "contact.whatsapp": "Me chame no WhatsApp",
    "contact.whatsapp.message": "Olá, Rick! Vim pelo seu site e gostaria de conversar sobre um projeto.",
  },
  en: {
    "nav.hero": "Home",
    "nav.services": "Workflow",
    "nav.cases": "Cases",
    "nav.ecommerce": "Stores",
    "nav.about": "About",
    "nav.contact": "Contact",
    "header.cta": "Discuss a project",
    "hero.kicker": "Rickson de Oliveira · Software Developer",
    "hero.title": "Custom-built systems.",
    "hero.body": "I develop custom web systems to organize processes and reduce manual tasks. I also create online stores for businesses to sell online.",
    "hero.primary": "See projects",
    "hero.secondary": "Talk about a system",
    "hero.scroll": "Scroll to explore",
    "services.label": "// 02. Workflow",
    "services.title": "My work process.",
    "services.body": "I work in simple stages: understand the problem, organize the flow, build a first version, and adjust with feedback until the solution is clear, functional, and ready to use.",
    "services.one.title": "I understand the challenge",
    "services.one.body": "I get to know your situation, your routine, and the problem that really needs to be solved.",
    "services.two.title": "I understand how it all works",
    "services.two.body": "I analyze how the work is done today and identify what could work better.",
    "services.three.title": "I define the first step",
    "services.three.body": "I organize the priorities and decide with you what makes sense to build first.",
    "services.four.title": "I build the first version",
    "services.four.body": "I develop the essentials, connect the main pieces, and deliver something functional for you to test.",
    "services.five.title": "I refine and deliver",
    "services.five.body": "I adjust the experience based on feedback and prepare the system for daily use.",
    "cases.label": "// 03. Projects",
    "cases.title": "Projects designed to work in the real world.",
    "cases.body": "Each project starts from a different challenge, but follows the same idea: understand the problem well and build something that makes sense in everyday use.",
    "cases.all": "View all projects",
    "cases.cta": "Let's talk about your project",
    "cases.one.client": "Project for Silver3",
    "cases.one.title": "Ticket management",
    "cases.one.body": "An IT ticket management platform built to centralize requests, ownership, SLAs, history, and communication.",
    "cases.one.cta": "View case study",
    "cases.two.title": "Tifuns",
    "cases.two.body": "An independent portal project about games, anime, and e-sports, created to explore visual identity, content organization, and a responsive reading experience.",
    "cases.two.meta": "Independent project · In development",
    "cases.two.cta": "Visit project",
    "cases.three.title": "Café Aqua",
    "cases.three.body": "An online store for water purifiers, replacement filters, and accessories, with a custom layout, organized catalog, and responsive navigation.",
    "cases.three.meta": "Online store · Tray",
    "cases.three.cta": "Visit store",
    "ecommerce.label": "// 04. Online stores",
    "ecommerce.title": "Online stores designed for your business.",
    "ecommerce.body": "I develop and customize online stores to showcase your products, make navigation easier, and help your customers shop with confidence.",
    "ecommerce.cta": "Talk about my store on WhatsApp",
    "ecommerce.whatsapp.message": "Hi, Rick! I found your website and would like to talk about an online store.",
    "ecommerce.card.brand": "Visual identity",
    "ecommerce.card.catalog": "Catalog",
    "ecommerce.card.payment": "Payment and shipping",
    "ecommerce.card.devices": "On any screen",
    "ecommerce.list.brand": "Visual customization aligned with your brand.",
    "ecommerce.list.catalog": "Organization of your catalog and product pages.",
    "ecommerce.list.payment": "Configuration of payment and shipping features.",
    "ecommerce.list.devices": "An experience adapted for desktop and mobile.",
    "about.label": "// 05. About",
    "about.title": "Hi, I'm Rickson, a software developer.",
    "about.body": "I create custom web systems to help companies and professionals better organize their processes, centralize information, and reduce manual tasks in their daily work.",
    "about.detail": "I like to understand each client's routine up close before developing any solution. That way, I can turn real problems into simple, functional, and easy-to-use tools.",
    "about.close": "My work is to turn confusing routines into systems people can actually use every day.",
    "contact.label": "// 06. Contact",
    "contact.title": "Ready to bring your idea to life?",
    "contact.body": "If you have a project in mind, a slow process, or a manual routine, I can help turn it into a clear and functional solution.",
    "contact.schedule": "Schedule a conversation",
    "contact.schedule.note": "Choose a 30-minute time slot to talk about your project.",
    "contact.email": "Email me",
    "contact.whatsapp": "Message me on WhatsApp",
    "contact.whatsapp.message": "Hi, Rick! I found your website and would like to talk about a project.",
  },
};

const moodPresets = {
  dark: {
    hero: ["#EEBB46", "#384A55", "#D1A13A", 1],
    method: ["#384A55", "#EEBB46", "#2B383F", 0.86],
    projects: ["#2B383F", "#EEBB46", "#384A55", 0.92],
    ecommerce: ["#EEBB46", "#384A55", "#D1A13A", 0.86],
    about: ["#D1A13A", "#384A55", "#EEBB46", 0.82],
    contact: ["#EEBB46", "#2B383F", "#D1A13A", 1],
  },
  light: {
    hero: ["#2B383F", "#384A55", "#EEBB46", 0.6],
    method: ["#384A55", "#2B383F", "#D1A13A", 0.56],
    projects: ["#2B383F", "#1D2F3B", "#384A55", 0.58],
    ecommerce: ["#384A55", "#D1A13A", "#2B383F", 0.55],
    about: ["#384A55", "#D1A13A", "#2B383F", 0.54],
    contact: ["#1D2F3B", "#384A55", "#EEBB46", 0.6],
  },
};

const sectionEffects = {
  hero: { x: 72, y: 46, angle: 116, gap: 118, spot: 0.21, line: 0.048, opacity: 0.8, scale: 1.04 },
  method: { x: 63, y: 43, angle: 90, gap: 150, spot: 0.16, line: 0.05, opacity: 0.72, scale: 0.98 },
  projects: { x: 60, y: 45, angle: 0, gap: 104, spot: 0.17, line: 0.052, opacity: 0.74, scale: 1.06 },
  ecommerce: { x: 67, y: 48, angle: 45, gap: 118, spot: 0.18, line: 0.048, opacity: 0.73, scale: 1.02 },
  about: { x: 58, y: 50, angle: 90, gap: 132, spot: 0.15, line: 0.045, opacity: 0.68, scale: 0.94 },
  contact: { x: 74, y: 53, angle: 136, gap: 124, spot: 0.19, line: 0.046, opacity: 0.78, scale: 1.08 },
};

const presetColorA = new THREE.Color();
const presetColorB = new THREE.Color();

const scrollState = {
  y: window.scrollY || 0,
  progress: 0,
  heroExit: 0,
  active: "hero",
  fxFrom: "hero",
  fxTo: "hero",
  fxMix: 0,
};

const navigationMotion = {
  active: false,
  frame: 0,
  fromSection: "hero",
  toSection: "hero",
  startY: 0,
  targetY: 0,
  startedAt: 0,
  duration: 0,
  hash: "",
};

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
const viewport = { width: 1, height: 1 };
const dummy = new THREE.Object3D();
const vector = new THREE.Vector3();
const stageTarget = new THREE.Vector3();
const routeCenter = new THREE.Vector3();
const colorA = new THREE.Color();
const colorB = new THREE.Color();
const currentMoodCache = {
  primary: new THREE.Color("#EEBB46"),
  secondary: new THREE.Color("#384A55"),
  tertiary: new THREE.Color("#D1A13A"),
  energy: 1,
  theme: "dark",
};
let lastFxSignature = "";

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: visualQuality === "full",
    powerPreference: "high-performance",
  });
} catch {
  visualQuality = "static";
}

if (!renderer) {
  root.dataset.visualQuality = visualQuality;
  root.classList.add("is-runtime-ready");
  reveals.forEach((element) => element.classList.add("is-visible"));
  setupPreferenceEvents();
  initializePreferences();
  window.addEventListener("portfolio-route-transition", () => {
    runtimeController.abort();
    document.querySelector(".theme-transition-sigil")?.remove();
    root.classList.remove("is-runtime-ready", "is-language-morphing", "is-theme-transitioning");
  }, { once: true, signal: runtimeSignal });
  return;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, visualQuality === "software" ? 0.85 : visualQuality === "balanced" ? 1 : 1.25));
renderer.setClearColor(0x000000, 0);
if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
const motionProfile = {
  particleStep: 1,
  emberStep: 1,
  shardStep: 1,
  particleOpacity: 1,
  emberOpacity: 1,
  shardOpacity: 1,
  trailOpacity: 1,
  ringOpacity: 1,
  sigilOpacity: 1,
  pointer: 1,
  wobble: 1,
  speed: 1,
  scale: 1,
  pixelRatioCap: 1.25,
};

function updateMotionProfile() {
  const compact = window.innerWidth <= 760;
  const next = compact
    ? {
        particleStep: 2,
        emberStep: 3,
        shardStep: 2,
        particleOpacity: 0.72,
        emberOpacity: 0.54,
        shardOpacity: 0.62,
        trailOpacity: 0.56,
        ringOpacity: 0.58,
        sigilOpacity: 0.84,
        pointer: 0.38,
        wobble: 0.58,
        speed: 0.72,
        scale: 0.88,
        pixelRatioCap: 1,
      }
    : {
        particleStep: 1,
        emberStep: 1,
        shardStep: 1,
        particleOpacity: 1,
        emberOpacity: 1,
        shardOpacity: 1,
        trailOpacity: 1,
        ringOpacity: 1,
        sigilOpacity: 1,
        pointer: 1,
        wobble: 1,
        speed: 1,
        scale: 1,
        pixelRatioCap: 1.25,
      };

  if (visualQuality === "software") {
    next.particleStep = Math.max(next.particleStep, 3);
    next.emberStep = Math.max(next.emberStep, 4);
    next.shardStep = Math.max(next.shardStep, 3);
    next.particleOpacity *= 0.68;
    next.emberOpacity *= 0.5;
    next.shardOpacity *= 0.54;
    next.trailOpacity *= 0.44;
    next.ringOpacity *= 0.52;
    next.pointer *= 0.34;
    next.wobble *= 0.48;
    next.speed *= 0.62;
    next.scale *= 0.88;
    next.pixelRatioCap = 0.85;
  } else if (visualQuality === "balanced") {
    next.particleStep = Math.max(next.particleStep, 2);
    next.emberStep = Math.max(next.emberStep, 2);
    next.shardStep = Math.max(next.shardStep, 2);
    next.particleOpacity *= 0.82;
    next.emberOpacity *= 0.72;
    next.shardOpacity *= 0.76;
    next.trailOpacity *= 0.72;
    next.ringOpacity *= 0.78;
    next.pointer *= 0.62;
    next.wobble *= 0.72;
    next.speed *= 0.82;
    next.pixelRatioCap = 1;
  }

  Object.assign(motionProfile, next);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, motionProfile.pixelRatioCap));
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.z = 7.4;

const portalGroup = new THREE.Group();
const sigilGroup = new THREE.Group();
const ringGroup = new THREE.Group();
const trailGroup = new THREE.Group();
const routeMagicGroup = new THREE.Group();
routeMagicGroup.visible = false;
scene.add(ringGroup, portalGroup, trailGroup, sigilGroup, routeMagicGroup);

let particleMesh;
let emberMesh;
let shardMesh;
let sigilMaterials = [];
let sigilOutline;
let routeSigilMaterials = [];
let routeSigilEchoes = [];
let trails = [];
let rings = [];

function seeded(index) {
  const x = Math.sin(index * 91.345 + 12.17) * 43758.5453;
  return x - Math.floor(x);
}

function createGlowTexture() {
  const size = 128;
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = size;
  textureCanvas.height = size;
  const context = textureCanvas.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.18, "rgba(242,238,216,0.72)");
  gradient.addColorStop(0.46, "rgba(126,223,255,0.24)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(textureCanvas);
}

const glowTexture = createGlowTexture();

function createParticleData(count, offset) {
  return Array.from({ length: count }, (_, index) => ({
    angle: seeded(index + offset) * TAU,
    radius: 0.18 + seeded(index + offset + 21) * 0.92,
    lane: Math.floor(seeded(index + offset + 64) * 5),
    row: Math.floor(seeded(index + offset + 109) * 3),
    tone: seeded(index + offset + 183),
    depth: seeded(index + offset + 241),
    seed: seeded(index + offset + 312) * 100,
    speed: 0.15 + seeded(index + offset + 431) * 0.66,
    size: 0.018 + seeded(index + offset + 512) * 0.072,
  }));
}

const compactAtBoot = window.innerWidth <= 760;
const particleBudget = visualQuality === "software"
  ? (compactAtBoot ? [64, 16, 8] : [96, 24, 12])
  : visualQuality === "balanced"
    ? (compactAtBoot ? [96, 24, 12] : [180, 48, 20])
    : (compactAtBoot ? [128, 34, 16] : [320, 96, 40]);
const particleData = createParticleData(particleBudget[0], 4);
const emberData = createParticleData(particleBudget[1], 800);
const shardData = createParticleData(particleBudget[2], 1300);

function createInstancedPlanes(count, opacity, scale = 1) {
  const geometry = new THREE.PlaneGeometry(scale, scale);
  const material = new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  portalGroup.add(mesh);
  return mesh;
}

function createTriangleFillGeometry(width = 2.04, height = 1.82) {
  const shape = new THREE.Shape();
  shape.moveTo(0, height / 2);
  shape.lineTo(-width / 2, -height / 2);
  shape.lineTo(width / 2, -height / 2);
  shape.lineTo(0, height / 2);
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.computeVertexNormals();
  return geometry;
}

function createTriangleLineGeometry(width = 2.04, height = 1.82, z = 0.04, segments = 1) {
  const corners = [[0, height / 2], [-width / 2, -height / 2], [width / 2, -height / 2], [0, height / 2]];
  const vertices = [];
  for (let edge = 0; edge < 3; edge += 1) {
    for (let step = 0; step < segments; step += 1) {
      const progress = step / segments;
      vertices.push(
        lerp(corners[edge][0], corners[edge + 1][0], progress),
        lerp(corners[edge][1], corners[edge + 1][1], progress),
        z,
      );
    }
  }
  vertices.push(0, height / 2, z);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}

function revealLine(geometry, progress) {
  geometry.setDrawRange(0, Math.floor(geometry.attributes.position.count * progress));
}

function buildSigil() {
  const fillMaterial = new THREE.MeshBasicMaterial({
    color: "#111111",
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerMaterial = new THREE.LineBasicMaterial({
    color: "#EEBB46",
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
  });
  const auraMaterial = new THREE.MeshBasicMaterial({
    color: "#D1A13A",
    map: glowTexture,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerEchoMaterial = new THREE.LineBasicMaterial({
    color: "#6EA6B8",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const outerEchoMaterial = new THREE.LineBasicMaterial({
    color: "#EEBB46",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const transmutationMaterial = new THREE.LineBasicMaterial({
    color: "#F7F7F1",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const fill = new THREE.Mesh(createTriangleFillGeometry(), fillMaterial);
  const outer = new THREE.Line(createTriangleLineGeometry(2.04, 1.82, 0.04, 48), outerMaterial);
  sigilOutline = outer.geometry;
  const innerEcho = new THREE.Line(createTriangleLineGeometry(1.38, 1.22, 0.1), innerEchoMaterial);
  const outerEcho = new THREE.Line(createTriangleLineGeometry(2.62, 2.34, -0.04), outerEchoMaterial);
  const transmutationEcho = new THREE.Line(createTriangleLineGeometry(2.04, 1.82, 0.18), transmutationMaterial);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 3.55), auraMaterial);
  aura.position.z = -0.32;

  sigilGroup.add(aura, fill, outer);
  routeMagicGroup.add(outerEcho, innerEcho, transmutationEcho);
  sigilMaterials = [fillMaterial, outerMaterial, auraMaterial];
  routeSigilMaterials = [innerEchoMaterial, outerEchoMaterial, transmutationMaterial];
  routeSigilEchoes = [innerEcho, outerEcho, transmutationEcho];
}

function createCircleLine(radius, segments = 150) {
  const points = [];
  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * TAU;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

function buildRings() {
  const ringCount = visualQuality === "software" ? 3 : visualQuality === "balanced" ? 4 : compactAtBoot ? 5 : 6;
  rings = Array.from({ length: ringCount }, (_, index) => {
    const material = new THREE.LineBasicMaterial({
      color: index % 2 ? "#384A55" : "#EEBB46",
      transparent: true,
      opacity: 0.054 + index * 0.012,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Line(createCircleLine(0.78 + index * 0.31), material);
    ring.userData = {
      baseOpacity: material.opacity,
      speed: 0.022 + index * 0.006,
      eccentricity: 0.55 + index * 0.03,
    };
    ring.scale.y = ring.userData.eccentricity;
    ringGroup.add(ring);
    return ring;
  });
}

function buildTrails() {
  const trailCount = visualQuality === "software" ? 4 : visualQuality === "balanced" ? 7 : compactAtBoot ? 8 : 12;
  trails = Array.from({ length: trailCount }, (_, index) => {
    const radius = 0.9 + seeded(index + 60) * 1.65;
    const arc = 0.18 + seeded(index + 81) * 0.44;
    const start = seeded(index + 102) * TAU;
    const points = [];
    for (let step = 0; step <= 64; step += 1) {
      const t = step / 64;
      const angle = start + arc * TAU * t;
      const lift = Math.sin(t * Math.PI) * (0.16 + seeded(index + 130) * 0.38);
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.64 + lift, 0));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: index % 2 ? "#384A55" : "#EEBB46",
      transparent: true,
      opacity: 0.12 + seeded(index + 180) * 0.18,
      blending: THREE.AdditiveBlending,
    });
    const line = new THREE.Line(geometry, material);
    line.userData = {
      baseOpacity: material.opacity,
      speed: 0.025 + seeded(index + 270) * 0.08,
      offset: seeded(index + 280) * TAU,
    };
    trailGroup.add(line);
    return line;
  });
}

function buildParticles() {
  particleMesh = createInstancedPlanes(particleData.length, 0.82, 1);
  emberMesh = createInstancedPlanes(emberData.length, 0.66, 1.2);
  const shardGeometry = new THREE.TetrahedronGeometry(0.072, 0);
  const shardMaterial = new THREE.MeshBasicMaterial({
    color: "#EEBB46",
    transparent: true,
    opacity: 0.52,
    wireframe: true,
    blending: THREE.AdditiveBlending,
  });
  shardMesh = new THREE.InstancedMesh(shardGeometry, shardMaterial, shardData.length);
  shardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  portalGroup.add(shardMesh);
}

function updateViewport() {
  const distance = camera.position.z;
  viewport.height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance;
  viewport.width = viewport.height * camera.aspect;
}

function screenToWorld(x, y, z = 0, target = stageTarget) {
  vector.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1, 0.5);
  vector.unproject(camera);
  const direction = vector.sub(camera.position).normalize();
  const distance = (z - camera.position.z) / direction.z;
  return target.copy(camera.position).add(direction.multiplyScalar(distance));
}

function updateStageTarget() {
  const rect = stage?.getBoundingClientRect();
  const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.62;
  const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45;
  screenToWorld(clamp(centerX, 0, window.innerWidth), clamp(centerY, 0, window.innerHeight), 0.18, stageTarget);
}

function themeName() {
  return root.dataset.theme === "light" ? "light" : "dark";
}

function getMood() {
  const theme = themeName();
  const fromPreset = moodPresets[theme][scrollState.fxFrom] || moodPresets[theme].hero;
  const toPreset = moodPresets[theme][scrollState.fxTo] || moodPresets[theme].hero;
  const mix = smoothstep(0, 1, scrollState.fxMix);

  currentMoodCache.primary.lerpColors(presetColorA.set(fromPreset[0]), presetColorB.set(toPreset[0]), mix);
  currentMoodCache.secondary.lerpColors(presetColorA.set(fromPreset[1]), presetColorB.set(toPreset[1]), mix);
  currentMoodCache.tertiary.lerpColors(presetColorA.set(fromPreset[2]), presetColorB.set(toPreset[2]), mix);
  currentMoodCache.energy = lerp(fromPreset[3], toPreset[3], mix);
  currentMoodCache.theme = theme;
  return currentMoodCache;
}

function rgbTriplet(color) {
  const toSrgb = (value) => {
    const srgb = value <= 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
    return Math.round(Math.min(Math.max(srgb, 0), 1) * 255);
  };
  return `${toSrgb(color.r)} ${toSrgb(color.g)} ${toSrgb(color.b)}`;
}

function applyThemeBlending(material, theme) {
  const next = theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
  if (material.blending !== next) {
    material.blending = next;
    material.needsUpdate = true;
  }
}
function updateFxVariables(force = false) {
  const from = sectionEffects[scrollState.fxFrom] || sectionEffects.hero;
  const to = sectionEffects[scrollState.fxTo] || sectionEffects.hero;
  const rawT = smoothstep(0, 1, scrollState.fxMix);
  const t = Math.round(rawT * 64) / 64;
  const signature = `${scrollState.fxFrom}:${scrollState.fxTo}:${t}:${themeName()}`;
  if (!force && signature === lastFxSignature) return;
  lastFxSignature = signature;
  const mood = getMood();
  const light = mood.theme === "light";
  const lightSpot = light ? 0.55 : 1;
  const lightLine = light ? 0.78 : 1;
  const lightOpacity = light ? 0.74 : 1;

  root.style.setProperty("--fx-primary", rgbTriplet(mood.primary));
  root.style.setProperty("--fx-secondary", rgbTriplet(mood.secondary));
  root.style.setProperty("--fx-tertiary", rgbTriplet(mood.tertiary));
  root.style.setProperty("--fx-x", `${lerp(from.x, to.x, t).toFixed(2)}%`);
  root.style.setProperty("--fx-y", `${lerp(from.y, to.y, t).toFixed(2)}%`);
  root.style.setProperty("--fx-angle", `${lerp(from.angle, to.angle, t).toFixed(2)}deg`);
  const gap = lerp(from.gap, to.gap, t);
  root.style.setProperty("--fx-gap", `${gap.toFixed(2)}px`);
  root.style.setProperty("--fx-gap2", `${(gap * 2).toFixed(2)}px`);
  root.style.setProperty("--fx-spot", (lerp(from.spot, to.spot, t) * lightSpot).toFixed(4));
  root.style.setProperty("--fx-line", (lerp(from.line, to.line, t) * lightLine).toFixed(4));
  root.style.setProperty("--fx-opacity", (lerp(from.opacity, to.opacity, t) * lightOpacity).toFixed(4));
  root.style.setProperty("--fx-scale", lerp(from.scale, to.scale, t).toFixed(4));
}

const positionHero = { x: 0, y: 0, z: 0 };
const positionSectionA = { x: 0, y: 0, z: 0 };
const positionSectionB = { x: 0, y: 0, z: 0 };

function shapePosition(particle, time, sectionName, intensity = 1, target = positionHero) {
  const halfW = viewport.width * 0.5;
  const halfH = viewport.height * 0.5;
  const angle = particle.angle + time * (0.08 + particle.speed * 0.08) + scrollState.progress * TAU * 0.22;
  const wobble = Math.sin(time * particle.speed * 2.1 * motionProfile.speed + particle.seed) * 0.04 * motionProfile.wobble;
  const heroRadius = 0.36 + particle.radius * 0.54;
  const heroX = Math.cos(angle) * halfW * heroRadius + pointer.x * 0.12 * motionProfile.pointer;
  const heroY = Math.sin(angle) * halfH * heroRadius * 0.86 + pointer.y * 0.08 * motionProfile.pointer;
  const heroZ = (particle.depth - 0.5) * 0.8;

  if (sectionName === "method") {
    const lane = particle.lane / 4;
    target.x = lerp(-halfW * 0.48, halfW * 0.48, lane) + wobble;
    target.y = Math.sin(angle * 1.4) * halfH * 0.38;
    target.z = heroZ * 0.72;
    return target;
  }

  if (sectionName === "projects") {
    const row = particle.row - 1;
    target.x = Math.sin(angle + particle.seed) * halfW * 0.64;
    target.y = row * halfH * 0.24 + wobble;
    target.z = heroZ;
    return target;
  }

  if (sectionName === "ecommerce") {
    const column = (particle.lane - 2) / 2;
    const row = particle.row - 1;
    target.x = column * halfW * 0.55 + Math.sin(angle + particle.seed) * halfW * 0.12;
    target.y = row * halfH * 0.34 + Math.cos(angle * 0.7) * halfH * 0.1 + wobble;
    target.z = heroZ * 0.65 + Math.sin(angle) * 0.12;
    return target;
  }

  if (sectionName === "about") {
    const step = particle.lane / 4;
    target.x = lerp(-halfW * 0.62, halfW * 0.62, step);
    target.y = Math.sin(angle * 2.2) * halfH * 0.16 + wobble;
    target.z = heroZ * 0.5;
    return target;
  }

  if (sectionName === "contact") {
    const localRadius = 0.14 + particle.radius * 0.35;
    target.x = Math.cos(angle) * halfW * localRadius + halfW * 0.12;
    target.y = Math.sin(angle * 1.2) * halfH * localRadius + wobble;
    target.z = heroZ * 0.34;
    return target;
  }

  target.x = heroX * intensity;
  target.y = heroY * intensity;
  target.z = heroZ;
  return target;
}

function hideInstance(mesh, index) {
  dummy.position.set(0, 0, 0);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.setScalar(0);
  dummy.updateMatrix();
  mesh.setMatrixAt(index, dummy.matrix);
}

function updateInstanced(mesh, data, time, sizeBoost = 1) {
  const mood = getMood();
  const fragment = smoothstep(0.05, 0.82, scrollState.heroExit);
  const themeOpacity = mood.theme === "light" ? 0.44 : 1.02;
  const densityStep = mesh === particleMesh ? motionProfile.particleStep : motionProfile.emberStep;
  const opacityFactor = mesh === particleMesh ? motionProfile.particleOpacity : motionProfile.emberOpacity;

  data.forEach((particle, index) => {
    if (densityStep > 1 && index % densityStep !== 0) {
      hideInstance(mesh, index);
      return;
    }

    const hero = shapePosition(particle, time, "hero", 1.1, positionHero);
    const sectionA = shapePosition(particle, time, scrollState.fxFrom, mood.energy, positionSectionA);
    const sectionB = shapePosition(particle, time, scrollState.fxTo, mood.energy, positionSectionB);
    const sectionMix = smoothstep(0, 1, scrollState.fxMix);
    const toX = lerp(sectionA.x, sectionB.x, sectionMix);
    const toY = lerp(sectionA.y, sectionB.y, sectionMix);
    const toZ = lerp(sectionA.z, sectionB.z, sectionMix);
    const twinkle = 0.54 + Math.sin(time * 3 + particle.seed) * 0.34 + Math.sin(time * 0.9 + particle.seed * 0.37) * 0.12;
    const scale = particle.size * sizeBoost * motionProfile.scale * (0.78 + twinkle * 0.96) * (mood.theme === "light" ? 0.78 : 1.16);

    dummy.position.set(
      lerp(hero.x, toX, fragment),
      lerp(hero.y, toY, fragment),
      lerp(hero.z, toZ, fragment) + Math.sin(time * (0.24 + particle.speed * 0.08) * motionProfile.speed + particle.seed) * 0.035 * motionProfile.wobble,
    );
    dummy.rotation.z = particle.angle + time * 0.16 * motionProfile.speed;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);

    colorA.lerpColors(mood.primary, mood.secondary, particle.tone);
    colorB.lerpColors(colorA, mood.tertiary, twinkle * 0.28);
    mesh.setColorAt(index, colorB);
  });

  applyThemeBlending(mesh.material, mood.theme);
  mesh.material.opacity = (mesh === particleMesh ? 0.86 * themeOpacity : 0.68 * themeOpacity) * opacityFactor * smoothstep(0.3, 0.95, introProgress);
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function updateShards(time) {
  const mood = getMood();
  const fragment = smoothstep(0.12, 0.72, scrollState.heroExit);

  shardData.forEach((particle, index) => {
    if (motionProfile.shardStep > 1 && index % motionProfile.shardStep !== 0) {
      hideInstance(shardMesh, index);
      return;
    }

    const hero = shapePosition(particle, time, "hero", 0.58, positionHero);
    const sectionA = shapePosition(particle, time, scrollState.fxFrom, 0.9, positionSectionA);
    const sectionB = shapePosition(particle, time, scrollState.fxTo, 0.9, positionSectionB);
    const sectionMix = smoothstep(0, 1, scrollState.fxMix);
    const toX = lerp(sectionA.x, sectionB.x, sectionMix);
    const toY = lerp(sectionA.y, sectionB.y, sectionMix);
    const toZ = lerp(sectionA.z, sectionB.z, sectionMix);
    dummy.position.set(
      lerp(hero.x, toX, fragment),
      lerp(hero.y, toY, fragment),
      lerp(hero.z, toZ, fragment) + 0.08,
    );
    dummy.rotation.set(
      time * (0.2 + particle.speed) * motionProfile.speed + particle.seed,
      time * 0.44 * motionProfile.speed + particle.angle,
      time * 0.32 * motionProfile.speed + particle.seed * 0.2,
    );
    dummy.scale.setScalar((0.34 + particle.size * 4.6 + fragment * 0.16) * motionProfile.scale);
    dummy.updateMatrix();
    shardMesh.setMatrixAt(index, dummy.matrix);
  });

  shardMesh.material.color.copy(mood.primary);
  applyThemeBlending(shardMesh.material, mood.theme);
  shardMesh.material.opacity = lerp(mood.theme === "light" ? 0.07 : 0.16, mood.theme === "light" ? 0.22 : 0.42, fragment) * motionProfile.shardOpacity * smoothstep(0.4, 1, introProgress);
  shardMesh.instanceMatrix.needsUpdate = true;
}

function updateTrails(time) {
  const mood = getMood();
  const fragment = smoothstep(0.02, 0.9, scrollState.heroExit);
  trailGroup.rotation.z = time * 0.018 * motionProfile.speed + pointer.x * 0.024 * motionProfile.pointer;
  trailGroup.rotation.x = pointer.y * 0.035 * motionProfile.pointer;
  trailGroup.scale.setScalar(lerp(0.82, 1.08, fragment));

  trails.forEach((trail, index) => {
    revealLine(trail.geometry, smoothstep(0.12 + index * 0.025, 0.7 + index * 0.025, introProgress));
    trail.rotation.z = time * trail.userData.speed * motionProfile.speed + trail.userData.offset;
    trail.rotation.y = Math.sin(time * 0.13 * motionProfile.speed + index) * 0.15 * motionProfile.wobble;
    applyThemeBlending(trail.material, mood.theme);
    trail.material.opacity = trail.userData.baseOpacity * (0.84 + fragment * 1.02) * (mood.theme === "light" ? 1.12 : 1.04) * motionProfile.trailOpacity;
    trail.material.color.copy(index % 3 === 0 ? mood.primary : index % 3 === 1 ? mood.secondary : mood.tertiary);
  });
}

function updateRings(time) {
  const mood = getMood();
  const fragment = smoothstep(0.02, 0.88, scrollState.heroExit);
  ringGroup.rotation.z = time * 0.035 * motionProfile.speed + scrollState.progress * TAU * 0.15;
  ringGroup.rotation.x = pointer.y * 0.045 * motionProfile.pointer;
  ringGroup.rotation.y = pointer.x * 0.06 * motionProfile.pointer;
  ringGroup.scale.setScalar(lerp(0.92, 1.18, fragment) * lerp(0.82, 1, smoothstep(0, 0.85, introProgress)));

  rings.forEach((ring, index) => {
    revealLine(ring.geometry, smoothstep(index * 0.055, 0.62 + index * 0.055, introProgress));
    ring.rotation.z = time * ring.userData.speed * motionProfile.speed * (index % 2 ? -1 : 1);
    ring.rotation.x = Math.sin(time * 0.15 * motionProfile.speed + index) * 0.08 * motionProfile.wobble;
    applyThemeBlending(ring.material, mood.theme);
    ring.material.opacity = ring.userData.baseOpacity * (mood.theme === "light" ? 1.62 : 1.12) * (0.7 + fragment * 0.98) * motionProfile.ringOpacity;
    ring.material.color.copy(index % 3 === 0 ? mood.primary : index % 3 === 1 ? mood.secondary : mood.tertiary);
  });
}

function updateSigil(time, now) {
  const exit = smoothstep(0.08, 0.78, scrollState.heroExit);
  const mood = getMood();
  const baseSigilScale = lerp(0.88, 0.42, exit);
  const baseRingScale = lerp(0.92, 1.18, smoothstep(0.02, 0.88, scrollState.heroExit));
  const baseTrailScale = lerp(0.82, 1.08, smoothstep(0.02, 0.9, scrollState.heroExit));

  sigilGroup.position.lerp(stageTarget, 0.1);
  ringGroup.position.lerp(stageTarget, 0.08);
  trailGroup.position.lerp(stageTarget, 0.06);
  const baseSigilRotationX = pointer.y * 0.1 * motionProfile.pointer + Math.sin(time * 0.32 * motionProfile.speed) * 0.032 * motionProfile.wobble;
  const baseSigilRotationY = pointer.x * 0.12 * motionProfile.pointer + Math.sin(time * 0.19 * motionProfile.speed) * 0.08 * motionProfile.wobble;
  const baseSigilRotationZ = Math.sin(time * 0.22 * motionProfile.speed) * 0.04 * motionProfile.wobble + exit * 0.36;
  sigilGroup.rotation.x = baseSigilRotationX;
  sigilGroup.rotation.y = baseSigilRotationY;
  sigilGroup.rotation.z = baseSigilRotationZ;
  sigilGroup.scale.setScalar(baseSigilScale);

  sigilMaterials.forEach((material) => applyThemeBlending(material, mood.theme));
  sigilMaterials[0].color.set(mood.theme === "light" ? "#ffffff" : "#070707");
  sigilMaterials[0].opacity = (mood.theme === "light" ? 0.04 : 0.24) * lerp(1, 0.08, exit) * motionProfile.sigilOpacity * smoothstep(0.25, 0.8, introProgress);
  sigilMaterials[1].color.copy(mood.primary);
  sigilMaterials[1].opacity = (mood.theme === "light" ? 0.95 : 0.88) * lerp(1, 0.08, exit) * motionProfile.sigilOpacity;
  sigilMaterials[2].color.copy(mood.tertiary);
  sigilMaterials[2].opacity = (mood.theme === "light" ? 0.1 : 0.14) * lerp(1, 0.1, exit) * motionProfile.sigilOpacity * smoothstep(0.05, 0.75, introProgress);
  revealLine(sigilOutline, smoothstep(0.08, 0.64, introProgress));
  routeSigilMaterials.forEach((material) => {
    applyThemeBlending(material, mood.theme);
    material.opacity = 0;
  });
  routeSigilEchoes.forEach((echo) => {
    echo.position.z = 0;
    echo.rotation.set(0, 0, 0);
    echo.scale.setScalar(1);
  });

  const routeActive = routeMotion.phase === "leaving" || routeMotion.phase === "arriving";
  portalGroup.visible = !routeActive;
  routeMagicGroup.visible = routeActive;
  if (!routeActive) return;

  const duration = routeDurations[routeMotion.phase];
  const rawProgress = clamp((now - routeMotion.startedAt) / duration);
  const focus = routeMotion.phase === "leaving"
    ? smoothstep(0.14, 0.76, rawProgress)
    : 1 - smoothstep(0.18, 0.9, rawProgress);
  const wake = routeMotion.phase === "leaving"
    ? smoothstep(0.015, 0.24, rawProgress)
    : 1 - smoothstep(0.72, 0.98, rawProgress);
  const evolution = routeMotion.phase === "leaving"
    ? smoothstep(0.2, 0.84, rawProgress)
    : 1 - smoothstep(0.1, 0.78, rawProgress);
  const flourishProgress = smoothstep(0.08, 0.92, rawProgress);
  const flourish = Math.sin(flourishProgress * Math.PI);
  const waveProgress = smoothstep(0.06, 0.86, rawProgress);
  const transmutationPulse = Math.sin(waveProgress * Math.PI);
  screenToWorld(window.innerWidth * 0.5, window.innerHeight * 0.5, 0.18, routeCenter);

  [sigilGroup, ringGroup, trailGroup, routeMagicGroup].forEach((group) => {
    group.position.x = lerp(stageTarget.x, routeCenter.x, focus);
    group.position.y = lerp(stageTarget.y, routeCenter.y, focus);
    group.position.z = lerp(stageTarget.z, routeCenter.z + 1.45, focus);
  });

  const sigilBoost = lerp(1, 2.42, focus);
  const ringBoost = lerp(1, 0.38, evolution);
  const trailBoost = lerp(1, 0.18, evolution);
  sigilGroup.scale.setScalar(baseSigilScale * sigilBoost);
  routeMagicGroup.scale.setScalar(baseSigilScale * sigilBoost);
  ringGroup.scale.setScalar(baseRingScale * ringBoost);
  trailGroup.scale.setScalar(baseTrailScale * trailBoost);
  sigilGroup.rotation.set(baseSigilRotationX, baseSigilRotationY, baseSigilRotationZ);
  routeMagicGroup.rotation.set(0, 0, 0);

  routeSigilMaterials[0].color.copy(mood.secondary);
  routeSigilMaterials[1].color.copy(mood.primary);
  routeSigilMaterials[2].color.copy(mood.tertiary);
  routeSigilMaterials[0].opacity = 0.78 * evolution * motionProfile.sigilOpacity;
  routeSigilMaterials[1].opacity = 0.5 * evolution * motionProfile.sigilOpacity;
  routeSigilMaterials[2].opacity = 0.7 * transmutationPulse * motionProfile.sigilOpacity;
  routeSigilEchoes[0].position.z = evolution * 0.18 + flourish * 0.12;
  routeSigilEchoes[0].scale.setScalar(lerp(0.58, 1, evolution) + flourish * 0.055);
  routeSigilEchoes[1].position.z = -evolution * 0.16 - flourish * 0.08;
  routeSigilEchoes[1].scale.setScalar(lerp(1.28, 1, evolution));
  routeSigilEchoes[2].position.z = transmutationPulse * 0.28;
  routeSigilEchoes[2].scale.setScalar(lerp(0.68, 1.52, waveProgress));
  const ringFragment = smoothstep(0.02, 0.88, scrollState.heroExit);
  const trailFragment = smoothstep(0.02, 0.9, scrollState.heroExit);
  const orbitalDissolve = smoothstep(0.08, 0.72, evolution);
  const sourceDissolve = 1 - smoothstep(0.06, 0.58, evolution);
  rings.forEach((ring) => {
    const baseOpacity = ring.userData.baseOpacity
      * (mood.theme === "light" ? 1.62 : 1.12)
      * (0.7 + ringFragment * 0.98)
      * motionProfile.ringOpacity;
    ring.material.opacity = baseOpacity * lerp(1, 2.35, wake) * lerp(1, 0.08, orbitalDissolve);
  });
  trails.forEach((trail) => {
    const baseOpacity = trail.userData.baseOpacity
      * (0.84 + trailFragment * 1.02)
      * (mood.theme === "light" ? 1.12 : 1.04)
      * motionProfile.trailOpacity;
    trail.material.opacity = baseOpacity * lerp(1, 1.75, wake) * lerp(1, 0, smoothstep(0.05, 0.58, evolution));
  });
  sigilMaterials[0].opacity = lerp(sigilMaterials[0].opacity, mood.theme === "light" ? 0.06 : 0.13, wake) * sourceDissolve;
  sigilMaterials[1].opacity = lerp(sigilMaterials[1].opacity, 0.96, wake) * sourceDissolve;
  sigilMaterials[2].opacity = lerp(sigilMaterials[2].opacity, 0.08 + transmutationPulse * 0.13, wake);
}

function updateActiveSection() {
  const centers = sectionNodes.map((section) => {
    const rect = section.getBoundingClientRect();
    return {
      id: section.dataset.section,
      center: rect.top + scrollState.y + rect.height * 0.48,
    };
  });

  const scrollCenter = scrollState.y + window.innerHeight * 0.5;
  let from = centers[0] || { id: "hero", center: 0 };
  let to = from;
  let rawMix = 0;

  if (centers.length > 1) {
    if (scrollCenter <= centers[0].center) {
      from = centers[0];
      to = centers[1];
      rawMix = 0;
    } else if (scrollCenter >= centers[centers.length - 1].center) {
      from = centers[centers.length - 1];
      to = from;
      rawMix = 0;
    } else {
      for (let index = 0; index < centers.length - 1; index += 1) {
        const current = centers[index];
        const next = centers[index + 1];
        if (scrollCenter >= current.center && scrollCenter <= next.center) {
          from = current;
          to = next;
          rawMix = clamp((scrollCenter - current.center) / Math.max(next.center - current.center, 1));
          break;
        }
      }
    }
  }

  const mix = smoothstep(0.08, 0.92, rawMix);
  const active = mix < 0.5 ? from.id : to.id;

  const previousActive = scrollState.active;
  scrollState.fxFrom = from.id;
  scrollState.fxTo = to.id;
  scrollState.fxMix = mix;
  scrollState.active = active;
  if (root.dataset.section !== active) root.dataset.section = active;
  updateFxVariables();

  if (previousActive !== active) updateChapterLinks(active);
}

function updateChapterLinks(activeSection) {
  chapterLinks.forEach((link) => {
    const isActive = link.dataset.sectionTarget === activeSection;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function forceSectionState(sectionId) {
  if (!sectionId || !sectionEffects[sectionId]) return;
  scrollState.active = sectionId;
  scrollState.fxFrom = sectionId;
  scrollState.fxTo = sectionId;
  scrollState.fxMix = 0;
  root.dataset.section = sectionId;
  updateFxVariables();
  updateChapterLinks(sectionId);
}

function getCurrentSectionId() {
  return scrollState.active || root.dataset.section || "hero";
}

function setDirectedSectionState(fromSection, toSection, mix) {
  const target = toSection || fromSection || "hero";
  if (!sectionEffects[target]) return;

  scrollState.active = target;
  scrollState.fxFrom = sectionEffects[fromSection] ? fromSection : target;
  scrollState.fxTo = target;
  scrollState.fxMix = clamp(mix);
  root.dataset.section = target;
  updateFxVariables();
  updateChapterLinks(target);
}

function stopNavigationMotion({ sync = true } = {}) {
  if (navigationMotion.frame) {
    cancelAnimationFrame(navigationMotion.frame);
  }

  navigationMotion.active = false;
  navigationMotion.frame = 0;
  root.classList.remove("is-section-travelling");

  if (sync) updateScroll();
}

const easeInOutCubic = (value) => {
  const x = clamp(value);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

function jumpToAnchor(hash) {
  if (!hash || hash === "#") return false;
  const target = document.querySelector(hash);
  if (!target) return false;

  const targetSection = target.matches("[data-section]") ? target : target.closest("[data-section]");
  const sectionId = targetSection?.dataset.section || target.id;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
  const scrollMargin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
  const top = clamp(target.getBoundingClientRect().top + window.scrollY - scrollMargin, 0, maxScroll);
  const startY = window.scrollY || 0;
  const distance = Math.abs(top - startY);

  stopNavigationMotion({ sync: false });

  if (distance < 4) {
    forceSectionState(sectionId);
    if (window.location.hash !== hash) history.pushState(null, "", hash);
    return true;
  }

  navigationMotion.active = true;
  navigationMotion.fromSection = getCurrentSectionId();
  navigationMotion.toSection = sectionId;
  navigationMotion.startY = startY;
  navigationMotion.targetY = top;
  navigationMotion.startedAt = performance.now();
  navigationMotion.duration = clamp(520 + distance * 0.18, 680, 1150);
  navigationMotion.hash = hash;
  root.classList.add("is-section-travelling");
  setDirectedSectionState(navigationMotion.fromSection, navigationMotion.toSection, 0);

  const step = (now) => {
    const rawProgress = clamp((now - navigationMotion.startedAt) / navigationMotion.duration);
    const easedProgress = easeInOutCubic(rawProgress);

    window.scrollTo({
      top: lerp(navigationMotion.startY, navigationMotion.targetY, easedProgress),
      left: 0,
      behavior: "auto",
    });
    setDirectedSectionState(
      navigationMotion.fromSection,
      navigationMotion.toSection,
      smoothstep(0, 1, rawProgress),
    );

    if (rawProgress < 1) {
      navigationMotion.frame = requestAnimationFrame(step);
      return;
    }

    navigationMotion.active = false;
    navigationMotion.frame = 0;
    root.classList.remove("is-section-travelling");
    window.scrollTo({ top: navigationMotion.targetY, left: 0, behavior: "auto" });
    forceSectionState(navigationMotion.toSection);
    if (window.location.hash !== navigationMotion.hash) history.pushState(null, "", navigationMotion.hash);
    requestAnimationFrame(updateScroll);
  };

  navigationMotion.frame = requestAnimationFrame(step);

  return true;
}
function updateScroll() {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  scrollState.y = window.scrollY || 0;
  scrollState.progress = clamp(scrollState.y / maxScroll);
  scrollState.heroExit = clamp(scrollState.y / Math.max(window.innerHeight * 0.92, 1));
  updateStageTarget();
  if (!navigationMotion.active) updateActiveSection();
}

function scrambleLanguageLabel(targetText) {
  if (!languageToggle || !languageLabel) return;

  const token = ++languageScrambleToken;
  const duration = 820;
  const startedAt = performance.now();
  languageToggle.classList.add("is-scrambling");

  const tick = (now) => {
    if (token !== languageScrambleToken) return;
    const progress = clamp((now - startedAt) / duration);
    const reveal = Math.floor(progress * (targetText.length + 1));
    languageLabel.textContent = targetText
      .split("")
      .map((letter, index) => {
        if (index < reveal) return letter;
        const glyphIndex = Math.floor((now * 0.028 + index * 9 + token * 7) % languageGlyphs.length);
        return languageGlyphs[glyphIndex];
      })
      .join("");

    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }

    languageLabel.textContent = targetText;
    languageToggle.classList.remove("is-scrambling");
  };

  requestAnimationFrame(tick);
}

function updateLanguageControl(lang, animate = false) {
  if (!languageToggle || !languageLabel) return;

  const nextLang = lang === "en" ? "pt" : "en";
  const targetText = lang.toUpperCase();
  languageToggle.dataset.activeLang = lang;
  languageToggle.dataset.nextLang = nextLang;
  languageToggle.setAttribute("aria-label", lang === "en" ? "Switch language to Portuguese" : "Trocar idioma para inglês");

  if (animate) {
    scrambleLanguageLabel(targetText);
  } else {
    languageScrambleToken += 1;
    languageLabel.textContent = targetText;
    languageToggle.classList.remove("is-scrambling");
  }
}

function unlockTextMorphBox(element) {
  const lock = element.__textMorphLock;
  if (!lock) return;
  element.style.display = lock.display;
  element.style.width = lock.width;
  element.style.minWidth = lock.minWidth;
  element.style.minHeight = lock.minHeight;
  element.__textMorphLock = null;
}

function prepareTextMorphs(elements, dictionary, token) {
  const morphs = elements.flatMap((element, index) => {
    const targetText = dictionary[element.dataset.i18n];
    if (typeof targetText !== "string") return [];

    const sourceText = element.textContent || "";
    if (sourceText === targetText) return [];

    const computed = getComputedStyle(element);
    return [{
      element,
      index,
      sourceText,
      targetText,
      sourceRect: element.getBoundingClientRect(),
      targetRect: null,
      display: computed.display,
      shouldLockWidth:
        computed.display === "inline" ||
        computed.display === "inline-block" ||
        Boolean(element.closest(".header-cta, .button, .inline-action, .contact-line, .scroll-cue, .rail-nav")),
      previousStyles: {
        display: element.style.display,
        width: element.style.width,
        minWidth: element.style.minWidth,
        minHeight: element.style.minHeight,
      },
      token,
      lastText: sourceText,
    }];
  });

  // Measure the target language in one layout pass instead of forcing a new
  // layout for every individual text node.
  morphs.forEach(({ element, targetText }) => {
    element.textContent = targetText;
  });
  morphs.forEach((morph) => {
    morph.targetRect = morph.element.getBoundingClientRect();
  });

  const startedAt = performance.now();
  morphs.forEach((morph) => {
    const {
      element,
      index,
      sourceText,
      targetText,
      sourceRect,
      targetRect,
      display,
      shouldLockWidth,
      previousStyles,
    } = morph;
    element.textContent = sourceText;
    element.__textMorphLock = previousStyles;

    const width = Math.ceil(Math.max(sourceRect.width, targetRect.width));
    const height = Math.ceil(Math.max(sourceRect.height, targetRect.height));
    if (shouldLockWidth && width > 0) {
      if (display === "inline") element.style.display = "inline-block";
      element.style.width = `${width}px`;
    }
    if (height > 0) element.style.minHeight = `${height}px`;

    morph.originalLength = sourceText.length;
    morph.targetLength = targetText.length;
    morph.maxLength = Math.max(sourceText.length, targetText.length, 1);
    morph.duration = Math.min(1180, 760 + targetText.length * 6);
    morph.delay = element.closest(".side-rail, .topbar") ? index * 14 : Math.min(260, index * 24);
    morph.startedAt = startedAt + morph.delay;
    element.classList.add("is-text-morphing");
  });

  return morphs;
}

function scrambledTextAt(morph, now, progress) {
  const lengthProgress = smoothstep(0.12, 0.84, progress);
  const visibleLength = Math.max(1, Math.round(lerp(
    morph.originalLength || morph.targetLength,
    morph.targetLength,
    lengthProgress,
  )));
  const band = Math.max(3, Math.round(morph.maxLength * 0.2));
  const wave = progress * (morph.maxLength + band * 1.1);
  const glyphStart = wave - band;
  const glyphEnd = wave;
  const isScrambling = progress > 0.035;
  const glyphAt = (index) => {
    const glyphIndex = Math.floor(
      (now * 0.024 + index * 13 + morph.token * 3 + morph.sourceText.length) % languageGlyphs.length,
    );
    return languageGlyphs[glyphIndex];
  };

  return Array.from({ length: visibleLength }, (_, index) => {
    const targetCharacter = morph.targetText[index] || "";
    const originalCharacter = morph.sourceText[index] || "";
    const characterForSpacing = targetCharacter || originalCharacter;
    const isResolved = progress > 0.98 || index < glyphStart;
    const isInWave = index <= glyphEnd;

    if (!isScrambling && originalCharacter) return originalCharacter;
    if (!targetCharacter) {
      if (isResolved) return "";
      return isInWave ? glyphAt(index) : originalCharacter;
    }
    if (/\s/.test(characterForSpacing)) return isResolved ? targetCharacter : " ";
    if (/[.,:;!?()·]/.test(characterForSpacing)) return isResolved ? targetCharacter : glyphAt(index);
    if (isResolved) return targetCharacter;
    return isInWave ? glyphAt(index) : originalCharacter || glyphAt(index);
  }).join("");
}

function runTextScramble(morphs, token) {
  const tick = (now) => {
    if (token !== textScrambleToken) return;
    let hasPendingMorph = false;

    morphs.forEach((morph) => {
      const progress = clamp((now - morph.startedAt) / morph.duration);
      if (progress <= 0) {
        hasPendingMorph = true;
        return;
      }

      if (progress >= 1) {
        if (morph.lastText !== morph.targetText) {
          morph.element.textContent = morph.targetText;
          morph.lastText = morph.targetText;
        }
        morph.element.classList.remove("is-text-morphing");
        return;
      }

      hasPendingMorph = true;
      const nextText = scrambledTextAt(morph, now, progress);
      if (nextText !== morph.lastText) {
        morph.element.textContent = nextText;
        morph.lastText = nextText;
      }
    });

    if (hasPendingMorph) {
      textScrambleFrame = requestAnimationFrame(tick);
      return;
    }

    textScrambleFrame = 0;
    root.classList.remove("is-language-morphing");
    textScrambleUnlockTimer = window.setTimeout(() => {
      morphs.forEach(({ element }) => unlockTextMorphBox(element));
      textScrambleUnlockTimer = 0;
    }, 180);
  };

  textScrambleFrame = requestAnimationFrame(tick);
}

function applyLanguageText(dictionary, animate = false) {
  const elements = [...document.querySelectorAll("[data-i18n]")];
  const shouldAnimate = animate;

  textScrambleToken += 1;
  cancelAnimationFrame(textScrambleFrame);
  window.clearTimeout(textScrambleUnlockTimer);
  textScrambleFrame = 0;
  textScrambleUnlockTimer = 0;
  elements.forEach((element) => {
    element.classList.remove("is-text-morphing");
    unlockTextMorphBox(element);
  });

  if (!shouldAnimate) {
    root.classList.remove("is-language-morphing");
    elements.forEach((element) => {
      const value = dictionary[element.dataset.i18n];
      if (value) element.textContent = value;
    });
    return;
  }

  const token = textScrambleToken;
  root.classList.add("is-language-morphing");
  const morphs = prepareTextMorphs(elements, dictionary, token);
  if (morphs.length === 0) {
    root.classList.remove("is-language-morphing");
    return;
  }
  runTextScramble(morphs, token);
}

function setLanguage(lang, options = {}) {
  const dictionary = copy[lang] || copy.pt;
  root.lang = lang === "en" ? "en" : "pt-BR";
  document.querySelectorAll("[data-whatsapp-contact]").forEach((link) => {
    link.href = `https://wa.me/552139551042?text=${encodeURIComponent(dictionary["contact.whatsapp.message"])}`;
  });
  document.querySelectorAll("[data-ecommerce-whatsapp]").forEach((link) => {
    link.href = `https://wa.me/552139551042?text=${encodeURIComponent(dictionary["ecommerce.whatsapp.message"])}`;
  });
  applyLanguageText(dictionary, options.scramble);
  updateLanguageControl(lang, options.scramble);
  writePreference("rickson-portfolio-lang", lang);
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.dataset.theme = theme;
    themeToggle.setAttribute("aria-checked", String(theme === "light"));
    themeToggle.setAttribute("aria-label", theme === "light" ? "Usar tema escuro" : "Usar tema claro");
  }
  writePreference("rickson-portfolio-theme", theme);
  if (renderer) updateFxVariables(true);
}

function playThemeTransitionSigil(originX, originY, theme) {
  document.querySelector(".theme-transition-sigil")?.remove();
  const sigil = document.createElement("span");
  sigil.className = "theme-transition-sigil";
  sigil.dataset.theme = theme;
  sigil.setAttribute("aria-hidden", "true");
  sigil.style.setProperty("--theme-transition-x", `${originX}px`);
  sigil.style.setProperty("--theme-transition-y", `${originY}px`);
  document.body.append(sigil);
  sigil.addEventListener("animationend", () => sigil.remove(), { once: true });
}

function setTheme(theme, options = {}) {
  const shouldAnimate = options.animate
    && root.dataset.theme !== theme;

  if (!shouldAnimate) {
    applyTheme(theme);
    return;
  }

  const toggleBounds = themeToggle?.getBoundingClientRect();
  const originX = toggleBounds ? toggleBounds.left + toggleBounds.width / 2 : window.innerWidth / 2;
  const originY = toggleBounds ? toggleBounds.top + toggleBounds.height / 2 : window.innerHeight / 2;

  if (typeof document.startViewTransition !== "function") {
    window.clearTimeout(themeTransitionTimer);
    playThemeTransitionSigil(originX, originY, theme);
    root.classList.add("is-theme-transitioning");
    requestAnimationFrame(() => {
      applyTheme(theme);
      themeTransitionTimer = window.setTimeout(() => {
        root.classList.remove("is-theme-transitioning");
        themeTransitionTimer = 0;
      }, 820);
    });
    return;
  }

  const revealRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY),
  );

  root.style.setProperty("--theme-transition-x", `${originX}px`);
  root.style.setProperty("--theme-transition-y", `${originY}px`);
  root.style.setProperty("--theme-transition-radius", `${revealRadius}px`);

  const clearTransitionProperties = () => {
    root.style.removeProperty("--theme-transition-x");
    root.style.removeProperty("--theme-transition-y");
    root.style.removeProperty("--theme-transition-radius");
  };

  try {
    const transition = document.startViewTransition(() => applyTheme(theme));
    transition.finished.then(clearTransitionProperties, clearTransitionProperties);
  } catch {
    clearTransitionProperties();
    applyTheme(theme);
  }
}

function setupRevealObserver() {
  if (!("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver?.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -12% 0px" },
  );

  reveals.forEach((element) => revealObserver.observe(element));
}

function setupMagneticMotion() {
  magneticItems.forEach((item) => {
    item.addEventListener("pointermove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      item.style.transform = `translate(${x * 8}px, ${y * 6}px)`;
    }, { signal: runtimeSignal });
    item.addEventListener("pointerleave", () => {
      item.style.transform = "";
    }, { signal: runtimeSignal });
  });
}

function scheduleScrollUpdate() {
  if (scrollUpdateFrame || disposed) return;
  scrollUpdateFrame = requestAnimationFrame(() => {
    scrollUpdateFrame = 0;
    updateScroll();
  });
}

function scheduleResize() {
  if (resizeFrame || disposed) return;
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = 0;
    resize();
  });
}

function handleRouteTransition(event) {
  introProgress = 1;
  delete root.dataset.homeIntro;
  const detail = event.detail || {};
  routeMotion.phase = detail.phase || root.dataset.routeTransitionPhase || "idle";
  routeMotion.direction = detail.direction || root.dataset.routeTransitionDirection || "forward";
  routeMotion.startedAt = Number(detail.startedAt || root.dataset.routeTransitionStartedAt) || performance.now();
  if (visualsPaused && !document.hidden) resumeVisuals();
}

function finishRouteTransition() {
  routeMotion.phase = "idle";
  routeMotion.startedAt = performance.now();
}

function pauseVisuals() {
  visualsPaused = true;
  cancelAnimationFrame(animationFrame);
  window.clearTimeout(themeTransitionTimer);
  document.querySelector(".theme-transition-sigil")?.remove();
  root.classList.remove("is-theme-transitioning");
  animationFrame = 0;
  themeTransitionTimer = 0;
}

function resumeVisuals() {
  if (disposed || !visualsPaused || document.hidden) return;
  visualsPaused = false;
  lastAnimationFrame = 0;
  animationFrame = requestAnimationFrame(animate);
}

function handleVisibilityChange() {
  if (document.hidden) pauseVisuals();
  else resumeVisuals();
}

function setupPreferenceEvents() {
  languageToggle?.addEventListener("click", () => {
    setLanguage(languageToggle.dataset.activeLang === "en" ? "pt" : "en", { scramble: true });
  }, { signal: runtimeSignal });

  themeToggle?.addEventListener("click", () => {
    setTheme(root.dataset.theme === "light" ? "dark" : "light", { animate: true });
  }, { signal: runtimeSignal });
}

function setupEvents() {
  setupPreferenceEvents();
  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true, signal: runtimeSignal });
  window.addEventListener("resize", scheduleResize, { passive: true, signal: runtimeSignal });
  window.addEventListener("wheel", () => {
    if (navigationMotion.active) stopNavigationMotion();
  }, { passive: true, signal: runtimeSignal });
  window.addEventListener("touchstart", () => {
    if (navigationMotion.active) stopNavigationMotion();
  }, { passive: true, signal: runtimeSignal });
  window.addEventListener("keydown", (event) => {
    const scrollKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];
    if (navigationMotion.active && scrollKeys.includes(event.key)) stopNavigationMotion();
  }, { signal: runtimeSignal });
  window.addEventListener("pointermove", (event) => {
    pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = -(event.clientY / window.innerHeight - 0.5) * 2;
  }, { signal: runtimeSignal });
  document.addEventListener("visibilitychange", handleVisibilityChange, { signal: runtimeSignal });
  window.addEventListener("portfolio-visuals-pause", pauseVisuals, { signal: runtimeSignal });
  window.addEventListener("portfolio-visuals-resume", resumeVisuals, { signal: runtimeSignal });
  window.addEventListener("portfolio-route-transition", handleRouteTransition, { signal: runtimeSignal });
  window.addEventListener("portfolio-route-transition-end", finishRouteTransition, { signal: runtimeSignal });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.getAttribute("href");
      if (jumpToAnchor(hash)) event.preventDefault();
    }, { signal: runtimeSignal });
  });

}

function resize() {
  const width = Math.max(window.innerWidth, 1);
  const height = Math.max(window.innerHeight, 1);
  updateMotionProfile();
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  updateViewport();
  updateScroll();
}

let lastAnimationFrame = 0;
let averageFrameCost = 0;
let slowFrameStreak = 0;
let qualityAssessmentStartedAt = performance.now() + 3000;
let renderedFrameCount = 0;

function lowerVisualQuality() {
  if (visualQuality === "software") return;
  visualQuality = visualQuality === "full" ? "balanced" : "software";
  root.dataset.visualQuality = visualQuality;
  averageFrameCost = 0;
  slowFrameStreak = 0;
  qualityAssessmentStartedAt = performance.now() + 1500;
  updateMotionProfile();
  renderer.setSize(Math.max(window.innerWidth, 1), Math.max(window.innerHeight, 1), false);
}

function animate(now = 0) {
  if (!canvas.isConnected || disposed) {
    dispose();
    return;
  }
  if (visualsPaused || document.hidden) return;

  const targetFps = 60;
  const targetFrameInterval = 1000 / targetFps;

  if (now - lastAnimationFrame < targetFrameInterval) {
    animationFrame = requestAnimationFrame(animate);
    return;
  }

  const frameGap = lastAnimationFrame ? now - lastAnimationFrame : targetFrameInterval;
  lastAnimationFrame = now - (frameGap % targetFrameInterval);
  const frameStartedAt = performance.now();
  const time = now * 0.001;
  if (introProgress < 1) {
    introProgress = introReducedMotion || routeMotion.phase !== "idle" || window.scrollY > 80
      ? 1
      : clamp((now - introStartedAt) / 2400);
  }
  renderedFrameCount += 1;
  pointer.x = lerp(pointer.x, pointer.tx, 0.075);
  pointer.y = lerp(pointer.y, pointer.ty, 0.075);

  const particleUpdateStride = window.innerWidth <= 760
    ? 3
    : visualQuality === "software"
      ? 3
      : visualQuality === "balanced"
        ? 2
        : 1;
  if (renderedFrameCount === 1 || renderedFrameCount % particleUpdateStride === 0) {
    updateInstanced(particleMesh, particleData, time, 1);
    updateInstanced(emberMesh, emberData, time * 1.12 + 3, 1.55);
    updateShards(time);
  }
  const secondaryUpdateStride = window.innerWidth <= 760
    ? 2
    : visualQuality === "full"
      ? 1
      : 2;
  if (renderedFrameCount === 1 || renderedFrameCount % secondaryUpdateStride === 0) {
    updateTrails(time);
    updateRings(time);
  }
  updateSigil(time, now);
  renderer.render(scene, camera);
  if (visualQuality !== "software" && now >= qualityAssessmentStartedAt) {
    const frameCost = performance.now() - frameStartedAt;
    averageFrameCost = averageFrameCost ? lerp(averageFrameCost, frameCost, 0.08) : frameCost;
    const missedFrame = frameGap > targetFrameInterval * 1.8;
    slowFrameStreak = averageFrameCost > 15 || missedFrame
      ? slowFrameStreak + 1
      : Math.max(0, slowFrameStreak - 1);
    if (slowFrameStreak >= 8) lowerVisualQuality();
  }
  animationFrame = requestAnimationFrame(animate);
}

function dispose() {
  if (disposed) return;
  disposed = true;
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(textScrambleFrame);
  cancelAnimationFrame(navigationMotion.frame);
  cancelAnimationFrame(scrollUpdateFrame);
  cancelAnimationFrame(resizeFrame);
  window.clearTimeout(themeTransitionTimer);
  window.clearTimeout(textScrambleUnlockTimer);
  runtimeController.abort();
  revealObserver?.disconnect();
  scene.traverse((object) => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
    else object.material?.dispose?.();
  });
  renderer?.dispose();
  delete root.dataset.homeIntro;
  delete root.dataset.homeIntroStartedAt;
  document.querySelector(".theme-transition-sigil")?.remove();
  root.classList.remove("is-runtime-ready", "is-language-morphing", "is-theme-transitioning");
}

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference still applies for this visit when storage is unavailable.
  }
}

function initializePreferences() {
  const params = new URLSearchParams(window.location.search);
  const forcedTheme = params.get("theme");
  const forcedLanguage = params.get("lang");
  const storedTheme = readPreference("rickson-portfolio-theme");
  const defaultTheme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "dark";
  setTheme(forcedTheme === "light" || forcedTheme === "dark" ? forcedTheme : defaultTheme);
  setLanguage(forcedLanguage === "en" || forcedLanguage === "pt" ? forcedLanguage : readPreference("rickson-portfolio-lang") || "pt");
}

function boot() {
  buildSigil();
  buildRings();
  buildTrails();
  buildParticles();
  root.dataset.visualQuality = visualQuality;
  root.classList.add("is-runtime-ready");
  setupEvents();
  setupRevealObserver();
  setupMagneticMotion();

  initializePreferences();
  resize();
  if (introProgress < 1) {
    [sigilGroup, ringGroup, trailGroup].forEach((group) => group.position.copy(stageTarget));
  }
  if (!visualsPaused) animationFrame = requestAnimationFrame(animate);
}

boot();
}

window.addEventListener("portfolio-runtime-mount", bootPortfolioRuntime);
bootPortfolioRuntime();







































// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for every word on the site.
// Edit copy, projects, design capabilities, stack and links here.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: 'Saad Sheikh',
  first: 'Saad',
  last: 'Sheikh',
  studio: '628 Studio',
  role: 'Core Member',
  location: 'Srinagar, India',
  locationShort: 'Srinagar, IN',
  coords: '34.0837° N, 74.7973° E',
  timezone: 'Asia/Kolkata',
  email: 'sheikhsaad56025@gmail.com',
  availability: 'Open for work',
};

export const sections = [
  { id: 'home', label: 'Home', index: '01' },
  { id: 'about', label: 'About', index: '02' },
  { id: 'builds', label: 'Builds', index: '03' },
  { id: 'stack', label: 'Stack', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
];

export const SECTION_TOTAL = String(sections.length).padStart(2, '0');

// Navigation Guider — live prompts, site-map blurbs and quick-tour stops.
export const guide = {
  home: {
    title: 'Home',
    desc: 'Intro and the live Cybernetic Eye.',
    prompt: 'Move cursor to track · Next: About',
    tour: {
      title: 'The Cybernetic Eye',
      tip: "That's a live WebGL rig, not a video. It wakes up, blinks on its own and follows your cursor — built procedurally in Three.js with a custom GLSL iris.",
    },
  },
  about: {
    title: 'About',
    desc: 'The short version of me + a live spec card.',
    prompt: 'Flip Builder / Hardware mode · Next: Builds',
    tour: {
      title: 'About & Telemetry',
      tip: 'Read the quick intro, then flip the spec card between Builder Mode and Hardware Mode for the two sides of how I work.',
    },
  },
  builds: {
    title: 'Builds',
    desc: 'Five builds, each with a full breakdown.',
    prompt: 'Click any build to inspect · Next: Stack',
    tour: {
      title: 'Builds & Detail Drawer',
      tip: 'Competition AI to cooling rigs. Click any card to slide open the full breakdown — Esc closes it again.',
    },
  },
  stack: {
    title: 'Stack',
    desc: 'The toolkit — code, AI, brand and hardware.',
    prompt: 'Hover the chips to light them up · Next: Contact',
    tour: {
      title: 'Tech & Hardware Stack',
      tip: 'Four pillars, one workbench. Hover any chip to light it up.',
    },
  },
  contact: {
    title: 'Contact',
    desc: 'Email, socials and commissions.',
    prompt: 'Copy email or connect below',
    tour: {
      title: 'Say Hi',
      tip: 'Copy the email in one click, send a message, or find me on GitHub, Instagram, Threads, X and Discord.',
    },
  },
};

export const socials = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'saadiboi-extreme-7890',
    href: 'https://github.com/saadiboi-extreme-7890',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@saadiboi.extreme_7890',
    href: 'https://instagram.com/saadiboi.extreme_7890',
  },
  {
    id: 'threads',
    label: 'Threads',
    handle: '@saadiboi.extreme_7890',
    href: 'https://threads.net/@saadiboi.extreme_7890',
  },
  {
    id: 'x',
    label: 'X',
    handle: '@RS_CHRONO',
    href: 'https://x.com/RS_CHRONO',
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: '@saadiboi.extreme',
    copy: 'saadiboi.extreme',
    toast: 'DISCORD HANDLE COPIED',
  },
];

export const githubProfile = socials[0].href;

export const hero = {
  topLeft: 'Core Member · 628 Studio',
  topRight: 'Srinagar, India',
  left: {
    label: '628 Studio · Builder',
    text: 'One of the main minds at 628 Studio—where we build pretty much anything and everything. From AI systems and 3D web apps to custom hardware mods and brand design.',
    cta: 'Explore Builds',
  },
  right: {
    label: 'The Mindset',
    text: "Always tinkering past stock limits. Whether it's pushing laptop thermals, shipping code, or crafting visual identities from scratch, I build what sounds cool.",
    cta: 'Open Contact',
  },
  dock: [
    {
      id: 'studio',
      title: '628 Studio',
      text: 'Core Member · Code, AI, 3D, Hardware & Branding.',
    },
    {
      id: 'stack',
      title: 'Full-Stack to Silicon',
      text: 'From Three.js & AI models down to custom cooling rigs.',
    },
    {
      id: 'status',
      title: 'Commissions Open',
      text: 'Available for web, 3D, AI & hardware builds — plus collabs.',
    },
  ],
};

export const about = {
  kicker: 'About · The Builder',
  title: ['Take it apart.', 'Build it better.'],
  paragraphs: [
    "I'm Saad — one of the core members of 628 Studio, a small crew out of Srinagar that refuses to stay in one lane. Some weeks that means shipping a Flask backend. Other weeks it's a Three.js scene, a logo system, or a laptop with a desktop fan strapped to it.",
    "I learn by building. If an idea sounds interesting or fixes a real problem, I'll figure out whatever stack it needs, get it working, and then keep poking at it until it's fast, clean and actually useful.",
    "Same energy on the hardware side. I'd rather open something up, test it and tune it than throw money at a bottleneck — stock limits are more of a starting point than a rule.",
    "And because 628 Studio does anything and everything, visual and brand direction lands on my desk too — making sure the things we ship look as sharp as they run.",
  ],
  modes: {
    builder: {
      label: 'Builder Mode',
      rows: [
        { key: 'Base', value: 'Srinagar, India' },
        { key: 'Collective', value: '628 Studio — Core Member' },
        { key: 'Focus', value: 'Code, AI, 3D Web, Branding' },
        { key: 'Status', value: 'Open for Commissions & Collabs', live: true },
      ],
    },
    hardware: {
      label: 'Hardware Mode',
      rows: [
        { key: 'Ethos', value: 'Push Past Stock Limits' },
        { key: 'Specialties', value: 'Custom Forced-Air Cooling, ThrottleStop Thermal / PL1-PL2 Tuning' },
        { key: 'Environment', value: 'Privacy-First Linux Setups & PC Gaming' },
        { key: 'Philosophy', value: 'Take it apart, optimize it, build it better', live: true },
      ],
    },
  },
};

export const projects = [
  {
    id: 'flare',
    index: '01',
    title: 'Flare AI',
    category: 'Applied AI · NASA Space Apps Challenge',
    pill: 'Applied AI',
    summary:
      'An AI research platform for exploring how fire behaves in microgravity — engineered with 628 Studio for the NASA Space Apps Challenge.',
    overview: [
      "Down here a flame is a teardrop. In orbit there's no buoyancy dragging hot gas upward, so a flame turns into a slow, dim, almost spherical glow — and that changes everything about how it spreads and how you'd put it out.",
      'Flare AI is the intelligence platform we built at 628 Studio for the NASA Space Apps Challenge to make that subject genuinely explorable. It pairs applied AI workflows and carefully structured prompting with a sharp, technical interface, so you can ask real questions about combustion in microgravity and get focused, research-minded answers instead of generic chatbot filler.',
    ],
    highlights: [
      'Structured prompt workflows that keep every answer on-topic and research-focused',
      'Technical, HUD-style interface designed for digging through a dense subject',
      'Applied AI pipeline wired straight into the web front end',
      'Built as a team inside 628 Studio on a competition timeline',
    ],
    role: 'Core member on the 628 Studio team — worked across the AI workflow, the prompt structure and the web interface.',
    stack: ['Applied AI', 'Prompt Engineering', 'Python', 'JavaScript', 'HTML / CSS'],
    links: [],
    note: 'No public link for this one — happy to walk through it on a call.',
  },
  {
    id: 'aura',
    index: '02',
    title: 'AURA-Med',
    category: 'Multimodal AI · Fine-Tuning',
    pill: 'Multimodal AI',
    status: 'In Development',
    summary:
      'A multimodal clinical triage and diagnostic prototype running on fine-tuned open-weight models, with a clean interactive front end.',
    overview: [
      'AURA-Med is a prototype for clinical triage and anomaly identification. It takes in more than one kind of input, runs it through open-weight models fine-tuned with LoRA / PEFT workflows, and surfaces what it finds through a clean, interactive web interface.',
      "The part I care most about is the unglamorous part: strict validation on everything coming in, so the model only ever sees data it can actually reason about. It's a research prototype — not a medical device and not for clinical use.",
    ],
    highlights: [
      'Fine-tuning open-weight models with LoRA / PEFT workflows',
      'Multimodal input handling inside a single triage flow',
      'Strict data-validation layer in front of every model call',
      'Interactive web interface built for clarity, not clutter',
    ],
    role: 'Leading the build at 628 Studio — model fine-tuning workflow, validation layer and the web interface.',
    stack: ['Open-Weight Models', 'LoRA / PEFT', 'Python', 'Flask', 'JavaScript'],
    links: [{ label: 'Browse code on GitHub', href: 'https://github.com/saadiboi-extreme-7890' }],
  },
  {
    id: 'three',
    index: '03',
    title: 'Interactive 3D Web Visualizers & CAD Workstations',
    shortTitle: '3D Web Visualizers & CAD',
    category: 'Three.js · WebGL',
    pill: 'Three.js',
    summary:
      'Real-time 3D in the browser — CAD-style workstations, custom shaders and lighting, and exporters that hand you a real model file.',
    overview: [
      'A running series of real-time, browser-based 3D tools built directly in Three.js. Some are visualizers you orbit and inspect, some are CAD-style workstations where you actually change the geometry.',
      "Highlights so far: a 1:1 Bugatti Chiron CAD visualizer, and a parametric lampshade designer where you dial in the shape and export a 3D-printable model. Custom shaders and lighting rigs do the heavy lifting on the look — the eye watching you from behind this page comes out of the same toolbox.",
    ],
    highlights: [
      '1:1 Bugatti Chiron CAD visualizer running in the browser',
      'Parametric, 3D-printable lampshade designer with model export',
      'Custom GLSL shaders and hand-tuned lighting rigs',
      'Real-time orbit, inspect and tweak controls',
    ],
    role: 'Designed and built end-to-end — geometry, shaders, lighting, UI and export.',
    stack: ['Three.js', 'WebGL / GLSL', 'JavaScript', 'HTML / CSS', 'Netlify'],
    links: [{ label: 'Browse code on GitHub', href: 'https://github.com/saadiboi-extreme-7890' }],
  },
  {
    id: 'flask',
    index: '04',
    title: 'Python & Flask Applications',
    shortTitle: 'Python & Flask Apps',
    category: 'Full-Stack · Backend Utilities',
    pill: 'Full-Stack',
    summary:
      'Lightweight web apps, local servers and automation tools — built for speed, zero bloat and actually solving the problem.',
    overview: [
      "A lot of what I build doesn't need a giant framework. It needs a small, fast server that does one job well. That's where Python and Flask come in.",
      'This is the toolbox: custom scripts, lightweight Flask servers, automation utilities and experimental backends — the plumbing that a lot of my other projects quietly run on.',
    ],
    highlights: [
      'Lightweight Flask servers for local tools and prototypes',
      'Automation scripts for the repetitive stuff',
      'Clean, minimal front ends wired to Python backends',
      'Zero-bloat approach — only the dependencies that earn their place',
    ],
    role: 'Built and maintained solo — backend, front end and deployment.',
    stack: ['Python', 'Flask', 'JavaScript', 'HTML / CSS', 'Git & GitHub'],
    links: [{ label: 'Browse code on GitHub', href: 'https://github.com/saadiboi-extreme-7890' }],
  },
  {
    id: 'hardware',
    index: '05',
    title: 'Custom Hardware & Thermal Engineering',
    shortTitle: 'Hardware & Thermals',
    category: 'Systems · Hardware Mods',
    pill: 'Hardware Mods',
    summary:
      'DIY forced-air cooling rigs, PL1 / PL2 power tuning in ThrottleStop, circuit-level troubleshooting and privacy-hardened Linux machines.',
    overview: [
      "Entry-level hardware has more in it than the factory lets on — it's usually heat holding it back. So I built forced-air laptop cooling rigs out of high-RPM desktop fans and dust filters, then went after the software limits too: unlocked Windows power plans and tuned PL1 / PL2 power limits and thermals in ThrottleStop.",
      'On the systems side I do circuit-level troubleshooting, and I built and maintain a physically stripped-down, privacy-hardened Tails OS machine for privacy-first work.',
    ],
    highlights: [
      'Forced-air laptop cooling rigs — high-RPM desktop fans plus dust filtration',
      'CPU power-limit (PL1 / PL2) and thermal tuning via ThrottleStop',
      'Hidden Windows power-plan unlocks',
      'Circuit-level hardware troubleshooting',
      'Stripped-down, privacy-hardened Tails OS machine',
    ],
    role: 'All hands-on — designed, built, tested and tuned on my own desk.',
    stack: ['ThrottleStop', 'PL1 / PL2 Tuning', 'Forced-Air Cooling', 'Linux', 'Tails OS'],
    links: [],
    note: 'This one lives on the desk, not in a repo — want a custom cooling or tuning setup? Email me.',
  },
];

export const arsenal = {
  kicker: 'Stack · The Toolkit',
  title: ['The', 'Arsenal'],
  pillars: [
    {
      index: '01',
      title: 'Code & Web',
      text: 'Front ends, back ends and 3D in the browser.',
      skills: ['Python', 'Flask', 'Three.js (3D Web)', 'HTML5', 'CSS3', 'JavaScript', 'Git & GitHub', 'Netlify'],
    },
    {
      index: '02',
      title: 'AI & Cloud',
      text: 'Open models wired into real workflows.',
      skills: [
        'Open-Weight AI Model Integration',
        'Prompt & Workflow Engineering',
        'Fine-Tuning Workflows (LoRA / PEFT)',
        'Google Developer Program',
        'Google Cloud Basics',
      ],
    },
    {
      index: '03',
      title: 'Brand & Visual',
      text: "The 628 Studio side of things — making it look as good as it runs.",
      skills: ['Brand & Visual Identity', 'Logo & Mark Design', 'Visual Direction', 'Interface Look & Feel'],
    },
    {
      index: '04',
      title: 'Hardware & Systems',
      text: 'Thermals, power limits and locked-down OS setups.',
      skills: [
        'PC / Laptop Hardware Management',
        'Thermal & Power-Limit Tuning (ThrottleStop)',
        'Custom Forced-Air Cooling Builds',
        'Privacy-First Linux OS Setups',
      ],
    },
  ],
};

export const contact = {
  kicker: 'Contact · Commissions',
  title: ["Let's build", 'something.'],
  prompt: "hey, i'm saad.",
  text: "Got an idea that sounds a little ambitious? Good. I'm open to commissions and collabs — web apps, 3D web builds, AI prototypes, brand direction, custom cooling setups, or whatever wild experiment we cook up at 628 Studio. Email's the fastest way to reach me.",
  footer: '© 2026 Saad Sheikh · 628 Studio — Srinagar, India',
};

import type { Locale } from "@/i18n/routing"

export interface ExperienceEntry {
  company: string
  role: string
  period: string
  current: boolean
  summary: string
  highlights: string[]
  stack: string[]
}

export interface EducationEntry {
  institution: string
  degree: string
  period: string
  current: boolean
  note?: string
}

export interface SkillGroup {
  label: string
  skills: string[]
}

interface AboutContent {
  bio: string
  experiences: ExperienceEntry[]
  education: EducationEntry[]
  skillGroups: SkillGroup[]
}

const es: AboutContent = {
  bio:
    "Desarrollador fullstack freelance con proyectos reales en producción: sistemas clínicos, " +
    "SaaS gastronómico con IA, simuladores de examen universitarios. " +
    "Pasante de desarrollo en el ERP corporativo de Grupo Lucky y estudiante de 10mo (último) semestre de Ingeniería de Software en la Universidad de Guayaquil. " +
    "Trabajo con Python, React y Flutter, y me estoy especializando en ciberseguridad.",
  experiences: [
    {
      company: "Grupo Lucky",
      role: "Pasante · Desarrollo de software",
      period: "Ago. 2026 — actual",
      current: true,
      summary:
        "ERP corporativo multi-repo de la operación de Ecuador: 5 backends .NET en capas con Dapper sobre stored procedures de SQL Server y frontends Angular, en los módulos de RRHH, compras y finanzas.",
      highlights: [
        "Calculador de décimos tercero y cuarto construido de cero: stored procedures, API .NET en 4 capas y pantalla Angular, con cálculo persistido por corrida, CSV oficial del Ministerio del Trabajo, envío a Tesorería y cierre de período",
        "Un reporte de asistencia que no terminaba de cargar pasó a búsquedas O(1) por diccionario en vez de recorrer filas × días × marcas",
        "Bitácora de compras llevada de demo a producción (PHP + MySQL): extracción de órdenes y facturas con pdf.js en el navegador y gráficos SVG propios",
        "En el ERP nuevo (Angular 19): flujo de postulantes a Maestro de Personal y anulación de solicitudes de compra con el control de acceso en la capa de datos",
        "Más de 30 incidencias de producción resueltas, cada fix verificado contra la base real antes de darlo por bueno",
      ],
      stack: [".NET", "C#", "Dapper", "SQL Server", "Angular", "TypeScript", "PHP", "MySQL"],
    },
    {
      company: "Facilito",
      role: "Co-fundador · Desarrollador fullstack",
      period: "Feb. 2026 — Nov. 2026",
      current: false,
      summary:
        "SaaS gastronómico multitenancy con IA integrada. Co-propietario junto a mi jefe. Quedó construido, pero no llegó a lanzarse.",
      highlights: [
        "Backend en Django 5 + DRF + PostgreSQL con arquitectura multitenancy",
        "Chat IA con Claude Haiku y transcripción de pedidos por voz con Whisper",
        "App móvil en Flutter + Riverpod + go_router, consumiendo la API REST con dio y token en almacenamiento seguro",
      ],
      stack: ["Django", "DRF", "PostgreSQL", "Flutter", "Riverpod", "dio", "Claude API", "Whisper"],
    },
    {
      company: "Freelance",
      role: "Desarrollador fullstack",
      period: "Jul. 2025 — actual",
      current: true,
      summary:
        "Proyectos para clientes reales: sistema clínico integral, facturador propio en producción, simulador de exámenes universitario.",
      highlights: [
        "Centro Médico Tía Glenda: sistema clínico con ~130 componentes React + MUI, RBAC de 3 roles y 23 suites de tests pytest, cliente pagado",
        "Facturador: sistema de facturación y pedidos en producción en novamicktools.com",
        "Flores Eternas: e-commerce con integración al SRI — XML de factura, clave de acceso de 49 dígitos y envío SOAP",
        "SimuladorPreguntas: anticheating, roles, exportación XML/Excel, deploy en VPS universitario",
      ],
      stack: ["React", "Node.js", "Express", "FastAPI", "Python", "PostgreSQL", "Prisma", "Docker", "Tailwind CSS"],
    },
    {
      company: "Área de Nivelación — Universidad de Guayaquil",
      role: "Practicante · Desarrollo de software",
      period: "Feb. 2026 · 6 meses",
      current: false,
      summary:
        "Lideré el desarrollo del SimuladorPreguntas y automaticé procesos internos con scripts que redujeron horas de trabajo manual a minutos.",
      highlights: [
        "Lideré frontend, backend, pruebas y deploy en VPS del SimuladorPreguntas, con el que los estudiantes que ingresan practican para el examen de admisión de la SENESCYT",
        "Script de renombrado masivo: procesé en 5 minutos lo que tomaba a un compañero una tarde completa por grupo (70+ archivos)",
        "Script de red DHCP: automaticé el reset de conectividad, eliminando la dependencia de soporte técnico para todo el área",
      ],
      stack: ["Node.js", "Express", "React", "PostgreSQL", "Docker", "Python", "Linux"],
    },
  ],
  education: [
    {
      institution: "Universidad de Guayaquil",
      degree: "Ingeniería de Software",
      period: "2021 — actual",
      current: true,
      note: "10mo semestre (de 10)",
    },
    {
      institution: "Universidad de Guayaquil — FCMF",
      degree: "Tech Lab: Servidor Web Local con GNU/Linux",
      period: "Ago. 2026",
      current: false,
      note: "40 horas · Ubuntu Server, SSH, UFW, stack LAMP",
    },
    {
      institution: "Google / Coursera",
      degree: "Certificado de Ciberseguridad",
      period: "2026 — en curso",
      current: true,
      note: "1 de 9 cursos (Foundations completado)",
    },
    {
      institution: "Google / Coursera",
      degree: "Certificado de UX Design",
      period: "2026 — en curso",
      current: true,
      note: "2 de 8 cursos",
    },
    {
      institution: "Academia de Ciberseguridad Hacker Mentor",
      degree: "Ethical Hacking — Red Team",
      period: "2023",
      current: false,
      note: "8 horas",
    },
  ],
  skillGroups: [
    { label: "Backend", skills: ["Python", "Django", "DRF", "FastAPI", "Flask", "Node.js", "Express", "NestJS", ".NET", "C#", "Dapper", "Java", "PHP"] },
    { label: "Frontend", skills: ["React", "Next.js", "Angular", "TypeScript", "Redux Toolkit", "Zustand", "Material UI", "Tailwind CSS", "Vite"] },
    { label: "Mobile", skills: ["Flutter", "Dart", "Riverpod", "React Native", "Expo"] },
    { label: "Bases de datos", skills: ["PostgreSQL", "SQL Server", "MySQL", "SQLite", "Firestore", "SQLAlchemy", "Prisma", "Sequelize", "TypeORM"] },
    { label: "Testing", skills: ["pytest", "Jest", "Supertest", "Vitest", "Testing Library", "JUnit", "Mockito", "Playwright"] },
    { label: "DevOps", skills: ["Git", "Docker", "nginx", "GitHub Actions", "Railway", "VPS", "Linux"] },
    { label: "IA", skills: ["Anthropic SDK", "OpenAI SDK", "Whisper", "MCP", "RAG", "ChromaDB"] },
    { label: "Ciberseguridad", skills: ["Kali Linux", "Nmap", "Wireshark"] },
  ],
}

const en: AboutContent = {
  bio:
    "Freelance fullstack developer with real projects in production: clinical systems, " +
    "an AI-powered restaurant SaaS, and university exam simulators. " +
    "Software development intern on Grupo Lucky's corporate ERP and final-semester (10th of 10) Software Engineering student at the University of Guayaquil. " +
    "I work with Python, React and Flutter, and I'm specializing in cybersecurity.",
  experiences: [
    {
      company: "Grupo Lucky",
      role: "Intern · Software Development",
      period: "Aug 2026 — present",
      current: true,
      summary:
        "Multi-repo corporate ERP for the Ecuador operation: 5 layered .NET backends using Dapper over SQL Server stored procedures, plus Angular frontends, across HR, purchasing and finance modules.",
      highlights: [
        "Built the 13th and 14th month bonus calculator from scratch: stored procedures, a 4-layer .NET API and an Angular screen, with per-run persisted results, the official Ministry of Labor CSV, hand-off to Treasury and period closing",
        "An attendance report that never finished loading moved to O(1) dictionary lookups instead of scanning rows × days × punches",
        "Took a purchasing log from demo to production (PHP + MySQL): order and invoice extraction with pdf.js in the browser and hand-made SVG charts",
        "In the new ERP (Angular 19): the applicant-to-employee-record flow and purchase request cancellation, with access control enforced in the data layer",
        "Resolved 30+ production incidents, each fix verified against the real database before calling it done",
      ],
      stack: [".NET", "C#", "Dapper", "SQL Server", "Angular", "TypeScript", "PHP", "MySQL"],
    },
    {
      company: "Facilito",
      role: "Co-founder · Fullstack Developer",
      period: "Feb 2026 — Nov 2026",
      current: false,
      summary:
        "Multitenant restaurant SaaS with integrated AI. Co-owner alongside my boss. Fully built, but never launched.",
      highlights: [
        "Backend in Django 5 + DRF + PostgreSQL with a multitenant architecture",
        "AI chat with Claude Haiku and voice order transcription with Whisper",
        "Flutter + Riverpod + go_router mobile app consuming the REST API with dio, with the token in secure storage",
      ],
      stack: ["Django", "DRF", "PostgreSQL", "Flutter", "Riverpod", "dio", "Claude API", "Whisper"],
    },
    {
      company: "Freelance",
      role: "Fullstack Developer",
      period: "Jul 2025 — present",
      current: true,
      summary:
        "Projects for real clients: a complete clinical system, my own invoicing tool in production, and a university exam simulator.",
      highlights: [
        "Centro Médico Tía Glenda: clinical system with ~130 React + MUI components, 3-role RBAC and 23 pytest suites, paid client",
        "Facturador: invoicing and order system in production at novamicktools.com",
        "Flores Eternas: e-commerce integrated with Ecuador's SRI — invoice XML, 49-digit access key and SOAP submission",
        "SimuladorPreguntas: anti-cheating, roles, XML/Excel export, deployed on a university VPS",
      ],
      stack: ["React", "Node.js", "Express", "FastAPI", "Python", "PostgreSQL", "Prisma", "Docker", "Tailwind CSS"],
    },
    {
      company: "Leveling Department — University of Guayaquil",
      role: "Intern · Software Development",
      period: "Feb 2026 · 6 months",
      current: false,
      summary:
        "Led the development of SimuladorPreguntas and automated internal processes with scripts that cut hours of manual work down to minutes.",
      highlights: [
        "Led frontend, backend, testing and VPS deployment of SimuladorPreguntas, used by incoming students to practice for the national admission exam (SENESCYT)",
        "Bulk renaming script: processed in 5 minutes what took a colleague a full afternoon per group (70+ files)",
        "DHCP network script: automated connectivity resets, removing the department's dependency on tech support",
      ],
      stack: ["Node.js", "Express", "React", "PostgreSQL", "Docker", "Python", "Linux"],
    },
  ],
  education: [
    {
      institution: "University of Guayaquil",
      degree: "Software Engineering",
      period: "2021 — present",
      current: true,
      note: "10th semester (of 10)",
    },
    {
      institution: "University of Guayaquil — FCMF",
      degree: "Tech Lab: Local Web Server with GNU/Linux",
      period: "Aug 2026",
      current: false,
      note: "40 hours · Ubuntu Server, SSH, UFW, LAMP stack",
    },
    {
      institution: "Google / Coursera",
      degree: "Cybersecurity Certificate",
      period: "2026 — in progress",
      current: true,
      note: "1 of 9 courses (Foundations completed)",
    },
    {
      institution: "Google / Coursera",
      degree: "UX Design Certificate",
      period: "2026 — in progress",
      current: true,
      note: "2 of 8 courses",
    },
    {
      institution: "Hacker Mentor Cybersecurity Academy",
      degree: "Ethical Hacking — Red Team",
      period: "2023",
      current: false,
      note: "8 hours",
    },
  ],
  skillGroups: [
    { label: "Backend", skills: ["Python", "Django", "DRF", "FastAPI", "Flask", "Node.js", "Express", "NestJS", ".NET", "C#", "Dapper", "Java", "PHP"] },
    { label: "Frontend", skills: ["React", "Next.js", "Angular", "TypeScript", "Redux Toolkit", "Zustand", "Material UI", "Tailwind CSS", "Vite"] },
    { label: "Mobile", skills: ["Flutter", "Dart", "Riverpod", "React Native", "Expo"] },
    { label: "Databases", skills: ["PostgreSQL", "SQL Server", "MySQL", "SQLite", "Firestore", "SQLAlchemy", "Prisma", "Sequelize", "TypeORM"] },
    { label: "Testing", skills: ["pytest", "Jest", "Supertest", "Vitest", "Testing Library", "JUnit", "Mockito", "Playwright"] },
    { label: "DevOps", skills: ["Git", "Docker", "nginx", "GitHub Actions", "Railway", "VPS", "Linux"] },
    { label: "AI", skills: ["Anthropic SDK", "OpenAI SDK", "Whisper", "MCP", "RAG", "ChromaDB"] },
    { label: "Cybersecurity", skills: ["Kali Linux", "Nmap", "Wireshark"] },
  ],
}

const content: Record<Locale, AboutContent> = { es, en }

export function getAboutContent(locale: Locale): AboutContent {
  return content[locale] ?? content.es
}

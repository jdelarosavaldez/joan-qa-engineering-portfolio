export const portfolioTestData = {
  en: {
    title: "Joan De la Rosa — Senior Software QA Engineer | SDET",
    name: "Joan De la Rosa",
    role: "Senior Software QA Engineer · SDET · Test Automation · AI Integration for QA",
    intro: "I’m a Software QA Engineer with 10+ years of experience in testing, test automation, and practical AI integration for QA.",
    experienceHeading: "Experience",
    experienceLink: "Explore my experience",
    stations: ["Strategy", "Manual testing", "Automation", "Quality throughout"],
  },
  es: {
    title: "Joan De la Rosa — Senior Software QA Engineer | SDET",
    name: "Joan De la Rosa",
    role: "Senior Software QA Engineer · SDET · Automatización de pruebas · Integración de IA para QA",
    intro: "Soy Software QA Engineer con más de 10 años de experiencia en pruebas, automatización e integración práctica de IA para QA.",
    experienceHeading: "Experiencia",
    experienceLink: "Ver mi experiencia",
    stations: ["Estrategia", "Pruebas manuales", "Automatización", "Calidad continua"],
  },
} as const;

export type PortfolioLanguage = keyof typeof portfolioTestData;

export const pytestEvidenceData = {
  en: {
    heading: "Pytest · verified API run #2",
    status: "Passed",
    details: "Show Pytest strategy and evidence",
    runLink: "Verified Actions run ↗",
    projectStatus: "Complete",
    projectTitle: "Python and Pytest API suite",
    snapshot: "This is a verified snapshot, not a live feed.",
  },
  es: {
    heading: "Pytest · ejecución de API verificada #2",
    status: "Aprobado",
    details: "Ver estrategia y evidencia de Pytest",
    runLink: "Ejecución verificada en Actions ↗",
    projectStatus: "Completado",
    projectTitle: "Suite de API con Python y Pytest",
    snapshot: "Es una captura verificada, no un feed en vivo.",
  },
  runUrl: "https://github.com/jdelarosavaldez/qa-api-pytest/actions/runs/52651894488",
  metrics: { passed: "60", failed: "0", errors: "0", skipped: "0", total: "60", duration: "16.34 s" },
} as const;

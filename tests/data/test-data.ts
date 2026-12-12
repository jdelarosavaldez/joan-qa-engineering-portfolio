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

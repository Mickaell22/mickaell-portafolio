import type { Locale } from "../../i18n/routing"
import en from "./en.json"
import es from "./es.json"

export interface CvExperience {
  company: string
  location: string
  role: string
  period: string
  bullets: string[]
}

export interface CvProject {
  name: string
  link: string
  tagline: string
  stack: string
  bullets: string[]
}

export interface CvEducation {
  institution: string
  location: string
  degree: string
  period: string
  // Linea opcional bajo el titulo (ej. promedio / notas).
  note?: string
}

export interface CvContent {
  name: string
  contacts: string[]
  profile: string
  labels: {
    profile: string
    education: string
    experience: string
    projects: string
    skills: string
  }
  skills: [string, string][]
  experiences: CvExperience[]
  projects: CvProject[]
  education: CvEducation[]
  // Filename (without path) used for the downloadable PDF in this locale.
  pdfFile: string
}

// Same text as the PDF in public/, both taken from the ApplyJob generator.
const content = { es, en } as unknown as Record<Locale, CvContent>

export const getCvContent = (locale: Locale) => content[locale]

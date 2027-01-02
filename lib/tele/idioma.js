// El código está escrito en español; en /en cada frase se busca en en.json.
import EN from "./en.json"

export const en = document.documentElement.lang === "en"
export const faltan = new Set() // frases sin traducir, lo mira la prueba
const listas = new Set(Object.values(EN))

// Frase con huecos: L("Quedan {0} horas", 5)
export function L(frase, ...valores) {
  const base = en ? EN[frase] : frase
  if (base === undefined) faltan.add(frase)
  const salida = (base ?? frase).replace(/\{(\d)\}/g, (_, i) => valores[i])
  listas.add(salida)
  return salida
}

export const tr = (frase) =>
  !frase || !en || listas.has(frase) ? frase : L(frase)

export const ruta = en
  ? {
      proyectos: "/en/projects",
      proyecto: (slug) => `/en/projects/${slug}`,
      yo: "/en/about",
      clasico: "/en/classic",
    }
  : {
      proyectos: "/proyectos",
      proyecto: (slug) => `/proyectos/${slug}`,
      yo: "/sobre-mi",
      clasico: "/clasico",
    }

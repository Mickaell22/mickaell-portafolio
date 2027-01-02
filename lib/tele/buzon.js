import { tr } from "./idioma.js"
import { S } from "./sonido.js"
const API = "/api/mensajes",
  $ = (s) => document.querySelector(s),
  li = (t = "") =>
    Object.assign(document.createElement("li"), { textContent: tr(t) })
async function leer() {
  const l = $("#msgs")
  try {
    const q = await fetch(API)
    if (!q.ok) throw 0
    const m = await q.json()
    l.replaceChildren(
      ...(m.length
        ? m.map((m) => {
            const i = li(),
              b = document.createElement("b"),
              p = document.createElement("p")
            b.textContent = m.nombre
            p.textContent = m.texto
            i.append(p, b)
            return i
          })
        : [li("Todavía no hay mensajes. El primero puede ser el tuyo.")]),
    )
  } catch {
    l.replaceChildren(li("No se pudieron cargar los mensajes."))
  }
}
export function buzon() {
  $("#est").textContent = ""
  $("#buzon").showModal()
  leer()
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#abre")) {
    e.preventDefault()
    buzon()
  } else if (e.target.closest("#cierra")) $("#buzon").close()
})
document.addEventListener("submit", async (e) => {
  const f = e.target
  if (f.id !== "fm") return
  e.preventDefault()
  const b = $("#env"),
    s = $("#est")
  b.disabled = true
  s.textContent = tr("Enviando")
  try {
    const q = await fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nombre: f.nombre.value,
          texto: f.texto.value,
          web: f.web.value,
        }),
      }),
      j = await q.json().catch(() => ({}))
    if (q.ok) f.reset()
    S[q.ok ? "enviado" : "error"]()
    s.textContent = tr(
      q.ok
        ? "Recibido, gracias. Se publica cuando Mickaell lo apruebe."
        : j.error || "No se pudo enviar. Prueba otra vez.",
    )
  } catch {
    S.error()
    s.textContent = tr(
      "No hay conexión. Tu mensaje sigue aquí, prueba otra vez.",
    )
  }
  b.disabled = false
})

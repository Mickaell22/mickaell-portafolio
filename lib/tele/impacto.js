// Final de la caída de la luna: embiste, golpea, la máscara dice su frase a oscuras y el tiempo se rebobina.
import { tr } from "./idioma.js"
import { S } from "./sonido.js"

const GOLPE = 0.9 // segundos hasta el choque
const MASCARA = 2.1 // la cámara va a la máscara
const HABLA = 3.2 // empieza la frase
const VUELTA = 9.4 // empieza a rebobinar
const FIN = 11.2
// El saludo del vendedor de máscaras de Majora's Mask. La pausa va antes de la pregunta
const FRASE = ["Te has encontrado con un terrible destino.", "¿Verdad?"]
const LETRA = 0.05
const PAUSA = 0.9
// Lo que salta del escritorio. La tele, la placa (tiene cable) y lo colgado en la pared se quedan
const SUELTOS = [
  "boom",
  "clock",
  "plant",
  "frame",
  "pad",
  "clip",
  "duck",
  "book",
  "oca",
  "hada",
  "cart",
  "ball",
]
const suave = (a) => a * a * (3 - 2 * a)

export function crearImpacto({ O, X, c, calm, fin }) {
  let piezas = []
  let t = 0
  let golpeo = false
  let rebobina = false
  let mira = false
  let letras = 0
  const texto = document.querySelector("#destino")
  const quieto = { flash: 0, temblor: 0, oscuro: 0 }
  Object.assign(X, quieto, { impacto: false })

  function empieza() {
    X.impacto = true
    t = 0
    golpeo = rebobina = mira = false
    letras = 0
    S.embiste()
    c.zoomHome()
  }

  function golpe() {
    golpeo = true
    X.flash = calm ? 0 : 1
    X.temblor = calm ? 0 : 0.05
    X.oscuro = 1
    S.rumor(0)
    S.estruendo()
    c.calla()
    c.stat(1)
    c.say("La luna cayó", "Nadie tocó la canción a tiempo.")
    if (calm) return
    piezas = SUELTOS.map((k) => ({
      o: O[k],
      p: O[k].position.clone(),
      r: O[k].rotation.clone(),
      v: [
        (Math.random() - 0.5) * 0.5,
        0.9 + Math.random() * 0.9,
        Math.random() * 0.22,
      ],
      g: [1, 1, 1].map(() => (Math.random() - 0.5) * 2.2),
      d: [0, 0, 0],
      giro: 0,
    }))
  }

  function mueve(h, vuelta) {
    for (const q of piezas) {
      if (!vuelta && (q.d[1] > 0 || q.v[1] > 0)) {
        q.v[1] -= 5.5 * h
        q.d = q.d.map((d, i) => d + q.v[i] * h)
        q.giro += h
        if (q.d[1] <= 0) {
          q.d[1] = 0
          if (q.v[1] < -0.5) S.cae()
          q.v[1] = q.v[1] < -0.5 ? -q.v[1] * 0.3 : 0
        }
      }
      const k = 1 - vuelta
      q.o.position.set(
        q.p.x + q.d[0] * k,
        q.p.y + q.d[1] * k,
        q.p.z + q.d[2] * k,
      )
      const a = Math.min(0.55, q.giro) * k
      q.o.rotation.set(
        q.r.x + q.g[0] * a,
        q.r.y + q.g[1] * a,
        q.r.z + q.g[2] * a,
      )
    }
  }

  // La máscara habla letra por letra; para lectores de pantalla la frase va entera en aria-label
  function habla() {
    const [a, b] = FRASE.map(tr)
    const u = t - HABLA
    const n =
      u < a.length * LETRA + PAUSA
        ? Math.min(a.length, Math.floor(u / LETRA))
        : a.length + Math.floor((u - a.length * LETRA - PAUSA) / LETRA)
    const van = calm ? a.length + b.length : Math.min(n, a.length + b.length)
    if (van <= letras) return
    if (van % 2) S.letra()
    letras = van
    texto.firstChild.textContent = a.slice(0, van)
    texto.lastChild.textContent = b.slice(0, Math.max(0, van - a.length))
  }

  function calla() {
    document.body.classList.remove("destino")
    texto.replaceChildren()
    texto.removeAttribute("aria-label")
  }

  // Clic o Esc: no obliga a ver la escena entera
  function salta() {
    if (t > MASCARA && t < VUELTA) t = VUELTA
  }

  function avanza(h) {
    t += h
    X.flash = Math.max(0, X.flash - h * 1.1)
    X.temblor = Math.max(0, X.temblor - h * 0.03)
    const b = X.ball
    if (t < GOLPE) {
      const u = (t / GOLPE) ** 2
      b.position.set(c.xLuna(), 1.42 - 0.34 * u, -0.36 + 0.5 * u)
      b.scale.setScalar(1.5 + 0.9 * u)
      if (!calm) X.temblor = 0.004 + 0.012 * u
      return
    }
    if (!golpeo) golpe()
    b.visible = false
    if (t >= MASCARA && !mira) {
      mira = true
      texto.replaceChildren(
        document.createElement("span"),
        document.createElement("b"),
      )
      texto.setAttribute("aria-label", FRASE.map(tr).join(" "))
      document.body.classList.add("destino")
      c.vista("masc")
      S.destino()
    }
    if (t >= HABLA && t < VUELTA) habla()
    if (t >= VUELTA && !rebobina) {
      rebobina = true
      calla()
      c.zoomHome()
      S.rebobina()
      c.stat(1)
    }
    const vuelta = rebobina
      ? suave(Math.min(1, (t - VUELTA) / (FIN - VUELTA)))
      : 0
    X.oscuro = 1 - vuelta
    mueve(h, vuelta)
    if (rebobina) c.stat(0.55)
    if (t < FIN) return
    for (const q of piezas) {
      q.o.position.copy(q.p)
      q.o.rotation.copy(q.r)
    }
    piezas = []
    b.position.set(-0.13, 2.35, -0.36)
    b.scale.setScalar(1)
    Object.assign(X, quieto, { impacto: false })
    fin(false)
  }

  function pinta(x) {
    x.fillStyle = rebobina ? "#0d1830" : "#1a0503"
    x.fillRect(0, 0, 1024, 776)
    x.fillStyle = rebobina ? "#a9c4ff" : "#ff6a4a"
    x.font = "800 128px Archivo"
    x.fillText(tr(rebobina ? "Rebobinando" : "Se acabó"), 60, 380, 900)
    if (!rebobina) x.fillText(tr("el tiempo"), 60, 510, 900)
  }

  return { empieza, avanza, pinta, salta }
}

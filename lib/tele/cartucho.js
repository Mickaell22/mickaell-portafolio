// Juego del cartucho dorado: una culebra que se come bugs. Lógica sin DOM para poder probarla sola.
import { L, tr } from "./idioma.js"

export const COLS = 16
export const FILAS = 11
const LADO = 64
const ALTO = 72 // franja del marcador
const DIR = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}
const en = (lista, [a, b]) => lista.some(([x, y]) => x === a && y === b)

export const nuevo = () => ({
  tipo: "cartucho",
  cuerpo: [
    [5, 5],
    [4, 5],
    [3, 5],
  ],
  dir: [1, 0],
  cola: [], // giros pendientes: dos teclas rápidas no se pierden
  bug: [11, 5],
  puntos: 0,
  reloj: 0,
  fin: false,
})

export function gira(g, tecla) {
  const d = DIR[tecla]
  if (!d) return
  if (g.fin) return void Object.assign(g, nuevo())
  const previa = g.cola.at(-1) ?? g.dir
  // Ni la misma dirección ni media vuelta sobre sí misma
  if (previa[0] * d[0] + previa[1] * d[1] === 0 && g.cola.length < 2)
    g.cola.push(d)
}

export function paso(g, azar = Math.random) {
  g.dir = g.cola.shift() ?? g.dir
  const cabeza = [g.cuerpo[0][0] + g.dir[0], g.cuerpo[0][1] + g.dir[1]]
  const come = en([g.bug], cabeza)
  const resto = come ? g.cuerpo : g.cuerpo.slice(0, -1)
  const fuera =
    cabeza[0] < 0 || cabeza[1] < 0 || cabeza[0] >= COLS || cabeza[1] >= FILAS
  if (fuera || en(resto, cabeza)) {
    g.fin = true
    return "choca"
  }
  g.cuerpo = [cabeza, ...resto]
  if (!come) return null
  g.puntos++
  const libres = []
  for (let x = 0; x < COLS; x++)
    for (let y = 0; y < FILAS; y++)
      if (!en(g.cuerpo, [x, y])) libres.push([x, y])
  if (!libres.length) {
    g.fin = true
    return "choca"
  }
  g.bug = libres[Math.floor(azar() * libres.length)]
  return "come"
}

export const ritmo = (g) => Math.max(0.085, 0.17 - g.puntos * 0.004)

export function pinta(x, g, record) {
  x.fillStyle = "#101b12"
  x.fillRect(0, 0, 1024, 776)
  x.fillStyle = "#16261a"
  for (let i = 0; i < COLS * FILAS; i++) {
    const a = i % COLS
    const b = Math.floor(i / COLS)
    if ((a + b) % 2) x.fillRect(a * LADO, ALTO + b * LADO, LADO, LADO)
  }
  const [bx, by] = [(g.bug[0] + 0.5) * LADO, ALTO + (g.bug[1] + 0.5) * LADO]
  x.strokeStyle = x.fillStyle = "#ff5a4a"
  x.lineWidth = 5
  for (const k of [-1, 1])
    for (const o of [-12, 0, 12]) {
      x.beginPath()
      x.moveTo(bx, by + o * 0.6)
      x.lineTo(bx + k * 26, by + o * 1.5)
      x.stroke()
    }
  x.beginPath()
  x.ellipse(bx, by, 15, 20, 0, 0, 7)
  x.fill()
  g.cuerpo.forEach(([a, b], i) => {
    x.fillStyle = i ? (i % 2 ? "#d8a52c" : "#e8bd4c") : "#ffe08a"
    x.beginPath()
    x.roundRect(a * LADO + 3, ALTO + b * LADO + 3, LADO - 6, LADO - 6, 14)
    x.fill()
  })
  const [ca, cb] = g.cuerpo[0]
  x.fillStyle = "#14100a"
  for (const k of [-1, 1]) {
    x.beginPath()
    x.arc(
      (ca + 0.5) * LADO + g.dir[0] * 12 + g.dir[1] * k * 13,
      ALTO + (cb + 0.5) * LADO + g.dir[1] * 12 + g.dir[0] * k * 13,
      6,
      0,
      7,
    )
    x.fill()
  }
  x.fillStyle = "#f6efdd"
  x.font = "700 46px Archivo"
  x.fillText(L("Bugs: {0}", g.puntos), 40, 54)
  x.textAlign = "right"
  x.fillText(L("Récord: {0}", record), 984, 54)
  x.textAlign = "left"
  if (!g.fin) return
  x.fillStyle = "#0b0f10d9"
  x.fillRect(0, 250, 1024, 290)
  x.fillStyle = "#ffd24a"
  x.font = "800 130px Archivo"
  x.fillText(tr("Te ganaron"), 60, 390, 900)
  x.fillStyle = "#f6efdd"
  x.font = "600 50px Archivo"
  x.fillText(tr("Toca una flecha para otra partida"), 64, 480, 900)
}

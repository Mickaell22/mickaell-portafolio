// Todo el sonido de la portada. Es sintetizado: no se descarga ningún archivo.
// El navegador solo deja sonar después de un gesto, así que sin gesto todo esto no hace nada.
let ac, sal, blanco
let mudo = false
try {
  mudo = localStorage.mudo === "1"
} catch {}

export const A = () => {
  if (!ac) {
    ac = new AudioContext()
    const c = ac.createDynamicsCompressor()
    sal = ac.createGain()
    sal.gain.value = mudo ? 0 : 1
    sal.connect(c).connect(ac.destination)
    blanco = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    const d = blanco.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (!document.hidden) ac.resume()
  return ac
}
export const salida = () => sal
export const estaMudo = () => mudo
export function silencia(v) {
  mudo = v
  try {
    localStorage.mudo = v ? "1" : "0"
  } catch {}
  if (ac) sal.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.03)
}
for (const q of ["click", "keydown"])
  addEventListener(q, () => A(), { capture: true })
document.addEventListener("visibilitychange", () => {
  if (ac) document.hidden ? ac.suspend() : ac.resume()
})

// Nota: frecuencia, duración, espera, volumen, onda y frecuencia final
export function tone(f, d, t = 0, v = 0.05, ty = "triangle", f1 = f) {
  if (!ac) return
  const o = ac.createOscillator(),
    g = ac.createGain(),
    l = ac.createBiquadFilter(),
    n = ac.currentTime + t
  l.type = "lowpass"
  l.frequency.value = 1500
  o.type = ty
  o.frequency.setValueAtTime(f, n)
  if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, n + d)
  g.gain.setValueAtTime(0, n)
  g.gain.linearRampToValueAtTime(v, n + Math.min(0.015, d / 3))
  g.gain.exponentialRampToValueAtTime(0.0005, n + d)
  o.connect(l).connect(g).connect(sal)
  o.start(n)
  o.stop(n + d)
}
// Soplo de ruido filtrado: de f0 a f1
function soplo(d, t, v, f0, f1 = f0, tipo = "bandpass", q = 0.8) {
  if (!ac) return
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    n = ac.currentTime + t
  s.buffer = blanco
  s.loop = true
  f.type = tipo
  f.Q.value = q
  f.frequency.setValueAtTime(f0, n)
  f.frequency.exponentialRampToValueAtTime(f1, n + d)
  g.gain.setValueAtTime(0, n)
  g.gain.linearRampToValueAtTime(v, n + Math.min(0.02, d / 4))
  g.gain.exponentialRampToValueAtTime(0.0005, n + d)
  s.connect(f).connect(g).connect(sal)
  s.start(n, Math.random())
  s.stop(n + d)
}
const azar = (a, b) => a + Math.random() * (b - a)

let rumor
export const S = {
  clic() {
    soplo(0.03, 0, 0.12, 2400)
    tone(420, 0.05, 0, 0.025, "square")
  },
  estatica() {
    soplo(0.22, 0, 0.07, 3000, 1800, "highpass", 0.2)
    tone(95, 0.09, 0, 0.1, "sine")
  },
  lampara(on) {
    soplo(0.025, 0, 0.3, on ? 2600 : 1900)
    soplo(0.03, 0.06, 0.2, on ? 3200 : 1500)
    tone(on ? 190 : 140, 0.06, 0.06, 0.07, "square")
  },
  reloj() {
    for (let i = 0; i < 10; i++)
      tone(i % 2 ? 1180 : 1390, 0.09, i * 0.045, 0.035, "square")
    for (let i = 0; i < 4; i++) soplo(0.02, 0.55 + i * 0.16, 0.16, 2800)
  },
  tic(i, v) {
    soplo(0.025, 0, v, i % 2 ? 2100 : 2900, undefined, "bandpass", 3)
  },
  gato() {
    if (!ac) return
    const n = ac.currentTime + 0.25,
      o = ac.createOscillator(),
      f = ac.createBiquadFilter(),
      g = ac.createGain()
    o.type = "sawtooth"
    o.frequency.setValueAtTime(430, n)
    o.frequency.linearRampToValueAtTime(690, n + 0.2)
    o.frequency.linearRampToValueAtTime(610, n + 0.45)
    o.frequency.linearRampToValueAtTime(370, n + 0.85)
    // La boca se abre y se cierra
    f.type = "bandpass"
    f.Q.value = 2.2
    f.frequency.setValueAtTime(700, n)
    f.frequency.linearRampToValueAtTime(1700, n + 0.3)
    f.frequency.linearRampToValueAtTime(600, n + 0.85)
    g.gain.setValueAtTime(0, n)
    g.gain.linearRampToValueAtTime(0.11, n + 0.1)
    g.gain.setValueAtTime(0.11, n + 0.45)
    g.gain.exponentialRampToValueAtTime(0.0005, n + 0.9)
    o.connect(f).connect(g).connect(sal)
    o.start(n)
    o.stop(n + 0.9)
  },
  hojas() {
    for (let i = 0; i < 4; i++)
      soplo(0.09, i * 0.06, azar(0.04, 0.08), azar(3500, 6000))
  },
  papel() {
    soplo(0.2, 0, 0.1, 1800, 5200)
    soplo(0.08, 0.2, 0.08, 4200, 2600)
  },
  libreta() {
    tone(120, 0.1, 0, 0.1, "sine")
    soplo(0.24, 0.05, 0.1, 1400, 4200)
  },
  foto() {
    soplo(0.03, 0, 0.25, 3800)
    soplo(0.05, 0.09, 0.2, 2200)
    tone(1568, 0.5, 0.12, 0.025, "sine")
  },
  lentes(on) {
    soplo(0.5, 0, 0.09, on ? 500 : 1800, on ? 1900 : 450)
    soplo(0.025, on ? 0.95 : 1.1, 0.2, 3400)
  },
  pato() {
    tone(420, 0.13, 0, 0.1, "sawtooth", 760)
    tone(700, 0.17, 0.13, 0.09, "sawtooth", 360)
  },
  patea() {
    tone(190, 0.16, 0, 0.2, "sine", 70)
    soplo(0.05, 0, 0.2, 900)
  },
  bota(v) {
    tone(130, 0.14, 0, Math.min(0.2, v * 0.16), "sine", 62)
  },
  cae() {
    soplo(0.06, 0, azar(0.06, 0.16), azar(500, 2600))
    tone(azar(110, 320), 0.1, 0, 0.08, "triangle", 80)
  },
  escaner() {
    tone(1245, 0.11, 0, 0.05, "square")
    tone(1245, 0.11, 0.16, 0.05, "square")
  },
  placa(i) {
    tone(520 + i * 130, 0.07, 0, 0.035, "square")
    tone(780 + i * 130, 0.1, 0.07, 0.035, "square")
  },
  serial() {
    tone(azar(1100, 1400), 0.012, 0, 0.012, "square")
  },
  mete() {
    soplo(0.16, 0, 0.1, 700, 1500)
    tone(110, 0.1, 0.15, 0.16, "square")
    soplo(0.03, 0.15, 0.25, 2200)
    ;[880, 1175, 1568].forEach((f, i) =>
      tone(f, 0.16, 0.3 + i * 0.09, 0.04, "square"),
    )
  },
  hada() {
    ;[1319, 1760, 2093].forEach((f, i) => tone(f, 0.35, i * 0.1, 0.045, "sine"))
  },
  ocarina() {
    soplo(0.18, 0, 0.05, 900, 1600)
    tone(587, 0.3, 0.05, 0.05, "sine")
  },
  esquina() {
    ;[784, 1047, 1319].forEach((f, i) => tone(f, 0.3, i * 0.08, 0.05))
  },
  gana() {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) =>
      tone(f, 0.28, i * 0.1, 0.05, "square"),
    )
  },
  pierde() {
    ;[330, 262, 196].forEach((f, i) =>
      tone(f, 0.24, i * 0.13, 0.06, "sawtooth"),
    )
  },
  gira() {
    tone(260, 0.03, 0, 0.02, "square")
  },
  enviado() {
    tone(784, 0.18, 0, 0.05, "sine")
    tone(1175, 0.4, 0.12, 0.05, "sine")
  },
  error() {
    tone(196, 0.16, 0, 0.06, "square")
    tone(165, 0.26, 0.15, 0.06, "square")
  },
  fiesta() {
    for (let i = 0; i < 8; i++)
      tone(523 * 2 ** (i / 6), 0.14, i * 0.06, 0.04, "square")
  },
  hora(modo) {
    ;[
      [440, 330, 220],
      [392, 494, 587],
      [523, 659, 784],
    ][modo].forEach((f, i) => tone(f, 0.6, 0.6 + i * 0.13, 0.035, "sine"))
  },
  // La máscara: madera que tiembla y dos notas que no se llevan bien
  mascara() {
    for (let i = 0; i < 9; i++)
      soplo(
        0.03,
        i * 0.055,
        azar(0.1, 0.22),
        azar(700, 1500),
        undefined,
        "bandpass",
        4,
      )
    tone(110, 2.4, 0.1, 0.12, "sawtooth", 104)
    tone(155.6, 2.4, 0.1, 0.07, "sawtooth", 147)
  },
  // Retumbo continuo mientras la luna baja: n va de 0 a 1
  rumor(n) {
    if (!ac) return
    if (!rumor) {
      if (!n) return
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter()
      s.buffer = blanco
      s.loop = true
      f.type = "lowpass"
      f.frequency.value = 110
      rumor = ac.createGain()
      rumor.gain.value = 0
      s.connect(f).connect(rumor).connect(sal)
      s.start()
    }
    rumor.gain.setTargetAtTime(n * 0.55, ac.currentTime, n ? 0.4 : 0.08)
  },
  embiste() {
    tone(900, 0.95, 0, 0.1, "sawtooth", 70)
    soplo(0.95, 0, 0.3, 2600, 160)
  },
  estruendo() {
    soplo(2.6, 0, 0.9, 900, 60, "lowpass", 0.5)
    tone(70, 2.6, 0, 0.4, "sine", 30)
    for (let i = 0; i < 6; i++)
      soplo(0.12, 0.1 + i * 0.13, 0.16, azar(1800, 5000))
  },
  // Cajita de música desafinada para la frase del destino
  destino() {
    tone(55, 6, 0, 0.16, "sine")
    tone(58.3, 6, 0, 0.1, "sine")
    ;[659, 622, 523, 622, 494, 466, 392, 370].forEach((f, i) =>
      tone(f * azar(0.99, 1.01), 1.5, 0.5 + i * 0.52, 0.05, "sine"),
    )
  },
  letra() {
    tone(azar(165, 205), 0.06, 0, 0.05, "square")
  },
  rebobina() {
    for (let i = 0; i < 16; i++)
      tone(180 + i * 62, 0.16, i * 0.1, 0.035, "sine")
    soplo(1.7, 0, 0.1, 500, 4200)
  },
}

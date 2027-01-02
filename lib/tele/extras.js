// Referencias personales: ESP32-S3, ocarina, máscara con luna y QR de la tesis. Todo modelado aquí, sin archivos ni música de los juegos.
import * as T from "three"
import { luna } from "./luna.js"
import { crearImpacto } from "./impacto.js"
import { S, salida } from "./sonido.js"
import { tr, L, ruta } from "./idioma.js"
const QR = [
  "11111110010101100010001111111",
  "10000010100000101110101000001",
  "10111010100110110001001011101",
  "10111010101011011100101011101",
  "10111010010111001011101011101",
  "10000010010010100010101000001",
  "11111110101010101010101111111",
  "00000000100100000000000000000",
  "10000010101111100101011001110",
  "00010001011010110011010110110",
  "01100010101000111000100010000",
  "10101001110110010000110001000",
  "11110110000011110000101100001",
  "11101000110001011110101110011",
  "00010110101011111000110011100",
  "11111001010001100011000110101",
  "10111110000010100101010101100",
  "10101100101110010111001110111",
  "11110010000011111101000011001",
  "10101100000100110010101000000",
  "10101011100110011111111110111",
  "00000000101101010000100011000",
  "11111110010001111111101011100",
  "10000010011111000011100010011",
  "10111010000101010011111111001",
  "10111010011111011001110001101",
  "10111010000110011111111111110",
  "10000010011111010010001101101",
  "11111110100110100111001110100",
]
const NOTA = {
  ArrowUp: ["U", 587.33, 0],
  ArrowLeft: ["L", 493.88, 1],
  ArrowRight: ["R", 440, 2],
  ArrowDown: ["D", 349.23, 3],
  a: ["A", 293.66, 4],
}
// Repertorio completo: 12 de Ocarina of Time y 9 de Majora's Mask, con los botones de Nintendo 64. Solo los botones; el sonido es sintetizado.
const CANC = {
  LURLUR: ["nana", "Nana de Zelda"],
  ULRULR: ["epona", "Canción de Epona"],
  DRLDRL: ["saria", "Canción de Saria"],
  RDURDU: ["sol", "Canción del Sol"],
  RADRAD: ["tiempo", "Canción del Tiempo"],
  ADUADU: ["tormenta", "Canción de la Tormenta"],
  AULRLR: ["bosque", "Minueto del Bosque"],
  DADARDRD: ["fuego", "Bolero del Fuego"],
  ADRRL: ["agua", "Serenata del Agua"],
  ADARDA: ["espiritu", "Réquiem del Espíritu"],
  LRRALRD: ["sombra", "Nocturno de la Sombra"],
  URURLU: ["luz", "Preludio de la Luz"],
  LRDLRD: ["curacion", "Canción de la Curación"],
  DLUDLU: ["vuelo", "Canción del Vuelo"],
  DARDAR: ["inverso", "Tiempo Inverso"],
  RRAADD: ["doble", "Tiempo Doble"],
  ULULARA: ["despertar", "Sonata del Despertar"],
  ARLARLRA: ["goron", "Nana Goron"],
  LULRDLR: ["olas", "Bossa Nova de las Olas"],
  RLRDRUL: ["elegia", "Elegía al Vacío"],
  RDADRU: ["orden", "Oda al Orden"],
}
const DE = Object.fromEntries(Object.values(NOTA).map((n) => [n[0], n]))
const TODAS = Object.keys(CANC),
  AURA = {
    fuego: ["#ff3a12", 150, 0.2],
    agua: ["#2f8dff", 130, 0.18],
    espiritu: ["#ffa338", 130, 0.2],
    sombra: ["#7a3cff", 70, 0.05],
    luz: ["#fff4d8", 170, 0.34],
    bosque: ["#58e07a", 110, 0.17],
  }
const GUIA = [
  ["MotoVox", "Intercomunicador para motos, sin internet"],
  ["QR Shield", "Mi tesis: a dónde lleva un QR antes de abrirlo"],
  ["ApplyJob", "Ofertas de 13 fuentes en una sola lista corta"],
  ["MickStudio", "Un estudio tipo OBS dentro de Android"],
  ["mcp-obs", "Dile a Claude qué quieres y OBS lo hace"],
  ["RestoVentas", "Ventas de restaurante con pedidos por IA"],
  ["Facilito", "Inventario y chat con IA para negocios de comida"],
  ["Predicción renal", "Detección temprana con XGBoost y PSO"],
  ["claude-sudo-askpass", "Ventana de sudo con sonidos y sustos"],
  ["Videos de gatos", "Dos al día, generados con Python"],
]
const SERIE = [
  "> ESP32-S3, doble USB-C",
  "> firmware propio en C++",
  "> consola web servida desde la flash",
  "> WebSocket y JSON, sin app",
  "> se maneja desde el teléfono",
  "> laboratorio WiFi y BLE: listo",
]
const LARGO = 36
const LED = ["#35d6ff", "#8a5cff", "#ff3d7f", "#ffb020", "#3dff8a"]
export function extras(c) {
  const { sc, O, hot, top, mk, say, A, salto } = c
  const X = {
    hada: 0,
    pista: null,
    tres: [],
    halladas: new Set(),
    aura: null,
    auraT: 0,
    brote: 0,
    oca: false,
    notas: [],
    luna: 0,
    lluvia: 0,
    led: 0,
    rayo: 0,
    linea: 0,
    des: 0,
    repite: null,
  }
  try {
    for (const s of JSON.parse(localStorage.canciones || "[]"))
      if (CANC[s]) X.halladas.add(s)
  } catch {}
  // Tres al azar; no repite las de la vez anterior. Con la luna cayendo, una siempre la detiene
  const elige = () => {
    const q = TODAS.filter((s) => !X.tres.includes(s) && s !== X.pista)
    for (let i = q.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0
      ;[q[i], q[j]] = [q[j], q[i]]
    }
    const a = X.pista ? [X.pista] : []
    X.pista = null
    if (X.luna && !a.includes("RADRAD")) a.push("RADRAD")
    for (const s of q) if (a.length < 3 && !a.includes(s)) a.push(s)
    X.tres = a
  }
  const tx = (w, h, f) => {
    const [k, x] = mk(w, h)
    f(x)
    const t = new T.CanvasTexture(k)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const M = (g, m, p = [0, 0, 0], r) => {
    const o = new T.Mesh(g, m)
    o.position.set(...p)
    if (r) o.rotation.set(...r)
    o.castShadow = o.receiveShadow = true
    return o
  }
  const std = (color, roughness = 0.5, metalness = 0, e = {}) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, ...e })
  const pon = (k, g, label, fn) => {
    g.userData = { label, fn, key: k }
    O[k] = g
    hot.push(g)
    sc.add(g)
  }
  // Placa, en milímetros
  {
    const g = new T.Group(),
      oro = std("#d9b25a", 0.35, 0.9),
      met = std("#b9bcc0", 0.32, 0.95),
      neg = std("#121212", 0.6)
    const pcb = tx(408, 1008, (x) => {
      x.fillStyle = "#0c0e11"
      x.fillRect(0, 0, 408, 1008)
      x.strokeStyle = "#1d242b"
      x.lineWidth = 5
      for (let i = 0; i < 13; i++) {
        x.beginPath()
        x.moveTo(60 + i * 22, 560)
        x.lineTo(60 + i * 22, 640 + i * 14)
        x.lineTo(i % 2 ? 40 : 368, 700 + i * 17)
        x.stroke()
      }
      x.strokeStyle = "#c79c4a"
      x.lineWidth = 9
      x.beginPath()
      x.moveTo(60, 20)
      for (let i = 0; i < 6; i++) {
        x.lineTo(60 + i * 48, 20)
        x.lineTo(60 + i * 48, 80)
        x.lineTo(84 + i * 48, 80)
        x.lineTo(84 + i * 48, 20)
      }
      x.stroke()
      x.fillStyle = "#d9b25a"
      for (let i = 0; i < 22; i++)
        for (const a of [22, 386]) {
          x.beginPath()
          x.arc(a, 150 + i * 38, 12, 0, 7)
          x.fill()
        }
      x.fillStyle = "#e8ecef"
      x.textAlign = "center"
      const g = (s, a, b, f) => {
        x.save()
        x.translate(a, b)
        x.rotate(Math.PI)
        x.font = f
        x.fillText(s, 0, 0)
        x.restore()
      }
      g("ESP32-S3", 204, 600, "700 44px Archivo")
      for (const [s, a, b] of [
        ["BOOT", 98, 790],
        ["RST", 314, 790],
        ["UART", 98, 850],
        ["USB", 314, 850],
      ])
        g(s, a, b, "600 24px Archivo")
    })
    const top1 = new T.MeshStandardMaterial({ map: pcb, roughness: 0.5 })
    g.add(
      M(
        new T.BoxGeometry(25.5, 1.6, 63),
        [neg, neg, top1, neg, neg, neg],
        [0, 9, 0],
      ),
    )
    const can = tx(360, 360, (x) => {
      x.fillStyle = "#c9ccd0"
      x.fillRect(0, 0, 360, 360)
      x.translate(360, 360)
      x.rotate(Math.PI)
      x.fillStyle = "#3a3d41"
      x.font = "700 42px Archivo"
      x.fillText("ESP32-S3", 34, 120)
      x.font = "600 28px Archivo"
      x.fillText("WROOM-1", 34, 164)
      x.fillText("WiFi + BLE", 34, 300)
    })
    g.add(
      M(
        new T.BoxGeometry(17, 3, 17),
        [met, met, std("#fff", 0.4, 0.7, { map: can }), met, met, met],
        [0, 11.2, -14],
      ),
    )
    for (const a of [-6, 6]) {
      g.add(M(new T.BoxGeometry(9, 3.2, 7.4), met, [a, 11.4, 29]))
      g.add(M(new T.BoxGeometry(7.4, 1.7, 0.3), neg, [a, 11.4, 32.75]))
      g.add(M(new T.BoxGeometry(4, 1.6, 4), met, [a * 1.15, 10.6, 20.5]))
      g.add(
        M(new T.CylinderGeometry(1.1, 1.1, 1, 14), neg, [a * 1.15, 11.8, 20.5]),
      )
    }
    for (const a of [-11.4, 11.4])
      g.add(M(new T.BoxGeometry(2.4, 2.5, 53), neg, [a, 6.9, 1.5]))
    const pin = new T.InstancedMesh(new T.BoxGeometry(0.64, 8, 0.64), oro, 44),
      m4 = new T.Matrix4()
    for (let i = 0; i < 44; i++)
      pin.setMatrixAt(
        i,
        m4.makeTranslation(i % 2 ? 11.4 : -11.4, 4, -22.8 + (i >> 1) * 2.37),
      )
    pin.castShadow = true
    g.add(pin)
    X.lm = std("#fff", 0.3, 0, {
      emissive: new T.Color(LED[0]),
      emissiveIntensity: 5,
    })
    g.add(M(new T.BoxGeometry(3.4, 1.6, 3.4), X.lm, [0, 10.6, 12]))
    X.halo = new T.Mesh(
      new T.PlaneGeometry(75, 75),
      new T.MeshBasicMaterial({
        map: tx(128, 128, (x) => {
          const q = x.createRadialGradient(64, 64, 0, 64, 64, 64)
          q.addColorStop(0, "#fff")
          q.addColorStop(0.3, "#555")
          q.addColorStop(1, "#000")
          x.fillStyle = q
          x.fillRect(0, 0, 128, 128)
        }),
        color: LED[0],
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    )
    X.halo.rotation.x = -Math.PI / 2
    X.halo.position.set(0, 13, 12)
    g.add(X.halo)
    g.scale.setScalar(0.0023)
    g.position.set(0.4, top, 0.3)
    g.rotation.y = Math.PI - 0.42
    pon("esp", g, "ESP32-S3: cambiar el LED", () => {
      X.led = (X.led + 1) % LED.length
      if (c.canal() !== "esp") {
        X.linea = 0
        salto("esp")
        c.zoom("esp")
      } else {
        X.linea = SERIE.length * LARGO
        c.paint()
      }
      S.placa(X.led)
    })
    g.updateMatrixWorld(true)
    const s = g.localToWorld(new T.Vector3(6, 11.4, 33)),
      s2 = g.localToWorld(new T.Vector3(8, 9, 48)),
      y = top + 0.005
    const cab = M(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([
          s,
          s2,
          new T.Vector3(0.5, y, 0.1),
          new T.Vector3(0.6, y, 0.03),
          new T.Vector3(0.585, y, -0.12),
          new T.Vector3(0.6, y, -0.4),
        ]),
        60,
        0.0042,
        10,
      ),
      std("#1a1b1e", 0.6),
    )
    sc.add(cab)
    const fi = M(
      new T.BoxGeometry(11, 5, 15),
      std("#17181a", 0.5),
      [6, 11.4, 40],
    )
    g.add(fi)
  }
  // Ocarina de cerámica
  {
    const g = new T.Group(),
      cer = new T.MeshPhysicalMaterial({
        color: "#2b5fae",
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
      }),
      osc = std("#0a1222", 0.9),
      pl = std("#cfd3da", 0.28, 0.9)
    const pts = []
    for (let i = 0; i <= 28; i++) {
      const u = i / 28
      pts.push(
        new T.Vector2(
          Math.max(
            0.0004,
            0.03 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.72),
          ),
          (u - 0.5) * 0.118,
        ),
      )
    }
    g.add(
      M(new T.LatheGeometry(pts, 40), cer, [0, 0.03, 0], [0, 0, Math.PI / 2]),
    )
    const bo = M(
      new T.CylinderGeometry(0.0085, 0.0135, 0.036, 24),
      cer,
      [0.022, 0.03, -0.036],
      [-Math.PI / 2 + 0.12, 0, 0],
    )
    bo.scale.z = 0.75
    g.add(bo)
    const rad = (u) =>
      0.03 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.72)
    {
      const u = 0.72,
        b = M(
          new T.TorusGeometry(rad(u) + 0.0004, 0.0022, 10, 44),
          pl,
          [-(u - 0.5) * 0.118, 0.03, 0],
          [0, Math.PI / 2, 0],
        )
      g.add(b)
    }
    for (const [u, a, s] of [
      [0.3, 0.5, 0.0052],
      [0.44, 0.62, 0.0056],
      [0.58, 0.55, 0.005],
      [0.37, 1.15, 0.0042],
      [0.52, 1.2, 0.0042],
    ]) {
      const R = rad(u)
      const h = M(new T.SphereGeometry(s, 18, 10), osc, [
        -(u - 0.5) * 0.118,
        0.03 + Math.sin(a) * R * 0.985,
        Math.cos(a) * R * 0.985,
      ])
      h.scale.setScalar(1)
      h.lookAt(h.position.x, 0.03 + Math.sin(a) * 9, Math.cos(a) * 9)
      h.scale.z = 0.22
      h.castShadow = false
      g.add(h)
    }
    g.position.set(0.735, top, 0.335)
    g.rotation.y = 0.35
    g.scale.setScalar(1.12)
    pon("oca", g, "Tocar la ocarina", () => {
      S.ocarina()
      X.oca = true
      X.notas = []
      elige()
      document.body.classList.add("oca")
      c.verTv()
      say(
        "Ocarina",
        L(
          "Usa las flechas y la A. En la tele hay tres canciones al azar; las otras {0} también funcionan si te las sabes.",
          TODAS.length - 3,
        ),
      )
      c.paint()
    })
  }
  // Máscara de madera pintada
  {
    const g = new T.Group(),
      s = new T.Shape()
    s.moveTo(0, 0.078)
    s.bezierCurveTo(0.03, 0.112, 0.1, 0.108, 0.108, 0.05)
    s.bezierCurveTo(0.112, -0.005, 0.05, -0.06, 0, -0.108)
    s.bezierCurveTo(-0.05, -0.06, -0.112, -0.005, -0.108, 0.05)
    s.bezierCurveTo(-0.1, 0.108, -0.03, 0.112, 0, 0.078)
    const W = 1024,
      px = (a) => (a / 0.24 + 0.5) * W,
      py = (b) => (0.5 - b / 0.24) * W,
      cor = (x, k) => {
        const q = (a, b) => [px(a * k), py((b + 0.005) * k - 0.005)]
        x.beginPath()
        x.moveTo(...q(0, 0.078))
        x.bezierCurveTo(...q(0.03, 0.112), ...q(0.1, 0.108), ...q(0.108, 0.05))
        x.bezierCurveTo(...q(0.112, -0.005), ...q(0.05, -0.06), ...q(0, -0.108))
        x.bezierCurveTo(
          ...q(-0.05, -0.06),
          ...q(-0.112, -0.005),
          ...q(-0.108, 0.05),
        )
        x.bezierCurveTo(...q(-0.1, 0.108), ...q(-0.03, 0.112), ...q(0, 0.078))
      }
    const cur = (x, w, c, ...p) => {
      x.strokeStyle = c
      x.lineWidth = w
      x.lineCap = "round"
      for (const k of [-1, 1]) {
        x.beginPath()
        x.moveTo(px(k * p[0]), py(p[1]))
        x.bezierCurveTo(
          px(k * p[2]),
          py(p[3]),
          px(k * p[4]),
          py(p[5]),
          px(k * p[6]),
          py(p[7]),
        )
        x.stroke()
      }
    }
    const mad = (x, n, a) => {
      x.globalAlpha = a
      x.strokeStyle = "#000"
      for (let i = 0; i < n; i++) {
        const q = Math.random() * W
        x.lineWidth = 1 + Math.random() * 3
        x.beginPath()
        x.moveTo(q, 0)
        x.bezierCurveTo(q + 26, 340, q - 26, 680, q + 12, W)
        x.stroke()
      }
      x.globalAlpha = 1
    }
    const mp = tx(W, W, (x) => {
      x.fillStyle = "#3a1550"
      x.fillRect(0, 0, W, W)
      cor(x, 0.97)
      x.strokeStyle = "#d9822b"
      x.lineWidth = 20
      x.stroke()
      cor(x, 0.9)
      x.fillStyle = "#5a2080"
      x.fill()
      x.strokeStyle = "#1d0a2c"
      x.lineWidth = 9
      x.stroke()
      const d = x.createLinearGradient(0, py(0.09), 0, py(-0.1))
      d.addColorStop(0, "#a8233f")
      d.addColorStop(0.55, "#c93a35")
      d.addColorStop(1, "#5c1030")
      x.fillStyle = d
      x.beginPath()
      x.moveTo(px(0), py(0.074))
      x.bezierCurveTo(
        px(0.012),
        py(0.05),
        px(0.036),
        py(0.03),
        px(0.03),
        py(-0.006),
      )
      x.bezierCurveTo(
        px(0.026),
        py(-0.04),
        px(0.01),
        py(-0.07),
        px(0),
        py(-0.098),
      )
      x.bezierCurveTo(
        px(-0.01),
        py(-0.07),
        px(-0.026),
        py(-0.04),
        px(-0.03),
        py(-0.006),
      )
      x.bezierCurveTo(
        px(-0.036),
        py(0.03),
        px(-0.012),
        py(0.05),
        px(0),
        py(0.074),
      )
      x.fill()
      x.strokeStyle = "#f0b23a"
      x.lineWidth = 9
      x.stroke()
      cur(x, 15, "#e8a030", 0.012, 0.07, 0.03, 0.1, 0.075, 0.094, 0.092, 0.062)
      cur(
        x,
        7,
        "#2fa095",
        0.018,
        0.061,
        0.036,
        0.084,
        0.068,
        0.08,
        0.083,
        0.056,
      )
      cur(
        x,
        13,
        "#2fa095",
        0.092,
        0.02,
        0.084,
        -0.012,
        0.058,
        -0.036,
        0.034,
        -0.058,
      )
      cur(
        x,
        8,
        "#e8a030",
        0.083,
        0.006,
        0.072,
        -0.018,
        0.05,
        -0.036,
        0.032,
        -0.048,
      )
      x.fillStyle = "#f0b23a"
      for (const k of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const a = 0.088 - i * 0.0135,
            b = -0.004 - i * 0.0125
          x.beginPath()
          x.arc(px(k * a), py(b - 0.006), 8, 0, 7)
          x.fill()
        }
        for (let i = 0; i < 4; i++) {
          x.beginPath()
          x.moveTo(px(k * (0.03 - i * 0.004)), py(-0.02 - i * 0.014))
          x.lineTo(px(k * (0.044 - i * 0.006)), py(-0.022 - i * 0.014))
          x.lineTo(px(k * (0.031 - i * 0.004)), py(-0.028 - i * 0.014))
          x.fill()
        }
      }
      x.fillStyle = "#2a0c1e"
      for (let i = 0; i < 5; i++) {
        const b = -0.03 - i * 0.011,
          w = 0.016 - i * 0.0024
        x.beginPath()
        x.moveTo(px(-w), py(b + 0.003))
        x.quadraticCurveTo(px(0), py(b - 0.005), px(w), py(b + 0.003))
        x.quadraticCurveTo(px(0), py(b - 0.001), px(-w), py(b + 0.003))
        x.fill()
      }
      for (const k of [-1, 1]) {
        const q = x.createRadialGradient(
          px(k * 0.055),
          py(0.026),
          40,
          px(k * 0.055),
          py(0.026),
          135,
        )
        q.addColorStop(0, "rgba(14,3,22,.95)")
        q.addColorStop(0.7, "rgba(14,3,22,.45)")
        q.addColorStop(1, "rgba(14,3,22,0)")
        x.fillStyle = q
        x.beginPath()
        x.arc(px(k * 0.055), py(0.026), 135, 0, 7)
        x.fill()
      }
      mad(x, 150, 0.13)
      x.strokeStyle = "rgba(235,215,180,.34)"
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * W,
          b = Math.random() * W,
          l = 8 + Math.random() * 34
        x.lineWidth = 1 + Math.random() * 2
        x.beginPath()
        x.moveTo(a, b)
        x.lineTo(a + l * (Math.random() - 0.5), b + l)
        x.stroke()
      }
    })
    const bu = tx(W, W, (x) => {
      x.fillStyle = "#999"
      x.fillRect(0, 0, W, W)
      cor(x, 0.9)
      x.fillStyle = "#bbb"
      x.fill()
      x.strokeStyle = "#333"
      x.lineWidth = 10
      x.stroke()
      cur(x, 15, "#eee", 0.012, 0.07, 0.03, 0.1, 0.075, 0.094, 0.092, 0.062)
      cur(
        x,
        13,
        "#eee",
        0.092,
        0.02,
        0.084,
        -0.012,
        0.058,
        -0.036,
        0.034,
        -0.058,
      )
      mad(x, 220, 0.3)
    })
    bu.colorSpace = T.NoColorSpace
    for (const q of [mp, bu]) {
      q.repeat.set(1 / 0.24, 1 / 0.24)
      q.offset.set(0.5, 0.5)
    }
    const geo = new T.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.008,
      bevelSegments: 6,
      curveSegments: 48,
    })
    {
      const q = geo.attributes.position
      for (let i = 0; i < q.count; i++)
        q.setZ(i, q.getZ(i) + 0.014 - 2.4 * q.getX(i) ** 2)
      geo.computeVertexNormals()
    }
    g.add(
      M(
        geo,
        new T.MeshStandardMaterial({
          map: mp,
          bumpMap: bu,
          bumpScale: 1.4,
          roughness: 0.38,
        }),
      ),
    )
    const ojo = tx(256, 256, (x) => {
      const q = x.createRadialGradient(128, 128, 0, 128, 128, 128)
      for (const [a, c] of [
        [0, "#0b1407"],
        [0.15, "#0b1407"],
        [0.18, "#2f8a3a"],
        [0.28, "#d8351a"],
        [0.44, "#ff6a14"],
        [0.62, "#ffb51f"],
        [0.86, "#ffd84a"],
        [1, "#b05a10"],
      ])
        q.addColorStop(a, c)
      x.fillStyle = q
      x.fillRect(0, 0, 256, 256)
      x.globalAlpha = 0.3
      x.strokeStyle = "#7a1a08"
      x.lineWidth = 2
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * 6.283
        x.beginPath()
        x.moveTo(128 + 34 * Math.cos(a), 128 + 34 * Math.sin(a))
        x.lineTo(
          128 + (74 + Math.random() * 34) * Math.cos(a),
          128 + (74 + Math.random() * 34) * Math.sin(a),
        )
        x.stroke()
      }
    })
    X.mm = new T.MeshStandardMaterial({
      map: ojo,
      roughness: 0.12,
      emissive: "#fff",
      emissiveMap: ojo,
      emissiveIntensity: 0.3,
    })
    const aro = std("#c9852c", 0.32, 0.55),
      osc = std("#1a0926", 0.6),
      oro = std("#e8b84a", 0.3, 0.7)
    const eg = new T.SphereGeometry(
      0.021,
      36,
      20,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2,
    )
    eg.rotateX(Math.PI / 2)
    {
      const p = eg.attributes.position,
        u = eg.attributes.uv
      for (let i = 0; i < p.count; i++)
        u.setXY(i, p.getX(i) / 0.042 + 0.5, p.getY(i) / 0.042 + 0.5)
    }
    for (const k of [-1, 1]) {
      const e = new T.Group()
      e.position.set(k * 0.055, 0.026, 0.0275)
      e.rotation.y = k * 0.26
      const b = M(eg, X.mm)
      b.scale.z = 0.5
      e.add(
        b,
        M(new T.TorusGeometry(0.0222, 0.0028, 12, 44), aro),
        M(new T.TorusGeometry(0.0266, 0.0018, 10, 44), osc),
      )
      g.add(e)
      const ceja = new T.CatmullRomCurve3(
        [
          [0.014, 0.05, 0.033],
          [0.034, 0.064, 0.036],
          [0.06, 0.066, 0.03],
          [0.084, 0.052, 0.02],
        ].map(([a, b, c]) => new T.Vector3(k * a, b, c)),
      )
      g.add(M(new T.TubeGeometry(ceja, 26, 0.0036, 10), aro))
    }
    const rom = M(new T.OctahedronGeometry(0.011), oro, [0, 0.044, 0.034])
    rom.scale.set(0.8, 1.9, 0.5)
    g.add(rom)
    const na = M(
      new T.OctahedronGeometry(0.011),
      std("#7c1630", 0.45),
      [0, -0.004, 0.034],
    )
    na.scale.set(0.75, 2.6, 0.6)
    g.add(na)
    const ray = (a, b) =>
        new T.MeshStandardMaterial({
          roughness: 0.45,
          map: tx(8, 128, (x) => {
            x.fillStyle = a
            x.fillRect(0, 0, 8, 128)
            x.fillStyle = b
            for (let i = 0; i < 4; i++) x.fillRect(0, 34 + i * 26, 8, 11)
          }),
        }),
      pa = ray("#e0952e", "#8a2a18"),
      pb = ray("#5a2472", "#2fa095")
    for (const k of [-1, 1])
      [
        [0.03, 0.101, 0.03, -0.16],
        [0.072, 0.104, 0.052, -0.5],
        [0.108, 0.074, 0.05, -1.02],
        [0.117, 0.03, 0.055, -1.5],
        [0.1, -0.018, 0.046, -1.95],
        [0.072, -0.054, 0.036, -2.2],
      ].forEach(([a, b, l, r], i) => {
        const q = [
          k * (a + Math.sin(-r) * l * 0.3),
          b + Math.cos(r) * l * 0.3,
          0.001,
        ]
        g.add(
          M(new T.ConeGeometry(0.0112, l, 18), i % 2 ? pa : pb, q, [
            0,
            0,
            k * r,
          ]),
        )
        g.add(
          M(
            new T.TorusGeometry(0.0098, 0.0018, 8, 22),
            oro,
            [k * (a - Math.sin(-r) * 0.004), b - Math.cos(r) * 0.004, 0.001],
            [Math.PI / 2, k * -r, 0],
          ),
        )
      })
    g.position.set(-0.5, 1.3, -0.6)
    g.rotation.z = 0.07
    g.scale.setScalar(1.12)
    pon("masc", g, "No la mires mucho", () => {
      S.mascara()
      if (X.luna) fin(false)
      else cae()
    })
  }
  // Hada en un frasco: da pistas de canciones
  {
    const g = new T.Group(),
      vid = new T.MeshPhysicalMaterial({
        color: "#d6fff2",
        transparent: true,
        opacity: 0.2,
        roughness: 0.04,
        clearcoat: 1,
        side: T.DoubleSide,
        depthWrite: false,
      })
    const pf = [
        [0.0005, 0],
        [0.03, 0],
        [0.036, 0.006],
        [0.037, 0.03],
        [0.036, 0.06],
        [0.03, 0.078],
        [0.015, 0.09],
        [0.0135, 0.108],
        [0.018, 0.112],
      ].map(([a, b]) => new T.Vector2(a, b)),
      v = M(new T.LatheGeometry(pf, 44), vid)
    v.castShadow = false
    g.add(
      v,
      M(
        new T.CylinderGeometry(0.0135, 0.0115, 0.024, 22),
        std("#9a6b3c", 0.9),
        [0, 0.116, 0],
      ),
    )
    const cu = M(
      new T.TorusGeometry(0.0148, 0.0022, 8, 30),
      std("#b08d57", 0.9),
      [0, 0.097, 0],
      [Math.PI / 2, 0, 0],
    )
    g.add(cu)
    const f = (X.ha = new T.Group())
    const cuerpo = M(
      new T.SphereGeometry(0.0062, 18, 12),
      new T.MeshBasicMaterial({ color: "#eafcff" }),
    )
    cuerpo.castShadow = false
    f.add(cuerpo)
    const am = new T.MeshBasicMaterial({
        color: "#bdf3ff",
        transparent: true,
        opacity: 0.62,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      as = new T.Shape()
    as.moveTo(0, 0)
    as.bezierCurveTo(0.006, 0.02, 0.026, 0.022, 0.022, 0.009)
    as.bezierCurveTo(0.02, 0.002, 0.008, -0.002, 0, 0)
    X.alas = [-1, 1].map((k) => {
      const a = new T.Mesh(new T.ShapeGeometry(as, 10), am)
      a.scale.x = k
      f.add(a)
      return a
    })
    const ha = new T.Sprite(
      new T.SpriteMaterial({
        map: tx(128, 128, (x) => {
          const q = x.createRadialGradient(64, 64, 0, 64, 64, 64)
          q.addColorStop(0, "#fff")
          q.addColorStop(0.18, "#9fe9ff")
          q.addColorStop(0.5, "#123a4a")
          q.addColorStop(1, "#000")
          x.fillStyle = q
          x.fillRect(0, 0, 128, 128)
        }),
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    )
    ha.scale.setScalar(0.085)
    f.add(ha)
    f.position.y = 0.045
    g.add(f)
    g.position.set(-0.13, top, 0.05)
    pon("hada", g, "Hay algo en el frasco", () => {
      if (X.impacto) return
      if (X.luna) return O.oca.userData.fn()
      X.hada = 8
      S.hada()
      const q = TODAS.filter((s) => !X.halladas.has(s)),
        s = q[(Math.random() * q.length) | 0]
      if (!s)
        return say(
          "¡Oye!",
          "Ya tocaste las 21 canciones. No me queda nada que enseñarte.",
        )
      X.pista = s
      say(
        "¡Oye, escucha!",
        L(
          "Te falta: {0}. Abre la ocarina y te la muestro en la tele.",
          tr(CANC[s][1]),
        ),
      )
    })
  }
  // Cartucho dorado sobre la tele: arranca un juego en la pantalla
  {
    const g = new T.Group(),
      am = std("#d8a52c", 0.34, 0.75),
      s = new T.Shape(),
      w = 0.058,
      h = 0.074
    s.moveTo(-w, 0)
    s.lineTo(w, 0)
    s.lineTo(w, h * 0.72)
    s.quadraticCurveTo(w, h, w * 0.66, h)
    s.lineTo(-w * 0.66, h)
    s.quadraticCurveTo(-w, h, -w, h * 0.72)
    s.closePath()
    g.add(
      M(
        new T.ExtrudeGeometry(s, {
          depth: 0.013,
          bevelEnabled: true,
          bevelSize: 0.0015,
          bevelThickness: 0.0015,
          bevelSegments: 3,
          curveSegments: 16,
        }),
        am,
      ),
    )
    const et = tx(512, 384, (x) => {
      const q = x.createLinearGradient(0, 0, 512, 384)
      q.addColorStop(0, "#16324a")
      q.addColorStop(1, "#4a1636")
      x.fillStyle = q
      x.fillRect(0, 0, 512, 384)
      x.globalAlpha = 0.3
      for (let i = 0; i < 32; i++)
        if ((i + (i >> 3)) % 2) {
          x.fillStyle = "#fff"
          x.fillRect((i % 8) * 64, 256 + (i >> 3) * 32, 64, 32)
        }
      x.globalAlpha = 1
      x.fillStyle = "#ffd24a"
      x.textAlign = "center"
      x.font = "800 132px Archivo"
      x.fillText("MICK", 256, 138)
      x.fillStyle = "#f6efdd"
      x.font = "800 104px Archivo"
      x.fillText("64", 256, 236)
    })
    g.add(
      M(
        new T.PlaneGeometry(0.084, 0.052),
        new T.MeshStandardMaterial({ map: et, roughness: 0.4 }),
        [0, 0.038, 0.0147],
      ),
    )
    for (const k of [-1, 1])
      for (let i = 0; i < 4; i++)
        g.add(
          M(new T.BoxGeometry(0.008, 0.0022, 0.002), std("#8a6414", 0.5, 0.6), [
            k * 0.0505,
            0.016 + i * 0.008,
            0.0146,
          ]),
        )
    g.position.set(0.235, c.tvTop(0.235, -0.16) + 0.002, -0.16)
    g.rotation.set(-0.1, 0.2, 0)
    const base = g.position.y
    pon("cart", g, "Cartucho dorado: jugar", () => {
      X.brinco = 1
      S.mete()
      c.cartucho()
    })
    X.saltaCartucho = (h) => {
      if (!X.brinco) return
      X.brinco = Math.max(0, X.brinco - h * 2.2)
      g.position.y = base + Math.sin(X.brinco * Math.PI) * 0.05
    }
  }
  // La luna que cae
  X.ball = luna()
  X.ball.position.set(-0.13, 2.3, -0.36)
  X.ball.visible = false
  sc.add(X.ball)
  // QR de la tesis, pegado en la pared
  {
    const n = QR.length,
      t = tx(560, 700, (x) => {
        x.fillStyle = "#f4efe2"
        x.fillRect(0, 0, 560, 700)
        x.fillStyle = "#14110d"
        const s = Math.floor(440 / n),
          o = (560 - s * n) / 2
        QR.forEach((f, j) =>
          [...f].forEach(
            (b, i) => b === "1" && x.fillRect(o + i * s, o + j * s, s, s),
          ),
        )
        x.font = "800 62px Archivo"
        x.textAlign = "center"
        x.fillText(tr("¿Lo abrirías?"), 280, 620, 500)
      })
    const g = new T.Group()
    g.add(
      M(
        new T.PlaneGeometry(0.168, 0.21),
        new T.MeshStandardMaterial({ map: t, roughness: 0.85 }),
      ),
    )
    const ci = std("#c9b98a", 0.7, 0, { transparent: true, opacity: 0.8 })
    g.add(
      M(new T.PlaneGeometry(0.06, 0.022), ci, [0, 0.103, 0.002], [0, 0, 0.06]),
    )
    g.position.set(0.87, 1.25, -0.606)
    g.rotation.z = -0.05
    pon("qr", g, "Un QR sospechoso", () => {
      c.zoom("qr")
      S.escaner()
      say(
        "QR Shield",
        "Mi tesis averigua a dónde lleva un QR antes de que lo abras. Este va a su repositorio.",
        ["Ver el proyecto", ruta.proyecto("qr-shield")],
      )
    })
  }
  // Tres días
  function cae() {
    if (X.impacto) return
    salir()
    X.luna = 72
    X.aviso = false
    X.ball.visible = true
    c.zoomHome()
    say(
      "Quedan tres días",
      "Recupera el tiempo con la ocarina, o toca la máscara para rendirte.",
    )
    campana()
    c.stat(1)
    c.paint()
  }
  function fin(bien) {
    X.luna = 0
    S.rumor(0)
    X.des = 1
    c.stat(1.2)
    say(
      "Amanecer del primer día",
      bien
        ? "Volviste a tiempo. Lo aprendido se queda contigo."
        : "Vuelta a empezar. Esta vez ya sabes la canción.",
    )
    campana()
    c.paint()
  }
  const golpe = crearImpacto({ O, X, c, calm: c.calm, fin })
  function campana() {
    c.tone(196, 2.6, 0, 0.1, "sine")
    c.tone(294, 2, 0, 0.05, "sine")
    c.tone(466, 1.4, 0, 0.025, "sine")
  }
  function salir() {
    X.oca = false
    X.repite = null
    document.body.classList.remove("oca")
  }
  function sopla(f, d = 0.75) {
    const a = A(),
      n = a.currentTime,
      o = a.createOscillator(),
      o2 = a.createOscillator(),
      v = a.createOscillator(),
      vg = a.createGain(),
      g = a.createGain(),
      g2 = a.createGain()
    o.type = "sine"
    o2.type = "triangle"
    o.frequency.value = o2.frequency.value = f
    v.frequency.value = 5.2
    vg.gain.setValueAtTime(0, n)
    vg.gain.linearRampToValueAtTime(f * 0.011, n + 0.35)
    v.connect(vg)
    vg.connect(o.frequency)
    vg.connect(o2.frequency)
    g2.gain.value = 0.22
    g.gain.setValueAtTime(0, n)
    g.gain.linearRampToValueAtTime(0.13, n + 0.04)
    g.gain.setValueAtTime(0.13, n + d * 0.5)
    g.gain.exponentialRampToValueAtTime(0.0005, n + d)
    o.connect(g)
    o2.connect(g2).connect(g)
    g.connect(salida())
    for (const q of [o, o2, v]) {
      q.start(n)
      q.stop(n + d + 0.05)
    }
  }
  let ruido
  function llueve(s) {
    X.lluvia = s
    const a = A()
    if (!ruido) {
      const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
        d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const q = a.createBufferSource(),
        f = a.createBiquadFilter()
      q.buffer = b
      q.loop = true
      f.type = "bandpass"
      f.frequency.value = 1400
      f.Q.value = 0.4
      ruido = a.createGain()
      ruido.gain.value = 0
      q.connect(f).connect(ruido).connect(salida())
      q.start()
    }
    ruido.gain.setTargetAtTime(0.035, a.currentTime, 0.8)
  }
  const EF = {
    tiempo() {
      if (X.luna) return fin(true)
      c.hora()
      say("Canción del Tiempo", "Mira la ventana y el reloj.")
    },
    sol() {
      c.noche()
      say("Canción del Sol", "Del día a la noche, y al revés.")
    },
    tormenta() {
      llueve(28)
      say("Canción de la Tormenta", "Escucha la ventana.")
    },
    epona() {
      say(
        "Canción de Epona",
        "No tengo caballo, pero hice MotoVox: un intercomunicador para motos que funciona sin internet.",
      )
    },
    saria() {
      c.cinta(1)
      say("Canción de Saria", "Te la pongo en Surco, mi reproductor de música.")
    },
    nana() {
      salir()
      c.buzon()
    },
    curacion() {
      if (X.luna) return fin(true)
      say("Canción de la Curación", "La máscara se queda tranquila. Por ahora.")
    },
    vuelo() {
      salir()
      salto("guia")
    },
    inverso() {
      cae()
    },
    bosque() {
      X.brote = 14
      S.hojas()
      say("Minueto del Bosque", "Mira la planta.")
    },
    fuego() {
      say("Bolero del Fuego", "Así se siente un deploy un viernes.")
    },
    agua() {
      llueve(20)
      say("Serenata del Agua", "Sube la marea. La placa no es impermeable.")
    },
    espiritu() {
      say(
        "Réquiem del Espíritu",
        "Arena y sol. En Guayaquil solo falta la arena.",
      )
    },
    sombra() {
      c.lampara(0)
      c.gato()
      S.gato()
      say("Nocturno de la Sombra", "No estás solo. Mira la ventana.")
    },
    luz() {
      c.lampara(1)
      say("Preludio de la Luz", "Ahora sí se ve todo el escritorio.")
    },
    doble() {
      if (X.luna) {
        X.luna = Math.max(0.5, X.luna - 12)
        say("Tiempo Doble", "Acabas de gastar doce horas.")
      } else {
        c.hora()
        c.hora()
        say("Tiempo Doble", "Medio día en un segundo.")
      }
    },
    despertar() {
      c.despierta()
      say("Sonata del Despertar", "Arriba todos, incluido el pato.")
    },
    goron() {
      c.lampara(0)
      c.cinta(0)
      say("Nana Goron", "Shh. El escritorio se durmió.")
    },
    olas() {
      c.cinta(2)
      say("Bossa Nova de las Olas", "La radio se la sabía.")
    },
    elegia() {
      if (!X.copia) {
        X.copia = O.duck.clone()
        X.copia.userData = {}
        X.copia.position.x += 0.075
        X.copia.position.z += 0.03
        X.copia.rotation.y -= 0.7
        sc.add(X.copia)
      }
      say("Elegía al Vacío", "Ahora hay dos patos. Uno no responde.")
    },
    orden() {
      if (X.luna) {
        fin(true)
        say("Oda al Orden", "Los gigantes sostuvieron la luna.")
      } else
        say(
          "Oda al Orden",
          "Los gigantes te escucharon. Vuelve cuando caiga la luna.",
        )
    },
  }
  let ultN = 0
  X.nota = (k) => {
    const n = NOTA[k] || NOTA[k.toLowerCase()]
    if (!X.oca || !n) return false
    if (X.repite) return true
    const ya = performance.now()
    if (ya - ultN > 4000) X.notas = []
    ultN = ya
    sopla(n[1])
    X.notas.push(n)
    if (X.notas.length > 8) X.notas.shift()
    c.paint()
    const l = X.notas.map((q) => q[0]).join(""),
      s = [8, 7, 6, 5]
        .map((i) => (l.length >= i ? l.slice(-i) : ""))
        .find((q) => CANC[q])
    if (s) {
      X.halladas.add(s)
      try {
        localStorage.canciones = JSON.stringify([...X.halladas])
      } catch {}
      X.repite = { s, i: -1, t: 0.7 }
      say(L("Tocaste: {0}", tr(CANC[s][1])), "")
    }
    return true
  }
  // Como en el juego: al acertar, la ocarina repite sola la canción en el pentagrama y después llega el efecto
  function repite(h) {
    const q = X.repite
    if ((q.t -= h) > 0) return
    if (q.i < 0) {
      X.notas = []
      q.i = 0
      q.t = 0.15
    } else if (q.i < q.s.length) {
      const n = DE[q.s[q.i++]],
        larga = q.i % 3 === 0 || q.i === q.s.length
      X.notas.push(n)
      sopla(n[1], larga ? 0.85 : 0.45)
      q.t = larga ? 0.62 : 0.31
    } else if (q.i++ === q.s.length) {
      ;[523, 659, 784, 1047].forEach((f, i) =>
        c.tone(f, 0.5, i * 0.09, 0.03, "sine"),
      )
      q.t = 0.8
    } else {
      const id = CANC[q.s][0]
      X.repite = null
      X.notas = []
      if (AURA[id]) {
        X.aura = AURA[id]
        X.auraT = 14
      }
      EF[id]()
    }
    c.paint()
  }
  X.canc = CANC
  X.salir = salir
  X.fin = fin
  X.saltaFinal = golpe.salta
  const fl = (x, k, a, b, s) => {
    x.save()
    x.translate(a, b)
    if (k === "A") {
      x.fillStyle = "#58a8ff"
      x.beginPath()
      x.arc(0, 0, s, 0, 7)
      x.fill()
      x.fillStyle = "#06121f"
      x.font = `800 ${s * 1.35}px Archivo`
      x.textAlign = "center"
      x.fillText("A", 0, s * 0.48)
    } else {
      x.rotate(({ U: 0, R: 1, D: 2, L: 3 }[k] * Math.PI) / 2)
      x.fillStyle = "#ffd24a"
      x.beginPath()
      x.moveTo(0, -s)
      x.lineTo(s * 0.95, s * 0.75)
      x.lineTo(-s * 0.95, s * 0.75)
      x.closePath()
      x.fill()
    }
    x.restore()
  }
  // Devuelve true si dibujó la pantalla entera
  X.pinta = (x, canal) => {
    if (X.oca) {
      x.fillStyle = "#0a1a16"
      x.fillRect(0, 0, 1024, 776)
      x.fillStyle = "#7fb8a2"
      for (let i = 0; i < 5; i++) x.fillRect(60, 110 + i * 62, 904, 4)
      X.notas.forEach((n, i) => fl(x, n[0], 130 + i * 108, 112 + n[2] * 62, 34))
      x.font = "700 50px Archivo"
      x.fillStyle = "#7fb8a2"
      x.font = "600 40px Archivo"
      x.fillStyle = X.repite ? "#ffd24a" : "#7fb8a2"
      x.fillText(
        X.repite
          ? L("Tocaste: {0}", tr(CANC[X.repite.s][1]))
          : L("Canciones halladas: {0} de {1}", X.halladas.size, TODAS.length),
        60,
        70,
        904,
      )
      X.tres.forEach((s, i) => {
        x.fillStyle = X.halladas.has(s) ? "#ffd24a" : "#f6efdd"
        x.font = "700 42px Archivo"
        x.fillText(
          tr(CANC[s][1]).replace("Canción de", "De"),
          60,
          520 + i * 92,
          400,
        )
        const l = X.notas.map((n) => n[0]).join("")
        let van = X.repite ? (X.repite.s === s ? X.notas.length : 0) : s.length
        if (!X.repite) while (van && !l.endsWith(s.slice(0, van))) van--
        ;[...s].forEach((k, j) => {
          if (j < van) {
            x.fillStyle = "#f6efdd55"
            x.beginPath()
            x.arc(506 + j * 66, 505 + i * 92, 33, 0, 7)
            x.fill()
          }
          fl(x, k, 506 + j * 66, 505 + i * 92, 23)
        })
      })
      return true
    }
    if (X.impacto) {
      golpe.pinta(x)
      return true
    }
    if (X.luna) {
      const q = X.luna,
        h = Math.floor(q),
        m = Math.floor((q % 1) * 60),
        s = Math.floor((q * 3600) % 60),
        p = (v) => String(v).padStart(2, "0")
      x.fillStyle = q < 12 ? "#3a0a0a" : "#120a18"
      x.fillRect(0, 0, 1024, 776)
      x.fillStyle = "#f6efdd"
      x.font = "700 78px Archivo"
      x.fillText(
        tr(q > 48 ? "Primer día" : q > 24 ? "Segundo día" : "Último día"),
        64,
        190,
      )
      x.font = "800 212px Archivo"
      x.fillText(`${p(h)}:${p(m)}`, 54, 440)
      x.fillStyle = "#ffb45c"
      x.font = "700 78px Archivo"
      x.fillText(L("Quedan {0} horas", h), 64, X.aviso ? 560 : 620)
      if (X.aviso) {
        x.fillStyle = "#f6efdd"
        x.font = "700 50px Archivo"
        x.fillText(tr("Canción del Tiempo"), 64, 690, 440)
        ;[..."RADRAD"].forEach((k, i) => fl(x, k, 556 + i * 74, 672, 28))
      }
      return true
    }
    if (canal === "esp") {
      x.fillStyle = "#04100f"
      x.fillRect(0, 0, 1024, 776)
      x.fillStyle = "#9ff3ff"
      x.font = "800 104px Archivo"
      x.fillText("ESP32-S3", 60, 160)
      x.fillStyle = LED[X.led]
      x.beginPath()
      x.arc(900, 126, 40, 0, 7)
      x.fill()
      x.font = "600 47px ui-monospace,Menlo,Consolas,monospace"
      let n = Math.floor(X.linea)
      SERIE.forEach((l, i) => {
        const q = tr(l).slice(0, Math.max(0, n - i * LARGO))
        x.fillStyle = i === 5 ? "#3dff8a" : "#c9f5ee"
        x.fillText(q, 60, 270 + i * 78, 904)
      })
      return true
    }
    if (canal === "guia") {
      x.fillStyle = "#13245c"
      x.fillRect(0, 0, 1024, 776)
      const o = X.sc || 0,
        H = 150
      GUIA.concat(GUIA).forEach((g, i) => {
        const y = 130 + i * H - (o % (GUIA.length * H))
        if (y < -20 || y > 800) return
        x.fillStyle = i % 2 ? "#1b3180" : "#22409c"
        x.fillRect(30, y, 964, H - 10)
        x.fillStyle = "#ffd24a"
        x.font = "800 62px Archivo"
        x.fillText(tr(g[0]), 60, y + 62)
        x.fillStyle = "#f6efdd"
        x.font = "600 40px Archivo"
        x.fillText(tr(g[1]), 60, y + 114, 900)
      })
      x.fillStyle = "#0b1538"
      x.fillRect(0, 0, 1024, 120)
      x.fillStyle = "#fff"
      x.font = "800 76px Archivo"
      x.fillText(tr("También hice"), 50, 88)
      return true
    }
    return false
  }
  const col = new T.Color()
  let rep = 0
  X.tick = (h, t, canal, calm) => {
    if (X.repite) repite(h)
    X.saltaCartucho(h)
    rep += h
    col.set(LED[X.led])
    if (c.fiesta()) col.setHSL((t * 0.5) % 1, 1, 0.6)
    X.lm.emissive.lerp(col, 0.2)
    X.halo.material.color.copy(X.lm.emissive)
    X.lm.emissiveIntensity = calm ? 4 : 4 + 1.6 * Math.sin(t * 2.4)
    if (X.luna) {
      const antes = X.luna
      X.luna = Math.max(0, X.luna - h * 1.6)
      S.rumor(0.12 + 0.88 * (1 - X.luna / 72) ** 2)
      if (Math.ceil(antes / 24) !== Math.ceil(X.luna / 24)) campana()
      if (rep > 0.1) {
        rep = 0
        c.paint()
      }
      if (!X.aviso && X.luna < 67) {
        X.aviso = true
        S.hada()
        if (!X.oca)
          say(
            "¡Oye, escucha!",
            "Toca la Canción del Tiempo antes de que caiga. Tócame y te abro la ocarina.",
          )
      }
      if (!X.luna) {
        salir()
        golpe.empieza()
      }
    }
    if (X.impacto) {
      golpe.avanza(h)
      if (rep > 0.1) {
        rep = 0
        c.paint()
      }
    }
    X.auraT = Math.max(0, X.auraT - h)
    if (!X.auraT) X.aura = null
    X.brote = Math.max(0, X.brote - h)
    {
      const e = (X.esc ??= O.plant.scale.x),
        d = e * (X.brote > 0 ? 2.1 : 1)
      O.plant.scale.setScalar(
        O.plant.scale.x + (d - O.plant.scale.x) * (1 - Math.exp(-h * 2)),
      )
    }
    {
      X.hada = Math.max(0, X.hada - h)
      const f = X.ha.position,
        q = X.hada > 0,
        a = t * 2.1,
        k = 1 - Math.exp(-h * (q ? 3 : 5)),
        z = calm ? 0 : 1
      let [dx, dy, dz] = q
        ? [
            0.3 * Math.sin(a * 0.7) * z,
            0.3 + 0.1 * Math.sin(a * 1.3) * z,
            0.12 + 0.1 * Math.cos(a) * z,
          ]
        : [
            0.008 * Math.sin(t * 1.7) * z,
            0.045 + 0.012 * Math.sin(t * 2.3) * z,
            0.008 * Math.cos(t * 1.3) * z,
          ]
      // Con la luna cayendo deja el frasco: se pone junto a la tele y, con la ocarina abierta, señala la fila de la canción
      if (X.luna && X.aviso) {
        const fila = X.oca && !X.repite ? X.tres.indexOf("RADRAD") : -1
        const vaiven = [
          0.012 * Math.sin(t * 5) * z,
          0.008 * Math.sin(t * 3.1) * z,
        ]
        ;[dx, dy, dz] =
          fila < 0
            ? [0.15 + vaiven[0] * 2, 0.24 + vaiven[1] * 3, 0.07]
            : [
                0.487 + vaiven[0],
                0.4035 - ((505 + fila * 92) / 776) * 0.284 + vaiven[1] * 0.5,
                0.02,
              ]
      }
      f.x += (dx - f.x) * k
      f.y += (dy - f.y) * k
      f.z += (dz - f.z) * k
      X.alas.forEach(
        (m, i) =>
          (m.rotation.y =
            (i ? -1 : 1) * (calm ? 0.4 : 0.5 + 0.45 * Math.sin(t * 38))),
      )
    }
    if (!X.impacto) {
      const q = X.luna ? 1 - X.luna / 72 : 0,
        y = X.luna ? 1.68 - 0.26 * q : 2.35
      X.ball.position.y += (y - X.ball.position.y) * (1 - Math.exp(-h * 2.5))
      X.ball.position.x = c.xLuna()
      X.ball.scale.setScalar(1 + 0.5 * q)
      if (!calm && X.luna) X.ball.rotation.z = Math.sin(t * 0.7) * 0.03
      X.ball.visible = X.luna > 0 || X.ball.position.y < 2.3
      // El último día el cuarto ya vibra
      X.temblor = !calm && X.luna && X.luna < 24 ? 0.003 * (1 - X.luna / 24) : 0
    }
    X.mm.emissiveIntensity +=
      ((X.luna || X.impacto || X.aura === AURA.espiritu
        ? 1.7 + 0.5 * Math.sin(t * 3)
        : 0.3) -
        X.mm.emissiveIntensity) *
      0.08
    if (!X.luna && !X.oca && rep > 0.07) {
      if (canal === "esp" && X.linea < SERIE.length * LARGO) {
        X.linea += rep * 34
        S.serial()
        rep = 0
        c.paint()
      } else if (canal === "guia" && (!calm || rep > 6)) {
        X.sc = (X.sc || 0) + (calm ? 450 : rep * 62)
        rep = 0
        c.paint()
      }
    }
    X.rayo = Math.max(0, X.rayo - h * 1.7)
    if (X.lluvia) {
      X.lluvia = Math.max(0, X.lluvia - h)
      if (!calm && !X.rayo && Math.random() < h / 7) {
        X.rayo = 1
        c.tone(58, 2.4, 0.5, 0.16, "sine")
        c.tone(43, 2.8, 0.7, 0.14, "triangle")
      }
      if (!X.lluvia && ruido)
        ruido.gain.setTargetAtTime(0, A().currentTime, 1.2)
    }
  }
  // Gotas sobre la luz de la ventana
  const go = [...Array(70)].map(() => [
    Math.random() * 1024,
    Math.random() * 1024,
    0.5 + Math.random(),
  ])
  X.gotas = (x, d) => {
    x.strokeStyle = "#000"
    x.lineCap = "round"
    for (const g of go) {
      g[1] += d * 620 * g[2]
      if (g[1] > 1060) {
        g[1] = -60
        g[0] = Math.random() * 1024
      }
      x.lineWidth = 5 * g[2]
      x.beginPath()
      x.moveTo(g[0], g[1])
      x.lineTo(g[0] - 10 * g[2], g[1] + 64 * g[2])
      x.stroke()
    }
  }
  return X
}

import * as T from "three"
import { buzon } from "./buzon.js"
import { extras } from "./extras.js"
import * as CAR from "./cartucho.js"
import { A, S, tone, salida, silencia, estaMudo } from "./sonido.js"
import { tr, L, en, ruta, faltan } from "./idioma.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js"
const $ = (s) => document.querySelector(s)
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches
const r = new T.WebGLRenderer({ antialias: false })
r.setPixelRatio(Math.min(devicePixelRatio, 1.75))
r.shadowMap.enabled = true
r.toneMapping = T.ACESFilmicToneMapping
r.toneMappingExposure = 1.05
document.body.prepend(r.domElement)
const sc = new T.Scene()
sc.background = new T.Color("#080b0c")
sc.environment = new T.PMREMGenerator(r).fromScene(
  new RoomEnvironment(),
  0.04,
).texture
sc.environmentIntensity = 0.1
const cam = new T.PerspectiveCamera(30, 1, 0.05, 30)
const TL = new T.TextureLoader(),
  GL = new GLTFLoader(),
  tex = async (u, c) => {
    const t = await TL.loadAsync(u)
    if (c) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
// Los modelos llevan la geometría dentro del propio JSON
GL.register((p) => {
  const b = Uint8Array.from(atob(p.json.buffers[0].uri.split(",")[1]), (c) =>
    c.charCodeAt(0),
  ).buffer
  p.loadBuffer = () => Promise.resolve(b)
  return { name: "local" }
})
T.DefaultLoadingManager.onProgress = (u, a, b) => {
  const l = $("#load")
  if (l) l.textContent = L("Encendiendo el televisor: {0} de {1} piezas", a, b)
}
// Pared
const wt = await Promise.all([
  tex("/tele/t/color.webp", 1),
  tex("/tele/t/normal.webp"),
  tex("/tele/t/rough.webp"),
])
wt.forEach((t) => {
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(3.2, 2)
})
const wall = new T.Mesh(
  new T.PlaneGeometry(8, 5),
  new T.MeshStandardMaterial({
    map: wt[0],
    normalMap: wt[1],
    roughnessMap: wt[2],
    color: "#6f9a8e",
    normalScale: new T.Vector2(1.3, 1.3),
  }),
)
wall.position.set(0, 1.6, -0.62)
wall.receiveShadow = true
sc.add(wall)
// Modelos
const hot = [],
  O = {}
async function put(key, id, x, z, ry = 0, y = 0, s = 1, label, fn, pick) {
  const g = (await GL.loadAsync(`/tele/m/${id}.json`)).scene
  if (pick)
    [...g.children].forEach((c) => {
      if (!pick(c.name)) g.remove(c)
    })
  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true
      const a = m.material
      if (a.map) a.map.anisotropy = 8
    }
  })
  const h = new T.Group()
  h.add(g)
  h.position.set(x, y, z)
  h.rotation.y = ry
  h.scale.setScalar(s)
  sc.add(h)
  O[key] = h
  if (label) {
    h.userData = { label, fn, key }
    hot.push(h)
  }
  return h
}
await put("desk", "metal_office_desk", 0, 0)
const top = new T.Raycaster(
  new T.Vector3(0, 3, 0),
  new T.Vector3(0, -1, 0),
).intersectObject(O.desk, true)[0].point.y
await Promise.all([
  put(
    "tv",
    "Television_01",
    0.27,
    -0.14,
    -0.06,
    top,
    1,
    "Cambiar de canal",
    () => {
      zoom("tv")
      chan(1)
    },
  ),
  put(
    "boom",
    "boombox",
    -0.56,
    -0.12,
    0.24,
    top,
    0.92,
    "Surco: poner música",
    music,
  ),
  put(
    "lamp",
    "desk_lamp_arm_01",
    -0.9,
    -0.3,
    1.15 + Math.PI,
    top,
    1,
    "Apagar o encender la lámpara",
    lampT,
  ),
  put(
    "clock",
    "alarm_clock_01",
    0.42,
    -0.16,
    -0.2,
    top + 0.5,
    0.95,
    "Cambiar la hora del día",
    hora,
  ),
  put(
    "plant",
    "potted_plant_04",
    0.05,
    -0.2,
    0,
    top + 0.46,
    0.55,
    "Algo se movió en la ventana",
    () => {
      gatoX = 0
      S.hojas()
      S.gato()
      say(
        "Un gato",
        "Me gustan tanto que hice un programa que arma videos de gatos.",
      )
    },
  ),
  put(
    "frame",
    "standing_picture_frame_01",
    0.71,
    -0.14,
    -Math.PI / 2 - 0.34,
    top,
    1.12,
    "Quién soy",
    () => {
      S.foto()
      say(
        "Mickaell Morán",
        "Último semestre de Ingeniería de Software en la Universidad de Guayaquil.",
        ["Más sobre mí", ruta.yo],
      )
    },
  ),
  put("pad", "gamepad", 0.1, 0.26, 0.25, top, 0.72, "Jugar", play),
  put(
    "specs",
    "round_spectacles",
    0.55,
    0.21,
    -0.5,
    top + 0.025,
    1,
    "Ponerse los lentes",
    lentes,
  ),
  put("clip", "clipboard", -0.36, 0.25, 0.22, top, 1, "Ver el CV", () => {
    zoom("clip")
    S.papel()
    say(
      "Currículum",
      "Más de 30 incidencias de producción resueltas en Grupo Lucky.",
    )
  }),
  put(
    "ball",
    "football",
    0.88,
    0.13,
    0,
    top,
    0.95,
    "Patear",
    () => {
      if (!bola.on) bola.n = 0
      bola.on = 1
      bola.v = Math.min(1.9, Math.sqrt(Math.max(0, 12 * (0.62 - bola.y))))
      bola.w = 5 + Math.random() * 3
      bola.n++
      S.patea()
      say(
        bola.n > 1 ? L("{0} toques", bola.n) : "Buen toque",
        "Tócala en el aire para que no caiga.",
      )
    },
    (n) => n === "football_inflated",
  ),
  put(
    "duck",
    "rubber_duck_toy",
    -0.565,
    0.33,
    0.55,
    top,
    0.36,
    "Explicarle el problema al pato",
    pato,
  ),
  put(
    "book",
    "binder_notebook",
    -0.77,
    0.28,
    0.3,
    top,
    1,
    "Dejar un mensaje",
    () => {
      S.libreta()
      buzon()
    },
    (n) => n === "binder_notebook_closed",
  ),
])
O.book.children[0].children[0].position.set(-0.075, 0.002, 0)
const tvTop = (x, z) =>
  new T.Raycaster(
    new T.Vector3(x, 3, z),
    new T.Vector3(0, -1, 0),
  ).intersectObject(O.tv, true)[0].point.y
sc.updateMatrixWorld(true)
O.clock.position.y = tvTop(0.42, -0.16) + 0.009
O.plant.position.y = tvTop(0.05, -0.2)
O.clock.traverse((m) => {
  if (m.isMesh && /Glass/.test(m.material.name)) {
    m.material = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.1,
      roughness: 0.05,
      color: "#fff",
    })
    m.castShadow = false
  }
})
O.specs.traverse((m) => {
  if (m.isMesh && /glass/.test(m.material.name)) {
    m.material = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.72,
      roughness: 0.06,
      color: "#4a1a26",
    })
  }
})
O.ball.children[0].children[0].position.set(0, 0.112, 0)
// Retrato y hoja
const yo = await tex("/tele/i/yo.webp", 1)
O.frame.traverse((m) => {
  if (m.isMesh && /artwork/.test(m.material.name)) {
    const b = new T.Box3().setFromObject(m)
    O.art = m
    m.material = new T.MeshStandardMaterial({ map: yo, roughness: 0.6 })
    const u = m.geometry.attributes.uv
    let a = [9, 9, -9, -9]
    for (let i = 0; i < u.count; i++) {
      a[0] = Math.min(a[0], u.getX(i))
      a[1] = Math.min(a[1], u.getY(i))
      a[2] = Math.max(a[2], u.getX(i))
      a[3] = Math.max(a[3], u.getY(i))
    }
    const uv = u.clone()
    for (let i = 0; i < u.count; i++)
      uv.setXY(
        i,
        (u.getX(i) - a[0]) / (a[2] - a[0]),
        0.06 + (0.76 * (u.getY(i) - a[1])) / (a[3] - a[1]),
      )
    m.geometry = m.geometry.clone()
    m.geometry.setAttribute("uv", uv)
    yo.flipY = false
    yo.needsUpdate = true
  }
  if (m.isMesh && /glass/.test(m.material.name)) m.visible = false
})
await document.fonts.load("700 80px Archivo")
const mk = (w, h) => {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return [c, c.getContext("2d")]
}
{
  const [c, x] = mk(840, 1188)
  x.fillStyle = "#f1ece0"
  x.fillRect(0, 0, 840, 1188)
  x.fillStyle = "#1c1a17"
  x.font = "700 74px Archivo"
  x.fillText("Mickaell Morán", 64, 140)
  x.font = "500 32px Archivo"
  x.fillText(tr("Desarrollador fullstack, web y móvil"), 66, 192)
  let y = 280
  for (const [h, l] of [
    [
      "Grupo Lucky",
      [
        "ERP corporativo: .NET, Angular y SQL Server",
        "Más de 30 incidencias de producción resueltas",
      ],
    ],
    [
      "Centro Tía Glenda",
      ["Sistema clínico en uso por el cliente", "React, Flask y PostgreSQL"],
    ],
    ["Herramientas propias", ["MickHub, mcp-context-server y Surco"]],
    [
      "Estudios",
      ["Ingeniería de Software, 10mo semestre", "Universidad de Guayaquil"],
    ],
  ]) {
    x.fillRect(66, y - 44, 708, 3)
    x.font = "700 38px Archivo"
    x.fillText(tr(h), 66, y + 14)
    x.font = "500 29px Archivo"
    l.forEach((t, i) => x.fillText(tr(t), 66, y + 62 + i * 42))
    y += 110 + l.length * 42
  }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  const p = new T.Mesh(
    new T.PlaneGeometry(0.19, 0.268),
    new T.MeshStandardMaterial({ map: t, roughness: 0.9, color: "#d8d2c6" }),
  )
  p.rotation.x = -Math.PI / 2
  p.position.set(0, 0.0095, 0.012)
  p.receiveShadow = true
  O.clip.add(p)
}
{
  const [c, x] = mk(512, 300)
  x.fillStyle = "#efe6d2"
  x.fillRect(0, 0, 512, 300)
  x.fillStyle = "#1c1a17"
  x.textAlign = "center"
  x.font = "700 104px Archivo"
  x.fillText(tr("Buzón"), 256, 150)
  x.font = "500 40px Archivo"
  x.fillText(tr("Déjame un mensaje"), 256, 222)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  const p = new T.Mesh(
    new T.PlaneGeometry(0.112, 0.0656),
    new T.MeshStandardMaterial({ map: t, roughness: 0.9 }),
  )
  p.rotation.x = -Math.PI / 2
  p.position.set(0.004, 0.0264, -0.03)
  p.receiveShadow = true
  O.book.add(p)
}
// Pantalla
const [sc2, s2] = mk(1024, 776),
  st = new T.CanvasTexture(sc2)
st.colorSpace = T.SRGBColorSpace
const load = (u) =>
  new Promise((k, no) => {
    const i = new Image()
    i.onload = () => k(i)
    i.onerror = () => no(new Error("No cargó " + u))
    i.src = u
  })
const IM = {}
for (const k of ["glenda", "hub", "mcp", "surco", "clasico"])
  IM[k] = await load(`/tele/i/${k}.webp`)
const CH = [
  [
    "Desarrollador fullstack, web y móvil",
    "Hoy trabajo en el ERP corporativo de Grupo Lucky. Cambia de canal para ver mis proyectos, o toca las cosas del escritorio.",
    null,
    "#ffb277",
  ],
  [
    "Centro Tía Glenda",
    "Sistema clínico para un centro de terapia. Entregado y en uso por el cliente.",
    "glenda",
    "#a9c4ff",
    ["Ver el proyecto", ruta.proyecto("centro-tia-glenda")],
  ],
  [
    "MickHub",
    "Mi cliente de git de escritorio para GitHub y Azure DevOps. Lo uso a diario.",
    "hub",
    "#7fe0a0",
    ["Ver el proyecto", ruta.proyecto("mickhub")],
  ],
  [
    "mcp-context-server",
    "Le da a Claude Code solo el código relevante: unos 770 tokens en vez de 12.100 en una consulta real.",
    "mcp",
    "#8fa4e8",
    ["Ver el proyecto", ruta.proyecto("mcp-context-server")],
  ],
  [
    "Surco",
    "Reproductor de música para Android, sin cuentas ni anuncios.",
    "surco",
    "#e0a06a",
    ["Ver el proyecto", ruta.proyecto("surco")],
  ],
  [
    "Cyber",
    "Señal codificada. Gira la perilla de abajo para sintonizar.",
    "cyber",
    "#62e08a",
  ],
  [
    "Buzón en vivo",
    "Mensajes que la gente dejó en la libreta. Deja el tuyo.",
    "msgs",
    "#ffd08a",
  ],
  [
    "ESP32-S3",
    "Mi laboratorio de radio: firmware propio en C++ que se maneja desde el teléfono. Toca la placa para cambiar el LED.",
    "esp",
    "#58d8e8",
  ],
  [
    "Guía de canales",
    "Más proyectos de mi GitHub, pasando como en la tele por cable.",
    "guia",
    "#8aa6ff",
    ["Ver todos los proyectos", ruta.proyectos],
  ],
  [
    "Mi primera versión",
    "Así era este portafolio antes de la tele. La dejé encendida por nostalgia.",
    "clasico",
    "#b9c2cc",
    ["Entrar a la primera versión", ruta.clasico],
  ],
]
let ch = 0,
  stat = 1,
  game = null,
  salva = null,
  sint = 3,
  msgs = null,
  mi = 0,
  rep = 0,
  quieto = 0,
  gatoX = -1,
  gatoT = 35,
  fiesta = 0,
  modo = 0,
  patoI = 0,
  patoV = 0,
  tec = ""
// Texto en varias líneas dentro de la pantalla
function parrafo(x, s, a, b, w, l, max) {
  let q = "",
    n = 0
  for (const p of s.split(/\s+/)) {
    if (x.measureText(q + p).width > w && q) {
      x.fillText(q, a, b + n++ * l, w)
      q = ""
      if (n >= max) return
    }
    q += p + " "
  }
  x.fillText(q, a, b + n * l, w)
}
function paintCyber(x) {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = 776
  const y = c.getContext("2d")
  y.fillStyle = "#04140a"
  y.fillRect(0, 0, 1024, 776)
  y.fillStyle = "#7dff9a"
  y.font = "800 150px Archivo"
  y.fillText("Cyber", 60, 250)
  y.font = "600 50px Archivo"
  parrafo(
    y,
    tr(
      sint
        ? "Pentesting y writeups. Sintoniza para leer."
        : "Writeups y laboratorios de pentesting. Esta sección está en construcción.",
    ),
    64,
    350,
    880,
    64,
    4,
  )
  for (let i = 0; i < 776; i += 16) {
    const d = sint ? (Math.random() - 0.5) * sint * 190 : 0
    x.drawImage(
      c,
      0,
      i,
      1024,
      16,
      d,
      sint ? (i + sint * 130) % 776 : i,
      1024,
      16,
    )
  }
  if (sint)
    for (let i = 0; i < sint * 3; i++) {
      x.fillStyle = `rgba(125,255,154,${Math.random() * 0.25})`
      x.fillRect(0, Math.random() * 776, 1024, Math.random() * 40)
    }
}
async function cargaMsgs() {
  try {
    const q = await fetch("/api/mensajes")
    msgs = q.ok ? await q.json() : []
  } catch {
    msgs = []
  }
  mi = 0
  if (CH[ch][2] === "msgs" && !game && !salva) paint()
}
function paintMsgs(x) {
  x.fillStyle = "#2a1a10"
  x.fillRect(0, 0, 1024, 776)
  const m = msgs?.[mi % (msgs.length || 1)]
  x.fillStyle = "#ffe9c9"
  x.font = "700 84px Archivo"
  parrafo(
    x,
    m
      ? m.texto
      : tr(
          msgs
            ? "Todavía no hay mensajes. Deja el primero en la libreta."
            : "Buscando mensajes",
        ),
    64,
    170,
    890,
    94,
    5,
  )
  if (m) {
    x.fillStyle = "#ffb45c"
    x.font = "700 50px Archivo"
    x.fillText(m.nombre, 64, 700, 760)
  }
}
function paintSalva() {
  const x = s2,
    b = salva
  x.fillStyle = b.c
  x.font = "800 120px Archivo"
  x.fillText("MICKTV", b.x, b.y + 100)
  st.needsUpdate = true
}
function stepSalva(h) {
  const b = salva
  b.x += b.vx * h
  b.y += b.vy * h
  let g = 0
  if (b.x < 20 || b.x > 1004 - b.w) {
    b.vx = Math.abs(b.vx) * (b.x < 20 ? 1 : -1)
    g++
  }
  if (b.y < 20 || b.y > 636) {
    b.vy = Math.abs(b.vy) * (b.y < 20 ? 1 : -1)
    g++
  }
  if (g)
    b.c = ["#ff6b5c", "#ffc24d", "#4fd0c0", "#a9c4ff", "#e58be0"][
      (Math.random() * 5) | 0
    ]
  if (g === 2) S.esquina()
  if (g === 2) say("Tocó la esquina", "Lo viste. Poca gente tiene esa suerte.")
}
function gira() {
  A()
  if (CH[ch][2] === "cyber" && !game && !salva) {
    if (sint) {
      sint--
      stat = 0.4
      S.estatica()
      paint()
      say(
        "Cyber",
        sint
          ? ["", "Casi. Un giro más.", "Mejor. Sigue girando."][sint]
          : "Writeups y laboratorios de pentesting. En construcción.",
      )
    } else say("Cyber", "Ya está sintonizado.")
  } else {
    stat = 0.7
    S.estatica()
    say("Sintonía", "Esta perilla sirve en el canal codificado. Búscalo.")
  }
}
const PATO = [
  "Cuéntame qué esperabas que pasara.",
  "¿Y qué pasó en realidad?",
  "¿Qué cambiaste justo antes?",
  "¿Ya leíste el error completo?",
  "Ves, lo resolviste tú solo.",
]
function pato() {
  say("El pato pregunta", PATO[patoI++ % PATO.length])
  patoV = 1
  S.pato()
}
// Horas del día: color y fuerza de la ventana, luz ambiente y hora que marca el reloj
const HORA = [
  ["Ahora en Guayaquil", "#86a9d8", 46, 0.1, null],
  ["Atardecer", "#ff8340", 120, 0.17, 18.3],
  ["Mediodía", "#fff0d2", 72, 0.26, 12.1],
]
function hora() {
  modo = (modo + 1) % 3
  S.reloj()
  S.hora(modo)
  const h = HORA[modo]
  say(
    h[0],
    modo
      ? "Toca el reloj otra vez para seguir."
      : new Date().toLocaleTimeString(en ? "en-US" : "es-EC", {
          timeZone: "America/Guayaquil",
          hour: "2-digit",
          minute: "2-digit",
        }),
  )
}
const glow = new T.Color()
function say(a, b, v) {
  $("#ct").textContent = tr(a)
  $("#cd").textContent = tr(b) || ""
  const e = $("#ver")
  e.hidden = !v
  if (v) {
    e.textContent = tr(v[0])
    e.href = v[1]
  }
}
const dice = () => {
  const c = CH[ch]
  say(c[0], c[1], c[4])
}
function paint() {
  const x = s2
  x.fillStyle = "#05070a"
  x.fillRect(0, 0, 1024, 776)
  if (game) return paintGame()
  if (salva) return paintSalva()
  const c = CH[ch]
  if (X.pinta(x, c[2])) {
    st.needsUpdate = true
    return
  }
  if (c[2] === "cyber") paintCyber(x)
  else if (c[2] === "msgs") paintMsgs(x)
  else if (c[2]) {
    const i = IM[c[2]],
      h = (1024 * i.height) / i.width
    x.drawImage(i, 40, 64, 944, (944 * i.height) / i.width)
    x.fillStyle = "#05070a"
    x.fillRect(0, 64 + (944 * i.height) / i.width, 1024, 300)
    x.fillStyle = "#fff"
    x.font = "700 58px Archivo"
    x.fillText(tr(c[0]), 52, 704, 820)
  } else {
    ;[
      "#e9e4d4",
      "#e0b92f",
      "#33b5ae",
      "#3fa04a",
      "#b5529a",
      "#c23a30",
      "#3350a8",
    ].forEach((k, i) => {
      x.fillStyle = k
      x.fillRect(i * 147, 0, 148, 500)
    })
    x.fillStyle = "#0c1016"
    x.fillRect(0, 500, 1024, 276)
    x.fillStyle = "#f6efdd"
    x.font = "800 104px Archivo"
    x.letterSpacing = "-4px"
    x.fillText("Mickaell Morán", 50, 622)
    x.letterSpacing = "0px"
    x.font = "600 42px Archivo"
    x.fillText(tr("Desarrollador fullstack"), 56, 690)
  }
  x.fillStyle = "#7dff9a"
  x.font = "700 50px Archivo"
  x.fillText(String(ch + 1).padStart(2, "0"), 900, c[2] ? 704 : 72)
  st.needsUpdate = true
}
function chan(d) {
  if (X.impacto) return
  game = salva = null
  X.salir()
  ch = (ch + d + CH.length) % CH.length
  sint = 3
  if (CH[ch][2] === "msgs") cargaMsgs()
  stat = 1
  dice()
  glow.set(CH[ch][3])
  S.estatica()
  paint()
}
const X = extras({
  tvTop,
  lampara: (v) => {
    lampOn = v
  },
  gato: () => {
    gatoX = 0
  },
  despierta() {
    lampOn = 1
    gatoX = 0
    pato()
    O.ball.userData.fn()
  },
  sc,
  O,
  hot,
  top,
  mk,
  say,
  paint,
  zoom,
  buzon,
  hora,
  tone: (...a) => {
    A()
    tone(...a)
  },
  A: () => A(),
  cinta: (n) => cinta(n),
  canal: () => CH[ch][2],
  fiesta: () => fiesta,
  stat: (n) => (stat = n),
  verTv() {
    game = salva = null
    zoom("tv")
  },
  zoomHome() {
    game = salva = null
    if (view !== "home") {
      view = "x"
      zoom("home")
    }
  },
  noche() {
    modo = modo === 2 ? 0 : 2
  },
  cartucho: () => cartucho(),
  xLuna: () => (alto() ? pan - 0.06 : -0.13),
  calm,
  vista(v) {
    view = v
    document.body.classList.toggle("zoom", v !== "home")
  },
  calla: () => cinta(0),
  salto(k) {
    const i = CH.findIndex((c) => c[2] === k)
    if (X.impacto) return
    if (X.luna) X.fin(true)
    zoom("tv")
    chan(i - ch)
  },
})
for (const b of document.querySelectorAll("#notas [data-n]"))
  Object.assign(b, {
    onclick: () => X.nota(b.dataset.n),
    onpointerdown: () => game && flecha(b.dataset.n),
    onpointerup: () => (K[b.dataset.n] = 0),
    onpointerleave: () => (K[b.dataset.n] = 0),
  })
$("#quita").onclick = () => lentes()
$("#sal").onclick = () => {
  game = null
  X.salir()
  stat = 1
  zoom("home")
  view = "home"
  document.body.classList.remove("zoom")
  dice()
  paint()
}
const um = {
  map: { value: st },
  t: { value: 0 },
  s: { value: 1 },
  on: { value: 1 },
}
const geo = new T.PlaneGeometry(0.372, 0.284, 32, 24)
{
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.186,
      v = p.getY(i) / 0.142
    p.setZ(i, 0.0205 * (1 - 0.5 * (u * u + v * v)))
  }
  geo.computeVertexNormals()
}
const scr = new T.Mesh(
  geo,
  new T.ShaderMaterial({
    uniforms: um,
    vertexShader:
      "varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}",
    fragmentShader: `uniform sampler2D map;uniform float t,s,on;varying vec2 v;varying vec3 n,e;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=v-.5,u=c*(1.+.10*dot(c,c))+.5;float w=s*.05*(h(vec2(floor(u.y*90.),floor(t*30.)))-.5)+.0009*sin(u.y*60.+t*5.);u.x+=w;u.y=fract(u.y+s*s*.35);
float a=.0016+.008*s;vec3 k=vec3(texture2D(map,u+vec2(a,0)).r,texture2D(map,u).g,texture2D(map,u-vec2(a,0)).b);
float z=h(floor(v*vec2(420.,320.))+fract(t)*97.);k=mix(k,vec3(z*.75),clamp(s*1.3,0.,.96));k+=(z-.5)*.035;
float px=fwidth(v.y)*240.;float sl=mix(.80+.28*sin(v.y*240.*6.2831),.94,smoothstep(.25,.7,px));k*=sl;
vec2 q=abs(c)*2.;float vg=1.-.42*pow(max(q.x,q.y),4.)-.2*dot(c,c);k*=vg;float band=.97+.05*smoothstep(.0,.12,abs(fract(v.y+t*.11)-.5));k*=band;
vec2 d=max(abs(c)-vec2(.5-.07,.5-.09),0.)/vec2(.07,.09);float m=1.-smoothstep(.9,1.02,length(d));
float fr=pow(1.-abs(dot(normalize(n),normalize(e))),3.);gl_FragColor=vec4((k*1.55*on+fr*.08+.006)*m+.004,1.);}`,
  }),
)
scr.position.set(-0.0655, 0.2615, 0.1745)
O.tv.add(scr)
for (const [y, l, f] of [
  [
    0.35,
    "Perilla de canales",
    () => {
      zoom("tv")
      chan(1)
    },
  ],
  [
    0.27,
    "Perilla de sintonía",
    () => {
      zoom("tv")
      gira()
    },
  ],
]) {
  const m = new T.Mesh(
    new T.CylinderGeometry(0.036, 0.036, 0.05, 20),
    new T.MeshBasicMaterial({ visible: false }),
  )
  m.rotation.x = Math.PI / 2
  m.position.set(0.2135, y, 0.2)
  m.userData = { label: l, fn: f }
  O.tv.add(m)
}
scr.userData.tv = 1
{
  const [c, x] = mk(512, 122)
  x.fillStyle = "#1b1b1a"
  x.fillRect(0, 0, 512, 122)
  x.fillStyle = "#d9d2c0"
  x.font = "800 84px Archivo"
  x.textAlign = "center"
  x.fillText("MICKTV", 256, 92)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  const p = new T.Mesh(
    new T.PlaneGeometry(0.123, 0.029),
    new T.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.3 }),
  )
  p.position.set(0.2135, 0.4095, 0.1925)
  O.tv.add(p)
}
// Luces
const spot = (c, i, p, to, a, pen, sh) => {
  const l = new T.SpotLight(c, i, 0, a, pen, 2)
  l.position.set(...p)
  l.target.position.set(...to)
  if (sh) {
    l.castShadow = true
    l.shadow.mapSize.setScalar(
      matchMedia("(pointer:coarse)").matches ? 1024 : 2048,
    )
    l.shadow.bias = -0.0004
    l.shadow.normalBias = 0.012
    l.shadow.radius = sh
    l.shadow.camera.near = 0.05
  }
  sc.add(l, l.target)
  return l
}
let lp = new T.Vector3(),
  lm
O.lamp.updateWorldMatrix(true, true)
O.lamp.traverse((m) => {
  if (m.isMesh && /light/.test(m.material.name)) {
    new T.Box3().setFromObject(m).getCenter(lp)
    lm = m.material = m.material.clone()
    lm.emissive = new T.Color("#ffb766")
    lm.emissiveIntensity = 2.4
    m.castShadow = false
  }
})
const lamp = spot(
  "#ffb26b",
  5,
  [lp.x, lp.y - 0.02, lp.z],
  [lp.x + 0.22, top, lp.z + 0.08],
  1.05,
  0.7,
  5,
)
const fill = new T.PointLight("#ffb070", 0.1, 1.2, 2)
fill.position.copy(lp).add(new T.Vector3(0.06, -0.06, 0.1))
sc.add(fill)
const [gc, gx] = mk(1024, 1024)
gx.fillStyle = "#000"
gx.fillRect(0, 0, 1024, 1024)
gx.filter = "blur(5px)"
for (let i = 0; i < 17; i++) {
  gx.fillStyle = "#fff"
  gx.fillRect(130, 120 + i * 46, 764, 25)
}
gx.fillStyle = "#000"
gx.fillRect(500, 0, 26, 1024)
gx.filter = "blur(7px)"
gx.strokeStyle = "#000"
gx.lineCap = "round"
for (const [a, l] of [
  [-2.9, 400],
  [-2.5, 430],
  [-2.05, 420],
  [-1.6, 390],
  [-1.1, 400],
  [-0.6, 380],
]) {
  const bx = 760,
    by = 720
  for (let j = 0.15; j < 1; j += 0.045) {
    const px = bx + Math.cos(a) * l * j,
      py = by + Math.sin(a) * l * j + 150 * j * j
    gx.lineWidth = 9
    for (const d of [-1, 1]) {
      gx.beginPath()
      gx.moveTo(px, py)
      gx.lineTo(
        px + Math.cos(a + d * 0.9) * 105 * (1.1 - j),
        py + Math.sin(a + d * 0.9) * 105 * (1.1 - j) + 34,
      )
      gx.stroke()
    }
  }
}
const moon = spot(
  "#86a9d8",
  46,
  [2.9, 2.7, 2.5],
  [-0.05, 1.22, -0.6],
  0.36,
  0.25,
  2,
)
moon.map = new T.CanvasTexture(gc)
const base = document.createElement("canvas")
base.width = base.height = 1024
base.getContext("2d").drawImage(gc, 0, 0)
let gatoF = 0
// Silueta de un gato caminando hacia la derecha: lomo, cuello y panza son una sola curva
const [silueta, siluetaX] = mk(512, 360)
function gato(x, a, f) {
  const s = Math.sin,
    co = Math.cos,
    bote = s(f * 2) * 2.5
  x.save()
  x.translate(a, 190 + bote)
  x.scale(1.3, 1.3)
  x.fillStyle = x.strokeStyle = "#000"
  x.lineCap = x.lineJoin = "round"
  // Patas: las del fondo van a contratiempo
  for (const [p, q, atras] of [
    [-72, 0, 1],
    [-56, Math.PI, 1],
    [58, Math.PI * 0.5, 0],
    [72, Math.PI * 1.5, 0],
  ]) {
    const px = p + s(f + q) * 25,
      py = 98 - bote - Math.max(0, co(f + q)) * 13,
      rx = (p + px) / 2 + (atras ? -9 : 7),
      ry = 54
    x.lineWidth = atras ? 27 : 21
    x.beginPath()
    x.moveTo(p, 12)
    x.quadraticCurveTo(p + (atras ? 8 : 0), 34, rx, ry)
    x.stroke()
    x.lineWidth = 12.5
    x.beginPath()
    x.moveTo(rx, ry)
    x.quadraticCurveTo(rx + (atras ? -3 : 2), 76, px, py)
    x.stroke()
    x.beginPath()
    x.ellipse(px + 5, py + 2, 11, 6.5, 0, 0, 7)
    x.fill()
  }
  x.beginPath()
  x.moveTo(-98, 2)
  x.bezierCurveTo(-102, -36, -70, -47, -34, -41)
  x.bezierCurveTo(-4, -36, 24, -38, 50, -46)
  x.bezierCurveTo(70, -54, 84, -68, 98, -82)
  x.lineTo(132, -52)
  x.bezierCurveTo(118, -34, 106, -10, 94, 12)
  x.bezierCurveTo(80, 32, 40, 26, 6, 23)
  x.bezierCurveTo(-30, 20, -52, 34, -76, 30)
  x.bezierCurveTo(-92, 26, -97, 16, -98, 2)
  x.fill()
  // Cabeza, hocico y orejas
  x.beginPath()
  x.ellipse(121, -80, 29, 25, 0.12, 0, 7)
  x.fill()
  x.beginPath()
  x.ellipse(143, -71, 13, 10, 0.2, 0, 7)
  x.fill()
  for (const [o, g] of [
    [104, -0.16],
    [130, 0.14],
  ]) {
    x.save()
    x.translate(o, -96)
    x.rotate(g)
    x.beginPath()
    x.moveTo(-13, 6)
    x.quadraticCurveTo(-9, -16, 1, -29)
    x.quadraticCurveTo(10, -15, 14, 6)
    x.fill()
    x.restore()
  }
  // Cola: círculos que se afinan a lo largo de una curva
  const w = s(f * 0.7) * 16
  for (let i = 0; i <= 40; i++) {
    const u = i / 40,
      v = 1 - u,
      cx =
        v * v * v * -90 +
        3 * v * v * u * -142 +
        3 * v * u * u * (-150 + w * 0.5) +
        u * u * u * (-118 + w),
      cy =
        v * v * v * -14 +
        3 * v * v * u * -4 +
        3 * v * u * u * -92 +
        u * u * u * -128
    x.beginPath()
    x.arc(cx, cy, 10.5 - 5 * u, 0, 7)
    x.fill()
  }
  x.restore()
}
function pintaGato() {
  gx.filter = "none"
  gx.drawImage(base, 0, 0)
  if (X.lluvia) X.gotas(gx, 0.075)
  if (gatoX >= 0) {
    // Se dibuja nítido aparte y se difumina una sola vez: un filtro por trazo cuesta carísimo
    siluetaX.clearRect(0, 0, 512, 360)
    gato(siluetaX, 250, gatoX * 46)
    // La persiana se aclara mientras pasa; si no, el gato se pierde entre las tiras
    gx.fillStyle = `rgba(255,255,255,${0.7 * Math.min(1, gatoX * 7, (1 - gatoX) * 7)})`
    gx.filter = "blur(14px)"
    gx.fillRect(130, 120, 764, 760)
    gx.filter = "blur(2.5px)"
    gx.drawImage(silueta, -400 + gatoX * 1450, 345, 400, 281)
    gx.filter = "none"
  }
  moon.map.needsUpdate = true
}
const tvl = spot(
  "#ffb277",
  2.6,
  [0.2, top + 0.27, 0.1],
  [0.12, top - 0.05, 1.2],
  1.35,
  1,
  0,
)
const tvw = new T.PointLight("#ffb277", 0.16, 1.6, 2)
tvw.position.set(0.2, top + 0.24, 0.16)
sc.add(tvw)
const rim = spot("#4f7f9a", 5, [1.8, 2.4, -0.35], [0.1, top, 0.1], 0.7, 1, 0)
// Polvo
const N = 170,
  dp = new Float32Array(N * 3)
for (let i = 0; i < N; i++) {
  dp[i * 3] = (Math.random() - 0.5) * 2.6
  dp[i * 3 + 1] = top + Math.random() * 0.95
  dp[i * 3 + 2] = -0.3 + Math.random() * 1.1
}
const dg = new T.BufferGeometry()
dg.setAttribute("position", new T.BufferAttribute(dp, 3))
const dust = new T.Points(
  dg,
  new T.PointsMaterial({
    color: "#ffdcae",
    size: 0.0028,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
)
sc.add(dust)
// Postproceso
const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }),
  co = new EffectComposer(r, rt)
co.addPass(new RenderPass(sc, cam))
const bl = new UnrealBloomPass(new T.Vector2(4, 4), 0.26, 0.6, 0.9)
co.addPass(bl)
co.addPass(new OutputPass())
const fx = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    t: { value: 0 },
    g: { value: 0 },
    as: { value: 1 },
    f: { value: 0 },
  },
  vertexShader:
    "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,g,as,f;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 c=v-.5;vec3 k=texture2D(tDiffuse,v).rgb;k*=1.-.62*dot(c,c);k+=(h(gl_FragCoord.xy+fract(t)*311.)-.5)*.034;
vec2 p=vec2(c.x*as,c.y)/min(1.,as/1.76);float q=smoothstep(0.,1.,g),R=mix(.262,.41,q),C=mix(.4,.43,q);float d=min(length(p-vec2(-C,0.)),length(p-vec2(C,0.)));float l=smoothstep(R+.002,R-.002,d),b=smoothstep(R+.017,R+.013,d)-l;vec3 r=k*vec3(1.12,.62,.70)+vec3(.02,0.,.01);vec3 o=mix(k*.32,r,l);o=mix(o,vec3(.10,.095,.09)+.35*smoothstep(.006,0.,abs(d-R-.008))*vec3(.9,.85,.75)*(.4+v.y),b);gl_FragColor=vec4(mix(mix(k,o,min(1.,g*4.)),vec3(1.,.93,.84),f),1.);}`,
})
co.addPass(fx)
// Cámara
const V = {
  home: [
    [-0.06, 1.34, 2.62],
    [-0.06, 1.13, -0.1],
  ],
  tv: [
    [0.19, top + 0.27, 1.12],
    [0.235, top + 0.235, 0],
  ],
  clip: [
    [-0.34, top + 0.62, 0.56],
    [-0.35, top, 0.235],
  ],
  esp: [
    [0.34, top + 0.3, 0.68],
    [0.385, top + 0.03, 0.27],
  ],
  qr: [
    [0.82, 1.24, 0.1],
    [0.84, 1.235, -0.6],
  ],
  masc: [
    [-0.47, 1.27, 0.34],
    [-0.5, 1.235, -0.6],
  ],
}
let pan = 0.21,
  panV = 0,
  arr = null,
  movio = false
const alto = () => cam.aspect < 0.9
let view = "home"
const cp = new T.Vector3(...V.home[0]),
  ct = new T.Vector3(...V.home[1]),
  mo = new T.Vector2(),
  ms = new T.Vector2()
function zoom(v) {
  view = view === v && v !== "tv" ? "home" : v
  document.body.classList.toggle("zoom", view !== "home")
}
function fit() {
  const w = innerWidth,
    h = innerHeight
  cam.aspect = w / h
  cam.updateProjectionMatrix()
  r.setSize(w, h)
  co.setPixelRatio(r.getPixelRatio())
  co.setSize(w, h)
  fx.uniforms.as.value = w / h
}
addEventListener("resize", fit)
fit()
let mt
let playing = 0
const CINTA = [
  [
    250,
    [
      [220, 262, 330, 392],
      [175, 220, 262, 330],
      [131, 196, 262, 330],
      [196, 247, 294, 349],
    ],
    [0, 2, 1, 3, 2, 1, 3, 2],
    "triangle",
  ],
  [
    190,
    [
      [147, 175, 220, 262],
      [196, 247, 294, 349],
      [131, 165, 196, 247],
      [220, 262, 330, 392],
    ],
    [0, 1, 2, 3, 3, 2, 1, 2],
    "square",
  ],
  [
    340,
    [
      [175, 220, 262, 330],
      [165, 196, 247, 294],
      [147, 175, 220, 262],
      [131, 165, 196, 247],
    ],
    [3, 1, 2, 0, 3, 2, 1, 0],
    "sine",
  ],
]
function music() {
  A()
  playing = (playing + 1) % 4
  cinta(playing)
  say(
    "Surco",
    playing
      ? L("Cinta {0} de 3. Toca la radio para cambiarla.", playing)
      : "En pausa.",
  )
}
function cinta(n) {
  clearInterval(mt)
  playing = n
  if (!n) return
  const [ms, pr, or, ty] = CINTA[n - 1]
  let i = 0
  const go = () => {
    const c = pr[(i >> 3) % 4]
    if (i % 8 == 0) tone(c[0] / 2, 1.8, 0, 0.09, "sine")
    tone(c[or[i % 8]] * 2, ms / 480, 0, ty === "square" ? 0.014 : 0.035, ty)
    if (n === 2 && i % 2) tone(90, 0.06, 0, 0.05, "sine")
    i++
  }
  go()
  mt = setInterval(go, ms)
}
let lampOn = 1,
  specs = false,
  lenT = 0
const lenCasa = O.specs.position.clone(),
  lenGiro = O.specs.quaternion.clone(),
  lenCara = new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0)),
  lenP = new T.Vector3(),
  lenQ = new T.Quaternion()
function lentes() {
  specs = !specs
  S.lentes(specs)
  document.body.classList.toggle("gafas", specs)
  say(
    specs ? "Así veo yo" : "Sin lentes",
    specs ? "Para quitártelos usa el botón o la tecla Esc." : "",
  )
}
const bola = { on: 0, y: 0, v: 0, w: 0, n: 0 },
  EJE = new T.Vector3(-0.95, 0, -0.3).normalize()
function lampT() {
  lampOn ^= 1
  S.lampara(lampOn)
  say(lampOn ? "Lámpara encendida" : "Lámpara apagada", "")
}
// Juego en la tele
const K = {}
function play() {
  A()
  zoom("tv")
  game = {
    p: 0.5,
    x: 0.5,
    y: 0.5,
    vx: 0.32,
    vy: -0.5,
    b: [...Array(24)].map((_, i) => i),
    n: 0,
  }
  stat = 1
  S.gana()
  say("Rompe los bloques", "Muévete con ← →.")
}
let record = 0
try {
  record = +localStorage.bugs || 0
} catch {}
function cartucho() {
  A()
  X.salir()
  zoom("tv")
  salva = null
  game = CAR.nuevo()
  stat = 1
  say("Caza bugs", "Cómetelos con las flechas. En producción cuestan más.")
  paint()
}
function flecha(k) {
  K[k] = 1
  if (game?.tipo !== "cartucho") return
  CAR.gira(game, k)
  if (k.startsWith("Arrow")) S.gira()
}
function stepCartucho(h) {
  const g = game
  if (g.fin || (g.reloj += h) < CAR.ritmo(g)) return
  g.reloj = 0
  const que = CAR.paso(g)
  if (que === "come") tone(520 + g.puntos * 18, 0.1, 0, 0.05, "square")
  if (que === "choca") {
    S.pierde()
    stat = 0.7
    if (g.puntos > record) {
      record = g.puntos
      try {
        localStorage.bugs = record
      } catch {}
      say(
        L("Récord nuevo: {0}", record),
        "Si limpias así el código, escríbeme.",
      )
    }
  }
  paint()
}
function stepGame(h) {
  if (game.tipo === "cartucho") return stepCartucho(h)
  const g = game
  g.p = Math.max(
    0.1,
    Math.min(
      0.9,
      g.p + ((K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0)) * h * 0.95,
    ),
  )
  g.x += g.vx * h
  g.y += g.vy * h
  if (g.x < 0.03 || g.x > 0.97) {
    g.vx = Math.sign(0.5 - g.x) * Math.abs(g.vx)
    tone(220, 0.05)
  }
  if (g.y < 0.04) g.vy = Math.abs(g.vy)
  if (g.y > 0.9 && g.y < 0.94 && Math.abs(g.x - g.p) < 0.1 && g.vy > 0) {
    g.vy = -Math.abs(g.vy)
    g.vx = (g.x - g.p) * 6.5
    tone(330, 0.1)
  }
  if (g.y > 1.05) {
    Object.assign(g, { x: 0.5, y: 0.5, vx: 0.3, vy: -0.5 })
    S.pierde()
    stat = 0.5
  }
  g.b = g.b.filter((i) => {
    const bx = 0.0625 + (i % 8) * 0.125,
      by = 0.13 + (i >> 3) * 0.075
    if (Math.abs(g.x - bx) < 0.068 && Math.abs(g.y - by) < 0.045) {
      g.vy *= -1
      g.n++
      tone(440 + g.n * 25, 0.12)
      return false
    }
    return true
  })
  if (!g.b.length) {
    S.gana()
    say("Ganaste", "Alguien así me cae bien. Escríbeme.")
    g.b = [...Array(24)].map((_, i) => i)
  }
  paint()
}
function paintGame() {
  const x = s2,
    g = game
  if (g.tipo === "cartucho") {
    CAR.pinta(x, g, record)
    st.needsUpdate = true
    return
  }
  const C = ["#ff6b5c", "#ffc24d", "#4fd0c0"]
  g.b.forEach((i) => {
    x.fillStyle = C[i >> 3]
    x.fillRect((i % 8) * 128 + 6, (0.13 + (i >> 3) * 0.075) * 776 - 24, 116, 46)
  })
  x.fillStyle = "#f6efdd"
  x.fillRect((g.p - 0.09) * 1024, 0.92 * 776, 184, 20)
  x.fillRect(g.x * 1024 - 11, g.y * 776 - 11, 22, 22)
  x.font = "700 46px Archivo"
  x.fillText(String(g.n * 10), 40, 56)
  st.needsUpdate = true
}
// Entrada
const ray = new T.Raycaster()
let hov = null
const at = (e) => {
  ray.setFromCamera(
    new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
    cam,
  )
  let o = ray.intersectObjects(hot, true)[0]?.object
  while (o && !o.userData.label) o = o.parent
  return o || null
}
r.domElement.addEventListener("pointermove", (e) => {
  mo.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
  hov = at(e)
  r.domElement.style.cursor = hov ? "pointer" : ""
  const t = $("#tip")
  t.style.opacity = hov && e.pointerType !== "touch" ? 1 : 0
  if (hov) {
    t.textContent = tr(hov.userData.label)
    t.style.left = Math.min(e.clientX + 18, innerWidth - 230) + "px"
    t.style.top = e.clientY + 18 + "px"
  }
})
{
  const d = r.domElement
  d.addEventListener("pointerdown", (e) => {
    movio = false
    if (view === "home" && alto()) {
      arr = { x: e.clientX, p: pan, u: e.clientX, t: performance.now() }
      panV = 0
    }
  })
  addEventListener("pointermove", (e) => {
    if (!arr) return
    const k =
        (2 *
          Math.max(1.75, 1.1 / cam.aspect) *
          Math.tan(Math.PI / 12) *
          cam.aspect) /
        innerWidth,
      n = performance.now()
    if (Math.abs(e.clientX - arr.x) > 8) movio = true
    if (!movio) return
    pan = Math.max(-0.8, Math.min(0.82, arr.p - (e.clientX - arr.x) * k))
    panV = (-(e.clientX - arr.u) * k) / Math.max(0.008, (n - arr.t) / 1000)
    arr.u = e.clientX
    arr.t = n
    $("#tip").style.opacity = 0
    $("#pasa")?.remove()
  })
  for (const q of ["pointerup", "pointercancel"])
    addEventListener(q, () => {
      if (arr && performance.now() - arr.t > 90) panV = 0
      arr = null
    })
}
r.domElement.addEventListener("click", (e) => {
  if (movio) {
    movio = false
    return
  }
  if (X.impacto) return X.saltaFinal()
  const o = at(e)
  if (o) o.userData.fn()
  else if (view !== "home") {
    zoom("home")
    if (game) {
      game = null
      stat = 1
    }
    X.salir()
    dice()
    paint()
  }
})
$("#next").onclick = () => {
  A()
  chan(1)
}
$("#prev").onclick = () => {
  A()
  chan(-1)
}
addEventListener("keydown", (e) => {
  if ($("#buzon").open || e.ctrlKey || e.metaKey || e.altKey) return
  if (X.impacto) {
    if (["Escape", "Enter", " "].includes(e.key)) X.saltaFinal()
    return
  }
  if (X.nota(e.key)) {
    e.preventDefault()
    return
  }
  if (game && e.key.startsWith("Arrow")) e.preventDefault()
  if (!e.repeat) flecha(e.key)
  if (e.key.length === 1) {
    tec = (tec + e.key.toLowerCase()).slice(-4)
    if (tec === "mick" || tec === "6425") {
      tec = ""
      fiesta = 12
      A()
      S.fiesta()
      cinta(2)
      say("Modo fiesta", "Encontraste el código. Pocos llegan hasta aquí.")
    } else if (tec.endsWith("64") && !tec.startsWith("64"))
      setTimeout(() => {
        if (tec.endsWith("64")) cartucho()
      }, 1500)
  }
  if (!game && e.key == "ArrowRight") chan(1)
  if (!game && e.key == "ArrowLeft") chan(-1)
  if (e.key == "Escape") {
    if (specs) return lentes()
    game = null
    X.salir()
    view = "tv"
    zoom("home")
    view = "home"
    document.body.classList.remove("zoom")
    stat = 1
    dice()
    paint()
  }
})
addEventListener("keyup", (e) => (K[e.key] = 0))
// Botones y enlaces. Los que ya tienen su propio sonido no llevan clic
document.addEventListener("click", (e) => {
  const b = e.target.closest("a,button")
  if (b && !b.dataset.n && !["prev", "next", "quita"].includes(b.id)) S.clic()
})
{
  const b = $("#sonido"),
    pon = () => b.setAttribute("aria-pressed", String(!estaMudo()))
  b.onclick = () => {
    silencia(!estaMudo())
    pon()
  }
  pon()
}
// Manecillas
const now = () => {
  const d = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Guayaquil" }),
  )
  return [
    (d.getHours() % 12) / 12 + d.getMinutes() / 720,
    d.getMinutes() / 60,
    d.getSeconds() / 60,
  ]
}
const hands = ["houd_hand", "minute_hand", "second_hand"].map((n) =>
  O.clock.getObjectByName(n),
)
const AZ = new T.Vector3(0, 0, 1),
  bq = (a, b, c) =>
    new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(
        new T.Vector3(...a),
        new T.Vector3(...b),
        new T.Vector3(...c),
      ),
    ),
  HQ = bq([0, -1, 0], [0, 0, 1], [-1, 0, 0]),
  SQ = bq([0, 0, 1], [0, 1, 0], [-1, 0, 0])
const ballY = O.ball.position.y
let t = 0,
  last = performance.now()
for (const k of ["pointermove", "pointerdown", "keydown"])
  addEventListener(k, () => {
    quieto = 0
    if (salva) {
      salva = null
      stat = 1
      paint()
    }
  })
const cA = new T.Color(),
  cB = new T.Color()
const AP = new T.Vector3()
let tac = 0,
  tacN = 0
let amb = 0.1,
  llov = false
function tick(h) {
  t += h
  quieto += h
  rep += h
  if (
    quieto > 45 &&
    !X.oca &&
    !X.luna &&
    !X.impacto &&
    !salva &&
    !game &&
    view === "home" &&
    !calm
  ) {
    s2.font = "800 120px Archivo"
    salva = {
      x: 200,
      y: 200,
      vx: 190,
      vy: 150,
      w: s2.measureText("MICKTV").width,
      c: "#4fd0c0",
    }
    stat = 1
  }
  if (salva) {
    stepSalva(h)
    paint()
  } else if (!game && rep > 0.12 && CH[ch][2] === "cyber" && sint) {
    rep = 0
    paint()
  } else if (!game && rep > 6 && CH[ch][2] === "msgs") {
    rep = 0
    if (msgs?.length > 1) {
      mi++
      stat = 0.5
      paint()
    }
  }
  if (!calm && (gatoT -= h) < 0) {
    gatoT = 70 + Math.random() * 60
    if (gatoX < 0) gatoX = 0
  }
  if (gatoX >= 0 || X.lluvia || llov) {
    if (gatoX >= 0) {
      gatoX += h / 7
      if (gatoX > 1) gatoX = -1
    }
    if ((gatoF += h) > (gatoX >= 0 ? 0.03 : 0.07) || (gatoX < 0 && !X.lluvia)) {
      gatoF = 0
      pintaGato()
    }
    llov = X.lluvia > 0
  }
  X.tick(h, t, game || salva ? "" : CH[ch][2], calm)
  if (patoV) {
    patoV = Math.max(0, patoV - h * 1.6)
    O.duck.position.y = top + Math.abs(Math.sin(patoV * 9)) * 0.03 * patoV
    O.duck.rotation.y = 0.55 + Math.sin(patoV * 14) * 0.35 * patoV
  }
  {
    const H = X.impacto
        ? ["", "#ff3a22", 70 * (1 - X.oscuro * 0.72), 0.07 - 0.045 * X.oscuro]
        : X.luna
          ? ["", "#ff5a4a", 70, 0.07]
          : X.aura
            ? ["", ...X.aura]
            : HORA[modo],
      e = 1 - Math.exp(-h * 2.2)
    fiesta = Math.max(0, fiesta - h)
    if (fiesta && !calm) {
      moon.color.setHSL((t * 0.35) % 1, 0.9, 0.6)
      lamp.color.setHSL((t * 0.35 + 0.5) % 1, 0.8, 0.6)
      if (!bola.on) Object.assign(bola, { on: 1, v: 1.6, w: 7, n: 0 })
    } else {
      moon.color.lerp(cA.set(H[1]), e)
      lamp.color.lerp(cB.set("#ffb26b"), e)
    }
    moon.intensity +=
      (H[2] + (gatoX >= 0 ? 60 : 0) + X.rayo * 320 - moon.intensity) *
      (X.rayo ? 0.35 : e)
    amb += (H[3] - amb) * e
    sc.environmentIntensity = amb
  }
  um.t.value = t
  stat = Math.max(0, stat - h * 1.9)
  um.s.value = stat
  document.body.classList.toggle("juego", !!game)
  document.body.classList.toggle("cae", X.luna > 0 || X.impacto)
  if (game) stepGame(Math.min(h, 0.03))
  const fl = 1 + 0.07 * Math.sin(t * 23) + 0.05 * Math.sin(t * 41) + stat * 0.5
  tvl.color.lerp(glow, 0.15)
  tvw.color.copy(tvl.color)
  tvl.intensity = (view === "clip" || view === "esp" ? 0.22 : 1.25) * fl
  tvw.intensity = 0.16 * fl
  const k = (lampOn ? 1 : 0) * (1 - X.oscuro)
  lamp.intensity +=
    ((view === "clip" ? 1.1 : view === "esp" ? 2 : 5) * k - lamp.intensity) *
    0.2
  fill.intensity = lamp.intensity * 0.02
  if (lm) lm.emissiveIntensity = k * 2.2
  fx.uniforms.t.value = t
  if (bola.on) {
    bola.v -= 6 * h
    bola.y += bola.v * h
    if (bola.y <= 0) {
      bola.y = 0
      S.bota(Math.abs(bola.v))
      bola.v *= -0.55
      bola.w *= 0.6
      if (bola.n > 1)
        say(
          L("{0} toques", bola.n),
          "Se cayó. Tócala otra vez para empezar de nuevo.",
        )
      bola.n = 0
      if (bola.v < 0.3) bola.on = 0
    }
    O.ball.position.y = ballY + bola.y
    O.ball.children[0].children[0].rotateOnWorldAxis(EJE, bola.w * h)
  }
  if (playing) {
    const b = 1 + 0.008 * Math.max(0, Math.sin(t * Math.PI * 4))
    O.boom.scale.set(0.92 * b, 0.92 / b, 0.92 * b)
  }
  const nw = now()
  if (X.luna) {
    nw[0] = (X.luna / 12) % 1
    nw[0] = 1 - nw[0]
    // Tic tac: más rápido y más fuerte cuanto menos queda
    if ((tac -= h) < 0) {
      tac = X.luna < 12 ? 0.25 : X.luna < 24 ? 0.5 : 1
      S.tic(++tacN, 0.1 + 0.25 * (1 - X.luna / 72))
    }
    nw[1] = 1 - (X.luna % 1)
  } else if (HORA[modo][4]) {
    nw[0] = (HORA[modo][4] / 12) % 1
    nw[1] = HORA[modo][4] % 1
  }
  hands.forEach(
    (m, i) =>
      m &&
      m.quaternion
        .setFromAxisAngle(AZ, -nw[i] * Math.PI * 2)
        .multiply(i < 2 ? HQ : SQ),
  )
  if (!calm) {
    const a = dg.attributes.position
    for (let i = 0; i < N; i++) {
      a.array[i * 3] += Math.sin(t * 0.3 + i) * 0.00012
      a.array[i * 3 + 1] += 0.00007 + Math.sin(t * 0.5 + i * 2) * 0.00006
      if (a.array[i * 3 + 1] > top + 0.95) a.array[i * 3 + 1] = top
    }
    a.needsUpdate = true
    ms.lerp(mo, 0.05)
  }
  const v = V[view],
    am = view == "home" ? 1 : 0.3,
    asp = Math.max(1, 1.66 / cam.aspect),
    e = 1 - Math.exp(-h * 3.4)
  const gp = new T.Vector3(
    v[0][0] + ms.x * 0.16 * am,
    v[0][1] - ms.y * 0.07 * am,
    v[0][2],
  )
  if (view == "home" && alto()) {
    if (!arr) {
      pan = Math.max(-0.8, Math.min(0.82, pan + panV * h))
      panV *= Math.exp(-h * 4)
    }
    const d = Math.max(1.75, 1.1 / cam.aspect)
    gp.set(pan + ms.x * 0.02, 1.16, d)
    ct.lerp(AP.set(pan, 0.96, 0), e)
  } else if (view == "home") gp.z = v[1][2] + (v[0][2] - v[1][2]) * asp
  else {
    const k = Math.max(1, 0.78 / cam.aspect)
    gp.sub(AP.set(...v[1]))
      .multiplyScalar(k)
      .add(AP)
    if (view == "tv" && k > 1) gp.x = v[1][0] - 0.02
  }
  cp.lerp(gp, arr ? 1 : e)
  if (!(view == "home" && alto())) ct.lerp(new T.Vector3(...v[1]), e)
  else if (arr) ct.copy(AP)
  cam.position.copy(cp)
  cam.lookAt(ct)
  if (X.temblor) {
    cam.position.x += Math.sin(t * 71) * X.temblor
    cam.position.y += Math.sin(t * 89 + 1) * X.temblor
    cam.rotation.z += Math.sin(t * 63 + 2) * X.temblor * 0.35
  }
  fx.uniforms.f.value = X.flash
  mueveLentes(h)
}
// Suben del escritorio a la cara; el efecto entra cuando los cristales ya coinciden con los círculos del shader
function mueveLentes(h) {
  lenT = calm
    ? +specs
    : Math.max(0, Math.min(1, lenT + ((specs ? 1 : -1) * h) / 1.35))
  const viaje = Math.min(1, lenT / 0.72)
  const s = O.specs,
    u = viaje * viaje * (3 - 2 * viaje)
  fx.uniforms.g.value = Math.max(0, Math.min(1, (lenT - 0.72) / 0.28))
  // Puestos del todo: vuelven a su sitio, invisibles, para no tapar los clics
  s.visible = lenT < 0.8
  if (!lenT || lenT === 1) {
    s.position.copy(lenCasa)
    s.quaternion.copy(lenGiro)
    return
  }
  const d =
    0.07 / (0.86 * Math.min(1, cam.aspect / 1.76) * 2 * Math.tan(Math.PI / 12))
  cam.updateMatrixWorld()
  lenP.set(0, 0, -d).applyMatrix4(cam.matrixWorld)
  lenQ.copy(cam.quaternion).multiply(lenCara)
  s.position.lerpVectors(lenCasa, lenP, u)
  s.position.y += Math.sin(u * Math.PI) * 0.06
  s.quaternion.slerpQuaternions(lenGiro, lenQ, Math.min(1, u * 1.3))
}
// Para las pruebas automáticas
window.W = {
  S,
  A,
  salida,
  faltan,
  get pan() {
    return pan
  },
  X,
  O,
  hot,
  cam,
  get fps() {
    return 1000 / (ult || 1)
  },
  paso(n) {
    for (let i = 0; i < n * 30; i++) tick(1 / 30)
  },
}
glow.set(CH[0][3])
dice()
paint()
$("#load").style.opacity = 0
setTimeout(() => $("#load")?.remove(), 1000)
// Freno: 60 cuadros por segundo con actividad, 24 en reposo, y un tope de píxeles. Sin esto una pantalla de 144 Hz tiene la gráfica al máximo todo el tiempo.
let uso = performance.now()
for (const k of ["pointermove", "pointerdown", "keydown", "wheel"])
  addEventListener(k, () => (uso = performance.now()), { passive: true })
const dedo = matchMedia("(pointer:coarse)").matches,
  pr = () =>
    dedo
      ? Math.min(
          devicePixelRatio,
          1.75,
          Math.sqrt(1.2e6 / (innerWidth * innerHeight)),
        )
      : Math.min(
          devicePixelRatio,
          1.25,
          Math.sqrt(2.1e6 / (innerWidth * innerHeight)),
        )
const coste = (s) => {
  const g = r.getContext(),
    b = new Uint8Array(4),
    t = performance.now()
  for (let i = 0; i < 12; i++) {
    r.shadowMap.needsUpdate = s
    co.render()
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b)
  }
  return ((performance.now() - t) / 12).toFixed(1)
}
let ult = 16,
  fa = 0,
  fn = 0,
  sv = 3
window.W.coste = coste
window.W.ritmo = () => {
  const a = cuadros
  return new Promise((k) => setTimeout(() => k(cuadros - a), 1000))
}
let cuadros = 0
r.shadowMap.autoUpdate = false
r.setPixelRatio(pr())
fit()
requestAnimationFrame(function loop(n) {
  requestAnimationFrame(loop)
  const vivo =
      n - uso < 4000 ||
      game ||
      salva ||
      fiesta ||
      bola.on ||
      gatoX >= 0 ||
      X.luna ||
      X.impacto ||
      X.lluvia ||
      X.hada ||
      X.auraT ||
      X.brote,
    min = vivo ? 1000 / 60 : 1000 / 24
  if (n - last < min - 2) return
  const d = n - last
  last = n
  cuadros++
  if (vivo && d < 200) {
    fa += d
    if (++fn === 60) {
      if (fa / 60 > 24 && r.getPixelRatio() > 0.6) {
        r.setPixelRatio(Math.max(0.6, r.getPixelRatio() * 0.85))
        fit()
      }
      fa = fn = 0
    }
  }
  ult = ult * 0.9 + d * 0.1
  if (
    X.impacto ||
    bola.on ||
    patoV ||
    (lenT && lenT < 1) ||
    playing ||
    view === "clip"
  )
    sv = 0.4
  sv = Math.max(0, sv - d / 1000)
  r.shadowMap.needsUpdate = sv > 0
  tick(Math.max(0, Math.min(0.05, d / 1000)))
  co.render()
})

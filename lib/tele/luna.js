// Luna con cara. Un solo relieve, dibujado en grises, mueve la malla y da las sombras finas.
import * as T from "three"

const W = 2048
const H = 1024

export function luna() {
  const lienzo = () => {
    const c = document.createElement("canvas")
    c.width = W
    c.height = H
    return [c, c.getContext("2d")]
  }
  const [cr, r] = lienzo() // relieve
  const [cc, x] = lienzo() // color
  const [ce, e] = lienzo() // luz propia
  const punto = (c, a, b, q, pasos) => {
    const g = c.createRadialGradient(a, b, 0, a, b, q)
    for (const [k, color] of pasos) g.addColorStop(k, color)
    c.fillStyle = g
    c.fillRect(a - q, b - q, q * 2, q * 2)
  }
  r.fillStyle = "#808080"
  r.fillRect(0, 0, W, H)
  x.fillStyle = "#a08a78"
  x.fillRect(0, 0, W, H)
  // Manchas grandes y polvo
  for (let i = 0; i < 90; i++) {
    const claro = Math.random() < 0.45
    punto(x, Math.random() * W, Math.random() * H, 60 + Math.random() * 170, [
      [0, claro ? "#cdb9a222" : "#4a332c33"],
      [1, "#00000000"],
    ])
  }
  for (let i = 0; i < 5000; i++) {
    const v = Math.random() < 0.5
    const [a, b, q] = [
      Math.random() * W,
      Math.random() * H,
      1 + Math.random() * 3,
    ]
    x.fillStyle = v ? "#ffffff12" : "#1c0f0c1f"
    x.fillRect(a, b, q, q)
    r.fillStyle = v ? "#ffffff14" : "#00000014"
    r.fillRect(a, b, q, q)
  }
  // Cráteres: fondo hundido y borde levantado. Se apartan del centro de la cara
  for (let i = 0; i < 210; i++) {
    const [a, b] = [Math.random() * W, 60 + Math.random() * (H - 120)]
    const q = 9 + Math.random() ** 4 * 74
    if (Math.hypot((a - 512) / 250, (b - 512) / 260) < 1 && q > 17) continue
    punto(r, a, b, q, [
      [0, "#4a4a4acc"],
      [0.6, "#5a5a5acc"],
      [0.8, "#c8c8c8cc"],
      [1, "#80808000"],
    ])
    punto(x, a, b, q, [
      [0, "#3a262066"],
      [0.66, "#4a332c55"],
      [0.82, "#e0cdb440"],
      [1, "#00000000"],
    ])
  }
  // Cara: se dibuja igual en relieve y en color, con el frente en u = 0,25
  const cara = (c, f) => {
    c.save()
    c.translate(512, 512)
    c.lineCap = c.lineJoin = "round"
    f(c)
    c.restore()
  }
  const forma = (c, color, puntos, suave = 0) => {
    c.filter = suave ? `blur(${suave}px)` : "none"
    c.fillStyle = color
    c.beginPath()
    c.moveTo(...puntos[0])
    for (const p of puntos.slice(1))
      p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p)
    c.fill()
    c.filter = "none"
  }
  const lados = (f) => {
    f(-1)
    f(1)
  }
  cara(r, (c) => {
    lados((k) => {
      // Cuencas, cejas enojadas y pómulos
      forma(
        c,
        "#1e1e1e",
        [
          [k * 32, -28],
          [k * 104, -112, k * 196, -84],
          [k * 206, -8, k * 128, 22],
          [k * 62, 26, k * 32, -28],
        ],
        9,
      )
      forma(
        c,
        "#e8e8e8",
        [
          [k * 14, -46],
          [k * 110, -142, k * 226, -142],
          [k * 206, -104, k * 118, -96],
          [k * 60, -80, k * 30, -24],
          [k * 12, -20, k * 14, -46],
        ],
        7,
      )
      forma(
        c,
        "#cccccc",
        [
          [k * 66, 48],
          [k * 150, 18, k * 214, 44],
          [k * 190, 116, k * 128, 124],
          [k * 92, 96, k * 66, 48],
        ],
        14,
      )
      forma(
        c,
        "#5a5a5a",
        [
          [k * 48, 66],
          [k * 92, 104, k * 158, 152],
          [k * 142, 168, k * 130, 164],
          [k * 78, 122, k * 48, 66],
        ],
        6,
      )
    })
    // Nariz larga y mentón
    forma(
      c,
      "#ffffff",
      [
        [-15, -52],
        [0, -66, 15, -52],
        [22, 20, 46, 66],
        [24, 92, 0, 94],
        [-24, 92, -46, 66],
        [-22, 20, -15, -52],
      ],
      7,
    )
    forma(
      c,
      "#d6d6d6",
      [
        [-92, 226],
        [0, 196, 92, 226],
        [60, 292, 0, 296],
        [-60, 292, -92, 226],
      ],
      15,
    )
    forma(
      c,
      "#161616",
      [
        [-150, 116],
        [0, 150, 150, 116],
        [132, 214, 0, 220],
        [-132, 214, -150, 116],
      ],
      5,
    )
  })
  cara(x, (c) => {
    lados((k) => {
      forma(
        c,
        "#2a1410e0",
        [
          [k * 32, -28],
          [k * 104, -108, k * 196, -82],
          [k * 204, -8, k * 128, 20],
          [k * 62, 24, k * 32, -28],
        ],
        8,
      )
      forma(
        c,
        "#3a211a99",
        [
          [k * 48, 66],
          [k * 92, 104, k * 158, 152],
          [k * 142, 168, k * 130, 164],
          [k * 78, 122, k * 48, 66],
        ],
        5,
      )
      forma(
        c,
        "#d8c3aa66",
        [
          [k * 24, -48],
          [k * 112, -138, k * 220, -138],
          [k * 200, -112, k * 116, -104],
          [k * 64, -92, k * 24, -48],
        ],
        6,
      )
    })
    forma(
      c,
      "#d9c2a855",
      [
        [-9, -48],
        [0, -56, 9, -48],
        [14, 20, 30, 62],
        [0, 84, -30, 62],
        [-14, 20, -9, -48],
      ],
      5,
    )
    c.fillStyle = "#1a0b08"
    for (const k of [-1, 1]) {
      c.beginPath()
      c.ellipse(k * 19, 82, 10, 6, k * 0.4, 0, 7)
      c.fill()
    }
    forma(
      c,
      "#140806",
      [
        [-146, 118],
        [0, 152, 146, 118],
        [128, 210, 0, 216],
        [-128, 210, -146, 118],
      ],
      2,
    )
  })
  // Dientes apretados: dos filas, cada pieza con su volumen
  const dientes = (c, color, borde) => {
    for (const [y, curva, alto, n, ancho] of [
      [139, -18, 31, 10, 24],
      [176, 14, 28, 8, 24],
    ])
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) / (n / 2)
        c.fillStyle = color(i)
        c.beginPath()
        c.roundRect(
          u * (n / 2) * ancho - ancho / 2 + 1.5,
          y + curva * u * u,
          ancho - 3,
          alto * (1 - 0.22 * u * u),
          5,
        )
        c.fill()
        if (borde) {
          c.strokeStyle = borde
          c.lineWidth = 2
          c.stroke()
        }
      }
  }
  cara(r, (c) => dientes(c, () => "#b4b4b4"))
  cara(x, (c) =>
    dientes(c, (i) => ["#dccba6", "#cdb98f", "#e4d6b6"][i % 3], "#4a2e1c"),
  )
  // Ojos
  const ojos = (c, brillo) =>
    cara(c, () =>
      lados((k) => {
        c.save()
        c.translate(k * 112, -34)
        c.rotate(k * -0.28)
        c.beginPath()
        c.ellipse(0, 0, 47, 30, 0, 0, 7)
        c.clip()
        const g = c.createRadialGradient(k * -6, 0, 0, k * -6, 0, 50)
        for (const [q, color] of [
          [0, "#1a0402"],
          [0.17, "#1a0402"],
          [0.22, "#b3180a"],
          [0.42, "#ff5a10"],
          [0.72, "#ffb52a"],
          [1, brillo ? "#a84a08" : "#ffd870"],
        ])
          g.addColorStop(q, color)
        c.fillStyle = g
        c.fillRect(-60, -60, 120, 120)
        c.restore()
      }),
    )
  ojos(x)
  // La cara brilla un poco para verse en el cuarto oscuro; los ojos, bastante
  e.filter = "brightness(.3)"
  e.drawImage(cc, 0, 0)
  e.filter = "none"
  ojos(e, true)

  const tex = (c, color) => {
    const t = new T.CanvasTexture(c)
    if (color) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const relieve = tex(cr)
  const bola = new T.Mesh(
    new T.SphereGeometry(0.2, 192, 128),
    new T.MeshStandardMaterial({
      map: tex(cc, true),
      bumpMap: relieve,
      bumpScale: 5,
      displacementMap: relieve,
      displacementScale: 0.05,
      displacementBias: -0.025,
      roughness: 0.95,
      emissive: "#ffb08a",
      emissiveMap: tex(ce, true),
      emissiveIntensity: 1.1,
    }),
  )
  // Resplandor rojizo detrás
  const [ch, h] = [document.createElement("canvas")].map((c) => {
    c.width = c.height = 256
    return [c, c.getContext("2d")]
  })[0]
  punto(h, 128, 128, 128, [
    [0, "#ff6a3a"],
    [0.5, "#a8301a"],
    [0.72, "#3a0e08"],
    [1, "#000000"],
  ])
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: tex(ch, true),
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  )
  halo.scale.setScalar(0.74)
  halo.position.z = -0.12
  bola.add(halo)
  return bola
}

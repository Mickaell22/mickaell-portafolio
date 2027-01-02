import { buzon, ipDe, leeJson, limitador, limpio } from "@/lib/buzon"

export const dynamic = "force-dynamic"

const PENDIENTES_MAX = 300
const limite = limitador(4, 10 * 60_000)
const sinCache = { "cache-control": "no-store" }
const error = (texto: string, status: number) =>
  Response.json({ error: texto }, { status, headers: sinCache })
const cerrado = () =>
  error("El buzón todavía no está abierto. Escríbeme por correo.", 503)

// Approved messages only.
export function GET() {
  const db = buzon()
  if (!db) return cerrado()
  return Response.json(
    db
      .prepare(
        "SELECT nombre, texto, creado FROM mensajes WHERE estado='aprobado' ORDER BY id DESC LIMIT 100",
      )
      .all(),
    { headers: sinCache },
  )
}

export async function POST(req: Request) {
  const db = buzon()
  if (!db) return cerrado()
  // Requiring JSON also keeps plain cross-site forms out.
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return error("Mensaje no válido.", 415)
  const b = (await leeJson(req)) as Record<string, unknown> | null
  if (!b || typeof b !== "object") return error("Mensaje no válido.", 400)
  if (b.web) return Response.json({ ok: true }, { status: 201 }) // bot trap

  const nombre = limpio(b.nombre).replace(/\s+/g, " ")
  const texto = limpio(b.texto, true)
  if (nombre.length < 2 || nombre.length > 40)
    return error("Pon un nombre de 2 a 40 letras.", 400)
  if (texto.length < 3 || texto.length > 300)
    return error("El mensaje va de 3 a 300 letras.", 400)

  const ip = ipDe(req.headers)
  if (limite.lleno(ip))
    return error("Ya dejaste varios. Prueba otra vez en diez minutos.", 429)
  const { c } = db
    .prepare("SELECT count(*) c FROM mensajes WHERE estado='pendiente'")
    .get() as { c: number }
  if (c >= PENDIENTES_MAX)
    return error("El buzón está lleno por ahora. Prueba más tarde.", 503)

  limite.suma(ip)
  db.prepare("INSERT INTO mensajes(nombre, texto, creado) VALUES(?, ?, ?)").run(
    nombre,
    texto,
    new Date().toISOString(),
  )
  return Response.json({ ok: true }, { status: 201 })
}

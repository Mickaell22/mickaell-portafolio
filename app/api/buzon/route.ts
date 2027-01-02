import { createHash, timingSafeEqual } from "node:crypto"
import { ESTADOS, buzon, ipDe, leeJson, limitador, type Estado } from "@/lib/buzon"
import { PANEL } from "./panel"

export const dynamic = "force-dynamic"

// Private panel to review the mailbox: /api/buzon, HTTP Basic (any user name,
// BUZON_CLAVE as password).
const fallos = limitador(10, 15 * 60_000)
const sinCache = { "cache-control": "no-store" }
const huella = (s: string) => createHash("sha256").update(s).digest()
const error = (texto: string, status: number, extra = {}) =>
  Response.json({ error: texto }, { status, headers: { ...sinCache, ...extra } })

function rechaza(req: Request): Response | null {
  const clave = process.env.BUZON_CLAVE
  if (!clave || clave.length < 16 || !buzon()) return error("No existe", 404)
  const ip = ipDe(req.headers)
  if (fallos.lleno(ip)) return error("Demasiados intentos", 429)
  const [tipo, datos] = (req.headers.get("authorization") ?? "").split(" ")
  if (tipo === "Basic" && datos) {
    const dada = Buffer.from(datos, "base64").toString("utf8").replace(/^[^:]*:/, "")
    if (timingSafeEqual(huella(dada), huella(clave))) return null
    fallos.suma(ip)
  }
  return error("Falta la clave", 401, {
    "www-authenticate": 'Basic realm="Buzon", charset="UTF-8"',
  })
}

export function GET(req: Request) {
  const no = rechaza(req)
  if (no) return no
  if (new URL(req.url).searchParams.has("lista"))
    return Response.json(
      buzon()!.prepare("SELECT * FROM mensajes ORDER BY id DESC LIMIT 1000").all(),
      { headers: sinCache },
    )
  return new Response(PANEL, {
    headers: {
      ...sinCache,
      "content-type": "text/html; charset=utf-8",
      "x-frame-options": "DENY",
      "x-robots-tag": "noindex",
      "content-security-policy":
        "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    },
  })
}

export async function POST(req: Request) {
  const no = rechaza(req)
  if (no) return no
  // The browser sends the password by itself, so only accept our own page.
  if (req.headers.get("sec-fetch-site") !== "same-origin")
    return error("Origen no permitido", 403)
  const b = (await leeJson(req)) as { id?: unknown; estado?: unknown } | null
  if (!Number.isInteger(b?.id) || !ESTADOS.includes(b?.estado as Estado))
    return error("Datos no válidos", 400)
  const { changes } = buzon()!
    .prepare("UPDATE mensajes SET estado=? WHERE id=?")
    .run(b!.estado as Estado, b!.id as number)
  return Response.json({ ok: !!changes }, { status: changes ? 200 : 404 })
}

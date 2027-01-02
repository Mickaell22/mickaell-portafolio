import { DatabaseSync } from "node:sqlite"

export type Estado = "pendiente" | "aprobado" | "rechazado"
export const ESTADOS: readonly Estado[] = ["pendiente", "aprobado", "rechazado"]

let db: DatabaseSync | undefined

// Mailbox database. Returns null when BUZON_DB is not set: the site works the
// same, the mailbox just says it isn't open yet.
export function buzon(): DatabaseSync | null {
  const file = process.env.BUZON_DB
  if (!file) return null
  if (db) return db
  const abierta = new DatabaseSync(file)
  abierta.exec(
    `PRAGMA busy_timeout=5000;
     PRAGMA journal_mode=WAL;
     CREATE TABLE IF NOT EXISTS mensajes(
       id INTEGER PRIMARY KEY,
       nombre TEXT NOT NULL,
       texto TEXT NOT NULL,
       estado TEXT NOT NULL DEFAULT 'pendiente',
       creado TEXT NOT NULL
     )`,
  )
  return (db = abierta)
}

// Strips control and bidi characters; keeps line breaks only in messages.
export function limpio(s: unknown, multilinea = false): string {
  if (typeof s !== "string") return ""
  const raros = multilinea
    ? /[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu
    : /[\p{Cc}\p{Cf}]/gu
  return s
    .normalize("NFC")
    .replace(raros, (c) => (multilinea && c === "\n" ? "\n" : ""))
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

// ponytail: counters live in memory and reset on restart; fine for one replica.
export function limitador(max: number, ventana: number) {
  const veces = new Map<string, number[]>()
  const recientes = (ip: string) =>
    (veces.get(ip) ?? []).filter((t) => Date.now() - t < ventana)
  return {
    lleno: (ip: string) => recientes(ip).length >= max,
    suma(ip: string) {
      if (veces.size > 5000) veces.clear()
      veces.set(ip, [...recientes(ip), Date.now()])
    },
  }
}

// Cloudflare sits in front of Railway. Without either header everyone shares
// one counter, which only makes the limit stricter.
export const ipDe = (h: Headers) =>
  h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? "?"

// Reads JSON without trusting content-length.
export async function leeJson(req: Request, max = 4000): Promise<unknown> {
  const lector = req.body?.getReader()
  if (!lector) return null
  const partes: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) break
    total += value.length
    if (total > max) {
      await lector.cancel()
      return null
    }
    partes.push(value)
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8"))
  } catch {
    return null
  }
}

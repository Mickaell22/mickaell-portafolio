// Self-check de la portada: reglas del juego del cartucho y frases sin traducir. Uso: npm run check:tele
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks } from "node:module"

globalThis.document = { documentElement: { lang: "es" } }
registerHooks({
  load: (url, ctx, next) =>
    url.endsWith("/en.json")
      ? { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url))}` }
      : url.includes("/lib/tele/")
        ? next(url, { ...ctx, format: "module" })
        : next(url, ctx),
})
const { nuevo, gira, paso, COLS } = await import("../lib/tele/cartucho.js")

let g = nuevo()
g.bug = [6, 5]
assert.equal(paso(g, () => 0), "come")
assert.equal(g.cuerpo.length, 4)
gira(g, "ArrowLeft") // media vuelta: se ignora
assert.equal(g.cola.length, 0)
gira(g, "ArrowUp")
gira(g, "ArrowLeft") // dos giros rápidos entran en orden
paso(g)
paso(g)
assert.deepEqual(g.cuerpo[0], [5, 4])
g = nuevo()
g.bug = [0, 0]
for (let i = 5; i < COLS - 1; i++) assert.equal(paso(g), null)
assert.equal(paso(g), "choca")
gira(g, "ArrowUp")
assert.equal(g.fin, false)

// Toda frase que se dice o se pinta necesita su versión en inglés
const EN = JSON.parse(readFileSync(new URL("../lib/tele/en.json", import.meta.url)))
const faltan = []
for (const f of ["main", "extras", "buzon", "cartucho", "impacto"]) {
  const t = readFileSync(new URL(`../lib/tele/${f}.js`, import.meta.url), "utf8")
  for (const [, s] of t.matchAll(/\b(?:say|tr|L)\(\s*"([^"]+)"/g))
    if (!(s in EN)) faltan.push(s)
}
assert.deepEqual(faltan, [])
for (const [es, en] of Object.entries(EN))
  assert.equal((es.match(/\{\d\}/g) ?? []).join(), (en.match(/\{\d\}/g) ?? []).join(), es)
console.log("ok")

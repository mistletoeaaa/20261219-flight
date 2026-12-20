import { buildDossier } from "./vendor/makefun-game.ts"
import { cpSync, mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output"
mkdirSync(outputRoot, {recursive: true})
for (const name of ["game", "screenshots"]) {
  const source = join(import.meta.dirname, name)
  cpSync(source, join(outputRoot, name), {recursive: true})
}
const dossier = buildDossier(outputRoot, {text_max_bytes: 163840})
writeFileSync(join(outputRoot, "dossier.json"), dossier)
if (Buffer.byteLength(dossier) > 1572864) {
  throw new RangeError("The flight dossier exceeds the 1.5 MiB competition limit")
}
console.log("Icewing dossier ready", Buffer.byteLength(dossier), "bytes")

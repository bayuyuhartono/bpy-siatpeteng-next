// Menyalin model dan pustaka MediaPipe ke public/ supaya game jalan tanpa internet.
import { cp, mkdir } from "node:fs/promises"
import path from "node:path"

const from = path.resolve("node_modules/@mediapipe/hands")
const to = path.resolve("public/mediapipe")
const FILES = [
  "hands.js",
  "hands.binarypb",
  "hand_landmark_lite.tflite",
  "hands_solution_packed_assets.data",
  "hands_solution_packed_assets_loader.js",
  "hands_solution_simd_wasm_bin.data",
  "hands_solution_simd_wasm_bin.js",
  "hands_solution_simd_wasm_bin.wasm",
  "hands_solution_wasm_bin.js",
  "hands_solution_wasm_bin.wasm",
]

await mkdir(to, { recursive: true })
await Promise.all(FILES.map((file) => cp(path.join(from, file), path.join(to, file))))
console.log(`MediaPipe: ${FILES.length} berkas disalin ke public/mediapipe`)

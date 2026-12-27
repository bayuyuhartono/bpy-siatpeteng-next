import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    // Mesin game ditulis dalam JavaScript biasa dengan gaya ringkas
    files: ["src/game/**/*.js"],
    rules: { "@typescript-eslint/no-unused-expressions": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Pustaka pihak ketiga hasil salinan
    "public/mediapipe/**",
  ]),
])

export default eslintConfig

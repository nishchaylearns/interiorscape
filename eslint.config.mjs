import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // react-three-fiber scenes animate by mutating three.js objects inside
    // useFrame — the documented R3F pattern (re-rendering React at 60fps is
    // the anti-pattern). The compiler's immutability rule can't know this.
    files: ["src/components/three/**"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },
]);

export default eslintConfig;

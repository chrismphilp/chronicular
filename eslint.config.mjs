import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(["playwright-report/**", "test-results/**", "**/.wrangler/**"]),
  {
    rules: {
      "max-lines": ["error", 500],
      "no-ternary": "error",
      "react/no-multi-comp": "error"
    },
  },
]);

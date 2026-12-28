import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import oxlint from "eslint-plugin-oxlint";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      "brace-style": ["error", "1tbs"],
      indent: ["error", 2, { SwitchCase: 1 }],
      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: ["if", "for", "while", "switch", "try", "return", "function"] },
        { blankLine: "always", prev: "block-like", next: "*" },
        { blankLine: "always", prev: ["const", "let", "var"], next: "expression" },
      ],
    },
  },
  // Leave overlapping checks to Oxlint and keep the remaining Next.js and spacing rules.
  ...(await oxlint.buildFromConfigFile(`${import.meta.dirname}/.oxlintrc.json`)),
]);

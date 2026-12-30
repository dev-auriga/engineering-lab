import { react } from "@lab/config-eslint";

export default [
  ...react,
  { ignores: [".next/**", "next-env.d.ts"] },
];
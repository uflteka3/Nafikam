import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#101828", brand: "#5B4BDB", mint: "#DDF8EC" } } },
  plugins: [],
};
export default config;

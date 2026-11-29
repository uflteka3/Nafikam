import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { ink:"#17152B", violet:"#6C4CF1", mint:"#BDF5D5", paper:"#F7F7FB" }, boxShadow: { soft:"0 18px 60px rgba(33,25,79,.08)" } } }, plugins: [] };
export default config;
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // 务实克制的中性色系 + 一个靛蓝主色（与 WorkBuddy 主面板调性呼应）
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          500: "#4f46e5",
          600: "#4338ca",
          700: "#3730a3"
        },
        ink: {
          DEFAULT: "#1f2937",
          soft: "#4b5563",
          faint: "#9ca3af"
        },
        paper: "#ffffff",
        canvas: "#f8fafc"
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "PingFang SC", "Microsoft YaHei", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

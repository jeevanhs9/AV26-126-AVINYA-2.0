/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"]
      },
      colors: {
        ink: {
          DEFAULT: "#0D0F14",
          soft: "#1A1D26",
          muted: "#252836"
        },
        aria: {
          DEFAULT: "#6C63FF",
          glow: "#8B85FF",
          dim: "#3D3880"
        },
        amber: {
          teacher: "#F5A623"
        },
        emerald: {
          success: "#00D084"
        }
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "float": "float 4s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "slide-in": "slideIn 0.3s ease-out"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" }
        },
        glow: {
          "from": { boxShadow: "0 0 20px #6C63FF40" },
          "to": { boxShadow: "0 0 40px #6C63FF80, 0 0 80px #6C63FF20" }
        },
        slideIn: {
          "from": { opacity: 0, transform: "translateY(10px)" },
          "to": { opacity: 1, transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
}

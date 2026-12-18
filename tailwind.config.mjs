/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        // --- ITPLN Official Brand Identity ---
        itpln: {
          navy: {
            DEFAULT: "#003B73",
            dark: "#00274D",
            deep: "#001730",
            light: "#0055A5",
          },
          cyan: {
            DEFAULT: "#00A3E0",
            hover: "#008BC0",
            light: "#E6F6FC",
          },
          gold: {
            DEFAULT: "#FFD100",
            dark: "#D4AC00",
          },
        },

        // --- 17 Official United Nations SDGs Colors ---
        sdg: {
          1: "#E5243B",
          2: "#DDA63A",
          3: "#4C9F38",
          4: "#C5192D",
          5: "#FF3A21",
          6: "#26BDE2",
          7: "#FCC30B", // ITPLN Flagship: Affordable & Clean Energy
          8: "#A21942",
          9: "#FD6925", // ITPLN Flagship: Industry & Innovation
          10: "#DD1367",
          11: "#FD9D24",
          12: "#BF8B2E",
          13: "#3F7E44", // ITPLN Flagship: Climate Action
          14: "#0A97D9",
          15: "#56C02B",
          16: "#00689D",
          17: "#19486A", // Mandatory THE Impact: Partnerships
        },

        // --- THE Impact Rankings Solid Circle Badges (Airlangga/Telkom Style) ---
        rank: {
          sky: "#0284C7",     // Bold Sky Blue
          ocean: "#0369A1",   // Deep Ocean Blue
          teal: "#0F766E",    // Institutional Teal
          crimson: "#DC2626", // SDG 1 Crimson Red
        },

        // --- Editorial Neutral Palette ---
        canvas: {
          pure: "#FFFFFF",
          subtle: "#F8FAFC",
          muted: "#F1F5F9",
        },
        ink: {
          primary: "#0F172A",
          body: "#334155",
          muted: "#64748B",
        },
      },

      fontFamily: {
        sans: [
          "'Plus Jakarta Sans'",
          "'Inter'",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        display: [
          "'Outfit'",
          "'Plus Jakarta Sans'",
          "'Inter'",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        editorial: [
          "'Newsreader'",
          "Georgia",
          "'Times New Roman'",
          "serif",
        ],
      },

      aspectRatio: {
        "3/4": "3 / 4",
      },

      boxShadow: {
        solid: "0 2px 4px 0 rgba(15, 23, 42, 0.08)",
        "solid-md": "0 4px 8px 0 rgba(15, 23, 42, 0.12)",
        "solid-lg": "0 8px 16px 0 rgba(15, 23, 42, 0.14)",
      },
    },
  },
  plugins: [],
};


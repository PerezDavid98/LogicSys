import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F0F10',
        surface: {
          1: '#141414',
          2: '#1C1C1E',
          3: '#232326',
        },
        border: {
          DEFAULT: '#2A2A2E',
          light: '#1F1F23',
        },
        text: {
          primary: '#E8E8EA',
          secondary: '#8A8A8F',
          tertiary: '#5A5A60',
        },
        accent: {
          DEFAULT: '#5E6AD2',
          hover: '#6E7AE2',
          light: '#5E6AD220',
        },
        success: '#4CA154',
        warning: '#F0A732',
        error: '#E55353',
        info: '#0B7CC1',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '6px',
        lg: '8px',
        xl: '12px',
      },
    },
  },
  plugins: [],
}

export default config

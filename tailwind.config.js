/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Colors (matching Flutter app)
        primary: {
          DEFAULT: '#FF5722',
          500: '#FF5722',
          600: '#E65100',
          700: '#D84315',
        },
        secondary: {
          DEFAULT: '#E65100',
          500: '#E65100',
        },
        accent: {
          DEFAULT: '#FF9800',
          orange: '#EF810B',
          light: '#F2870C',
        },
        // Background Colors
        background: {
          DEFAULT: '#FAFAFA',
          cream: '#FCFAF8',
          light: '#F4EDE7',
          card: '#FFFFFF',
        },
        // Text Colors
        text: {
          primary: '#1C150D',
          secondary: '#9C7649',
          light: '#BDBDBD',
          dark: '#212121',
        },
        // Status Colors
        error: '#D32F2F',
        success: '#388E3C',
        warning: '#FFA000',
        // Pet Status Colors
        lost: '#DC2626',
        found: '#16A34A',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'display': ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.05)',
        'elevated': '0 4px 16px rgba(0, 0, 0, 0.1)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
    },
  },
  plugins: [],
}

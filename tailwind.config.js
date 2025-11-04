/** @type {import('tailwindcss').Config} */
export default {
  // Aquí le decimos a Tailwind dónde buscar nuestras clases (todos los archivos JSX/TSX en src)
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Configuramos la fuente Inter para un diseño limpio y moderno
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
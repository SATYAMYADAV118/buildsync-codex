/** @type {import('tailwindcss').Config} */
export default {
    important: true,
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./*.php"
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
            },
            colors: {
                brand: {
                    gold: '#CCA860',
                }
            }
        },
    },
    plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{html,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#6366f1",
                secondary: "#8b5cf6",
                background: "#0f172a",
                surface: "#1e293b"
            }
        },
    },
    plugins: [],
}

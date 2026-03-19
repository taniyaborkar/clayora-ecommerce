/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
    darkMode: 'class',

    theme: {
        extend: {
            colors: {
                cream: { DEFAULT: '#FAF8F5' },
                sand: { DEFAULT: '#F4F1EC' },
                beige: { DEFAULT: '#E8E1D8' },
                clay: { DEFAULT: '#C2B6A8' },
                taupe: { DEFAULT: '#B8AFA3' },
                terracotta: { DEFAULT: '#C08A6A', light: '#D8B7A6' },
                olive: { DEFAULT: '#A8A58F' },
                charcoal: { DEFAULT: '#2E2E2E' },
                warmgray: { DEFAULT: '#5F5A55' },
                dark: {
                    bg: '#1E1B18',
                    card: '#2A2622',
                    text: '#F4F1EC',
                    border: '#3A3530',
                },
            },

            fontFamily: {
                serif: ['Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
                sans: ['Poppins', 'Inter', 'sans-serif'],
            },

            borderRadius: {
                card: '12px',
                pill: '999px',
                input: '8px',
            },

            boxShadow: {
                card: '0 2px 16px rgba(46,46,46,0.07)',
                'card-hover': '0 8px 32px rgba(46,46,46,0.14)',
                input: '0 1px 4px rgba(46,46,46,0.06)',
            },

            keyframes: {
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(16px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },

            animation: {
                'fade-up': 'fade-up 0.5s cubic-bezier(0.4,0,0.2,1) both',
                'fade-in': 'fade-in 0.35s ease both',
            },
        },
    },

    plugins: [],
}
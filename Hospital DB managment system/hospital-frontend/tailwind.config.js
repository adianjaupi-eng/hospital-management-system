/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Clinical Slate Palette
                'clinical-slate': {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                // Clinical Sky Blue (Brand Accent)
                'clinical-sky': {
                    50: '#f0f9ff',
                    100: '#e0f2fe',
                    200: '#bae6fd',
                    300: '#7dd3fc',
                    400: '#38bdf8',
                    500: '#0ea5e9',
                    600: '#0284c7',
                    700: '#0369a1',
                    800: '#075985',
                    900: '#0c4a6e',
                },
                // Semantic Status Colors
                'status-success': '#10b981',
                'status-success-bg': '#d1fae5',
                'status-success-border': '#6ee7b7',
                'status-warning': '#f59e0b',
                'status-warning-bg': '#fef3c7',
                'status-warning-border': '#fcd34d',
                'status-error': '#ef4444',
                'status-error-bg': '#fee2e2',
                'status-error-border': '#fca5a5',
                'status-info': '#3b82f6',
                'status-info-bg': '#dbeafe',
                'status-info-border': '#93c5fd',
                // Medical-Specific States
                'vital-critical': '#dc2626',
                'vital-stable': '#059669',
                'vital-elevated': '#ea580c',
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
                mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
            },
            spacing: {
                '0': '0',
                '1': '0.25rem',
                '2': '0.5rem',
                '3': '0.75rem',
                '4': '1rem',
                '5': '1.25rem',
                '6': '1.5rem',
                '8': '2rem',
                '10': '2.5rem',
                '12': '3rem',
                '16': '4rem',
                '20': '5rem',
                '24': '6rem',
            },
            borderRadius: {
                'sm': '4px',
                'DEFAULT': '6px',
                'md': '8px',
                'lg': '12px',
                'xl': '16px',
            },
            boxShadow: {
                'sm': '0 1px 3px rgba(15, 23, 42, 0.05)',
                'DEFAULT': '0 4px 12px rgba(15, 23, 42, 0.08)',
                'md': '0 8px 24px rgba(15, 23, 42, 0.12)',
                'lg': '0 20px 60px rgba(15, 23, 42, 0.3)',
            },
            animation: {
                'fadeIn': 'fadeIn 200ms ease',
                'slideUp': 'slideUp 250ms ease',
                'shimmer': 'shimmer 1.5s infinite',
                'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                fadeIn: {
                    'from': { opacity: '0' },
                    'to': { opacity: '1' },
                },
                slideUp: {
                    'from': {
                        opacity: '0',
                        transform: 'translateY(20px)',
                    },
                    'to': {
                        opacity: '1',
                        transform: 'translateY(0)',
                    },
                },
                shimmer: {
                    '0%': { backgroundPosition: '200% 0' },
                    '100%': { backgroundPosition: '-200% 0' },
                },
                pulse: {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.5' },
                },
            },
            screens: {
                'mobile': '640px',
                'tablet': '768px',
                'desktop': '1024px',
                'wide': '1280px',
            },
        },
    },
    plugins: [],
}

import { Sun, Moon } from 'lucide-react'
import { useThemeStore } from '@/store/themeStore'
import { clsx } from 'clsx'

export default function ThemeToggle({ className = '', isDark = false }) {
  const { dark, toggle } = useThemeStore()
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={clsx(
        'hover:text-terracotta transition-colors',
        isDark ? 'text-cream/80' : 'text-charcoal dark:text-dark-text dark:hover:text-terracotta',
        className
      )}
    >
      {dark ? <Sun size={20} strokeWidth={1.75} /> : <Moon size={20} strokeWidth={1.75} />}
    </button>
  )
}

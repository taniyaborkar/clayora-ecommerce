import { useEffect } from 'react'
import { useThemeStore } from '@/store/themeStore'

/**
 * Initialises the dark-mode class on <html> from persisted store state.
 * Call once at the top of the component tree (App.jsx).
 */
export function useTheme() {
  const init = useThemeStore((s) => s.init)
  useEffect(() => { init() }, [init])
}

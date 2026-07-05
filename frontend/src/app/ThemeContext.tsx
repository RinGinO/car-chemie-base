import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Theme = 'light' | 'dark'
export type Accent = 'teal' | 'amber' | 'rust' | 'indigo'

export const ACCENTS: { value: Accent; label: string; swatch: string }[] = [
  { value: 'teal', label: 'Антифриз', swatch: '#0d9c93' },
  { value: 'amber', label: 'Янтарь', swatch: '#e08a00' },
  { value: 'rust', label: 'Ржавчина', swatch: '#c2410c' },
  { value: 'indigo', label: 'Индиго', swatch: '#4338ca' },
]

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
  accent: Accent
  setAccent: (accent: Accent) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

function getInitialTheme(): Theme {
  const stored = localStorage.getItem('cci_theme') as Theme | null
  if (stored) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getInitialAccent(): Accent {
  const stored = localStorage.getItem('cci_accent') as Accent | null
  return stored ?? 'teal'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [accent, setAccentState] = useState<Accent>(getInitialAccent)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('cci_theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    localStorage.setItem('cci_accent', accent)
  }, [accent])

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  function setAccent(next: Accent) {
    setAccentState(next)
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accent, setAccent }}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}

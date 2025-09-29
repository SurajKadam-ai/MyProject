import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => null,
  toggleTheme: () => null,
})

export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }

  return context
}

export const ThemeProvider = ({ children, defaultTheme = 'system', storageKey = 'ats-ui-theme', ...props }) => {
  const [theme, setTheme] = useState(() => {
    // Try to get theme from localStorage first
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem(storageKey)
      if (storedTheme) {
        return storedTheme
      }
    }
    return defaultTheme
  })

  useEffect(() => {
    const root = window.document.documentElement

    // Remove any existing theme classes
    root.classList.remove('light', 'dark')

    if (theme === 'system') {
      // Use system preference
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      root.classList.add(systemTheme)
      return
    }

    // Apply the selected theme
    root.classList.add(theme)
  }, [theme])

  useEffect(() => {
    // Store theme preference in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, theme)
    }
  }, [theme, storageKey])

  useEffect(() => {
    // Listen for system theme changes when theme is set to 'system'
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleChange = () => {
      if (theme === 'system') {
        const root = window.document.documentElement
        root.classList.remove('light', 'dark')
        const systemTheme = mediaQuery.matches ? 'dark' : 'light'
        root.classList.add(systemTheme)
      }
    }

    // Listen for changes in system preference
    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  const value = {
    theme,
    setTheme: (theme) => {
      setTheme(theme)
    },
    toggleTheme: () => {
      if (theme === 'system') {
        // If currently system, toggle to the opposite of current system preference
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        setTheme(systemTheme === 'dark' ? 'light' : 'dark')
      } else {
        // Toggle between light and dark
        setTheme(theme === 'light' ? 'dark' : 'light')
      }
    },
  }

  return (
    <ThemeContext.Provider {...props} value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
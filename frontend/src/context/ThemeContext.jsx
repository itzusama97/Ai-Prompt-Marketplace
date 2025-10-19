import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme')
      return saved || 'light'
    }
    return 'light'
  })

  useEffect(() => {
    const root = document.documentElement
    localStorage.setItem('theme', theme)
    
    // Remove both classes first to avoid conflicts
    root.classList.remove('dark', 'light')
    
    if (theme === 'dark') {
      root.classList.add('dark')
    }
    
    console.log('Theme applied:', theme, 'DOM classes:', root.classList.toString())
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light'
      console.log('Theme toggled from', prev, 'to', newTheme)
      return newTheme
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
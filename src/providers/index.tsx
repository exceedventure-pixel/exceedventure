import React from 'react'

import { AccentProvider } from './Accent'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <AccentProvider>{children}</AccentProvider>
    </ThemeProvider>
  )
}

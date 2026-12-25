'use client'

import React, { useEffect, useState } from 'react'

import { useTheme } from '..'
import { themeLocalStorageKey } from '../shared'
import { themeIsValid } from '../types'

/** The browser's own select, so no menu library ships with every page. */
export const ThemeSelector: React.FC = () => {
  const { setTheme, theme } = useTheme()
  const [value, setValue] = useState('auto')

  // Also when the header's switch changes it.
  useEffect(() => {
    setValue(window.localStorage.getItem(themeLocalStorageKey) ?? 'auto')
  }, [theme])

  return (
    <select
      aria-label="Select a theme"
      value={value}
      onChange={(e) => {
        const next = e.target.value
        setTheme(themeIsValid(next) ? next : null)
        setValue(next)
      }}
      className="h-9 cursor-pointer rounded-md bg-background text-sm focus-visible:outline-2 focus-visible:outline-ring md:px-3"
    >
      <option value="auto">Auto</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  )
}

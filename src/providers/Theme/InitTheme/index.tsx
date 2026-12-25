import React from 'react'

import { defaultTheme, themeLocalStorageKey } from '../shared'

/**
 * Sets light or dark before the first paint, so the page never flashes the
 * wrong one. A plain inline script on purpose: it runs while the page is being
 * read. Through next/script it had to wait for the JavaScript, with the whole
 * page hidden until then.
 */
const script = `(function () {
  var theme = '${defaultTheme}'
  try {
    // Carries over a choice saved under the name this used before 2027.
    var old = localStorage.getItem('payload-theme')
    if (old) {
      if (!localStorage.getItem('${themeLocalStorageKey}')) localStorage.setItem('${themeLocalStorageKey}', old)
      localStorage.removeItem('payload-theme')
    }
    var saved = localStorage.getItem('${themeLocalStorageKey}')
    if (saved === 'light' || saved === 'dark') theme = saved
    else if (matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark'
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme)
})()`

export const InitTheme: React.FC = () => <script dangerouslySetInnerHTML={{ __html: script }} />

'use client'

import { useLayoutEffect } from 'react'

/**
 * Adds `html.js` before the browser paints (after SSR, during hydration). Used for progressive
 * enhancement (tiles closed panels, ServiceAudienceFilter). Avoids an inline `<script>` in the
 * locale layout, which React 19 re-renders on client-side locale changes and does not execute.
 */
export function HtmlJsClass() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('js')
  }, [])
  return null
}
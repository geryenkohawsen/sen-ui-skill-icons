import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

// Runs at build time only. Must match the tree that main.tsx hydrates.
export function renderGallery() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

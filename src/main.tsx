import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import App from './App.tsx'

hydrateRoot(
  document.getElementById('gallery-root')!,
  <StrictMode>
    <App />
  </StrictMode>,
)

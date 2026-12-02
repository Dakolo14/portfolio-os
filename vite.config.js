import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `vite preview` serves the same security headers as production (vercel.json),
// minus the HTTPS-only ones, so CSP problems show up locally before deploy.
function productionHeaders() {
  const { headers } = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
  const out = {}
  for (const { key, value } of headers[0].headers) {
    if (key === 'Strict-Transport-Security') continue
    out[key] = value.replace(/;\s*upgrade-insecure-requests/, '')
  }
  return out
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: productionHeaders() },
})

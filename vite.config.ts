import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import Sitemap from 'vite-plugin-sitemap'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  build: {
    sourcemap: 'hidden',
  },
  plugins: [
    react({
      babel: {
        // Marcação do inspetor do editor só em desenvolvimento: não vai para o HTML de produção.
        plugins: command === 'serve' ? ['react-dev-locator'] : [],
      },
    }),
    tsconfigPaths(),
    Sitemap({
      hostname: 'https://www.atssistemas.ia.br',
      dynamicRoutes: ['/privacidade', '/termos'],
      robots: [{
        userAgent: '*',
        allow: '/'
      }]
    })
  ],
}))

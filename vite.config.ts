import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'node:path';

/** Same redirect GitHub Pages does for folders. */
function trailingSlash(): Plugin {
  return {
    name: 'trailing-slash',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [, page, query = ''] = req.url?.match(/^(\/(?:enceladus|privacy))(\?.*)?$/) ?? [];
        if (page) {
          res.statusCode = 302;
          res.setHeader('Location', `${page}/${query}`);
          res.end();
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [svelte(), trailingSlash()],
  resolve: {
    alias: {
      $lib: path.resolve('src/lib'),
      $site: path.resolve('src/site')
    }
  },
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        main: path.resolve('index.html'),
        enceladus: path.resolve('enceladus/index.html'),
        privacy: path.resolve('privacy/index.html')
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@chenglou/pretext')) return 'pretext';
          if (id.includes('src/lib/webgl') || id.includes('src/lib/shaders')) return 'enceladus-gl';
        }
      }
    }
  }
});

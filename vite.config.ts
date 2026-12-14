import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key}',
        '**/.git/**',
        '**/小布丁/**',
        '**/private/**',
        '**/references/**',
      ],
    },
  },
  build: { rollupOptions: { output: { manualChunks: { three: ['three'] } } } },
})

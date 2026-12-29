import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    rolldownOptions: {
      checks: {
        invalidAnnotation: false
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
              includeDependenciesRecursively: false,
              priority: 2
            },
            {
              name: 'gltf-loader',
              test: /node_modules[\\/]three[\\/]examples[\\/]/,
              includeDependenciesRecursively: false,
              priority: 1
            },
            {
              name: 'three',
              test: /node_modules[\\/]three[\\/]/
            }
          ]
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
})

import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config'

export default defineConfig({
  preset: {
    ...preset,
    maskable: {
      ...preset.maskable,
      resizeOptions: { background: '#00685e' },
    },
    apple: {
      ...preset.apple,
      resizeOptions: { background: '#00685e' },
    },
  },
  images: ['public/logo.png'],
})
import {defineConfig} from 'vitest/config'

// tsconfig keeps JSX as is for pkg-utils, the tests need it compiled.
export default defineConfig({
  esbuild: {jsx: 'automatic'},
})

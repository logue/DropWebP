import { defineConfig } from 'vite-plus';

/**
 * Glob patterns excluded from formatting across the whole workspace.
 */
const FMT_IGNORE_PATTERNS = [
  // AI agents skill docs.
  '**/.agent/**',
  '**/.agents/**',
  '**/.claude/**',
  '**/.cursor/**',
  '**/.windsurf/**',
  // Build intermediate artifacts.
  '**/.cache/**',
  '**/.data/**',
  '**/.mf/**',
  '**/.nitro/**',
  '**/.nuxt/**',
  '**/.output/**',
  '**/.pnpm/**',
  '**/.rstack/**',
  '**/.vitest/**',
  // Test coverage reports.
  '**/coverage/**',
  '**/playwright-report/**',
  '**/reports/**',
  '**/test-results/**',
  // Build artifacts.
  '**/dist/**',
  '**/target/**',
  // Node modules
  '**/node_modules/**',
  // Generated files (lock files, and configs rewritten by scripts/sync-env-config.mjs).
  'pnpm-lock.yaml',
  'Cargo.lock',
  'backend/tauri.conf.json'
];

/**
 * Workspace root Vite+ configuration.
 *
 * Holds the shared formatter (Oxfmt) settings used by every package.
 *
 * @see {@link https://viteplus.dev/guide/}
 */
export default defineConfig({
  fmt: {
    ignorePatterns: FMT_IGNORE_PATTERNS,
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: true,
    trailingComma: 'none',
    bracketSpacing: true,
    bracketSameLine: false,
    arrowParens: 'avoid',
    endOfLine: 'lf',
    sortPackageJson: true,
    sortImports: {
      newlinesBetween: true,
      internalPattern: ['@/', '~/'],
      customGroups: [
        {
          groupName: 'framework',
          elementNamePattern: [
            'vue',
            'vue-router',
            'vue-i18n',
            'pinia',
            'pinia-*',
            '@vue/**',
            'vite-plus',
            'vite',
            'vitest',
            'vitest/**',
            '@vitejs/**'
          ]
        }
      ],
      groups: [
        'side_effect_style',
        'builtin',
        'framework',
        'external',
        'internal',
        ['parent', 'sibling', 'index'],
        'type',
        'unknown'
      ]
    }
  },
  staged: {
    '*': 'vp check --fix'
  },
  lint: {
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
    options: { typeAware: true, typeCheck: true }
  }
});

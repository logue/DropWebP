import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig, loadEnv, type UserConfig } from 'vite-plus';

import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { checker } from 'vite-plugin-checker';
import vueDevTools from 'vite-plugin-vue-devtools';
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  name: string;
  version: string;
};

const IGNORE_PATTERNS = [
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
  '**/node_modules/**'
];

/**
 * Vite Configure
 *
 * @see {@link https://vitejs.dev/config/}
 */
export default defineConfig(({ command, mode }): UserConfig => {
  const buildDate = new Date().toISOString();
  const envRoot = fileURLToPath(new URL('..', import.meta.url));
  const env = loadEnv(mode, envRoot, '');
  const appName = env.VITE_APP_NAME || 'Tauri Vue3 App';
  const appVersion = env.VERSION || pkg.version;

  const config: UserConfig = {
    // https://vitejs.dev/config/shared-options.html#base
    base: './',
    // https://vitejs.dev/config/shared-options.html#define
    define: {
      'process.env': {},
      __APP_NAME__: JSON.stringify(appName),
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_DATE__: JSON.stringify(buildDate)
    },
    envDir: '..',
    plugins: [
      // Vue3
      vue({
        template: {
          // https://github.com/vuetifyjs/vuetify-loader/tree/next/packages/vite-plugin#image-loading
          transformAssetUrls
        }
      }),
      vueDevTools(),
      // vite-plugin-checker
      // https://github.com/fi3ework/vite-plugin-checker
      checker({
        typescript: true
        // vueTsc: true,
        // eslint: { lintCommand: 'eslint' },
        // stylelint: { lintCommand: 'stylelint' },
      }),
      // Vue I18n (YAML locale transform)
      VueI18nPlugin({
        compositionOnly: false,
        include: [fileURLToPath(new URL('./src/locales/**/*.yaml', import.meta.url))],
        runtimeOnly: false
      }),
      // Vuetify Loader
      // https://github.com/vuetifyjs/vuetify-loader/tree/master/packages/vite-plugin
      vuetify({
        autoImport: true,
        styles: { configFile: 'src/styles/settings.scss' }
      })
    ],
    // Resolver
    resolve: {
      // https://vitejs.dev/config/shared-options.html#resolve-alias
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '~': fileURLToPath(new URL('./node_modules', import.meta.url))
      },
      extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue']
    },
    // Build Options
    // https://vitejs.dev/config/build-options.html
    build: {
      // Build Target
      // https://vitejs.dev/config/build-options.html#build-target
      // Tauri WebView (WKWebView on macOS, WebView2 on Windows, WebKitGTK on Linux)
      // supports modern JS natively, no need for legacy browser targets.
      target: 'esnext',
      // Minify option
      // https://vitejs.dev/config/build-options.html#build-minify
      minify: 'oxc',
      // Rollup Options
      // https://vitejs.dev/config/build-options.html#build-rollupoptions
      rollupOptions: {
        output: {
          manualChunks: (id: string) => {
            // Split external library from transpiled code.
            if (id.includes('/node_modules/vuetify') || id.includes('/node_modules/@mdi')) {
              // Split Vuetify before vue.
              return 'vuetify';
            }
            if (
              id.includes('/node_modules/@vue/') ||
              id.includes('/node_modules/vue') ||
              id.includes('/node_modules/pinia') ||
              id.includes('/node_modules/destr/') || // pinia-plugin-persistedstate uses destr.
              id.includes('/node_modules/deep-pick-omit/') // pinia-plugin-persistedstate uses deep-pick-omit.
            ) {
              // Combine Vue and Pinia into a single chunk.
              // This is because Pinia is a state management library for Vue.
              return 'vue';
            }

            return 'vendor';
          },
          plugins: [
            mode === 'analyze'
              ? // rollup-plugin-visualizer
                // https://github.com/btd/rollup-plugin-visualizer
                visualizer({
                  open: true,
                  filename: 'dist/stats.html'
                })
              : undefined
          ]
        }
      },
      rolldownOptions: {
        output: {
          minify: {
            compress: {
              // Drop console when production build.
              dropConsole: command === 'serve'
            }
          }
        }
      }
    },
    // Keep Vite dev server URL stable for Tauri's configured devUrl.
    server: {
      port: 1420,
      strictPort: true
    }
  };

  return {
    lint: {
      plugins: ['eslint', 'import', 'oxc', 'promise', 'typescript', 'unicorn', 'vitest', 'vue'],
      jsPlugins: [
        '@eslint-community/eslint-plugin-eslint-comments',
        'eslint-plugin-security',
        {
          name: 'vite-plus',
          specifier: 'vite-plus/oxlint-plugin'
        }
      ],
      categories: {
        correctness: 'error'
      },
      options: {
        typeAware: true,
        typeCheck: true
      },
      env: {
        builtin: true,
        browser: true
      },
      ignorePatterns: IGNORE_PATTERNS,
      rules: {
        'no-array-constructor': 'error',
        'no-unused-expressions': 'error',
        'typescript/no-duplicate-enum-values': 'error',
        'typescript/no-empty-object-type': 'error',
        'typescript/no-explicit-any': 'error',
        'typescript/no-extra-non-null-assertion': 'error',
        'typescript/no-misused-new': 'error',
        'typescript/no-namespace': 'error',
        'typescript/no-non-null-asserted-optional-chain': 'error',
        'typescript/no-require-imports': 'error',
        'typescript/no-this-alias': 'error',
        'typescript/no-unnecessary-type-constraint': 'error',
        'typescript/no-unsafe-declaration-merging': 'error',
        'typescript/no-unsafe-function-type': 'error',
        'typescript/no-wrapper-object-types': 'error',
        'typescript/prefer-as-const': 'error',
        'typescript/prefer-namespace-keyword': 'error',
        '@eslint-community/eslint-comments/disable-enable-pair': 'error',
        '@eslint-community/eslint-comments/no-aggregating-enable': 'error',
        '@eslint-community/eslint-comments/no-duplicate-disable': 'error',
        '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
        '@eslint-community/eslint-comments/no-unused-enable': 'error',
        'vite-plus/prefer-vite-plus-imports': 'error'
      },
      overrides: [
        {
          files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts', '**/*.vue'],
          rules: {
            'constructor-super': 'off',
            'getter-return': 'off',
            'no-class-assign': 'off',
            'no-const-assign': 'off',
            'no-dupe-class-members': 'off',
            'no-dupe-keys': 'off',
            'no-func-assign': 'off',
            'no-import-assign': 'off',
            'no-new-native-nonconstructor': 'off',
            'no-obj-calls': 'off',
            'no-redeclare': 'off',
            'no-setter-return': 'off',
            'no-this-before-super': 'off',
            'no-unreachable': 'off',
            'no-unsafe-negation': 'off',
            'no-var': 'error',
            'no-with': 'off',
            'prefer-const': 'error',
            'prefer-rest-params': 'error',
            'prefer-spread': 'error'
          }
        },
        {
          files: ['**/*.{vue,ts,mts,tsx}'],
          rules: {
            '@eslint-community/eslint-comments/require-description': 'error',
            'typescript/array-type': [
              'error',
              {
                default: 'array'
              }
            ],
            'typescript/ban-ts-comment': 'off',
            'typescript/consistent-generic-constructors': ['error', 'type-annotation'],
            'typescript/explicit-function-return-type': 'off',
            'typescript/strict-boolean-expressions': 'off',
            'typescript/triple-slash-reference': 'off',
            'no-unused-vars': [
              'error',
              {
                args: 'all',
                argsIgnorePattern: '^_',
                caughtErrors: 'all',
                caughtErrorsIgnorePattern: '^_',
                destructuredArrayIgnorePattern: '^_',
                varsIgnorePattern: '^_',
                ignoreRestSiblings: true
              }
            ],
            'import/default': 'off',
            'import/namespace': 'off',
            'import/no-default-export': 'off',
            'import/no-duplicates': 'warn',
            'import/no-named-as-default-member': 'off',
            'import/no-named-as-default': 'off',
            'import/no-relative-parent-imports': 'error',
            'security/detect-bidi-characters': 'warn',
            'security/detect-buffer-noassert': 'warn',
            'security/detect-child-process': 'warn',
            'security/detect-disable-mustache-escape': 'warn',
            'security/detect-eval-with-expression': 'warn',
            'security/detect-new-buffer': 'warn',
            'security/detect-no-csrf-before-method-override': 'warn',
            'security/detect-non-literal-fs-filename': 'warn',
            'security/detect-non-literal-regexp': 'warn',
            'security/detect-non-literal-require': 'warn',
            'security/detect-object-injection': 'warn',
            'security/detect-possible-timing-attacks': 'warn',
            'security/detect-pseudoRandomBytes': 'warn',
            'security/detect-unsafe-regex': 'warn'
          }
        },
        {
          files: ['*.vue', '**/*.vue'],
          rules: {
            'vue/component-definition-name-casing': 'warn',
            'vue/no-arrow-functions-in-watch': 'error',
            'vue/no-async-in-computed-properties': 'error',
            'vue/no-computed-properties-in-data': 'error',
            'vue/no-deprecated-data-object-declaration': 'error',
            'vue/no-deprecated-delete-set': 'error',
            'vue/no-deprecated-destroyed-lifecycle': 'error',
            'vue/no-deprecated-events-api': 'error',
            'vue/no-deprecated-model-definition': 'error',
            'vue/no-deprecated-props-default-this': 'error',
            'vue/no-deprecated-vue-config-keycodes': 'error',
            'vue/no-dupe-keys': 'error',
            'vue/no-export-in-script-setup': 'error',
            'vue/no-expose-after-await': 'error',
            'vue/no-lifecycle-after-await': 'error',
            'vue/no-multiple-slot-args': 'warn',
            'vue/no-required-prop-with-default': 'warn',
            'vue/no-reserved-component-names': 'error',
            'vue/no-reserved-keys': 'error',
            'vue/no-reserved-props': 'error',
            'vue/no-shared-component-data': 'error',
            'vue/no-side-effects-in-computed-properties': 'error',
            'vue/no-watch-after-await': 'error',
            'vue/prefer-import-from-vue': 'error',
            'vue/prop-name-casing': 'warn',
            'vue/require-default-prop': 'warn',
            'vue/require-prop-type-constructor': 'error',
            'vue/require-prop-types': 'warn',
            'vue/require-render-return': 'error',
            'vue/require-slots-as-functions': 'error',
            'vue/return-in-computed-property': 'error',
            'vue/return-in-emits-validator': 'error',
            'vue/valid-define-emits': 'error',
            'vue/valid-define-options': 'error',
            'vue/valid-define-props': 'error',
            'vue/valid-next-tick': 'error',
            'vue/define-emits-declaration': ['error', 'type-based'],
            'vue/define-props-declaration': ['error', 'type-based']
          }
        },
        {
          files: ['src/**/__tests__/*'],
          rules: {
            'vitest/expect-expect': 'error',
            'vitest/no-commented-out-tests': 'error',
            'vitest/no-conditional-expect': 'error',
            'vitest/no-disabled-tests': 'warn',
            'vitest/no-focused-tests': 'error',
            'vitest/no-identical-title': 'error',
            'vitest/no-import-node-test': 'error',
            'vitest/no-interpolation-in-snapshots': 'error',
            'vitest/no-mocks-import': 'error',
            'vitest/no-standalone-expect': 'error',
            'vitest/no-unneeded-async-expect-function': 'error',
            'vitest/prefer-called-exactly-once-with': 'error',
            'vitest/require-local-test-context-for-concurrent-snapshots': 'error',
            'vitest/valid-describe-callback': 'error',
            'vitest/valid-expect-in-promise': 'error',
            'vitest/valid-expect': 'error',
            'vitest/valid-title': 'error',
            'import/no-relative-parent-imports': 'off'
          }
        }
      ]
    },
    ...config
  };
});

// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import pluginPromise from 'eslint-plugin-promise'
import reactYouMightNotNeedAnEffect from 'eslint-plugin-react-you-might-not-need-an-effect'
import reactPlugin from 'eslint-plugin-react'
import sonarjs from 'eslint-plugin-sonarjs'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['node_modules/', 'dist/', 'build/', '.next/', 'storybook-static']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactPlugin.configs.flat.recommended,
      reactHooks.configs.flat.recommended,
      reactYouMightNotNeedAnEffect.configs.recommended,
      reactRefresh.configs.vite,
      pluginPromise.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: {
      react: reactPlugin,
      sonarjs,
    },
    settings: {
      react: { version: '19.2' },
    },
    rules: {
      // React 19 với JSX transform tự động không cần import React.
      'react/react-in-jsx-scope': 'off',
      // Project dùng JavaScript, chưa dùng PropTypes cho component props.
      'react/prop-types': 'off',
      // P0: Empty catch & empty block guardrail
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name='catch'] > ArrowFunctionExpression[body.body.length=0], CallExpression[callee.property.name='catch'] > FunctionExpression[body.body.length=0]",
          message: 'Không được nuốt lỗi bằng .catch(() => {}). Hãy xử lý hoặc log lỗi rõ ràng.',
        },
      ],
      // P0: Promise handling & unhandled rejection guardrails
      'promise/catch-or-return': ['error', { allowFinally: true }],
      'promise/always-return': 'off', // Không ép buộc return trong .then() vì nhiều tác vụ chỉ thực hiện side-effects
      'promise/no-return-wrap': 'error',
      'promise/no-nesting': 'warn',
      // Useless catch guardrail
      'sonarjs/no-useless-catch': 'error',
      'no-alert': 'error',
      // Guardrail: cảnh báo comment TODO/FIXME/HACK né sửa lỗi gốc rễ
      'no-warning-comments': ['warn', { terms: ['todo', 'fixme', 'hack'], location: 'start' }],
      // React Hooks strict guardrails
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/set-state-in-render': 'error',
      'react/no-unstable-nested-components': ['error', { allowAsProps: true }],
    },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    rules: {
      // Guardrail: cảnh báo file quá lớn
      // 'max-lines': [
      //   'warn',
      //   {
      //     max: 200,
      //     skipBlankLines: true,
      //     skipComments: true,
      //   },
      // ],

      // // Guardrail: hạn chế useEffect không cần thiết
      // 'no-restricted-syntax': [
      //   'warn',
      //   {
      //     selector:
      //       "CallExpression[callee.name='useEffect'], CallExpression[callee.object.name='React'][callee.property.name='useEffect']",
      //     message:
      //       'Hãy cân nhắc liệu useEffect có thực sự cần thiết. Ưu tiên derived state, event handlers hoặc custom hooks khi phù hợp. Chỉ dùng useEffect để đồng bộ với hệ thống bên ngoài.',
      //   },
      // ],
    },
  },
  ...storybook.configs["flat/recommended"]
])

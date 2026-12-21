module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  globals: {
    defineExpose: true,
    uni: true,
    defineProps: true,
    defineEmits: true,
    UniApp: true,
    wx: true,
    plus: true,
  },
  extends: [
    'plugin:vue/vue3-recommended',
    'eslint:recommended',
    '@vue/typescript/recommended',
    '@vue/prettier',
    '@vue/prettier/@typescript-eslint',
    // eslint-config-prettier 的缩写
    'prettier',
  ],
  parserOptions: {
    ecmaVersion: 2021,
  },
  plugins: [],
  rules: {
    // 'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': 'off',
    'no-debugger': 'off',
    '@typescript-eslint/no-empty-function': 'off',
    'no-case-declarations': 1,
    '@typescript-eslint/no-explicit-any': 0,
    // 'arrow-parens': ['error', 'as-needed'], // 当它们只有一个参数时，箭头函数可以省略括号  always 需要括号
    // 与 .prettierrc.js 的 arrowParens: 'always' 保持一致，避免规则冲突
    'arrow-parens': [
      'error',
      'always',
      {
        requireForBlockBody: true,
      },
    ],
    semi: 0,
  },
  overrides: [
    {
      // uni-app 页面统一以 index.vue 命名，不适用多单词组件名规则
      files: ['src/pages/**/*.vue'],
      rules: {
        'vue/multi-word-component-names': 'off',
      },
    },
  ],
}

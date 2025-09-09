module.exports = {
    root: true,
    env: {
        node: true,
        'vue/setup-compiler-macros': true
    },
    globals: {
        defineEmits: false,
        defineProps: false,
        defineExpose: false,
        defineSlots: false,
    },
    extends: ['plugin:vue/vue3-essential', 'eslint:recommended', '@vue/prettier'],
    parserOptions: {
        parser: 'babel-eslint'
    },
    rules: {
        'vue/multi-word-component-names': 'off',
        'prettier/prettier': ["error", {
            "endOfLine": "auto"
        }],
        'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
        'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
        'quotes': ['error', 'single'],
        'no-unused-vars': 'off',
        'no-empty': ["error", {
            "allowEmptyCatch": true
        }],
        'indent': 'off',
        'no-async-promise-executor': 'off'
    }
};

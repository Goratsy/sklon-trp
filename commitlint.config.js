/* eslint-disable import/no-anonymous-default-export */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Максимальная длина заголовка из better-commits
    'header-max-length': [2, 'always', 130],
    // Scope в нижнем регистре
    'scope-case': [2, 'always', 'lower-case'],
    // Scope не обязателен
    'scope-empty': [1, 'never'],
    // Scope из better-commits (опциональный)
    'scope-enum': [
      1,
      'always',
      ['sklon-user-app', 'dev', 'analytics', 'config'],
    ],
    // Subject в нижнем регистре (первая буква может быть заглавной)
    'subject-case': [0],
    // Subject обязателен
    'subject-empty': [2, 'never'],
    // Subject не должен заканчиваться точкой
    'subject-full-stop': [2, 'never', '.'],
    // Тип в нижнем регистре
    'type-case': [2, 'always', 'lower-case'],
    // Тип обязателен
    'type-empty': [2, 'never'],
    // Типы коммитов из better-commits
    'type-enum': [
      2,
      'always',
      [
        'feat', // 🌟 A new feature
        'fix', // 🐛 A bug fix
        'docs', // 📚 Documentation only changes
        'refactor', // 🔨 A code change that neither fixes a bug nor adds a feature
        'perf', // 🚀 A code change that improves performance
        'test', // 🚨 Adding missing tests or correcting existing tests
        'build', // 🚧 Changes that affect the build system or external dependencies
        'ci', // 🤖 Changes to our CI configuration files and scripts
        'chore', // 🧹 Other changes that do not modify src or test files
      ],
    ],
  },
};


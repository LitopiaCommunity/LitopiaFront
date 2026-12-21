// Configuration Karma utilisée par le constructeur @angular/build:karma.
// https://karma-runner.github.io/latest/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
    ],
    client: {
      jasmine: {
        // Options Jasmine : https://jasmine.github.io/api/edge/Configuration.html
      },
      clearContext: false, // garde la sortie du lanceur Jasmine visible dans le navigateur
    },
    jasmineHtmlReporter: {
      suppressAll: true, // évite les traces en double
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/litopia-front'),
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'text-summary' }],
    },
    reporters: ['progress', 'kjhtml'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['Chrome'],
    customLaunchers: {
      // Chrome sans fenêtre et sans bac à sable, nécessaire dans les conteneurs de CI.
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox'],
      },
    },
    singleRun: false,
    restartOnFileChange: true,
  });
};

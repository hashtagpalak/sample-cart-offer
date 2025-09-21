const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'egg1nf',
  e2e: {
    baseUrl: 'http://localhost:9001/api/v1',
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});

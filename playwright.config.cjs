const {defineConfig} = require('@playwright/test');

module.exports = defineConfig({
    testDir: './test',
    testMatch: '**/*.spec.cjs',
    projects: ['chromium', 'firefox', 'webkit'].map(browserName => ({
        name: browserName,
        use: {browserName}
    })),
    forbidOnly: Boolean(process.env.CI)
});

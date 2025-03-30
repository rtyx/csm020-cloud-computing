export default {
    transform: {
        '^.+\\.js$': ['babel-jest', { configFile: './babel.config.js' }],
    },
    testEnvironment: 'node',
    moduleFileExtensions: ['js'],
    moduleDirectories: ['node_modules'],
    transformIgnorePatterns: [
        'node_modules/(?!(swagger-jsdoc|swagger-ui-express)/)',
    ],
    testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
    setupFilesAfterEnv: ['./tests/setup.js'],
    verbose: true,
    forceExit: true,
    clearMocks: true,
    resetMocks: true,
};

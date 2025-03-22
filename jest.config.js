export default {
    testEnvironment: 'node',
    testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
    setupFilesAfterEnv: ['./tests/setup.js'],
    verbose: true,
    forceExit: true,
    clearMocks: true,
    resetMocks: true,
    transform: {
        '^.+\\.js$': 'babel-jest',
    },
    extensionsToTreatAsEsm: ['.js'],
};

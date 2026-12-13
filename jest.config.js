module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/tests/**/*.test.{js,jsx}'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/tests/mocks/styleMock.js',
    'cars\\.json\\?url$': '<rootDir>/tests/mocks/carsUrlMock.js',
    '^\\.\\.?/config/env$': '<rootDir>/tests/mocks/envMock.js'
  },
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest'
  },
  verbose: true
};

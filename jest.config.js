module.exports = {
  preset: 'react-native',
  setupFiles: ['./jest.setup.js'],
  moduleNameMapper: {
    '\\.svg$': '<rootDir>/jest.svgStub.js',
    '\\.(png|jpg|jpeg|gif|webp|mp4|ttf|otf|eot|woff|woff2)$': '<rootDir>/jest.assetStub.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|@react-native-community|@react-native-firebase|@react-navigation|@robinbobin|react-native|uuid|nanoid|simple-common-utils|@credo-ts|@adeya|@aries-framework|@hyperledger|@ayanworks|@sphereon|@animo|@sd-jwt|@mattr|query-string|decode-uri-component|filter-obj|split-on-first|expo-modules-core|react-native-.*)/)',
  ],
}

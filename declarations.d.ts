declare module '*.svg' {
  import { SvgProps } from 'react-native-svg'
  const content: React.FC<SvgProps>
  export default content
}

declare module 'react-native-argon2'

// Transitive deps of @robinbobin/react-native-google-drive-api-wrapper that ship
// no type declarations. The wrapper is imported directly as TS source, so these
// must be declared or they fail with TS7016.
declare module 'simple-common-utils'
declare module 'utf8'

declare module '@react-native-community/netinfo/jest/netinfo-mock'

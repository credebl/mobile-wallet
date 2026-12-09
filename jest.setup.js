/**
 * Jest setup for the React Native app.
 *
 * Provides mocks for native modules that the @adeya/ssi (and related
 * @credo-ts) import chain pulls in, so the JS test suites can load in a
 * Node/jest environment without a native runtime.
 */

// Strict mode in RN presets: require gesture-handler's official jest setup
// (mocks RNGestureHandlerModule and installs global handlers).
require('react-native-gesture-handler/jestSetup')

// TurboModuleRegistry: `NativeEventEmitter` (used e.g. by react-native-fs and
// Keyboard) requires a non-null TurboModule. Return a stub so constructors
// don't throw.
jest.mock('react-native/Libraries/TurboModule/TurboModuleRegistry', () => {
  const createStub = () => ({
    addListener: jest.fn(),
    removeListeners: jest.fn(),
    removeAllListeners: jest.fn(),
    getConstants: jest.fn(() => ({})),
    install: jest.fn(() => true),
    setStyle: jest.fn(() => {}),
    setHidden: jest.fn(() => {}),
    setNetworkActivityIndicatorVisible: jest.fn(() => {}),
  })
  return {
    get: () => createStub(),
    getEnforcing: () => createStub(),
  }
})

// NativeDeviceInfo: provides device metrics to Dimensions/PixelRatio during
// module load (e.g. react-native-vector-icons -> StyleSheet).
jest.mock('react-native/Libraries/Utilities/NativeDeviceInfo', () => ({
  __esModule: true,
  default: {
    getConstants: () => ({
      Dimensions: {
        window: { width: 750, height: 1334, scale: 2, fontScale: 2 },
        screen: { width: 750, height: 1334, scale: 2, fontScale: 2 },
      },
      isIPhoneX_deprecated: false,
    }),
  },
}))

// NativePlatformConstantsIOS: used by Platform (ios) and Animated at module load.
jest.mock('react-native/Libraries/Utilities/NativePlatformConstantsIOS', () => ({
  __esModule: true,
  default: {
    getConstants: () => ({
      isTesting: true,
      reactNativeVersion: { major: 0, minor: 72, patch: 17, prerelease: null },
      forceTouchAvailable: false,
      osVersion: '17.0',
      systemName: 'iOS',
      interfaceIdiom: 'phone',
    }),
  },
}))

jest.mock('react-native-fs', () => {
  const createJob = () => Promise.resolve({ statusCode: 200 })
  return {
    DocumentDirectoryPath: '/mock/Documents',
    DownloadDirectoryPath: '/mock/Download',
    CachesDirectoryPath: '/mock/Caches',
    TemporaryDirectoryPath: '/mock/Tmp',
    ExternalDirectoryPath: '/mock/External',
    MainBundlePath: '/mock/Bundle',
    LibraryDirectoryPath: '/mock/Library',
    exists: jest.fn(() => Promise.resolve(false)),
    mkdir: jest.fn(() => Promise.resolve()),
    unlink: jest.fn(() => Promise.resolve()),
    readFile: jest.fn(() => Promise.resolve('')),
    writeFile: jest.fn(() => Promise.resolve()),
    copyFile: jest.fn(() => Promise.resolve()),
    moveFile: jest.fn(() => Promise.resolve()),
    stat: jest.fn(() =>
      Promise.resolve({ name: 'file', path: '/mock/file', size: 0, type: 'File', isFile: () => true }),
    ),
    readDir: jest.fn(() => Promise.resolve([])),
    hash: jest.fn(() => Promise.resolve('0'.repeat(64))),
    downloadFile: jest.fn(() => ({ jobId: 1, promise: createJob() })),
    stopDownload: jest.fn(),
    uploadFiles: jest.fn(() => ({ jobId: 1, promise: Promise.resolve({ statusCode: 200 }) })),
    stopUpload: jest.fn(),
    resolve: jest.fn(),
    getFSInfo: jest.fn(() => Promise.resolve({ totalSpace: 0, freeSpace: 0 })),
    getAllExternalFilesDirs: jest.fn(() => Promise.resolve([])),
    getTempDirectoryPath: jest.fn(() => '/mock/Tmp'),
    getTemporaryDirectoryPath: jest.fn(() => '/mock/Tmp'),
    getNationalDirectoryPath: jest.fn(() => '/mock/Documents'),
    getLibraryDirectoryPath: jest.fn(() => '/mock/Library'),
    getMainBundlePath: jest.fn(() => '/mock/Bundle'),
    getVideoPhotosAlbumPath: jest.fn(() => '/mock/Photos'),
    getPicturesDirectoryPath: jest.fn(() => '/mock/Pictures'),
    getDownloadsDirectoryPath: jest.fn(() => '/mock/Download'),
    getCacheDirectoryPath: jest.fn(() => '/mock/Caches'),
    getExternalDirectoryPath: jest.fn(() => '/mock/External'),
    getExternalStorageDirectoryPath: jest.fn(() => '/mock/External'),
    setReadable: jest.fn(),
    appendFile: jest.fn(() => Promise.resolve()),
  }
})

jest.mock('react-native-zip-archive', () => ({
  unzip: jest.fn(() => Promise.resolve('')),
  unzipAssets: jest.fn(() => Promise.resolve('')),
  unzipWithPassword: jest.fn(() => Promise.resolve('')),
  zip: jest.fn(() => Promise.resolve('')),
  zipWithPassword: jest.fn(() => Promise.resolve('')),
}))

jest.mock('@hyperledger/aries-oca/build/legacy', () => {
  class RemoteOCABundleResolver {
    constructor() {}
    async getBrandingOverlayBundle() {
      return undefined
    }
    async getBrandingOverlayBundleById() {
      return undefined
    }
    async getBrandingOverlayBundleByCustomImageUrl() {
      return undefined
    }
    async preload() {
      return undefined
    }
  }
  return {
    BrandingOverlayType: { Branding10: '10' },
    RemoteOCABundleResolver,
  }
})

jest.mock('react-native-localize', () => {
  const locales = [{ languageTag: 'en', isRTL: false, countryCode: 'US', languageCode: 'en' }]
  return {
    getLocales: jest.fn(() => locales),
    getCountry: jest.fn(() => 'US'),
    getCurrencies: jest.fn(() => ['USD']),
    getNumberFormatSettings: jest.fn(() => ({
      decimalSeparator: '.',
      groupingSeparator: ',',
    })),
    getTemperatureUnit: jest.fn(() => 'celsius'),
    getTimeZone: jest.fn(() => 'UTC'),
    uses24HourClock: jest.fn(() => true),
    findBestLanguageTag: jest.fn(tags => {
      const match = tags.find(tag => tag === 'en')
      return match ? { languageTag: match, isRTL: false } : undefined
    }),
    getCalendar: jest.fn(() => 'gregorian'),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }
})

// @adeya/ssi re-exports @credo-ts/react-hooks (AgentProvider, useAgent,
// ConnectionProvider, useProofByState, etc.). In tests there is no live agent,
// so replace the providers with pass-throughs that expose an undefined agent
// and make the record hooks return empty data.
jest.mock('@credo-ts/react-hooks', () => {
  const { createContext, createElement, useContext } = require('react')
  const React = require('react')

  const RecordContext = createContext({ agent: undefined, loading: true, setAgent: () => {} })
  const emptyRecords = []

  const PassThroughProvider =
    () =>
    ({ children }) =>
      createElement(React.Fragment, null, children)

  const AgentProvider = ({ children }) =>
    createElement(RecordContext.Provider, { value: { agent: undefined, loading: true, setAgent: () => {} } }, children)

  const useAgent = () => useContext(RecordContext)

  const useRecords = () => emptyRecords

  return {
    __esModule: true,
    default: AgentProvider,
    AgentProvider,
    useAgent,
    useAdeyaAgent: useAgent,
    ConnectionProvider: PassThroughProvider('ConnectionProvider'),
    CredentialProvider: PassThroughProvider('CredentialProvider'),
    ProofProvider: PassThroughProvider('ProofProvider'),
    BasicMessageProvider: PassThroughProvider('BasicMessageProvider'),
    QuestionAnswerProvider: PassThroughProvider('QuestionAnswerProvider'),
    CredentialFormatDataProvider: PassThroughProvider('CredentialFormatDataProvider'),
    ProofFormatDataProvider: PassThroughProvider('ProofFormatDataProvider'),
    ExchangesProvider: PassThroughProvider('ExchangesProvider'),
    useConnections: () => emptyRecords,
    useConnectionById: () => undefined,
    useCredentials: () => emptyRecords,
    useCredentialById: () => undefined,
    useCredentialByState: () => emptyRecords,
    useCredentialNotInState: () => emptyRecords,
    useCredentialsByConnectionId: () => emptyRecords,
    useProofs: () => emptyRecords,
    useProofById: () => undefined,
    useProofByState: () => emptyRecords,
    useProofNotInState: () => emptyRecords,
    useProofsByConnectionId: () => emptyRecords,
    useExchanges: () => emptyRecords,
    useExchangesByConnectionId: () => emptyRecords,
    useBasicMessages: () => ({ records: emptyRecords, loading: false }),
    useBasicMessagesByConnectionId: () => emptyRecords,
    useQuestionAnswer: () => emptyRecords,
    useQuestionAnswerByConnectionId: () => emptyRecords,
    useQuestionAnswerById: () => undefined,
  }
})

jest.mock('react-native-device-info', () => {
  const defaults = {
    getVersion: () => '1.0.0',
    getBuildNumber: () => '1',
    getBundleId: () => 'org.credebl.wallet',
    getApplicationName: () => 'CREDEBLWallet',
    getReadableVersion: () => '1.0.0',
    getDeviceId: () => 'mock-device-id',
    getUniqueId: () => 'mock-unique-id',
    getModel: () => 'iPhone',
    getBrand: () => 'Apple',
    getSystemName: () => 'iOS',
    getSystemVersion: () => '17.0',
    hasNotch: () => false,
    hasDynamicIsland: () => false,
    getFontScale: () => 1,
    getFontScaleSync: () => 1,
    getBatteryLevel: () => 1,
    getFirstInstallTime: () => 0,
    getLastUpdateTime: () => 0,
  }
  return new Proxy(defaults, {
    get: (target, prop) => {
      if (typeof prop === 'symbol') return undefined
      if (prop in target) return jest.fn(target[prop])
      return jest.fn(() => undefined)
    },
  })
})

jest.mock('react-native-keychain', () => {
  const mockKeychain = {
    ACCESSIBLE: { WHEN_UNLOCKED: '0', WHEN_UNLOCKED_THIS_DEVICE_ONLY: '1', ALWAYS: '2' },
    ACCESS_CONTROL: { BIOMETRY_ANY: '0', BIOMETRY_CURRENT_SET: '1' },
    SECURITY_LEVEL: { ANY: '0', SECURE_SOFTWARE: '1', SECURE_HARDWARE: '2' },
    STORAGE_TYPE: { AES: '0', RSA: '1' },
    setGenericPassword: jest.fn(() => Promise.resolve(true)),
    getGenericPassword: jest.fn(() => Promise.resolve(false)),
    resetGenericPassword: jest.fn(() => Promise.resolve(true)),
    hasInternetCredentials: jest.fn(() => Promise.resolve(false)),
    setInternetCredentials: jest.fn(() => Promise.resolve(true)),
    getInternetCredentials: jest.fn(() => Promise.resolve(false)),
    resetInternetCredentials: jest.fn(() => Promise.resolve(true)),
    getSupportedBiometryType: jest.fn(() => Promise.resolve(null)),
    canCheckAuthentication: jest.fn(() => Promise.resolve(true)),
  }
  return {
    __esModule: true,
    default: mockKeychain,
    ...mockKeychain,
  }
})

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)

jest.mock('react-native-config', () => ({
  Config: {
    API_URL: 'https://mock-api.example.com',
    GOOGLE_WEB_CLIENT_ID: undefined,
    GOOGLE_IOS_CLIENT_ID: undefined,
    FIREBASE_WEB_API_KEY: undefined,
    ENVIRONMENT: 'test',
  },
}))

jest.mock('react-native-splash-screen', () => ({
  hide: jest.fn(),
  show: jest.fn(),
}))

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(() => Promise.resolve(true)),
    signIn: jest.fn(),
    signOut: jest.fn(),
    revokeAccess: jest.fn(),
    getTokens: jest.fn(() => Promise.resolve({ idToken: 'mock', accessToken: 'mock' })),
    getCurrentUser: jest.fn(() => Promise.resolve(null)),
    isSignedIn: jest.fn(() => Promise.resolve(false)),
  },
}))

jest.mock('react-native-toast-message', () => {
  const { forwardRef } = jest.requireActual('react')
  return {
    __esModule: true,
    default: forwardRef(() => null),
    Toast: jest.fn(() => null),
  }
})

jest.mock('react-native-argon2', () => ({
  __esModule: true,
  default: jest.fn(() => Promise.resolve({ rawHash: 'mock-raw-hash', encodedHash: 'mock-encoded-hash' })),
}))

jest.mock('react-native-tcp-socket', () => {
  const socketEvents = ['error', 'connect', 'data', 'close', 'timeout', 'drain', 'end', 'lookup']
  class MockSocket {
    constructor() {
      socketEvents.forEach(event => {
        this[event] = jest.fn()
      })
    }
    connect = jest.fn(() => this)
    setNoDelay = jest.fn()
    setKeepAlive = jest.fn()
    setTimeout = jest.fn()
    write = jest.fn(() => true)
    on = jest.fn(() => this)
    once = jest.fn(() => this)
    removeListener = jest.fn(() => this)
    removeAllListeners = jest.fn(() => this)
    destroy = jest.fn()
    end = jest.fn()
  }
  return {
    __esModule: true,
    default: {
      createConnection: jest.fn(() => new MockSocket()),
      connect: jest.fn(() => new MockSocket()),
      createServer: jest.fn(() => ({
        listen: jest.fn(),
        on: jest.fn(),
        close: jest.fn(),
      })),
      isIP: jest.fn(() => true),
      Socket: MockSocket,
      ServerSocket: class {},
      TcpSocketEvents: socketEvents,
      TcpSocketsSerializers: {},
      createTLSSocket: jest.fn(() => new MockSocket()),
    },
  }
})

jest.mock('@react-native-community/netinfo', () => {
  const NetInfoStateType = {
    unknown: 'unknown',
    none: 'none',
    cellular: 'cellular',
    wifi: 'wifi',
    bluetooth: 'bluetooth',
    ethernet: 'ethernet',
    wimax: 'wimax',
    vpn: 'vpn',
    other: 'other',
  }
  const netInfoState = {
    type: NetInfoStateType.wifi,
    isConnected: true,
    isInternetReachable: true,
    details: {},
  }
  return {
    NetInfoStateType,
    addEventListener: jest.fn(() => jest.fn()),
    fetch: jest.fn(() => Promise.resolve(netInfoState)),
    configure: jest.fn(),
    clearState: jest.fn(),
    useNetInfo: jest.fn(() => netInfoState),
  }
})

jest.mock('react-native-permissions', () => {
  const RESULTS = Object.freeze({
    BLOCKED: 'blocked',
    DENIED: 'denied',
    GRANTED: 'granted',
    LIMITED: 'limited',
    UNAVAILABLE: 'unavailable',
  })
  const PERMISSIONS = Object.freeze({
    ANDROID: {
      POST_NOTIFICATIONS: 'android.permission.POST_NOTIFICATIONS',
      CAMERA: 'android.permission.CAMERA',
      READ_EXTERNAL_STORAGE: 'android.permission.READ_EXTERNAL_STORAGE',
      WRITE_EXTERNAL_STORAGE: 'android.permission.WRITE_EXTERNAL_STORAGE',
      READ_MEDIA_IMAGES: 'android.permission.READ_MEDIA_IMAGES',
      READ_MEDIA_VIDEO: 'android.permission.READ_MEDIA_VIDEO',
      READ_MEDIA_AUDIO: 'android.permission.READ_MEDIA_AUDIO',
    },
    IOS: {
      NOTIFICATIONS: 'ios.permission.NOTIFICATIONS',
      CAMERA: 'ios.permission.CAMERA',
      PHOTO_LIBRARY: 'ios.permission.PHOTO_LIBRARY',
      MEDIA_LIBRARY: 'ios.permission.MEDIA_LIBRARY',
    },
  })
  return {
    RESULTS,
    PERMISSIONS,
    request: jest.fn(() => Promise.resolve(RESULTS.GRANTED)),
    requestMultiple: jest.fn(() => Promise.resolve({})),
    check: jest.fn(() => Promise.resolve(RESULTS.GRANTED)),
    checkMultiple: jest.fn(() => Promise.resolve({})),
    openSettings: jest.fn(() => Promise.resolve()),
    openPhotoPicker: jest.fn(() => Promise.resolve()),
    checkNotifications: jest.fn(() => Promise.resolve({ status: RESULTS.GRANTED, settings: {} })),
    requestNotifications: jest.fn(() => Promise.resolve({ status: RESULTS.GRANTED, settings: {} })),
  }
})

jest.mock('@react-native-firebase/messaging', () => {
  const instance = {
    onMessage: jest.fn(() => jest.fn()),
    setBackgroundMessageHandler: jest.fn(),
    requestPermission: jest.fn(() => Promise.resolve(true)),
    hasPermission: jest.fn(() => Promise.resolve(true)),
    registerDeviceForRemoteMessages: jest.fn(() => Promise.resolve(true)),
    isDeviceRegisteredForRemoteMessages: false,
    getToken: jest.fn(() => Promise.resolve('mock-token')),
    deleteToken: jest.fn(() => Promise.resolve()),
    onTokenRefresh: jest.fn(() => jest.fn()),
  }
  const messaging = Object.assign(
    jest.fn(() => instance),
    {
      AuthorizationStatus: {
        NOT_DETERMINED: 0,
        AUTHORIZED: 1,
        DENIED: 2,
        PROVISIONAL: 3,
      },
      __mockInstance: instance,
    },
  )
  return { __esModule: true, default: messaging }
})

// @hyperledger/anoncreds-react-native installs JSI bindings at import time.
// Register a no-op binding so @adeya/ssi can be imported in jsdom-free jest.
jest.mock('@hyperledger/anoncreds-react-native', () => {
  const shared = jest.requireActual('@hyperledger/anoncreds-shared')
  shared.registerAnoncreds({
    lib: new Proxy(
      {},
      {
        get: (target, prop) => {
          if (typeof prop === 'symbol') return undefined
          if (!(prop in target)) target[prop] = jest.fn()
          return target[prop]
        },
      },
    ),
  })
  return shared
})

jest.mock('@hyperledger/aries-askar-react-native', () => jest.requireActual('@hyperledger/aries-askar-shared'))

jest.mock('@hyperledger/indy-vdr-react-native', () => jest.requireActual('@hyperledger/indy-vdr-shared'))

// Ensure a global crypto.getRandomValues implementation exists for packages
// like uuid in the node/jest environment.
if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.getRandomValues) {
  const { webcrypto } = jest.requireActual('crypto')
  globalThis.crypto = webcrypto
}

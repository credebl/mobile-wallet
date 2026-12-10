/**
 * @format
 */

import { NavigationContainer } from '@react-navigation/native'
import 'react-native'
import React from 'react'
import App from '../App'
import { NavigationTheme } from '../app/theme'

// Note: import explicitly to use the types shiped with jest.
import { expect, it } from '@jest/globals'

// Note: test renderer must be required after react-native.
import renderer from 'react-test-renderer'

it('renders correctly', () => {
  const tree = renderer.create(
    <NavigationContainer theme={NavigationTheme}>
      <App />
    </NavigationContainer>,
  )

  expect(tree.toJSON()).toBeTruthy()
  tree.unmount()
})

import { v4 as uuid } from 'uuid'

import { hashPIN } from '../../utils/crypto'
import { secretForPIN } from '../keychain'

jest.mock('uuid', () => ({
  v4: jest.fn(() => '00000000-0000-4000-8000-000000000000'),
}))

jest.mock('../../utils/crypto', () => ({
  hashPIN: jest.fn(async (pin: string, salt: string) => `hashed:${salt}`),
}))

const mockedUuid = jest.mocked(uuid)
const mockedHashPIN = jest.mocked(hashPIN)

describe('secretForPIN', () => {
  beforeEach(() => {
    mockedUuid.mockClear()
    mockedHashPIN.mockClear()
  })

  it('uses the provided salt and does not generate a uuid', async () => {
    const secret = await secretForPIN('123456', 'provided-salt')

    expect(secret).toEqual({
      id: 'walletId',
      key: 'hashed:provided-salt',
      salt: 'provided-salt',
    })
    expect(mockedUuid).not.toHaveBeenCalled()
    expect(mockedHashPIN).toHaveBeenCalledWith('123456', 'provided-salt')
  })

  it('generates a uuid v4 salt when no salt is provided', async () => {
    const secret = await secretForPIN('123456')

    expect(mockedUuid).toHaveBeenCalledTimes(1)
    expect(secret.salt).toBe('00000000-0000-4000-8000-000000000000')
    expect(mockedHashPIN).toHaveBeenCalledWith('123456', '00000000-0000-4000-8000-000000000000')
  })
})

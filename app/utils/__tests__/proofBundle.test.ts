import axios from 'axios'

import { applyDevRestrictions, applyTemplateMarkers, RemoteProofBundleResolver } from '../proofBundle'

jest.mock('axios', () => ({
  __esModule: true,
  default: { create: jest.fn() },
}))

const mockedCreate = axios.create as jest.Mock

const markerTemplate = {
  id: 'template-marker-test',
  payload: {
    data: [
      {
        requestedAttributes: [
          {
            name: 'timestamp',
            restrictions: [],
            value: '@{now}',
          },
        ],
        requestedPredicates: [
          {
            name: 'birth_date',
            p_type: '>=',
            p_value: '@{currentDate(-18)}',
          },
        ],
      },
    ],
  },
}

describe('applyTemplateMarkers', () => {
  beforeAll(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2023-03-02T10:15:11.505Z'))
  })

  afterAll(() => {
    jest.useRealTimers()
  })

  it('replaces the now marker with the current unix timestamp', () => {
    const result = applyTemplateMarkers(markerTemplate)

    expect(result.payload.data[0].requestedAttributes[0].value).toBe(Math.floor(Date.now() / 1000))
  })

  it('replaces the currentDate marker with the offset year as yyyymmdd', () => {
    const result = applyTemplateMarkers(markerTemplate)

    const pastDate = new Date()
    pastDate.setFullYear(pastDate.getFullYear() - 18)
    const expected = parseInt(pastDate.toISOString().split('T')[0].replace(/-/g, ''))

    expect(result.payload.data[0].requestedPredicates[0].p_value).toBe(expected)
  })

  it('leaves templates without markers untouched', () => {
    const plain = { id: 'plain', payload: { data: [] } }

    expect(applyTemplateMarkers(plain)).toEqual(plain)
  })

  it('returns the input unchanged when falsy', () => {
    expect(applyTemplateMarkers(undefined)).toBeUndefined()
    expect(applyTemplateMarkers(null)).toBeNull()
  })
})

describe('applyDevRestrictions', () => {
  it('merges devRestrictions into restrictions and clears them', () => {
    const templates = [
      {
        id: 'dev-restriction-test',
        payload: {
          data: [
            {
              requestedAttributes: [
                {
                  name: 'name',
                  restrictions: [{ cred_def_id: 'main' }],
                  devRestrictions: [{ schema_name: 'dev' }],
                },
              ],
              requestedPredicates: [
                {
                  name: 'age',
                  p_type: '>=',
                  p_value: 21,
                  restrictions: [{ cred_def_id: 'main' }],
                  devRestrictions: [{ schema_name: 'dev' }],
                },
              ],
            },
          ],
        },
      },
    ]

    const result = applyDevRestrictions(templates)

    expect(result[0].payload.data[0].requestedAttributes[0].restrictions).toEqual([
      { cred_def_id: 'main' },
      { schema_name: 'dev' },
    ])
    expect(result[0].payload.data[0].requestedAttributes[0].devRestrictions).toEqual([])
    expect(result[0].payload.data[0].requestedPredicates[0].restrictions).toEqual([
      { cred_def_id: 'main' },
      { schema_name: 'dev' },
    ])
    expect(result[0].payload.data[0].requestedPredicates[0].devRestrictions).toEqual([])
  })
})

describe('RemoteProofBundleResolver', () => {
  const templates = [
    {
      id: 'credential-remote-test1',
      payload: {
        data: [
          {
            requestedAttributes: [
              {
                name: 'first_name',
                restrictions: [],
              },
            ],
          },
        ],
      },
    },
    {
      id: 'credential-remote-test2',
      payload: {
        data: [
          {
            requestedPredicates: [
              {
                name: 'birth_date',
                p_type: '>=',
                p_value: 19700101,
                restrictions: [],
              },
            ],
          },
        ],
      },
    },
  ]

  let getMock: jest.Mock

  beforeEach(() => {
    getMock = jest.fn()
    mockedCreate.mockReset()
    mockedCreate.mockReturnValue({ get: getMock })
  })

  it('creates an axios instance with the base url', () => {
    new RemoteProofBundleResolver('https://example.com/templates')

    expect(mockedCreate).toHaveBeenCalledWith({ baseURL: 'https://example.com/templates' })
  })

  it('fetches templates once and caches them for later resolves', async () => {
    getMock.mockResolvedValue({ data: templates })

    const resolver = new RemoteProofBundleResolver('https://example.com/templates')
    const resolved = await resolver.resolve(false)

    expect(getMock).toHaveBeenCalledTimes(1)
    expect(getMock).toHaveBeenCalledWith('anoncreds-verification-templates.json')
    expect(resolved).toEqual(templates)

    const cached = await resolver.resolve(false)
    expect(cached).toEqual(templates)
    expect(getMock).toHaveBeenCalledTimes(1)
  })

  it('applies dev restrictions when requested', async () => {
    getMock.mockResolvedValue({ data: templates })

    const resolver = new RemoteProofBundleResolver('https://example.com/templates')
    const resolved = await resolver.resolve(true)

    expect(resolved?.[0].payload.data[0].requestedAttributes).toEqual([
      { name: 'first_name', restrictions: [], devRestrictions: [] },
    ])
  })

  it('resolves a template by id', async () => {
    getMock.mockResolvedValue({ data: templates })

    const resolver = new RemoteProofBundleResolver('https://example.com/templates')
    const template = await resolver.resolveById('credential-remote-test2', false)

    expect(template?.id).toBe('credential-remote-test2')
  })

  it('returns undefined when the id does not match any template', async () => {
    getMock.mockResolvedValue({ data: templates })

    const resolver = new RemoteProofBundleResolver('https://example.com/templates')
    const template = await resolver.resolveById('does-not-exist', false)

    expect(template).toBeUndefined()
  })
})

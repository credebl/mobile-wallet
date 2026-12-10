import { ProofRequestTemplate, ProofRequestType } from '../../types/proof-reqeust-template'
import { buildProofRequestDataForTemplate, hasPredicates } from '../../utils/proof-request'

import SpyInstance = jest.SpyInstance

const credDefId = 'XUxBrVSALWHLeycAUhrNr9:3:CL:26293:student_card'

const templates: ProofRequestTemplate[] = [
  {
    id: 'student-card',
    name: 'Student full name',
    description: 'Student full name',
    version: '0.0.1',
    payload: {
      type: ProofRequestType.AnonCreds,
      data: [
        {
          schema: 'student-card',
          requestedAttributes: [
            { name: 'student_first_name', restrictions: [{ cred_def_id: credDefId }] },
            { name: 'student_last_name', restrictions: [{ cred_def_id: credDefId }] },
          ],
        },
      ],
    },
  },
  {
    id: 'student-card-expiry',
    name: 'Student full name and expiration date',
    description: 'Student full name and expiration date',
    version: '0.0.1',
    payload: {
      type: ProofRequestType.AnonCreds,
      data: [
        {
          schema: 'student-card',
          requestedAttributes: [
            { names: ['student_first_name', 'student_last_name'], restrictions: [{ cred_def_id: credDefId }] },
          ],
          requestedPredicates: [
            {
              name: 'expiry_date',
              predicateType: '>=',
              predicateValue: 20240101,
              restrictions: [{ cred_def_id: credDefId }],
            },
          ],
        },
      ],
    },
  },
]

describe('Helpers', () => {
  let spy: SpyInstance

  beforeAll(() => {
    spy = jest.spyOn(Date, 'now').mockImplementation(() => 1677766511505)
  })

  test('Build anoncreds proof request from template containing two requested attributes', () => {
    const proofRequest = buildProofRequestDataForTemplate(templates[0])
    expect(proofRequest).toMatchSnapshot()
  })

  test('Build anoncreds proof request from template containing two requested attributes and predicate', () => {
    const proofRequest = buildProofRequestDataForTemplate(templates[1])
    expect(proofRequest).toMatchSnapshot()
  })

  test('Check if proof has predicates', () => {
    expect(hasPredicates(templates[0])).toBeFalsy()
    expect(hasPredicates(templates[1])).toBeTruthy()
  })

  afterAll(() => {
    spy.mockRestore()
  })
})

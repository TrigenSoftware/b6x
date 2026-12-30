import '@testing-library/jest-dom/vitest'
import {
  afterEach,
  expect
} from 'vitest'
import { cleanup } from '@testing-library/react'

// Testing Library cleans up by itself only where the test globals are on
afterEach(cleanup)

// Nothing of a file is a property of its own, so any two of them would pass for equal
expect.addEqualityTesters([(a, b) => (a instanceof File && b instanceof File ? a === b : undefined)])

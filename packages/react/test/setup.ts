import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Testing Library cleans up by itself only where the test globals are on
afterEach(cleanup)

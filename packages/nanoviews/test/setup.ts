import '@nanoviews/testing-library/vitest'
import '@testing-library/jest-dom/vitest'
import { expect } from 'vitest'

// Nothing of a file is a property of its own, so any two of them would pass for equal
expect.addEqualityTesters([(a, b) => (a instanceof File && b instanceof File ? a === b : undefined)])

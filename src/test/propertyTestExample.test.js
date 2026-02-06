import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

describe('fast-check setup verification', () => {
  it('should run a simple property test', () => {
    // Feature: pert-diagram-tool, Setup verification
    // This test verifies that fast-check is properly configured
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        return a + b === b + a; // Commutative property of addition
      }),
      { numRuns: 100 }
    );
  });

  it('should generate random strings', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        return typeof str === 'string';
      }),
      { numRuns: 100 }
    );
  });
});

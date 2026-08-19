import { describe, it, expect } from 'vitest';
import {
  calculatePosition,
  needsRebalance,
  generateRebalancedPositions,
  POSITION_CONSTANTS,
} from '../src/utils/positionUtils.js';

describe('Fractional Position Calculations (Unit Tests)', () => {
  it('should return initial position when list is empty (both null/undefined)', () => {
    const pos1 = calculatePosition(null, null);
    expect(pos1).toBe(POSITION_CONSTANTS.INITIAL_POSITION);

    const pos2 = calculatePosition(undefined, undefined);
    expect(pos2).toBe(POSITION_CONSTANTS.INITIAL_POSITION);
  });

  it('should insert at start (prev is null, next has position)', () => {
    const nextPos = 1000.0;
    const pos = calculatePosition(null, nextPos);
    expect(pos).toBe(500.0);
    expect(pos).toBeLessThan(nextPos);
  });

  it('should insert at end (prev has position, next is null)', () => {
    const prevPos = 1000.0;
    const pos = calculatePosition(prevPos, null);
    expect(pos).toBe(2000.0);
    expect(pos).toBeGreaterThan(prevPos);
  });

  it('should insert in the middle between two positions', () => {
    const prevPos = 1000.0;
    const nextPos = 2000.0;
    const pos = calculatePosition(prevPos, nextPos);
    expect(pos).toBe(1500.0);
    expect(pos).toBeGreaterThan(prevPos);
    expect(pos).toBeLessThan(nextPos);
  });

  it('should handle repeated fractional insertions correctly', () => {
    let p0 = 1000.0;
    let p1 = 2000.0;

    // Insert between p0 and p1 -> 1500
    const inserted1 = calculatePosition(p0, p1);
    expect(inserted1).toBe(1500.0);

    // Insert between p0 and inserted1 -> 1250
    const inserted2 = calculatePosition(p0, inserted1);
    expect(inserted2).toBe(1250.0);

    // Insert between inserted2 and inserted1 -> 1375
    const inserted3 = calculatePosition(inserted2, inserted1);
    expect(inserted3).toBe(1375.0);

    // Verify ordering
    expect(p0 < inserted2).toBe(true);
    expect(inserted2 < inserted3).toBe(true);
    expect(inserted3 < inserted1).toBe(true);
    expect(inserted1 < p1).toBe(true);
  });

  it('should detect when rebalancing is required due to delta dropping below epsilon', () => {
    const normalDelta = needsRebalance(1000.0, 1000.5);
    expect(normalDelta).toBe(false);

    const tinyDelta = needsRebalance(1000.0, 1000.00005);
    expect(tinyDelta).toBe(true);
  });

  it('should generate evenly respread positions when rebalancing', () => {
    const corruptItems = [
      { id: 'c1', position: 1000.0001 },
      { id: 'c2', position: 1000.0002 },
      { id: 'c3', position: 1000.0003 },
    ];

    const rebalanced = generateRebalancedPositions(corruptItems, 1000.0);
    expect(rebalanced).toEqual([
      { id: 'c1', position: 1000.0 },
      { id: 'c2', position: 2000.0 },
      { id: 'c3', position: 3000.0 },
    ]);
  });
});

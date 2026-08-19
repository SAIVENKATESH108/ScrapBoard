/**
 * Fractional Positioning Utilities
 * 
 * In a traditional Kanban board, moving an item in an n-item list requires O(n) database updates
 * to reindex subsequent rows (e.g. UPDATE cards SET position = position + 1 WHERE position >= x).
 * 
 * ScrapBoard uses Fractional Indexing:
 * - Each item has a continuous Float position.
 * - Inserting or moving an item between two items calculates the midpoint: (prev + next) / 2.
 * - Inserting at the beginning: next / 2 (or next - SPACING).
 * - Inserting at the end: prev + SPACING.
 * - Only ONE database row is updated per drag operation -> O(1) time complexity.
 * 
 * If consecutive drags cause the delta between two adjacent items to drop below EPSILON (1e-4),
 * a rebalance routine can respread the list items evenly.
 */

export const POSITION_CONSTANTS = {
  DEFAULT_SPACING: 1000.0,
  INITIAL_POSITION: 1000.0,
  MIN_DELTA_EPSILON: 0.0001,
};

/**
 * Calculates a new fractional position based on surrounding items.
 * @param {number|null|undefined} prevPos - Position of the preceding item (or null if inserting at the start)
 * @param {number|null|undefined} nextPos - Position of the succeeding item (or null if inserting at the end)
 * @returns {number} New fractional position
 */
export function calculatePosition(prevPos, nextPos) {
  const { DEFAULT_SPACING, INITIAL_POSITION } = POSITION_CONSTANTS;

  const hasPrev = typeof prevPos === 'number' && !Number.isNaN(prevPos);
  const hasNext = typeof nextPos === 'number' && !Number.isNaN(nextPos);

  // Case 1: Empty list (neither prev nor next exists)
  if (!hasPrev && !hasNext) {
    return INITIAL_POSITION;
  }

  // Case 2: Inserting at the beginning (before nextPos)
  if (!hasPrev && hasNext) {
    if (nextPos <= 0) {
      return nextPos - DEFAULT_SPACING;
    }
    // Midpoint between 0 and nextPos
    return nextPos / 2.0;
  }

  // Case 3: Inserting at the end (after prevPos)
  if (hasPrev && !hasNext) {
    return prevPos + DEFAULT_SPACING;
  }

  // Case 4: Inserting between two items
  if (hasPrev && hasNext) {
    if (prevPos >= nextPos) {
      // In case of duplicate/inverted positions due to corrupted data, shift forward
      return prevPos + DEFAULT_SPACING / 2.0;
    }
    return (prevPos + nextPos) / 2.0;
  }

  return INITIAL_POSITION;
}

/**
 * Checks if the gap between two positions is too narrow, signaling a rebalance is needed.
 * @param {number} prevPos 
 * @param {number} nextPos 
 * @returns {boolean}
 */
export function needsRebalance(prevPos, nextPos) {
  if (typeof prevPos !== 'number' || typeof nextPos !== 'number') return false;
  return Math.abs(nextPos - prevPos) < POSITION_CONSTANTS.MIN_DELTA_EPSILON;
}

/**
 * Generates an array of evenly spaced positions for a list of items.
 * @param {Array<{id: string, position?: number}>} items - Sorted list of items
 * @param {number} [spacing=1000.0] 
 * @returns {Array<{id: string, position: number}>}
 */
export function generateRebalancedPositions(items, spacing = POSITION_CONSTANTS.DEFAULT_SPACING) {
  return items.map((item, index) => ({
    id: item.id,
    position: (index + 1) * spacing,
  }));
}

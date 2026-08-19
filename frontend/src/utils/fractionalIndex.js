/**
 * Frontend Fractional Positioning Utilities
 * Calculates optimistic position for dnd-kit drop operations.
 */

export const POSITION_CONSTANTS = {
  DEFAULT_SPACING: 1000.0,
  INITIAL_POSITION: 1000.0,
};

export function calculatePosition(prevPos, nextPos) {
  const { DEFAULT_SPACING, INITIAL_POSITION } = POSITION_CONSTANTS;

  const hasPrev = typeof prevPos === 'number' && !Number.isNaN(prevPos);
  const hasNext = typeof nextPos === 'number' && !Number.isNaN(nextPos);

  if (!hasPrev && !hasNext) return INITIAL_POSITION;
  if (!hasPrev && hasNext) {
    if (nextPos <= 0) return nextPos - DEFAULT_SPACING;
    return nextPos / 2.0;
  }
  if (hasPrev && !hasNext) return prevPos + DEFAULT_SPACING;
  if (hasPrev && hasNext) {
    if (prevPos >= nextPos) return prevPos + DEFAULT_SPACING / 2.0;
    return (prevPos + nextPos) / 2.0;
  }

  return INITIAL_POSITION;
}

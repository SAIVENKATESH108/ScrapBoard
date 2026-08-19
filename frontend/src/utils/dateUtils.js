/**
 * Helper to format due dates with status badges
 */
export function formatDueDate(dateString) {
  if (!dateString) return null;

  const due = new Date(dateString);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());

  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let label = '';
  let status = 'upcoming'; // 'overdue' | 'due-today' | 'upcoming' | 'far'

  if (diffDays < 0) {
    status = 'overdue';
    label = diffDays === -1 ? 'Yesterday' : `${Math.abs(diffDays)}d ago`;
  } else if (diffDays === 0) {
    status = 'due-today';
    label = 'Today';
  } else if (diffDays === 1) {
    status = 'upcoming';
    label = 'Tomorrow';
  } else if (diffDays <= 7) {
    status = 'upcoming';
    label = due.toLocaleDateString(undefined, { weekday: 'short' });
  } else {
    status = 'far';
    label = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  return {
    formatted: label,
    status,
    rawDate: due.toISOString().split('T')[0],
  };
}

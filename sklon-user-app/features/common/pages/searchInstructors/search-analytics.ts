export type SearchErrorCategory = 'network' | 'server' | 'unknown';

export function searchErrorCategory(error: unknown): SearchErrorCategory {
  if (error instanceof Error && /^HTTP 5\d\d$/.test(error.message)) return 'server';
  if (error instanceof TypeError) return 'network';
  return 'unknown';
}

export function searchOutcomeGoal(kind: 'results' | 'empty' | 'error') {
  return kind === 'results'
    ? 'search_results_viewed'
    : kind === 'empty'
      ? 'search_no_results'
      : 'search_error';
}

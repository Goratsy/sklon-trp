const REDIRECT_PATHS = {
  Admin: '/admin/search/instructors',
  Client: '/client/search/instructors',
  default: '/client/search/instructors',
} as const;

export const getRedirectPathByUserRole = (role?: string) => {
  return REDIRECT_PATHS[role as keyof typeof REDIRECT_PATHS] || REDIRECT_PATHS.default;
};

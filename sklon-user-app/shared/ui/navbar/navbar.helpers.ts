import { Paths, RequiredPaths } from './navbar.types';

const navbarUrls: RequiredPaths = {
  chat: '/chat',
  history: '/history',
  home: '/',
  profile: '/profile',
  search: '/search',
};

export const normalizedPaths = (customPaths: Paths | undefined): RequiredPaths => {
  const result = { ...navbarUrls };

  if (!customPaths) return result;

  for (const path in customPaths) {
    if (customPaths.hasOwnProperty(path)) {
      const key = path as keyof Paths;
      if (customPaths[key] !== undefined) {
        result[key] = customPaths[key]!;
      }
    }
  }

  return result;
};

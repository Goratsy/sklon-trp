export { ProtectedRoute } from './components/protected-route';
export { AuthProvider } from './context';
export { useAuth, useIsAuthenticated, useRole, useUser } from './hooks';
export { authStorage } from './storage';
export type {
  AuthMethod,
  AuthState,
  AuthTokens,
  LoginCredentials,
  RegisterClientData,
  RegisterTemporaryData,
  RoleCheck,
  User,
} from './types';
export { normalizePhoneNumber } from './utils';

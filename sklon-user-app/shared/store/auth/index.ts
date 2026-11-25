export { AUTH_ERROR_MESSAGES, normalizeAuthError } from './common/error-messages';
export type { AuthError as AuthErrorData, AuthErrorType } from './common/error-messages';
export { AuthError } from './components/auth-error';
export { ProtectedRoute } from './components/protected-route';
export { AuthProvider } from './context';
export {
  useAuth,
  useIsAuthenticated,
  useIsClosedInstructor,
  useIsInstructor,
  useIsOpenInstructor,
  usePermission,
  useRole,
  useUser,
  useSetUser,
  useUpdateUser,
  useSetLoading,
  useSetAuthenticated,
  useSetTokens,
  useResetAuth,
} from './hooks';
export { hasPermission, PERMISSIONS, getUserPermissions } from './permissions';
export type { Permission } from './permissions';
export { authStorage } from './storage';
export type {
  AuthMethod,
  AuthState,
  AuthTokens,
  InstructorType,
  LoginCredentials,
  RegisterClientData,
  RegisterTemporaryData,
  RoleCheck,
  User,
} from './types';
export { normalizePhoneNumber } from './utils';

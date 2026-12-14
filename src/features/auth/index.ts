/**
 * Public API of the auth feature. Everything not exported here is private
 * to the feature and may change without affecting the rest of the app.
 */
export { authReducer, login, loggedOut, restoreSession, signOut, updateProfile, type AuthState } from './model/authSlice';
export { selectCurrentUser, selectIsAuthenticated, type AuthRootState } from './model/selectors';
export { useAuth } from './hooks/useAuth';
export { RequireAuth } from './containers/RequireAuth';
export { RequireRole } from './containers/RequireRole';
export type { DemoAccount } from './containers/LoginPage';
export { LoginForm } from './ui/LoginForm';

// Route-level components are lazy-loaded by the router (code splitting per feature).
export const loadLoginPage = () => import('./containers/LoginPage');
export const loadProfilePage = () => import('./containers/ProfilePage');

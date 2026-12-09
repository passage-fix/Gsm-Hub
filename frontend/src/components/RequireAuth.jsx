// Route guard. Logged-out users are sent to /account and come back afterwards.
// This only improves the user experience. The API still checks every request.
import { Navigate, useLocation } from 'react-router-dom';
import { useMe } from '../hooks/useAuth.js';
import StateMessage from './StateMessage.jsx';

export default function RequireAuth({ role, children }) {
  const { data: user, isPending } = useMe();
  const location = useLocation();

  if (isPending) return <StateMessage>Checking your session…</StateMessage>;
  if (!user) return <Navigate to="/account" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) {
    return <StateMessage tone="error">You do not have access to this page.</StateMessage>;
  }
  return children;
}

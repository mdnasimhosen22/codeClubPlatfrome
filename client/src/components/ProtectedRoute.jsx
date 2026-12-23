import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';
import { ROLE_RANK } from '../utils/constants.js';

/**
 * Route guard. `roles` uses the same rank logic as the server: a higher rank
 * satisfies a lower requirement. Redirects to /login preserving the intended
 * destination for post-login redirect.
 */
export default function ProtectedRoute({ roles = [], children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullPage label="Checking session..." />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles.length) {
    const rank = ROLE_RANK[user.role] ?? -1;
    const allowed = roles.some((r) => rank >= (ROLE_RANK[r] ?? -1));
    if (!allowed) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

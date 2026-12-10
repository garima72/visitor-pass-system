// Only lets logged in users (with the right role) see a page
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();

  // not logged in -> go to login
  if (!user) {
    return <Navigate to="/login" />;
  }

  // logged in but wrong role -> go to home
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;

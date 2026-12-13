import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Restringe rutas por autenticación y, opcionalmente, por rol.
export default function ProtectedRoute({ roles, children }) {
  const { autenticado, rol } = useAuth();
  const location = useLocation();
  if (!autenticado) return <Navigate to="/iniciar-sesion" state={{ desde: location.pathname }} replace />;
  if (roles && !roles.includes(rol)) return <Navigate to="/" replace />;
  return children;
}

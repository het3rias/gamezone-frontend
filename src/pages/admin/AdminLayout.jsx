import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Menú según rol: ADMIN accede a todo; VENDEDOR solo ve productos y órdenes.
export function menuPorRol(rol) {
  const todos = [
    { to: '/admin', texto: 'Dashboard', icono: 'bi-speedometer2', end: true, roles: ['ADMIN', 'VENDEDOR'] },
    { to: '/admin/productos', texto: 'Productos', icono: 'bi-box-seam', roles: ['ADMIN', 'VENDEDOR'] },
    { to: '/admin/ordenes', texto: 'Órdenes', icono: 'bi-receipt', roles: ['ADMIN', 'VENDEDOR'] },
    { to: '/admin/categorias', texto: 'Categorías', icono: 'bi-tags', roles: ['ADMIN'] },
    { to: '/admin/usuarios', texto: 'Usuarios', icono: 'bi-people', roles: ['ADMIN'] },
    { to: '/admin/perfil', texto: 'Perfil', icono: 'bi-person-circle', roles: ['ADMIN', 'VENDEDOR'] },
  ];
  return todos.filter((m) => m.roles.includes(rol));
}

export default function AdminLayout() {
  const { usuario, rol, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="container-fluid">
      <div className="row">
        <nav className="col-md-3 col-lg-2 bg-dark text-light admin-sidebar py-3" aria-label="Menú de administración">
          <div className="px-3 mb-3">
            <h2 className="h5 mb-0"><i className="bi bi-controller me-2" />GameZone</h2>
            <small className="text-secondary">{usuario?.nombre} · {rol}</small>
          </div>
          <ul className="nav flex-column">
            {menuPorRol(rol).map((m) => (
              <li className="nav-item" key={m.to}>
                <NavLink to={m.to} end={m.end} className="nav-link text-light"><i className={`bi ${m.icono} me-2`} />{m.texto}</NavLink>
              </li>
            ))}
            <li className="nav-item"><NavLink to="/" className="nav-link text-light"><i className="bi bi-shop me-2" />Ir a la tienda</NavLink></li>
            <li className="nav-item">
              <button className="nav-link text-light btn btn-link text-start" onClick={() => { logout(); navigate('/'); }}>
                <i className="bi bi-box-arrow-right me-2" />Cerrar sesión
              </button>
            </li>
          </ul>
        </nav>
        <main className="col-md-9 col-lg-10 p-4"><Outlet /></main>
      </div>
    </div>
  );
}

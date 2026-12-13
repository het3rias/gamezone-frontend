import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatoPrecio } from '../utils/formato.js';

export default function Navbar({ categorias = [] }) {
  const { usuario, autenticado, logout, rol } = useAuth();
  const { total, cantidad } = useCart();
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();

  const buscar = (e) => {
    e.preventDefault();
    navigate(`/productos?q=${encodeURIComponent(q.trim())}`);
    setAbierto(false);
  };

  const salir = () => {
    logout();
    navigate('/');
  };

  return (
    <header>
      <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom">
        <div className="container-fluid">
          <Link className="navbar-brand fw-bold" to="/">
            <i className="bi bi-controller me-2" />
            GameZone
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            aria-label="Abrir menú"
            aria-expanded={abierto}
            onClick={() => setAbierto(!abierto)}
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${abierto ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>Home</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/productos">Productos</NavLink>
              </li>
              <li className="nav-item dropdown">
                <button className="nav-link dropdown-toggle btn btn-link" data-bs-toggle="dropdown" aria-expanded="false">
                  Categorías
                </button>
                <ul className="dropdown-menu">
                  {categorias.map((c) => (
                    <li key={c.id}>
                      <Link className="dropdown-item" to={`/categorias?id=${c.id}`}>{c.nombre}</Link>
                    </li>
                  ))}
                  <li><hr className="dropdown-divider" /></li>
                  <li><Link className="dropdown-item" to="/categorias">Todas</Link></li>
                </ul>
              </li>
              <li className="nav-item"><NavLink className="nav-link" to="/ofertas">Ofertas</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/nosotros">Nosotros</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/blog">Blog</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/contacto">Contacto</NavLink></li>
            </ul>
            <form className="d-flex me-lg-3 mb-2 mb-lg-0" role="search" onSubmit={buscar}>
              <input
                className="form-control me-2"
                type="search"
                placeholder="Buscar"
                aria-label="Buscar"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button className="btn btn-outline-success" type="submit" aria-label="Buscar"><i className="bi bi-search" /></button>
            </form>
            <div className="d-flex align-items-center gap-2">
              <Link className="btn btn-success text-nowrap" to="/carrito" aria-label="Carrito de compras">
                <i className="bi bi-cart4" /> <span className="badge text-bg-light">{cantidad}</span>{' '}
                {cantidad > 0 && <strong>{formatoPrecio(total)}</strong>}
              </Link>
              {autenticado ? (
                <>
                  {(rol === 'ADMIN' || rol === 'VENDEDOR') && (
                    <Link className="btn btn-outline-dark" to="/admin">Panel</Link>
                  )}
                  <span className="small text-muted">{usuario?.nombre}</span>
                  <button className="btn btn-outline-danger text-nowrap" onClick={salir}>Cerrar sesión</button>
                </>
              ) : (
                <>
                  <Link className="btn btn-outline-primary text-nowrap" to="/iniciar-sesion">Iniciar sesión</Link>
                  <Link className="btn btn-primary text-nowrap" to="/crear-cuenta">Crear cuenta</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

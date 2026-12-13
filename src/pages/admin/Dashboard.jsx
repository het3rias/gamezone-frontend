import { Link } from 'react-router-dom';
import { productosService, ordenesService, usuariosService } from '../../api/servicios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useCarga from '../../utils/useCarga.js';
import { formatoPrecio } from '../../utils/formato.js';

export function calcularResumen(productos = [], ordenes = []) {
  return {
    totalProductos: productos.length,
    stockCritico: productos.filter((p) => p.stockCritico != null && p.stock <= p.stockCritico),
    totalOrdenes: ordenes.length,
    ventas: ordenes.filter((o) => o.estado !== 'CANCELADA').reduce((t, o) => t + o.total, 0),
  };
}

export default function Dashboard() {
  const { rol } = useAuth();
  const prods = useCarga(() => productosService.listar(), []);
  const ords = useCarga(() => ordenesService.listar(), []);
  const users = useCarga(() => (rol === 'ADMIN' ? usuariosService.listar() : Promise.resolve([])), [rol]);
  const r = calcularResumen(prods.datos || [], ords.datos || []);

  const tarjeta = (titulo, valor, icono, color) => (
    <div className="col-sm-6 col-xl-3">
      <div className={`card text-bg-${color} h-100`}>
        <div className="card-body d-flex justify-content-between align-items-center">
          <div><div className="small">{titulo}</div><div className="h3 mb-0">{valor}</div></div>
          <i className={`bi ${icono} display-6`} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <h1 className="h2 mb-3">Dashboard</h1>
      {(prods.error || ords.error) && <div className="alert alert-danger" role="alert">{prods.error || ords.error}</div>}
      <div className="row g-3 mb-4">
        {tarjeta('Productos', r.totalProductos, 'bi-box-seam', 'primary')}
        {tarjeta('Órdenes', r.totalOrdenes, 'bi-receipt', 'success')}
        {tarjeta('Ventas', formatoPrecio(r.ventas), 'bi-cash-coin', 'info')}
        {rol === 'ADMIN' && tarjeta('Usuarios', (users.datos || []).length, 'bi-people', 'secondary')}
      </div>
      <h2 className="h5">Productos con stock crítico</h2>
      {r.stockCritico.length === 0 ? (
        <p className="text-muted">No hay productos con stock crítico.</p>
      ) : (
        <ul className="list-group">
          {r.stockCritico.map((p) => (
            <li key={p.id} className="list-group-item list-group-item-warning d-flex justify-content-between">
              <span><i className="bi bi-exclamation-triangle me-2" />{p.nombre}</span>
              <span>Stock: {p.stock} (crítico: {p.stockCritico})</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3"><Link to="/admin/productos" className="btn btn-outline-primary">Ver productos</Link></div>
    </>
  );
}

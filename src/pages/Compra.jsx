import { Link, useLocation } from 'react-router-dom';
import { formatoPrecio } from '../utils/formato.js';

export function CompraOk() {
  const { state } = useLocation();
  const orden = state?.orden;
  return (
    <main className="container my-5 text-center" style={{ maxWidth: 640 }}>
      <i className="bi bi-check-circle-fill text-success display-3" />
      <h1 className="h2 mt-2">¡Compra realizada con éxito!</h1>
      {orden ? (
        <div className="card text-start mt-4">
          <div className="card-body">
            <h2 className="h5">Orden #{orden.id}</h2>
            <p className="mb-1">Despacho a: {orden.direccion}, {orden.comuna}, {orden.region}</p>
            <ul>
              {orden.detalles?.map((d) => (<li key={d.productoId}>{d.nombre} × {d.cantidad} — {formatoPrecio(d.subtotal)}</li>))}
            </ul>
            <p className="fw-bold mb-0">Total pagado: {formatoPrecio(orden.total)}</p>
          </div>
        </div>
      ) : (
        <p>Tu pedido fue registrado.</p>
      )}
      <Link to="/productos" className="btn btn-primary mt-4">Seguir comprando</Link>
    </main>
  );
}

export function CompraError() {
  const { state } = useLocation();
  return (
    <main className="container my-5 text-center" style={{ maxWidth: 640 }}>
      <i className="bi bi-x-circle-fill text-danger display-3" />
      <h1 className="h2 mt-2">No se pudo realizar el pago</h1>
      <p className="text-muted">{state?.motivo || 'Ocurrió un problema al procesar tu compra.'}</p>
      <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>
    </main>
  );
}

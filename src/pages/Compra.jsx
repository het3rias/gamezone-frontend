import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { formatoPrecio } from '../utils/formato.js';
import { pagosService } from '../api/servicios.js';
import { useCart } from '../context/CartContext.jsx';
import { MOTIVOS_PAGO_FALLIDO } from '../utils/webpay.js';

export function CompraOk() {
  const { state } = useLocation();
  const [params] = useSearchParams();
  const token = params.get('token');
  const { vaciar } = useCart();
  const [ordenWebpay, setOrdenWebpay] = useState(null);
  const [errorWebpay, setErrorWebpay] = useState('');
  // Si se llega desde Webpay (?token=), se consulta el resumen y recién ahí se vacía el carrito.
  useEffect(() => {
    if (!token) return;
    pagosService.resultado(token)
      .then((o) => { if (o.estado === 'PAGADA') { setOrdenWebpay(o); vaciar(); } else setErrorWebpay('El pago de esta orden no está confirmado.'); })
      .catch(() => setErrorWebpay('No pudimos cargar el resumen de tu compra.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);
  const orden = token ? ordenWebpay : state?.orden;
  if (token && errorWebpay) return <main className="container my-5 text-center"><div className="alert alert-danger">{errorWebpay}</div><Link to="/carrito" className="btn btn-primary">Volver al carrito</Link></main>;
  if (token && !ordenWebpay) return <main className="container my-5 text-center" role="status">Confirmando tu pago…</main>;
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
            {orden.metodoPago && <p className="mb-1">Método de pago: {orden.metodoPago}{orden.referenciaPago ? ` · Referencia ${orden.referenciaPago}` : ''}{orden.codigoAutorizacion ? ` · Código de autorización ${orden.codigoAutorizacion}` : ''}</p>}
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

export function PagoFallido() {
  const [params] = useSearchParams();
  const motivo = params.get('motivo');
  return (
    <main className="container my-5 text-center" style={{ maxWidth: 640 }}>
      <i className="bi bi-x-circle-fill text-danger display-3" />
      <h1 className="h2 mt-2">Pago no realizado</h1>
      <p className="text-muted">{MOTIVOS_PAGO_FALLIDO[motivo] || MOTIVOS_PAGO_FALLIDO.invalido}</p>
      <p className="small text-muted">Tu carrito sigue intacto, puedes intentarlo de nuevo.</p>
      <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>
    </main>
  );
}

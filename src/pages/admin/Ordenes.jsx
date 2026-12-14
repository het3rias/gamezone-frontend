import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ordenesService } from '../../api/servicios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useCarga from '../../utils/useCarga.js';
import { formatoFecha, formatoPrecio } from '../../utils/formato.js';

const ESTADOS = ['PENDIENTE', 'PAGADA', 'ENVIADA', 'ENTREGADA', 'CANCELADA', 'RECHAZADA', 'EXPIRADA'];

export function OrdenesAdmin() {
  const { datos, cargando, error } = useCarga(() => ordenesService.listar(), []);
  return (
    <>
      <h1 className="h2 mb-3">Órdenes</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {cargando && <p>Cargando…</p>}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {(datos || []).map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td><td>{formatoFecha(o.fecha)}</td><td>{o.usuario?.nombre}</td><td>{formatoPrecio(o.total)}</td>
                <td><span className="badge text-bg-info">{o.estado}</span></td>
                <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" to={`/admin/ordenes/${o.id}`}>Ver detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!cargando && (datos || []).length === 0 && <p className="text-muted">Aún no hay órdenes.</p>}
    </>
  );
}

export function OrdenDetalle() {
  const { id } = useParams();
  const { rol } = useAuth();
  const { datos: o, cargando, error, recargar } = useCarga(() => ordenesService.obtener(id), [id]);
  const [msg, setMsg] = useState('');
  if (cargando) return <p>Cargando…</p>;
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;

  const cambiar = async (e) => {
    try {
      await ordenesService.cambiarEstado(id, e.target.value);
      setMsg('Estado actualizado.');
      recargar();
    } catch (ex) {
      setMsg(ex.message);
    }
  };

  return (
    <>
      <Link to="/admin/ordenes">← Volver</Link>
      <h1 className="h2 mt-2">Orden #{o.id}</h1>
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      <p className="mb-1">Fecha: {formatoFecha(o.fecha)}</p>
      <p className="mb-1">Cliente: {o.usuario?.nombre} ({o.usuario?.correo})</p>
      <p className="mb-1">Despacho: {o.direccion}, {o.comuna}, {o.region}</p>
      <p>Pago: {o.metodoPago || '—'}{o.referenciaPago ? ` · Ref. ${o.referenciaPago}` : ''}</p>
      <div className="mb-3 d-flex align-items-center gap-2">
        <label htmlFor="estado" className="mb-0">Estado:</label>
        {rol === 'ADMIN' ? (
          <select id="estado" className="form-select w-auto" value={o.estado} onChange={cambiar}>
            {ESTADOS.map((e) => (<option key={e}>{e}</option>))}
          </select>
        ) : (<span className="badge text-bg-info">{o.estado}</span>)}
      </div>
      <table className="table">
        <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
        <tbody>
          {o.detalles.map((d) => (<tr key={d.productoId}><td>{d.nombre}</td><td>{d.cantidad}</td><td>{formatoPrecio(d.precioUnitario)}</td><td>{formatoPrecio(d.subtotal)}</td></tr>))}
        </tbody>
        <tfoot><tr><th colSpan="3" className="text-end">Total</th><th>{formatoPrecio(o.total)}</th></tr></tfoot>
      </table>
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormField, { claseInput } from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ordenesService } from '../api/servicios.js';
import { regiones, comunas } from '../data/zonas.js';
import { formatoPrecio } from '../utils/formato.js';
import { validarTexto, hayErrores } from '../utils/validators.js';

export default function Checkout() {
  const { usuario } = useAuth();
  const { items, total, vaciar } = useCart();
  const navigate = useNavigate();
  // Si el usuario inició sesión, sus datos se cargan automáticamente.
  const [v, setV] = useState({ direccion: usuario?.direccion || '', region: usuario?.region || '', comuna: usuario?.comuna || '' });
  const [tocado, setTocado] = useState({});
  const [enviando, setEnviando] = useState(false);

  if (items.length === 0) {
    return <main className="container my-4"><div className="alert alert-info">No hay productos en el carrito. <Link to="/productos">Ver productos</Link></div></main>;
  }

  const errores = {
    direccion: validarTexto(v.direccion, { campo: 'La dirección', max: 300 }),
    region: v.region ? '' : 'Selecciona una región.',
    comuna: v.comuna ? '' : 'Selecciona una comuna.',
  };
  const regionSel = regiones.find((r) => r.nombre === v.region);
  const comunasRegion = regionSel ? comunas.filter((c) => c.id_region === regionSel.id) : [];
  const cambiar = (e) => setV({ ...v, [e.target.name]: e.target.value, ...(e.target.name === 'region' ? { comuna: '' } : {}) });

  const pagar = async (e) => {
    e.preventDefault();
    setTocado({ direccion: true, region: true, comuna: true });
    if (hayErrores(errores)) return;
    setEnviando(true);
    try {
      const orden = await ordenesService.crear({ ...v, items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })) });
      vaciar();
      navigate('/compra-exitosa', { state: { orden } });
    } catch (err) {
      navigate('/compra-fallida', { state: { motivo: err.message } });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Finalizar compra</h1>
      <div className="row g-4">
        <div className="col-lg-7">
          <h2 className="h5">Datos de entrega</h2>
          <p className="small text-muted">Cliente: {usuario?.nombre} {usuario?.apellidos} · {usuario?.correo}</p>
          <form onSubmit={pagar} noValidate>
            <FormField id="direccion" label="Dirección de envío" required error={tocado.direccion && errores.direccion}>
              <input id="direccion" name="direccion" className={claseInput(tocado.direccion && errores.direccion, tocado.direccion)} value={v.direccion} onChange={cambiar} />
            </FormField>
            <div className="row">
              <div className="col-md-6">
                <FormField id="region" label="Región" required error={tocado.region && errores.region}>
                  <select id="region" name="region" className="form-select" value={v.region} onChange={cambiar}>
                    <option value="">Selecciona una región</option>
                    {regiones.map((r) => (<option key={r.id} value={r.nombre}>{r.nombre}</option>))}
                  </select>
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField id="comuna" label="Comuna" required error={tocado.comuna && errores.comuna}>
                  <select id="comuna" name="comuna" className="form-select" value={v.comuna} onChange={cambiar} disabled={!regionSel}>
                    <option value="">Selecciona una comuna</option>
                    {comunasRegion.map((c) => (<option key={c.id} value={c.nombre}>{c.nombre}</option>))}
                  </select>
                </FormField>
              </div>
            </div>
            <button className="btn btn-success" type="submit" disabled={enviando}>{enviando ? 'Procesando…' : `Pagar ahora ${formatoPrecio(total)}`}</button>
          </form>
        </div>
        <aside className="col-lg-5">
          <h2 className="h5">Resumen</h2>
          <ul className="list-group">
            {items.map((i) => (
              <li key={i.id} className="list-group-item d-flex justify-content-between">
                <span>{i.nombre} × {i.cantidad}</span><span>{formatoPrecio(i.precio * i.cantidad)}</span>
              </li>
            ))}
            <li className="list-group-item d-flex justify-content-between fw-bold"><span>Total</span><span>{formatoPrecio(total)}</span></li>
          </ul>
        </aside>
      </div>
    </main>
  );
}

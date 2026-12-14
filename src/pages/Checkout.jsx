import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormField, { claseInput } from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ordenesService, pagosService } from '../api/servicios.js';
import { regiones, comunas } from '../data/zonas.js';
import { redirigirAWebpay } from '../utils/webpay.js';
import { formatoPrecio } from '../utils/formato.js';
import { validarTexto, validarTarjeta, validarVencimiento, validarCvv, hayErrores } from '../utils/validators.js';

export default function Checkout() {
  const { usuario } = useAuth();
  const { items, total, vaciar } = useCart();
  const navigate = useNavigate();
  // Si el usuario inició sesión, sus datos se cargan automáticamente.
  const [v, setV] = useState({ direccion: usuario?.direccion && usuario.direccion !== 'Por completar' ? usuario.direccion : '', region: usuario?.region || '', comuna: usuario?.comuna || '' });
  const [tocado, setTocado] = useState({});
  // Pasarela de pago simulada: "SIMULADO" (aprobado o rechazado a elección) o "TARJETA" (datos validados, sin cobro real)
  const [pago, setPago] = useState({ metodo: 'WEBPAY', resultadoSimulado: 'APROBADO', numeroTarjeta: '', titular: '', vencimiento: '', cvv: '' });
  const [enviando, setEnviando] = useState(false);

  if (items.length === 0) {
    return <main className="container my-4"><div className="alert alert-info">No hay productos en el carrito. <Link to="/productos">Ver productos</Link></div></main>;
  }

  const errores = {
    direccion: validarTexto(v.direccion, { campo: 'La dirección', max: 300 }),
    region: v.region ? '' : 'Selecciona una región.',
    comuna: v.comuna ? '' : 'Selecciona una comuna.',
    ...(pago.metodo === 'TARJETA'
      ? {
          numeroTarjeta: validarTarjeta(pago.numeroTarjeta),
          titular: validarTexto(pago.titular, { campo: 'El titular', max: 60 }),
          vencimiento: validarVencimiento(pago.vencimiento),
          cvv: validarCvv(pago.cvv),
        }
      : {}),
  };
  const regionSel = regiones.find((r) => r.nombre === v.region);
  const comunasRegion = regionSel ? comunas.filter((c) => c.id_region === regionSel.id) : [];
  const cambiar = (e) => setV({ ...v, [e.target.name]: e.target.value, ...(e.target.name === 'region' ? { comuna: '' } : {}) });

  const cambiarPago = (e) => setPago({ ...pago, [e.target.name]: e.target.value });
  const marcar = (campo) => () => setTocado((t) => ({ ...t, [campo]: true }));

  const pagar = async (e) => {
    e.preventDefault();
    setTocado({ direccion: true, region: true, comuna: true, numeroTarjeta: true, titular: true, vencimiento: true, cvv: true });
    if (hayErrores(errores)) return;
    setEnviando(true);
    try {
      if (pago.metodo === 'WEBPAY') {
        // Se crea la orden PENDIENTE y se envía al cliente a Webpay. El carrito NO se vacía aquí:
        // solo se vacía cuando Webpay confirma el pago (página "Compra exitosa").
        const ini = await pagosService.iniciarWebpay({ ...v, items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })) });
        redirigirAWebpay(ini.url, ini.token);
        return;
      }
      const datosPago = pago.metodo === 'TARJETA'
        ? { metodo: 'TARJETA', numeroTarjeta: pago.numeroTarjeta, titular: pago.titular.trim(), vencimiento: pago.vencimiento.trim(), cvv: pago.cvv.trim() }
        : { metodo: 'SIMULADO', resultadoSimulado: pago.resultadoSimulado };
      const orden = await ordenesService.crear({ ...v, items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })), pago: datosPago });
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
            <h2 className="h5 mt-3">Método de pago</h2>
            <div className="alert alert-warning py-2 small" role="note">
              <i className="bi bi-shield-check me-1" />Entorno de <strong>pruebas</strong>: ni Webpay (ambiente de integración de Transbank) ni el pago simulado realizan cobros reales.
            </div>
            <div className="mb-3" role="radiogroup" aria-label="Método de pago">
              <div className="form-check">
                <input className="form-check-input" type="radio" name="metodo" id="pago-webpay" value="WEBPAY" checked={pago.metodo === 'WEBPAY'} onChange={cambiarPago} />
                <label className="form-check-label" htmlFor="pago-webpay">Webpay Plus (tarjeta de crédito o débito, redes Transbank)</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="metodo" id="pago-simulado" value="SIMULADO" checked={pago.metodo === 'SIMULADO'} onChange={cambiarPago} />
                <label className="form-check-label" htmlFor="pago-simulado">Pago simulado (sin datos de tarjeta)</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="metodo" id="pago-tarjeta" value="TARJETA" checked={pago.metodo === 'TARJETA'} onChange={cambiarPago} />
                <label className="form-check-label" htmlFor="pago-tarjeta">Tarjeta de crédito o débito (simulada)</label>
              </div>
            </div>
            {pago.metodo === 'SIMULADO' && (
              <FormField id="resultadoSimulado" label="Resultado de la simulación" hint="Elige qué responderá la pasarela, para probar ambos casos.">
                <select id="resultadoSimulado" name="resultadoSimulado" className="form-select" value={pago.resultadoSimulado} onChange={cambiarPago}>
                  <option value="APROBADO">Pago aprobado</option>
                  <option value="RECHAZADO">Pago rechazado</option>
                </select>
              </FormField>
            )}
            {pago.metodo === 'TARJETA' && (
              <>
                <FormField id="numeroTarjeta" label="Número de tarjeta" required error={tocado.numeroTarjeta && errores.numeroTarjeta} hint="Prueba: 4111 1111 1111 1111 (aprobada) · 4000 0000 0000 0002 (rechazada)">
                  <input id="numeroTarjeta" name="numeroTarjeta" inputMode="numeric" autoComplete="off" className={claseInput(tocado.numeroTarjeta && errores.numeroTarjeta, tocado.numeroTarjeta)} value={pago.numeroTarjeta} onChange={cambiarPago} onBlur={marcar('numeroTarjeta')} />
                </FormField>
                <FormField id="titular" label="Titular de la tarjeta" required error={tocado.titular && errores.titular}>
                  <input id="titular" name="titular" autoComplete="off" className={claseInput(tocado.titular && errores.titular, tocado.titular)} value={pago.titular} onChange={cambiarPago} onBlur={marcar('titular')} />
                </FormField>
                <div className="row">
                  <div className="col-6">
                    <FormField id="vencimiento" label="Vencimiento (MM/AA)" required error={tocado.vencimiento && errores.vencimiento}>
                      <input id="vencimiento" name="vencimiento" placeholder="MM/AA" autoComplete="off" className={claseInput(tocado.vencimiento && errores.vencimiento, tocado.vencimiento)} value={pago.vencimiento} onChange={cambiarPago} onBlur={marcar('vencimiento')} />
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField id="cvv" label="CVV" required error={tocado.cvv && errores.cvv}>
                      <input id="cvv" name="cvv" type="password" inputMode="numeric" autoComplete="off" className={claseInput(tocado.cvv && errores.cvv, tocado.cvv)} value={pago.cvv} onChange={cambiarPago} onBlur={marcar('cvv')} />
                    </FormField>
                  </div>
                </div>
              </>
            )}
            {pago.metodo === 'WEBPAY' && (
              <p className="small text-muted">Al pagar serás redirigido a Webpay. Tarjeta de prueba: VISA 4051 8856 0044 6623, CVV 123, cualquier fecha futura; en el banco de prueba usa RUT 11.111.111-1 y clave 123.</p>
            )}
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

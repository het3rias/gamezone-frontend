import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productosService, categoriasService } from '../../api/servicios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useCarga from '../../utils/useCarga.js';
import FormField, { claseInput } from '../../components/FormField.jsx';
import { formatoPrecio } from '../../utils/formato.js';
import { validarNumero, validarTexto, hayErrores } from '../../utils/validators.js';

export function validarProducto(v) {
  const codigo = (v.codigo || '').trim();
  return {
    codigo: !codigo ? 'El código es obligatorio.' : codigo.length < 3 ? 'El código debe tener al menos 3 caracteres.' : '',
    nombre: validarTexto(v.nombre, { campo: 'El nombre', max: 100 }),
    descripcion: validarTexto(v.descripcion, { campo: 'La descripción', requerido: false, max: 500 }),
    precio: validarNumero(v.precio, { campo: 'El precio', min: 0 }),
    precioOferta: validarNumero(v.precioOferta, { campo: 'El precio de oferta', requerido: false, min: 0 }),
    stock: validarNumero(v.stock, { campo: 'El stock', min: 0, entero: true }),
    stockCritico: validarNumero(v.stockCritico, { campo: 'El stock crítico', requerido: false, min: 0, entero: true }),
    categoriaId: v.categoriaId ? '' : 'Selecciona una categoría.',
  };
}

export function ProductosAdmin() {
  const { rol } = useAuth();
  const { datos, cargando, error, recargar } = useCarga(() => productosService.listar(), []);
  const [msg, setMsg] = useState('');

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await productosService.eliminar(p.id);
      setMsg(`Producto "${p.nombre}" eliminado.`);
      recargar();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Productos</h1>
        {rol === 'ADMIN' && <Link to="/admin/productos/nuevo" className="btn btn-primary"><i className="bi bi-plus-lg" /> Nuevo producto</Link>}
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      {cargando && <p>Cargando…</p>}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead><tr><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {(datos || []).map((p) => {
              const critico = p.stockCritico != null && p.stock <= p.stockCritico;
              return (
                <tr key={p.id} className={critico ? 'table-warning' : ''}>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria?.nombre}</td>
                  <td>{formatoPrecio(p.precio)}</td>
                  <td>{p.stock} {critico && <span className="badge text-bg-warning">Crítico</span>}</td>
                  <td className="text-end">
                    <Link className="btn btn-sm btn-outline-secondary me-1" to={`/admin/productos/${p.id}`}>Ver</Link>
                    {rol === 'ADMIN' && (
                      <>
                        <Link className="btn btn-sm btn-outline-primary me-1" to={`/admin/productos/${p.id}/editar`}>Editar</Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p)}>Eliminar</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function ProductoVer() {
  const { id } = useParams();
  const { datos: p, cargando, error } = useCarga(() => productosService.obtener(id), [id]);
  if (cargando) return <p>Cargando…</p>;
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  return (
    <>
      <Link to="/admin/productos">← Volver</Link>
      <h1 className="h2 mt-2">{p.nombre}</h1>
      <dl className="row">
        <dt className="col-sm-3">Código</dt><dd className="col-sm-9">{p.codigo}</dd>
        <dt className="col-sm-3">Categoría</dt><dd className="col-sm-9">{p.categoria?.nombre}</dd>
        <dt className="col-sm-3">Descripción</dt><dd className="col-sm-9">{p.descripcion || '—'}</dd>
        <dt className="col-sm-3">Precio</dt><dd className="col-sm-9">{formatoPrecio(p.precio)}</dd>
        <dt className="col-sm-3">Precio oferta</dt><dd className="col-sm-9">{p.precioOferta != null ? formatoPrecio(p.precioOferta) : '—'}</dd>
        <dt className="col-sm-3">Stock</dt><dd className="col-sm-9">{p.stock} (crítico: {p.stockCritico ?? '—'})</dd>
      </dl>
    </>
  );
}

export function ProductoForm() {
  const { id } = useParams();
  const editar = !!id;
  const navigate = useNavigate();
  const cats = useCarga(() => categoriasService.listar(), []);
  const existente = useCarga(() => (editar ? productosService.obtener(id) : Promise.resolve(null)), [id]);
  if (existente.cargando) return <p>Cargando…</p>;
  const p = existente.datos;
  return (
    <>
      <h1 className="h2 mb-3">{editar ? 'Editar producto' : 'Nuevo producto'}</h1>
      <ProductoFormCampos
        categorias={cats.datos || []}
        inicial={p ? { ...p, categoriaId: p.categoria?.id ?? '', precioOferta: p.precioOferta ?? '', stockCritico: p.stockCritico ?? '' } : undefined}
        onGuardar={async (datos) => {
          if (editar) await productosService.actualizar(id, datos);
          else await productosService.crear(datos);
          navigate('/admin/productos');
        }}
      />
    </>
  );
}

export function ProductoFormCampos({ categorias, inicial, onGuardar }) {
  const [v, setV] = useState(inicial || { codigo: '', nombre: '', descripcion: '', precio: '', precioOferta: '', stock: '', stockCritico: '', categoriaId: '', imagen: '' });
  const [tocado, setTocado] = useState({});
  const [error, setError] = useState('');
  const errores = validarProducto(v);
  const cambiar = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const blur = (e) => setTocado({ ...tocado, [e.target.name]: true });
  const err = (n) => tocado[n] && errores[n];
  const cls = (n) => claseInput(err(n), tocado[n]);

  const enviar = async (e) => {
    e.preventDefault();
    setTocado(Object.fromEntries(Object.keys(errores).map((k) => [k, true])));
    if (hayErrores(errores)) return;
    setError('');
    try {
      await onGuardar({
        codigo: v.codigo.trim(),
        nombre: v.nombre.trim(),
        descripcion: v.descripcion?.trim() || null,
        precio: Number(v.precio),
        precioOferta: v.precioOferta === '' ? null : Number(v.precioOferta),
        stock: Number(v.stock),
        stockCritico: v.stockCritico === '' ? null : Number(v.stockCritico),
        categoriaId: Number(v.categoriaId),
        imagen: v.imagen?.trim() || null,
      });
    } catch (ex) {
      setError(ex.message);
    }
  };

  return (
    <form onSubmit={enviar} noValidate style={{ maxWidth: 720 }}>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row">
        <div className="col-md-4"><FormField id="codigo" label="Código" required error={err('codigo')}><input id="codigo" name="codigo" className={cls('codigo')} value={v.codigo} onChange={cambiar} onBlur={blur} /></FormField></div>
        <div className="col-md-8"><FormField id="nombre" label="Nombre" required error={err('nombre')}><input id="nombre" name="nombre" className={cls('nombre')} value={v.nombre} onChange={cambiar} onBlur={blur} /></FormField></div>
      </div>
      <FormField id="descripcion" label="Descripción" hint="Opcional, máximo 500 caracteres" error={err('descripcion')}>
        <textarea id="descripcion" name="descripcion" rows="3" className={cls('descripcion')} value={v.descripcion || ''} onChange={cambiar} onBlur={blur} />
      </FormField>
      <div className="row">
        <div className="col-md-6"><FormField id="precio" label="Precio" required hint="0 = producto gratis; admite decimales" error={err('precio')}><input id="precio" name="precio" type="number" step="any" min="0" className={cls('precio')} value={v.precio} onChange={cambiar} onBlur={blur} /></FormField></div>
        <div className="col-md-6"><FormField id="precioOferta" label="Precio de oferta" hint="Opcional; debe ser menor al precio" error={err('precioOferta')}><input id="precioOferta" name="precioOferta" type="number" step="any" min="0" className={cls('precioOferta')} value={v.precioOferta} onChange={cambiar} onBlur={blur} /></FormField></div>
        <div className="col-md-6"><FormField id="stock" label="Stock" required hint="Solo números enteros" error={err('stock')}><input id="stock" name="stock" type="number" min="0" step="1" className={cls('stock')} value={v.stock} onChange={cambiar} onBlur={blur} /></FormField></div>
        <div className="col-md-6"><FormField id="stockCritico" label="Stock crítico" hint="Opcional; alerta cuando el stock sea igual o inferior" error={err('stockCritico')}><input id="stockCritico" name="stockCritico" type="number" min="0" step="1" className={cls('stockCritico')} value={v.stockCritico} onChange={cambiar} onBlur={blur} /></FormField></div>
      </div>
      <FormField id="categoriaId" label="Categoría" required error={err('categoriaId')}>
        <select id="categoriaId" name="categoriaId" className={cls('categoriaId').replace('form-control', 'form-select')} value={v.categoriaId} onChange={cambiar} onBlur={blur}>
          <option value="">Selecciona una categoría</option>
          {categorias.map((c) => (<option key={c.id} value={c.id}>{c.nombre}</option>))}
        </select>
      </FormField>
      <FormField id="imagen" label="URL de la imagen" hint="Opcional"><input id="imagen" name="imagen" className="form-control" value={v.imagen || ''} onChange={cambiar} /></FormField>
      <button className="btn btn-primary me-2" type="submit">Guardar</button>
      <Link to="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
    </form>
  );
}

import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { productosService, categoriasService } from '../api/servicios.js';
import useCarga from '../utils/useCarga.js';

export function filtrarProductos(productos, { q = '', categoriaId = '' }) {
  const t = q.trim().toLowerCase();
  return productos.filter(
    (p) =>
      (!t || p.nombre.toLowerCase().includes(t) || (p.descripcion || '').toLowerCase().includes(t)) &&
      (!categoriaId || String(p.categoria?.id) === String(categoriaId))
  );
}

export default function Productos() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const categoriaId = params.get('categoria') || '';
  const prods = useCarga(() => productosService.listar(), []);
  const cats = useCarga(() => categoriasService.listar(), []);
  const lista = filtrarProductos(prods.datos || [], { q, categoriaId });

  const cambiar = (clave, valor) => {
    const p = new URLSearchParams(params);
    if (valor) p.set(clave, valor);
    else p.delete(clave);
    setParams(p);
  };

  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Productos</h1>
      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <label htmlFor="filtro-q" className="visually-hidden">Buscar</label>
          <input id="filtro-q" className="form-control" placeholder="Buscar por nombre o descripción" value={q} onChange={(e) => cambiar('q', e.target.value)} />
        </div>
        <div className="col-md-4">
          <label htmlFor="filtro-cat" className="visually-hidden">Categoría</label>
          <select id="filtro-cat" className="form-select" value={categoriaId} onChange={(e) => cambiar('categoria', e.target.value)}>
            <option value="">Todas las categorías</option>
            {(cats.datos || []).map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
      </div>
      {prods.error && <div className="alert alert-danger" role="alert">{prods.error}</div>}
      {prods.cargando && <p>Cargando productos…</p>}
      {!prods.cargando && lista.length === 0 && <div className="alert alert-info">No se encontraron productos.</div>}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
        {lista.map((p) => (
          <div className="col" key={p.id}><ProductCard producto={p} /></div>
        ))}
      </div>
    </main>
  );
}

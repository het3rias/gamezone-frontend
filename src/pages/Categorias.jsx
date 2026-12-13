import { useSearchParams } from 'react-router-dom';
import { productosService, categoriasService } from '../api/servicios.js';
import useCarga from '../utils/useCarga.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Categorias() {
  const [params, setParams] = useSearchParams();
  const sel = params.get('id') || '';
  const cats = useCarga(() => categoriasService.listar(), []);
  const prods = useCarga(() => productosService.listar(), []);
  const lista = (prods.datos || []).filter((p) => !sel || String(p.categoria?.id) === sel);
  const conteo = (id) => (prods.datos || []).filter((p) => p.categoria?.id === id).length;

  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Categorías</h1>
      <div className="row g-4">
        <aside className="col-md-3">
          <div className="list-group">
            <button className={`list-group-item list-group-item-action ${!sel ? 'active' : ''}`} onClick={() => setParams({})}>Todas</button>
            {(cats.datos || []).map((c) => (
              <button key={c.id} className={`list-group-item list-group-item-action d-flex justify-content-between ${sel === String(c.id) ? 'active' : ''}`} onClick={() => setParams({ id: c.id })}>
                {c.nombre}
                <span className="badge text-bg-primary rounded-pill">{conteo(c.id)}</span>
              </button>
            ))}
          </div>
        </aside>
        <section className="col-md-9">
          {(cats.error || prods.error) && <div className="alert alert-danger" role="alert">{cats.error || prods.error}</div>}
          {!prods.cargando && lista.length === 0 && <div className="alert alert-info">No hay productos en esta categoría.</div>}
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
            {lista.map((p) => (<div className="col" key={p.id}><ProductCard producto={p} /></div>))}
          </div>
        </section>
      </div>
    </main>
  );
}

import { productosService } from '../api/servicios.js';
import useCarga from '../utils/useCarga.js';
import ProductCard from '../components/ProductCard.jsx';
import { enOferta } from '../utils/formato.js';

export default function Ofertas() {
  const { datos, cargando, error } = useCarga(() => productosService.listar(), []);
  const lista = (datos || []).filter(enOferta);
  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Ofertas</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {cargando && <p>Cargando ofertas…</p>}
      {!cargando && lista.length === 0 && <div className="alert alert-info">Por ahora no hay ofertas.</div>}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
        {lista.map((p) => (<div className="col" key={p.id}><ProductCard producto={p} /></div>))}
      </div>
    </main>
  );
}

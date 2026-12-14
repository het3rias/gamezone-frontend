import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productosService } from '../api/servicios.js';
import useCarga from '../utils/useCarga.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { alFallarImagen, enOferta, formatoPrecio, imagenProducto, precioFinal } from '../utils/formato.js';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { agregar } = useCart();
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const { datos: p, cargando, error } = useCarga(() => productosService.obtener(id), [id]);
  const rel = useCarga(() => productosService.listar(), []);

  if (cargando) return <main className="container my-4"><p>Cargando…</p></main>;
  if (error) return <main className="container my-4"><div className="alert alert-danger" role="alert">{error}</div></main>;

  const relacionados = (rel.datos || []).filter((x) => x.id !== p.id && x.categoria?.id === p.categoria?.id).slice(0, 4);

  const añadir = () => {
    agregar(p, cantidad);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2000);
  };

  return (
    <main className="container my-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/productos">Productos</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{p.nombre}</li>
        </ol>
      </nav>
      <div className="row g-4">
        <div className="col-md-6">
          <img src={imagenProducto(p, 600, 450)} onError={(e) => alFallarImagen(e, p, 600, 450)} className="img-fluid rounded" alt={p.nombre} />
        </div>
        <div className="col-md-6">
          <h1 className="h2">{p.nombre}</h1>
          {p.categoria && <span className="badge text-bg-secondary mb-2">{p.categoria.nombre}</span>}
          <p>{p.descripcion}</p>
          {enOferta(p) && <div className="precio-descuento text-decoration-line-through">{formatoPrecio(p.precio)}</div>}
          <div className="precio-nuevo fw-bold mb-2">{formatoPrecio(precioFinal(p))}</div>
          <p className={p.stock <= (p.stockCritico ?? 0) ? 'text-danger' : 'text-success'}>
            {p.stock > 0 ? `Stock disponible: ${p.stock}` : 'Sin stock'}
          </p>
          <div className="d-flex gap-2 align-items-center">
            <label htmlFor="cantidad" className="visually-hidden">Cantidad</label>
            <input id="cantidad" type="number" min="1" max={p.stock} className="form-control w-auto" value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, Math.min(Number(e.target.value) || 1, p.stock || 1)))} />
            <button className="btn btn-primary" disabled={p.stock <= 0} onClick={añadir}>
              <i className="bi bi-cart-plus" /> Añadir al carrito
            </button>
          </div>
          {agregado && <div className="alert alert-success mt-3" role="status">Producto añadido al carrito.</div>}
        </div>
      </div>
      {relacionados.length > 0 && (
        <section className="mt-5">
          <h2 className="h4">Productos relacionados</h2>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
            {relacionados.map((r) => (<div className="col" key={r.id}><ProductCard producto={r} /></div>))}
          </div>
        </section>
      )}
    </main>
  );
}

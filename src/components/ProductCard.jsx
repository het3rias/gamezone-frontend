import { Link } from 'react-router-dom';
import { alFallarImagen, enOferta, formatoPrecio, imagenProducto, porcentajeDescuento, precioFinal } from '../utils/formato.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const sinStock = producto.stock <= 0;
  return (
    <div className="card card-producto h-100" data-testid="product-card">
      <Link to={`/productos/${producto.id}`} className="link-none">
        <div className="position-relative">
          <img
            src={imagenProducto(producto)}
            onError={(e) => alFallarImagen(e, producto)}
            className="card-img-top"
            alt={producto.nombre}
          />
          {enOferta(producto) && (
            <span className="badge bg-danger position-absolute top-0 end-0 m-2">-{porcentajeDescuento(producto)}%</span>
          )}
        </div>
        <div className="card-body pb-0">
          <h5 className="card-title">{producto.nombre}</h5>
          {producto.categoria && <span className="badge text-bg-secondary mb-2">{producto.categoria.nombre}</span>}
          <p className="card-text small text-muted">{producto.descripcion}</p>
        </div>
      </Link>
      <div className="card-body pt-0 d-flex justify-content-between align-items-end">
        <div>
          {enOferta(producto) && <div className="precio-descuento text-decoration-line-through">{formatoPrecio(producto.precio)}</div>}
          <div className="precio-nuevo fw-bold">{formatoPrecio(precioFinal(producto))}</div>
        </div>
        <button className="btn btn-primary" disabled={sinStock} onClick={() => agregar(producto)}>
          {sinStock ? 'Sin stock' : 'Añadir'}
        </button>
      </div>
    </div>
  );
}

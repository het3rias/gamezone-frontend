import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { alFallarImagen, formatoPrecio, imagenProducto } from '../utils/formato.js';

export default function Carrito() {
  const { items, total, cambiarCantidad, quitar, vaciar } = useCart();

  if (items.length === 0) {
    return (
      <main className="container my-4">
        <h1 className="h2">Carrito de compras</h1>
        <div className="alert alert-info">Tu carrito está vacío. <Link to="/productos">Ver productos</Link></div>
      </main>
    );
  }

  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Carrito de compras</h1>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr><th>Producto</th><th>Precio</th><th style={{ width: 160 }}>Cantidad</th><th>Subtotal</th><th /></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>
                  <img src={imagenProducto(i, 80, 60)} onError={(e) => alFallarImagen(e, i, 80, 60)} alt="" width="64" className="me-2 rounded" />
                  {i.nombre}
                </td>
                <td>{formatoPrecio(i.precio)}</td>
                <td>
                  <div className="input-group input-group-sm">
                    <button className="btn btn-outline-secondary" aria-label={`Disminuir ${i.nombre}`} onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}>−</button>
                    <span className="form-control text-center" data-testid={`cant-${i.id}`}>{i.cantidad}</span>
                    <button className="btn btn-outline-secondary" aria-label={`Aumentar ${i.nombre}`} disabled={i.cantidad >= i.stock} onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}>+</button>
                  </div>
                </td>
                <td>{formatoPrecio(i.precio * i.cantidad)}</td>
                <td><button className="btn btn-sm btn-outline-danger" aria-label={`Quitar ${i.nombre}`} onClick={() => quitar(i.id)}><i className="bi bi-trash" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <button className="btn btn-outline-secondary" onClick={vaciar}>Vaciar carrito</button>
        <div className="text-end">
          <div className="h4 mb-2">Total: <strong data-testid="total">{formatoPrecio(total)}</strong></div>
          <Link to="/checkout" className="btn btn-success">Continuar con la compra</Link>
        </div>
      </div>
    </main>
  );
}

// Lógica pura del carrito (testeable sin React).
import { precioFinal } from '../utils/formato.js';

export function agregarItem(items, producto, cantidad = 1) {
  const precio = precioFinal(producto);
  const existente = items.find((i) => i.id === producto.id);
  const max = producto.stock ?? Infinity;
  if (existente) {
    return items.map((i) =>
      i.id === producto.id ? { ...i, stock: producto.stock ?? i.stock, cantidad: Math.min(i.cantidad + cantidad, max) } : i
    );
  }
  if (max <= 0) return items;
  return [
    ...items,
    {
      id: producto.id,
      nombre: producto.nombre,
      precio,
      imagen: producto.imagen || '',
      codigo: producto.codigo,
      stock: producto.stock,
      cantidad: Math.min(cantidad, max),
    },
  ];
}

export function cambiarCantidad(items, id, cantidad) {
  if (cantidad <= 0) return items.filter((i) => i.id !== id);
  return items.map((i) => (i.id === id ? { ...i, cantidad: Math.min(cantidad, i.stock ?? cantidad) } : i));
}

export function quitarItem(items, id) {
  return items.filter((i) => i.id !== id);
}

export function totalCarrito(items) {
  return items.reduce((t, i) => t + i.precio * i.cantidad, 0);
}

export function cantidadTotal(items) {
  return items.reduce((t, i) => t + i.cantidad, 0);
}

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { agregarItem, cambiarCantidad, quitarItem, totalCarrito, cantidadTotal } from './cartLogic.js';

const CartContext = createContext(null);
const KEY = 'gamezone.carrito';

function leer() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(leer);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      total: totalCarrito(items),
      cantidad: cantidadTotal(items),
      agregar: (producto, cant = 1) => setItems((prev) => agregarItem(prev, producto, cant)),
      cambiarCantidad: (id, cant) => setItems((prev) => cambiarCantidad(prev, id, cant)),
      quitar: (id) => setItems((prev) => quitarItem(prev, id)),
      vaciar: () => setItems([]),
    }),
    [items]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}

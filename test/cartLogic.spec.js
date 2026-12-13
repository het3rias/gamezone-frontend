import { agregarItem, cambiarCantidad, quitarItem, totalCarrito, cantidadTotal } from '../src/context/cartLogic.js';
import { producto } from './helpers.jsx';

describe('lógica del carrito', () => {
  it('agrega un producto nuevo con su precio final', () => {
    const items = agregarItem([], producto());
    expect(items.length).toBe(1);
    expect(items[0].precio).toBe(5999);
    expect(items[0].cantidad).toBe(1);
  });
  it('incrementa la cantidad si el producto ya existe', () => {
    let items = agregarItem([], producto());
    items = agregarItem(items, producto(), 2);
    expect(items[0].cantidad).toBe(3);
  });
  it('no supera el stock disponible', () => {
    let items = agregarItem([], producto({ stock: 2 }), 5);
    expect(items[0].cantidad).toBe(2);
    items = agregarItem(items, producto({ stock: 2 }), 1);
    expect(items[0].cantidad).toBe(2);
  });
  it('no agrega productos sin stock', () => {
    expect(agregarItem([], producto({ stock: 0 })).length).toBe(0);
  });
  it('cambia la cantidad y elimina cuando es 0', () => {
    let items = agregarItem([], producto());
    items = cambiarCantidad(items, 1, 3);
    expect(items[0].cantidad).toBe(3);
    items = cambiarCantidad(items, 1, 99);
    expect(items[0].cantidad).toBe(5);
    expect(cambiarCantidad(items, 1, 0).length).toBe(0);
  });
  it('quita productos', () => {
    const items = agregarItem([], producto());
    expect(quitarItem(items, 1).length).toBe(0);
  });
  it('calcula el total y la cantidad total', () => {
    let items = agregarItem([], producto(), 2);
    items = agregarItem(items, producto({ id: 2, precio: 1000, precioOferta: null }), 3);
    expect(totalCarrito(items)).toBe(5999 * 2 + 3000);
    expect(cantidadTotal(items)).toBe(5);
  });
});

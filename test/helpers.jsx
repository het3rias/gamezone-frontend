import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { CartProvider } from '../src/context/CartContext.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export function montar(ui, { ruta = '/', conProviders = true } = {}) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  const envuelto = conProviders ? (
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <CartProvider>{ui}</CartProvider>
      </AuthProvider>
    </MemoryRouter>
  ) : (
    <MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>
  );
  act(() => root.render(envuelto));
  return {
    el,
    desmontar() {
      act(() => root.unmount());
      el.remove();
    },
  };
}

export const esperar = (ms = 0) => act(() => new Promise((r) => setTimeout(r, ms)));

export function escribir(input, valor) {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
  act(() => {
    setter.call(input, valor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

export function click(el) {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

export function blur(el) {
  act(() => {
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  });
}

export function enviar(form) {
  act(() => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

export function respuestaJson(data, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }));
}

export const producto = (o = {}) => ({
  id: 1, codigo: 'GZ1001', nombre: 'Zelda', descripcion: 'Aventura', precio: 6999, precioOferta: 5999,
  stock: 5, stockCritico: 2, imagen: null, categoria: { id: 1, nombre: 'Aventura' }, ...o,
});

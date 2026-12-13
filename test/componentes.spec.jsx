import { act } from 'react';
import { montar, click, escribir, enviar, blur, esperar, respuestaJson, producto } from './helpers.jsx';
import FormField, { claseInput } from '../src/components/FormField.jsx';
import ProductCard from '../src/components/ProductCard.jsx';
import ProtectedRoute from '../src/components/ProtectedRoute.jsx';
import Carrito from '../src/pages/Carrito.jsx';
import { sesionStore } from '../src/api/client.js';
import { Routes, Route } from 'react-router-dom';

describe('FormField', () => {
  it('asocia la etiqueta con el input mediante htmlFor/id', () => {
    const { el, desmontar } = montar(<FormField id="x" label="Nombre"><input id="x" /></FormField>, { conProviders: false });
    expect(el.querySelector('label').getAttribute('for')).toBe('x');
    desmontar();
  });
  it('muestra el error (rol alert) y oculta la sugerencia', () => {
    const { el, desmontar } = montar(<FormField id="x" label="Nombre" hint="ayuda" error="Falla"><input id="x" /></FormField>, { conProviders: false });
    expect(el.querySelector('[role=alert]').textContent).toBe('Falla');
    expect(el.textContent).not.toContain('ayuda');
    desmontar();
  });
  it('muestra la sugerencia cuando no hay error y marca los obligatorios', () => {
    const { el, desmontar } = montar(<FormField id="x" label="Nombre" hint="ayuda" required><input id="x" /></FormField>, { conProviders: false });
    expect(el.textContent).toContain('ayuda');
    expect(el.querySelector('.text-danger')).not.toBeNull();
    desmontar();
  });
  it('claseInput devuelve la clase según el estado', () => {
    expect(claseInput('err', true)).toContain('is-invalid');
    expect(claseInput('', true)).toContain('is-valid');
    expect(claseInput('', false)).not.toContain('is-');
  });
});

describe('ProductCard', () => {
  beforeEach(() => localStorage.clear());
  it('renderiza nombre, precio de oferta y descuento', () => {
    const { el, desmontar } = montar(<ProductCard producto={producto()} />);
    expect(el.textContent).toContain('Zelda');
    expect(el.textContent).toContain('-14%');
    desmontar();
  });
  it('agrega el producto al carrito al hacer clic en Añadir', () => {
    const { el, desmontar } = montar(<ProductCard producto={producto()} />);
    click(el.querySelector('button'));
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });
  it('deshabilita el botón sin stock (renderizado condicional)', () => {
    const { el, desmontar } = montar(<ProductCard producto={producto({ stock: 0 })} />);
    const b = el.querySelector('button');
    expect(b.disabled).toBeTrue();
    expect(b.textContent).toBe('Sin stock');
    desmontar();
  });
  it('no muestra insignia de descuento si no hay oferta', () => {
    const { el, desmontar } = montar(<ProductCard producto={producto({ precioOferta: null })} />);
    expect(el.querySelector('.badge.bg-danger')).toBeNull();
    desmontar();
  });
});

describe('Carrito (página)', () => {
  beforeEach(() => localStorage.clear());
  it('muestra el mensaje de carrito vacío', () => {
    const { el, desmontar } = montar(<Carrito />);
    expect(el.textContent).toContain('carrito está vacío');
    desmontar();
  });
  it('permite aumentar, disminuir, quitar y calcula el total', () => {
    localStorage.setItem('gamezone.carrito', JSON.stringify([{ id: 1, nombre: 'Zelda', precio: 1000, stock: 3, cantidad: 1, imagen: '' }]));
    const { el, desmontar } = montar(<Carrito />);
    expect(el.querySelector('[data-testid=cant-1]').textContent).toBe('1');
    click(el.querySelector('[aria-label="Aumentar Zelda"]'));
    expect(el.querySelector('[data-testid=cant-1]').textContent).toBe('2');
    expect(el.querySelector('[data-testid=total]').textContent).toMatch(/2[.,]?000/);
    click(el.querySelector('[aria-label="Disminuir Zelda"]'));
    click(el.querySelector('[aria-label="Quitar Zelda"]'));
    expect(el.textContent).toContain('carrito está vacío');
    desmontar();
  });
  it('deshabilita "+" al llegar al stock máximo', () => {
    localStorage.setItem('gamezone.carrito', JSON.stringify([{ id: 1, nombre: 'Zelda', precio: 1000, stock: 1, cantidad: 1, imagen: '' }]));
    const { el, desmontar } = montar(<Carrito />);
    expect(el.querySelector('[aria-label="Aumentar Zelda"]').disabled).toBeTrue();
    desmontar();
  });
  it('vacía el carrito', () => {
    localStorage.setItem('gamezone.carrito', JSON.stringify([{ id: 1, nombre: 'Zelda', precio: 1000, stock: 3, cantidad: 1, imagen: '' }]));
    const { el, desmontar } = montar(<Carrito />);
    click([...el.querySelectorAll('button')].find((b) => b.textContent === 'Vaciar carrito'));
    expect(el.textContent).toContain('carrito está vacío');
    desmontar();
  });
});

describe('ProtectedRoute (restricciones por rol en el frontend)', () => {
  const app = (ruta) =>
    montar(
      <Routes>
        <Route path="/iniciar-sesion" element={<p>pantalla-login</p>} />
        <Route path="/" element={<p>pantalla-home</p>} />
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><p>pantalla-admin</p></ProtectedRoute>} />
      </Routes>,
      { ruta }
    );
  beforeEach(() => localStorage.clear());

  it('redirige al login si no hay sesión', () => {
    const { el, desmontar } = app('/admin');
    expect(el.textContent).toBe('pantalla-login');
    desmontar();
  });
  it('redirige al home si el rol no tiene permiso', () => {
    sesionStore.guardar({ token: 't', usuario: { rol: 'CLIENTE' } });
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ rol: 'CLIENTE' }));
    const { el, desmontar } = app('/admin');
    expect(el.textContent).toBe('pantalla-home');
    desmontar();
  });
  it('permite el acceso al rol autorizado', () => {
    sesionStore.guardar({ token: 't', usuario: { rol: 'ADMIN' } });
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ rol: 'ADMIN' }));
    const { el, desmontar } = app('/admin');
    expect(el.textContent).toBe('pantalla-admin');
    desmontar();
  });
  it('la sesión se mantiene al recargar (se restaura desde localStorage)', async () => {
    sesionStore.guardar({ token: 't', usuario: { rol: 'ADMIN', nombre: 'Ada' } });
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ rol: 'ADMIN', nombre: 'Ada' }));
    const { el, desmontar } = app('/admin');
    await esperar(10);
    expect(el.textContent).toBe('pantalla-admin');
    desmontar();
  });
});

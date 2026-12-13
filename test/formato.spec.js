import { formatoPrecio, precioFinal, enOferta, porcentajeDescuento, placeholderImagen, formatoFecha } from '../src/utils/formato.js';
import { producto } from './helpers.jsx';

describe('formato', () => {
  it('muestra "Gratis" cuando el precio es 0', () => {
    expect(formatoPrecio(0)).toBe('Gratis');
  });
  it('formatea precios con símbolo $', () => {
    expect(formatoPrecio(5999)).toMatch(/^\$5[.,]?999$/);
  });
  it('usa el precio de oferta cuando es menor', () => {
    expect(precioFinal(producto())).toBe(5999);
    expect(enOferta(producto())).toBeTrue();
    expect(porcentajeDescuento(producto({ precio: 1000, precioOferta: 750 }))).toBe(25);
  });
  it('ignora ofertas inválidas o ausentes', () => {
    expect(precioFinal(producto({ precioOferta: null }))).toBe(6999);
    expect(precioFinal(producto({ precioOferta: 9999 }))).toBe(6999);
    expect(enOferta(null)).toBeFalse();
    expect(precioFinal(null)).toBe(0);
    expect(porcentajeDescuento(producto({ precioOferta: null }))).toBe(0);
  });
  it('genera una imagen SVG de reemplazo', () => {
    expect(placeholderImagen('Zelda')).toContain('data:image/svg+xml');
    expect(placeholderImagen()).toContain('GameZone');
  });
  it('formatea fechas y devuelve vacío si no hay fecha', () => {
    expect(formatoFecha('')).toBe('');
    expect(formatoFecha('2026-12-10T10:00:00')).toContain('2026');
  });
});

export function formatoPrecio(valor) {
  const n = Number(valor) || 0;
  if (n === 0) return 'Gratis';
  return '$' + Math.round(n).toLocaleString('es-CL');
}

export function precioFinal(producto) {
  if (!producto) return 0;
  return producto.precioOferta != null && producto.precioOferta < producto.precio
    ? producto.precioOferta
    : producto.precio;
}

export function enOferta(producto) {
  return !!producto && producto.precioOferta != null && producto.precioOferta < producto.precio;
}

export function porcentajeDescuento(producto) {
  if (!enOferta(producto)) return 0;
  return Math.round((1 - producto.precioOferta / producto.precio) * 100);
}

export function formatoFecha(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('es-CL') + ' ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}

// Portada del producto: la URL guardada, o la portada incluida en /juegos/<código>.jpg
export function imagenProducto(p, w = 400, h = 300) {
  if (p?.imagen) return p.imagen;
  if (p?.codigo) return `/juegos/${p.codigo}.jpg`;
  return placeholderImagen(p?.nombre || '', w, h);
}

// Si la imagen no carga: primero la ilustración /juegos/<código>.svg y, si tampoco existe, el placeholder generado
export function alFallarImagen(e, p, w = 400, h = 300) {
  const img = e.currentTarget;
  const svg = p?.codigo ? `/juegos/${p.codigo}.svg` : null;
  if (svg && !img.src.endsWith(svg)) {
    img.src = svg;
    return;
  }
  img.onerror = null;
  img.src = placeholderImagen(p?.nombre || '', w, h);
}

// Imagen SVG generada (data URI) para productos sin imagen
export function placeholderImagen(texto = '', w = 400, h = 300, mostrarTexto = true) {
  const hue = Array.from(texto).reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const t = mostrarTexto ? (texto || 'GameZone').replace(/[<&>"]/g, '') : '';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},65%,35%)'/><stop offset='1' stop-color='hsl(${(hue + 60) % 360},70%,18%)'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><text x='50%' y='50%' fill='white' font-family='sans-serif' font-size='26' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>${t}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

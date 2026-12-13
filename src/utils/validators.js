// Reglas de negocio del cliente (Anexo 1): dominios de correo, RUN, contraseña, etc.
export const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

export function correoPermitido(correo) {
  const c = (correo || '').trim().toLowerCase();
  return DOMINIOS_PERMITIDOS.some((d) => c.endsWith(d)) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
}

export function validarCorreo(correo, { requerido = true } = {}) {
  const c = (correo || '').trim();
  if (!c) return requerido ? 'El correo es obligatorio.' : '';
  if (c.length > 100) return 'El correo admite un máximo de 100 caracteres.';
  if (!correoPermitido(c)) return 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  return '';
}

export function validarPassword(pass) {
  if (!pass) return 'La contraseña es obligatoria.';
  if (pass.length < 4 || pass.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres.';
  return '';
}

// RUN chileno sin puntos ni guion, ej: 19011022K (módulo 11)
export function validarRun(run) {
  const r = (run || '').trim().toUpperCase();
  if (!r) return 'El RUN es obligatorio.';
  if (!/^\d{6,8}[0-9K]$/.test(r)) return 'El RUN debe ir sin puntos ni guion (ej: 19011022K).';
  if (r.length < 7 || r.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres.';
  const cuerpo = r.slice(0, -1);
  const dv = r.slice(-1);
  let suma = 0;
  let mult = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * mult;
    mult = mult === 7 ? 2 : mult + 1;
  }
  const res = 11 - (suma % 11);
  const esperado = res === 11 ? '0' : res === 10 ? 'K' : String(res);
  return esperado === dv ? '' : 'El RUN ingresado no es válido (dígito verificador incorrecto).';
}

export function validarTexto(valor, { campo, requerido = true, max, plural = false }) {
  const v = (valor || '').trim();
  if (!v) return requerido ? (plural ? `${campo} son obligatorios.` : `${campo} es obligatorio.`) : '';
  if (max && v.length > max) return `${campo} ${plural ? 'admiten' : 'admite'} un máximo de ${max} caracteres.`;
  return '';
}

export function validarNumero(valor, { campo, requerido = true, min = 0, entero = false }) {
  if (valor === '' || valor === null || valor === undefined) return requerido ? `${campo} es obligatorio.` : '';
  const n = Number(valor);
  if (Number.isNaN(n)) return `${campo} debe ser un número.`;
  if (entero && !Number.isInteger(n)) return `${campo} debe ser un número entero.`;
  if (n < min) return `${campo} no puede ser menor a ${min}.`;
  return '';
}

export function hayErrores(errores) {
  return Object.values(errores).some(Boolean);
}

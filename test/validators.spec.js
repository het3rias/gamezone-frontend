import { correoPermitido, validarCorreo, validarPassword, validarRun, validarTexto, validarNumero, hayErrores } from '../src/utils/validators.js';

describe('validators', () => {
  describe('correo', () => {
    it('acepta dominios permitidos', () => {
      ['a@duoc.cl', 'a@profesor.duoc.cl', 'a@gmail.com'].forEach((c) => expect(correoPermitido(c)).toBeTrue());
    });
    it('rechaza dominios no permitidos o formato inválido', () => {
      ['a@hotmail.com', 'a@duoc.com', 'sin-arroba', ''].forEach((c) => expect(correoPermitido(c)).toBeFalse());
    });
    it('es obligatorio por defecto y opcional si se indica', () => {
      expect(validarCorreo('')).toContain('obligatorio');
      expect(validarCorreo('', { requerido: false })).toBe('');
    });
    it('limita a 100 caracteres', () => {
      expect(validarCorreo('a'.repeat(95) + '@duoc.cl')).toContain('100');
    });
    it('informa el dominio no permitido', () => {
      expect(validarCorreo('x@yahoo.com')).toContain('@duoc.cl');
      expect(validarCorreo('x@duoc.cl')).toBe('');
    });
  });

  describe('contraseña', () => {
    it('exige entre 4 y 10 caracteres', () => {
      expect(validarPassword('')).toContain('obligatoria');
      expect(validarPassword('abc')).toContain('entre 4 y 10');
      expect(validarPassword('12345678901')).toContain('entre 4 y 10');
      expect(validarPassword('1234')).toBe('');
      expect(validarPassword('1234567890')).toBe('');
    });
  });

  describe('RUN', () => {
    it('acepta un RUN válido con dígito verificador numérico y K', () => {
      expect(validarRun('12345670K')).toBe('');
      expect(validarRun('123456785')).toBe('');
      expect(validarRun('190110222')).toBe('');
    });
    it('rechaza dígito verificador incorrecto', () => {
      expect(validarRun('190110225')).toContain('dígito verificador');
    });
    it('rechaza formato con puntos o guion y longitud incorrecta', () => {
      expect(validarRun('19.011.022-K')).toContain('sin puntos ni guion');
      expect(validarRun('12345')).toContain('sin puntos');
      expect(validarRun('')).toContain('obligatorio');
    });
  });

  describe('texto y número', () => {
    it('valida requerido y máximo', () => {
      expect(validarTexto('', { campo: 'El nombre', max: 5 })).toContain('obligatorio');
      expect(validarTexto('abcdef', { campo: 'El nombre', max: 5 })).toContain('máximo de 5');
      expect(validarTexto('', { campo: 'X', requerido: false })).toBe('');
      expect(validarTexto('ok', { campo: 'X', max: 5 })).toBe('');
      expect(validarTexto('', { campo: 'Los apellidos', plural: true })).toBe('Los apellidos son obligatorios.');
    });
    it('valida mínimo, entero y requerido en números', () => {
      expect(validarNumero('', { campo: 'El stock' })).toContain('obligatorio');
      expect(validarNumero('', { campo: 'El stock', requerido: false })).toBe('');
      expect(validarNumero('abc', { campo: 'El stock' })).toContain('número');
      expect(validarNumero('-1', { campo: 'El stock', min: 0 })).toContain('menor a 0');
      expect(validarNumero('1.5', { campo: 'El stock', entero: true })).toContain('entero');
      expect(validarNumero('0', { campo: 'El precio', min: 0 })).toBe('');
    });
    it('hayErrores detecta algún mensaje', () => {
      expect(hayErrores({ a: '', b: '' })).toBeFalse();
      expect(hayErrores({ a: '', b: 'x' })).toBeTrue();
    });
  });
});

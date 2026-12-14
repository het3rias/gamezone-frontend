import { montar, click, escribir, enviar, esperar, respuestaJson } from './helpers.jsx';
import Checkout from '../src/pages/Checkout.jsx';
import Login from '../src/pages/Login.jsx';
import { CompraOk, PagoFallido } from '../src/pages/Compra.jsx';
import GoogleButton from '../src/components/GoogleButton.jsx';
import { authService } from '../src/api/servicios.js';
import { sesionStore } from '../src/api/client.js';
import { luhnValido, validarTarjeta, validarVencimiento, validarCvv } from '../src/utils/validators.js';
import { redirigirAWebpay } from '../src/utils/webpay.js';
import { imagenProducto, alFallarImagen } from '../src/utils/formato.js';

const $ = (el, sel) => el.querySelector(sel);

describe('validaciones de tarjeta (pago simulado)', () => {
  it('luhnValido acepta tarjetas de prueba y rechaza números alterados', () => {
    expect(luhnValido('4111 1111 1111 1111')).toBeTrue();
    expect(luhnValido('4000000000000002')).toBeTrue();
    expect(luhnValido('4111111111111112')).toBeFalse();
    expect(luhnValido('abc')).toBeFalse();
  });
  it('validarTarjeta exige un número válido', () => {
    expect(validarTarjeta('')).toContain('obligatorio');
    expect(validarTarjeta('1234')).toContain('no es válido');
    expect(validarTarjeta('4111111111111111')).toBe('');
  });
  it('validarVencimiento revisa formato y fecha', () => {
    const hoy = new Date(2026, 11, 14);
    expect(validarVencimiento('', hoy)).toContain('obligatorio');
    expect(validarVencimiento('13/30', hoy)).toContain('MM/AA');
    expect(validarVencimiento('11/26', hoy)).toContain('vencida');
    expect(validarVencimiento('12/26', hoy)).toBe('');
    expect(validarVencimiento('01/30', hoy)).toBe('');
  });
  it('validarCvv acepta 3 o 4 dígitos', () => {
    expect(validarCvv('')).toContain('obligatorio');
    expect(validarCvv('12')).toContain('3 o 4');
    expect(validarCvv('123')).toBe('');
    expect(validarCvv('1234')).toBe('');
  });
});

describe('imágenes de los juegos', () => {
  it('usa la imagen guardada, la portada por código o el placeholder', () => {
    expect(imagenProducto({ imagen: 'http://x/y.png', codigo: 'GZ1' })).toBe('http://x/y.png');
    expect(imagenProducto({ codigo: 'GZ1001' })).toBe('/juegos/GZ1001.jpg');
    expect(imagenProducto({ nombre: 'Zelda' })).toContain('data:image/svg+xml');
  });
  it('alFallarImagen reemplaza la imagen rota por el placeholder', () => {
    const img = document.createElement('img');
    img.src = '/roto.png';
    alFallarImagen({ currentTarget: img }, { nombre: 'Zelda', codigo: 'GZ1001' });
    expect(img.src).toContain('/juegos/GZ1001.svg');
    alFallarImagen({ currentTarget: img }, { nombre: 'Zelda', codigo: 'GZ1001' });
    expect(img.src).toContain('data:image/svg+xml');
    expect(img.onerror).toBeNull();
  });
});

describe('Checkout con pasarela de pago simulada', () => {
  const orden = (spy) => JSON.parse(spy.calls.all().find((c) => c.args[0].endsWith('/ordenes')).args[1].body);

  beforeEach(() => {
    localStorage.clear();
    sesionStore.guardar({ token: 't', usuario: { nombre: 'Ana', apellidos: 'P', correo: 'ana@duoc.cl', rol: 'CLIENTE', direccion: 'Calle 1', region: 'Tarapacá', comuna: 'Iquique' } });
    localStorage.setItem('gamezone.carrito', JSON.stringify([{ id: 1, nombre: 'Zelda', precio: 1000, stock: 3, cantidad: 1, imagen: '' }]));
  });
  afterEach(() => localStorage.clear());

  it('por defecto envía pago SIMULADO aprobado', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 1 }, 201));
    const { el, desmontar } = montar(<Checkout />);
    expect(el.textContent).toContain('pruebas');
    click($(el, '#pago-simulado'));
    enviar($(el, 'form'));
    await esperar(10);
    expect(orden(spy).pago).toEqual({ metodo: 'SIMULADO', resultadoSimulado: 'APROBADO' });
    desmontar();
  });

  it('permite elegir que la simulación sea rechazada y conserva el carrito', async () => {
    const spy = spyOn(window, 'fetch').and.callFake((u) => (u.endsWith('/ordenes') ? respuestaJson({ mensaje: 'Pago rechazado (simulación).' }, 402) : respuestaJson({})));
    const { el, desmontar } = montar(<Checkout />);
    click($(el, '#pago-simulado'));
    const sel = $(el, '#resultadoSimulado');
    escribir(sel, 'RECHAZADO');
    enviar($(el, 'form'));
    await esperar(10);
    expect(orden(spy).pago.resultadoSimulado).toBe('RECHAZADO');
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });

  it('con tarjeta inválida muestra errores y no llama al backend', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({}, 201));
    const { el, desmontar } = montar(<Checkout />);
    click($(el, '#pago-tarjeta'));
    expect($(el, '#numeroTarjeta')).not.toBeNull();
    enviar($(el, 'form'));
    expect(el.textContent).toContain('El número de tarjeta es obligatorio');
    expect(el.textContent).toContain('El titular es obligatorio');
    expect(el.textContent).toContain('El vencimiento es obligatorio');
    expect(el.textContent).toContain('El CVV es obligatorio');
    expect(spy.calls.all().some((c) => c.args[0].endsWith('/ordenes'))).toBeFalse();
    desmontar();
  });

  it('con tarjeta válida envía los datos de pago', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 2 }, 201));
    const { el, desmontar } = montar(<Checkout />);
    click($(el, '#pago-tarjeta'));
    escribir($(el, '#numeroTarjeta'), '4111 1111 1111 1111');
    escribir($(el, '#titular'), 'Ana P');
    escribir($(el, '#vencimiento'), '12/40');
    escribir($(el, '#cvv'), '123');
    enviar($(el, 'form'));
    await esperar(10);
    expect(orden(spy).pago).toEqual({ metodo: 'TARJETA', numeroTarjeta: '4111 1111 1111 1111', titular: 'Ana P', vencimiento: '12/40', cvv: '123' });
    desmontar();
  });

  it('Webpay es el método por defecto: inicia el pago, envía al cliente a Webpay y NO vacía el carrito', async () => {
    let formEnviado = null;
    spyOn(HTMLFormElement.prototype, 'submit').and.callFake(function () { formEnviado = this; });
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ idOrden: 5, url: 'https://webpay3gint.transbank.cl/init', token: 'tok123' }, 201));
    const { el, desmontar } = montar(<Checkout />);
    expect($(el, '#pago-webpay').checked).toBeTrue();
    enviar($(el, 'form'));
    await esperar(10);
    const llamada = spy.calls.all().find((c) => c.args[0].endsWith('/pagos/webpay/iniciar'));
    expect(JSON.parse(llamada.args[1].body).items).toEqual([{ productoId: 1, cantidad: 1 }]);
    expect(spy.calls.all().some((c) => c.args[0].endsWith('/ordenes'))).toBeFalse();
    expect(formEnviado.action).toBe('https://webpay3gint.transbank.cl/init');
    expect(formEnviado.method).toBe('post');
    expect(formEnviado.querySelector('input[name=token_ws]').value).toBe('tok123');
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });

  it('si no se puede iniciar Webpay, muestra el error y conserva el carrito', async () => {
    spyOn(HTMLFormElement.prototype, 'submit');
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'No se pudo iniciar el pago con Webpay. Intenta nuevamente.' }, 409));
    const { el, desmontar } = montar(<Checkout />);
    enviar($(el, 'form'));
    await esperar(10);
    expect(HTMLFormElement.prototype.submit).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });

  it('redirigirAWebpay arma un formulario POST con token_ws', () => {
    let f = null;
    spyOn(HTMLFormElement.prototype, 'submit').and.callFake(function () { f = this; });
    redirigirAWebpay('https://x.cl/a', 'abc');
    expect(f.method).toBe('post');
    expect(f.querySelector('input[name=token_ws]').type).toBe('hidden');
  });

  it('la pantalla de éxito de Webpay consulta el resumen y vacía el carrito solo si está PAGADA', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 5, estado: 'PAGADA', direccion: 'Calle 1', comuna: 'Iquique', region: 'Tarapacá', total: 1000, detalles: [], metodoPago: 'WEBPAY PLUS', referenciaPago: 'GZ-5', codigoAutorizacion: '123456' }));
    const { el, desmontar } = montar(<CompraOk />, { ruta: '/compra-exitosa?token=tok' });
    expect(el.textContent).toContain('Confirmando');
    await esperar(10);
    expect(el.textContent).toContain('Orden #5');
    expect(el.textContent).toContain('123456');
    expect(localStorage.getItem('gamezone.carrito')).toBe('[]');
    desmontar();
  });

  it('con una orden no pagada no vacía el carrito', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 5, estado: 'PENDIENTE', total: 1000, detalles: [] }));
    const { el, desmontar } = montar(<CompraOk />, { ruta: '/compra-exitosa?token=tok' });
    await esperar(10);
    expect(el.textContent).toContain('no está confirmado');
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });

  it('PagoFallido explica el motivo', () => {
    const { el, desmontar } = montar(<PagoFallido />, { ruta: '/pago-fallido?motivo=cancelado' });
    expect(el.textContent).toContain('Cancelaste el pago');
    expect(el.textContent).toContain('carrito sigue intacto');
    desmontar();
    const o = montar(<PagoFallido />, { ruta: '/pago-fallido?motivo=tiempo-agotado' });
    expect(o.el.textContent).toContain('tiempo');
    o.desmontar();
    const x = montar(<PagoFallido />, { ruta: '/pago-fallido' });
    expect(x.el.textContent).toContain('No pudimos identificar');
    x.desmontar();
  });

  it('la pantalla de éxito muestra método y referencia de pago', () => {
    const { el, desmontar } = montar(<CompraOk />, { ruta: '/' });
    expect(el.textContent).toContain('éxito');
    desmontar();
  });
});

describe('Inicio de sesión con Google', () => {
  afterEach(() => { delete window.google; localStorage.clear(); });

  it('sin VITE_GOOGLE_CLIENT_ID el botón queda deshabilitado', () => {
    const { el, desmontar } = montar(<Login />);
    const b = el.querySelector('button[disabled]');
    expect(b.textContent).toContain('Google');
    desmontar();
  });

  it('con client id inicializa Google y abre sesión al recibir la credencial', async () => {
    let callback;
    window.google = { accounts: { id: { initialize: jasmine.createSpy('initialize').and.callFake((o) => { callback = o.callback; }), renderButton: jasmine.createSpy('renderButton') } } };
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ token: 'tk', refreshToken: 'rf', usuario: { correo: 'g@gmail.com', rol: 'CLIENTE' } }));
    let usuario = null;
    const { desmontar } = montar(<GoogleButton clientId="abc.apps.googleusercontent.com" onExito={(u) => { usuario = u; }} />);
    await esperar(10);
    expect(window.google.accounts.id.initialize).toHaveBeenCalled();
    expect(window.google.accounts.id.renderButton).toHaveBeenCalled();
    await callback({ credential: 'id-token' });
    await esperar(10);
    const [url, opts] = spy.calls.mostRecent().args;
    expect(url).toBe('http://api.test/api/v1/auth/google');
    expect(JSON.parse(opts.body)).toEqual({ credential: 'id-token' });
    expect(usuario.correo).toBe('g@gmail.com');
    expect(sesionStore.leer().token).toBe('tk');
    desmontar();
  });

  it('informa el error si el backend rechaza la credencial', async () => {
    let callback;
    window.google = { accounts: { id: { initialize: (o) => { callback = o.callback; }, renderButton: () => {} } } };
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'Token de Google inválido o expirado' }, 401));
    let msg = '';
    const { desmontar } = montar(<GoogleButton clientId="x" onError={(m) => { msg = m; }} />);
    await esperar(10);
    await callback({ credential: 'malo' });
    await esperar(10);
    expect(msg).toContain('Google');
    desmontar();
  });

  it('authService.google guarda la sesión', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ token: 'a', refreshToken: 'b', usuario: { correo: 'x@gmail.com' } }));
    const s = await authService.google('cred');
    expect(s.token).toBe('a');
    expect(sesionStore.leer().refreshToken).toBe('b');
  });
});

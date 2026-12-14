// Webpay Plus exige enviar al cliente con un formulario POST que lleve el token en un campo oculto "token_ws".
export function redirigirAWebpay(url, token) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;
  const campo = document.createElement('input');
  campo.type = 'hidden';
  campo.name = 'token_ws';
  campo.value = token;
  form.appendChild(campo);
  document.body.appendChild(form);
  form.submit();
}

export const MOTIVOS_PAGO_FALLIDO = {
  cancelado: 'Cancelaste el pago en Webpay. No se realizó ningún cobro.',
  'tiempo-agotado': 'Se agotó el tiempo para pagar. No se realizó ningún cobro.',
  rechazado: 'El pago fue rechazado por el banco o por Webpay. No se realizó ningún cobro.',
  error: 'Ocurrió un error al confirmar el pago con Webpay. No se realizó ningún cobro.',
  invalido: 'No pudimos identificar el pago. Si te cobraron, contáctanos.',
};

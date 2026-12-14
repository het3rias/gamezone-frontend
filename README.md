# GameZone – Frontend (React)

Tienda online de videojuegos. DSY1104 – Evaluación Final Transversal.

## Requisitos
Node 18+ y el backend en `http://localhost:8080` (ver GameZone-Backend).

## Ejecutar
```bash
npm install
npm run dev          # http://localhost:5173
```
Otra URL de API: `VITE_API_URL=http://host:8080/api/v1 npm run dev`.

## Pago con Webpay Plus
El checkout usa Webpay Plus por defecto (ambiente de pruebas de Transbank): llama a `POST /pagos/webpay/iniciar`, envía al cliente a Webpay con un formulario POST (`token_ws`) y al volver muestra `/compra-exitosa?token=` o `/pago-fallido?motivo=`. El carrito se vacía solo cuando el pago está confirmado. Entra siempre por `http://localhost:5173` (no `127.0.0.1`) para que la sesión se mantenga al volver de Webpay. También quedan el pago simulado y la tarjeta simulada.

## Inicio de sesión con Google (opcional)
1. En Google Cloud Console › APIs y servicios › Credenciales, crea un **ID de cliente OAuth** de tipo *Aplicación web* con el origen autorizado `http://localhost:5173`.
2. Inicia el frontend con `VITE_GOOGLE_CLIENT_ID=<tu-id>.apps.googleusercontent.com npm run dev` (o ponlo en un archivo `.env`).
3. Inicia el backend con la misma variable `GOOGLE_CLIENT_ID`. Sin ella el botón aparece deshabilitado.

## Pago (simulado)
El checkout ofrece *pago simulado* (aprobado o rechazado) y *tarjeta simulada* (Luhn, vencimiento, CVV). Tarjetas de prueba: `4111 1111 1111 1111` (aprobada) y `4000 0000 0000 0002` (rechazada). No hay cobro real.

## Imágenes
Las portadas originales de los 20 juegos están en `public/juegos/<código>.svg`. En el panel de administración se puede indicar otra URL de imagen por producto.

## Pruebas (Jasmine + Karma, requiere Chrome)
```bash
npm test             # 112 pruebas; informe de cobertura en coverage/html
```

## Cuentas de prueba (clave `1234`)
admin@duoc.cl (ADMIN) · vendedor@duoc.cl (VENDEDOR) · cliente@gmail.com (CLIENTE)

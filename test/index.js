// Punto de entrada de Karma: carga todas las pruebas *.spec.js(x)
const contexto = import.meta.webpackContext('./', { recursive: true, regExp: /\.spec\.jsx?$/ });
contexto.keys().forEach(contexto);

// Importa todo el código fuente (excepto main.jsx) para que la cobertura incluya archivos sin pruebas.
const fuentes = import.meta.webpackContext('../src', { recursive: true, regExp: /^(?!.*main\.jsx$).*\.jsx?$/ });
fuentes.keys().forEach(fuentes);

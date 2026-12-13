export default function Nosotros() {
  return (
    <main className="container my-4">
      <h1 className="h2">Nosotros</h1>
      <section className="row g-4 mt-1">
        <div className="col-md-6">
          <h2 className="h4">¿Quiénes somos?</h2>
          <p>GameZone es una tienda en línea de videojuegos nacida de la pasión por jugar. Ofrecemos un catálogo variado de géneros, precios competitivos y una experiencia de compra simple y segura.</p>
          <h2 className="h4">Misión</h2>
          <p>Acercar los mejores videojuegos a todos los jugadores, con atención cercana y precios justos.</p>
          <h2 className="h4">Visión</h2>
          <p>Ser la tienda de videojuegos de referencia de la comunidad gamer en Chile.</p>
        </div>
        <div className="col-md-6">
          <h2 className="h4">Desarrollo</h2>
          <p>Este sitio fue desarrollado como proyecto de la asignatura DSY1104 – Desarrollo Fullstack II (Duoc UC), con React y Bootstrap en el frontend, y Spring Boot con base de datos relacional en el backend.</p>
          <ul>
            <li>Frontend: React, React Router, Bootstrap</li>
            <li>Backend: Spring Boot, Spring Security, JWT</li>
            <li>Pruebas: Jasmine y Karma</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

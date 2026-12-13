import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-5">
      <div className="container">
        <div className="row gy-3">
          <div className="col-md-4">
            <h5><i className="bi bi-controller me-2" />GameZone</h5>
            <p className="small mb-0">Tu tienda de videojuegos en línea. Los mejores títulos al mejor precio.</p>
          </div>
          <div className="col-md-4">
            <h6>Navegación</h6>
            <ul className="list-unstyled small mb-0">
              <li><Link className="text-light" to="/productos">Productos</Link></li>
              <li><Link className="text-light" to="/ofertas">Ofertas</Link></li>
              <li><Link className="text-light" to="/blog">Blog</Link></li>
              <li><Link className="text-light" to="/contacto">Contacto</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h6>Contacto</h6>
            <p className="small mb-0">contacto@gamezone.cl<br />Santiago, Chile</p>
          </div>
        </div>
        <hr />
        <p className="small text-center mb-0">© 2026 GameZone · Proyecto académico DSY1104 – Desarrollo Fullstack II</p>
      </div>
    </footer>
  );
}

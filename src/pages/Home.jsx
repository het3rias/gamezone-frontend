import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { productosService } from '../api/servicios.js';
import useCarga from '../utils/useCarga.js';
import { placeholderImagen, enOferta } from '../utils/formato.js';

export default function Home() {
  const { datos, cargando, error } = useCarga(() => productosService.listar(), []);
  const productos = datos || [];
  const destacados = productos.slice(0, 8);
  const ofertas = productos.filter(enOferta).slice(0, 4);

  const slides = [
    { t: 'Nuevos lanzamientos', d: 'Descubre los últimos juegos disponibles en nuestra tienda.' },
    { t: 'Ofertas especiales', d: 'Aprovecha nuestros descuentos exclusivos.' },
    { t: 'Los más vendidos', d: 'Explora los títulos más populares entre nuestros clientes.' },
  ];

  return (
    <>
      <div id="carouselHome" className="carousel slide" data-bs-ride="carousel">
        <div className="carousel-indicators">
          {slides.map((s, i) => (
            <button key={s.t} type="button" data-bs-target="#carouselHome" data-bs-slide-to={i} className={i === 0 ? 'active' : ''} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
        <div className="carousel-inner">
          {slides.map((s, i) => (
            <div key={s.t} className={`carousel-item ${i === 0 ? 'active' : ''}`}>
              <img src={placeholderImagen(s.t, 1200, 420, false)} className="d-block w-100 banner" alt={s.t} />
              <div className="carousel-caption">
                <h2>{s.t}</h2>
                <p>{s.d}</p>
                <Link to="/productos" className="btn btn-primary">Ver juegos</Link>
              </div>
            </div>
          ))}
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#carouselHome" data-bs-slide="prev">
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Anterior</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#carouselHome" data-bs-slide="next">
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Siguiente</span>
        </button>
      </div>

      <main className="container my-4">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {cargando && <p>Cargando juegos…</p>}
        <section aria-labelledby="titulo-destacados">
          <h2 id="titulo-destacados" className="mb-3">Juegos destacados</h2>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
            {destacados.map((p) => (
              <div className="col" key={p.id}><ProductCard producto={p} /></div>
            ))}
          </div>
          <div className="text-center mt-3"><Link to="/productos" className="btn btn-outline-primary">Ver todos los productos</Link></div>
        </section>
        {ofertas.length > 0 && (
          <section className="mt-5" aria-labelledby="titulo-ofertas">
            <h2 id="titulo-ofertas" className="mb-3">Ofertas del momento</h2>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
              {ofertas.map((p) => (
                <div className="col" key={p.id}><ProductCard producto={p} /></div>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

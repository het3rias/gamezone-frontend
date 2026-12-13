import { Link, useParams } from 'react-router-dom';
import { articulos } from '../data/blog.js';
import { placeholderImagen } from '../utils/formato.js';

export function Blog() {
  return (
    <main className="container my-4">
      <h1 className="h2 mb-3">Blog</h1>
      <div className="row row-cols-1 row-cols-md-3 g-3">
        {articulos.map((a) => (
          <div className="col" key={a.id}>
            <article className="card h-100">
              <img src={placeholderImagen(a.titulo, 400, 220)} className="card-img-top" alt={a.titulo} />
              <div className="card-body">
                <h2 className="h5 card-title">{a.titulo}</h2>
                <p className="card-text">{a.resumen}</p>
                <Link to={`/blog/${a.id}`} className="btn btn-primary">Leer más</Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </main>
  );
}

export function BlogDetalle() {
  const { id } = useParams();
  const a = articulos.find((x) => String(x.id) === id);
  if (!a) return <main className="container my-4"><div className="alert alert-warning">Artículo no encontrado.</div></main>;
  return (
    <main className="container my-4">
      <Link to="/blog">← Volver al blog</Link>
      <article className="mt-3">
        <h1 className="h2">{a.titulo}</h1>
        <p className="text-muted">{new Date(a.fecha).toLocaleDateString('es-CL')}</p>
        <img src={placeholderImagen(a.titulo, 900, 350)} className="img-fluid rounded mb-3" alt={a.titulo} />
        {a.contenido.split('\n\n').map((par, i) => (<p key={i}>{par}</p>))}
      </article>
    </main>
  );
}

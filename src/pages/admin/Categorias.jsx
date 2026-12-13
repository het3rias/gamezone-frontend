import { useState } from 'react';
import { categoriasService } from '../../api/servicios.js';
import useCarga from '../../utils/useCarga.js';
import FormField, { claseInput } from '../../components/FormField.jsx';
import { validarTexto } from '../../utils/validators.js';

export default function CategoriasAdmin() {
  const { datos, cargando, error, recargar } = useCarga(() => categoriasService.listar(), []);
  const [editando, setEditando] = useState(null); // {id?, nombre}
  const [tocado, setTocado] = useState(false);
  const [msg, setMsg] = useState('');
  const errorNombre = editando ? validarTexto(editando.nombre, { campo: 'El nombre', max: 50 }) : '';

  const guardar = async (e) => {
    e.preventDefault();
    setTocado(true);
    if (errorNombre) return;
    try {
      if (editando.id) await categoriasService.actualizar(editando.id, { nombre: editando.nombre.trim() });
      else await categoriasService.crear({ nombre: editando.nombre.trim() });
      setEditando(null);
      setTocado(false);
      setMsg('Categoría guardada.');
      recargar();
    } catch (ex) {
      setMsg(ex.message);
    }
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      await categoriasService.eliminar(c.id);
      setMsg('Categoría eliminada.');
      recargar();
    } catch (ex) {
      setMsg(ex.message);
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Categorías</h1>
        <button className="btn btn-primary" onClick={() => { setEditando({ nombre: '' }); setTocado(false); }}><i className="bi bi-plus-lg" /> Nueva categoría</button>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      {editando && (
        <form onSubmit={guardar} noValidate className="card card-body mb-3" style={{ maxWidth: 480 }}>
          <FormField id="nombre-cat" label="Nombre" required error={tocado && errorNombre}>
            <input id="nombre-cat" className={claseInput(tocado && errorNombre, tocado)} value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} />
          </FormField>
          <div><button className="btn btn-primary me-2" type="submit">Guardar</button><button type="button" className="btn btn-outline-secondary" onClick={() => setEditando(null)}>Cancelar</button></div>
        </form>
      )}
      {cargando && <p>Cargando…</p>}
      <table className="table table-striped">
        <thead><tr><th>ID</th><th>Nombre</th><th /></tr></thead>
        <tbody>
          {(datos || []).map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td><td>{c.nombre}</td>
              <td className="text-end">
                <button className="btn btn-sm btn-outline-primary me-1" onClick={() => { setEditando(c); setTocado(false); }}>Editar</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(c)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usuariosService } from '../../api/servicios.js';
import useCarga from '../../utils/useCarga.js';
import UsuarioForm from '../../components/UsuarioForm.jsx';

export function UsuariosAdmin() {
  const { datos, cargando, error, recargar } = useCarga(() => usuariosService.listar(), []);
  const [msg, setMsg] = useState('');
  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.nombre} ${u.apellidos}?`)) return;
    try {
      await usuariosService.eliminar(u.id);
      setMsg('Usuario eliminado.');
      recargar();
    } catch (e) {
      setMsg(e.message);
    }
  };
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary"><i className="bi bi-plus-lg" /> Nuevo usuario</Link>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      {cargando && <p>Cargando…</p>}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Comuna</th><th /></tr></thead>
          <tbody>
            {(datos || []).map((u) => (
              <tr key={u.id}>
                <td>{u.run}</td><td>{u.nombre} {u.apellidos}</td><td>{u.correo}</td>
                <td><span className="badge text-bg-secondary">{u.rol}</span></td><td>{u.comuna}</td>
                <td className="text-end">
                  <Link className="btn btn-sm btn-outline-primary me-1" to={`/admin/usuarios/${u.id}/editar`}>Editar</Link>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(u)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function UsuarioAdminForm() {
  const { id } = useParams();
  const editar = !!id;
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const existente = useCarga(() => (editar ? usuariosService.obtener(id) : Promise.resolve(null)), [id]);
  if (existente.cargando) return <p>Cargando…</p>;

  const guardar = async (datos) => {
    setError('');
    try {
      const body = { ...datos };
      if (editar && !body.password) delete body.password;
      if (editar) await usuariosService.actualizar(id, body);
      else await usuariosService.crear(body);
      navigate('/admin/usuarios');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h1 className="h2 mb-3">{editar ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div style={{ maxWidth: 760 }}>
        <UsuarioForm mostrarRol editar={editar} inicial={existente.datos ? { ...existente.datos, password: '', fechaNacimiento: existente.datos.fechaNacimiento || '' } : undefined} onSubmit={guardar} />
      </div>
    </>
  );
}

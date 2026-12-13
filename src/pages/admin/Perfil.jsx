import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { authService } from '../../api/servicios.js';
import UsuarioForm from '../../components/UsuarioForm.jsx';

export default function Perfil() {
  const { usuario, actualizarUsuario } = useAuth();
  const [msg, setMsg] = useState({ ok: '', error: '' });
  const guardar = async (datos) => {
    setMsg({ ok: '', error: '' });
    try {
      const { run, correo, rol, ...editable } = datos;
      const nuevo = await authService.actualizarPerfil(editable);
      actualizarUsuario(nuevo);
      setMsg({ ok: 'Perfil actualizado.', error: '' });
    } catch (e) {
      setMsg({ ok: '', error: e.message });
    }
  };
  return (
    <>
      <h1 className="h2 mb-3">Mi perfil</h1>
      {msg.ok && <div className="alert alert-success" role="status">{msg.ok}</div>}
      {msg.error && <div className="alert alert-danger" role="alert">{msg.error}</div>}
      <div style={{ maxWidth: 760 }}>
        <UsuarioForm editar bloquearCorreo inicial={{ ...usuario, password: '', fechaNacimiento: usuario?.fechaNacimiento || '' }} onSubmit={guardar} />
      </div>
    </>
  );
}

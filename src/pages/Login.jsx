import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField, { claseInput } from '../components/FormField.jsx';
import GoogleButton from '../components/GoogleButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validarCorreo, validarPassword, hayErrores } from '../utils/validators.js';

export function validarLogin(v) {
  return { correo: validarCorreo(v.correo), password: validarPassword(v.password) };
}

export default function Login() {
  const [v, setV] = useState({ correo: '', password: '' });
  const [tocado, setTocado] = useState({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const errores = validarLogin(v);

  const irADestino = (usuario) => {
    const destino = location.state?.desde || (usuario.rol === 'ADMIN' || usuario.rol === 'VENDEDOR' ? '/admin' : '/');
    navigate(destino, { replace: true });
  };

  const enviar = async (e) => {
    e.preventDefault();
    setTocado({ correo: true, password: true });
    setError('');
    if (hayErrores(errores)) return;
    setEnviando(true);
    try {
      const usuario = await login(v.correo.trim(), v.password);
      irADestino(usuario);
    } catch (err) {
      setError(err.status === 401 || err.status === 403 ? 'Correo o contraseña incorrectos.' : err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container my-5" style={{ maxWidth: 440 }}>
      <div className="text-center mb-3"><i className="bi bi-controller display-4" /><h1 className="h3">GameZone</h1></div>
      <h2 className="h4">Iniciar sesión</h2>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={enviar} noValidate>
        <FormField id="correo" label="Correo" required error={tocado.correo && errores.correo}>
          <input id="correo" type="email" className={claseInput(tocado.correo && errores.correo, tocado.correo)} value={v.correo}
            onChange={(e) => setV({ ...v, correo: e.target.value })} onBlur={() => setTocado({ ...tocado, correo: true })} autoComplete="username" />
        </FormField>
        <FormField id="password" label="Contraseña" required error={tocado.password && errores.password}>
          <input id="password" type="password" className={claseInput(tocado.password && errores.password, tocado.password)} value={v.password}
            onChange={(e) => setV({ ...v, password: e.target.value })} onBlur={() => setTocado({ ...tocado, password: true })} autoComplete="current-password" />
        </FormField>
        <button className="btn btn-primary w-100" type="submit" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <div className="d-flex align-items-center my-3"><hr className="flex-grow-1" /><span className="mx-2 text-muted small">o</span><hr className="flex-grow-1" /></div>
      <GoogleButton onExito={irADestino} onError={setError} />
      <p className="mt-3 text-center">¿No tienes cuenta? <Link to="/crear-cuenta">Crear cuenta</Link></p>
    </main>
  );
}

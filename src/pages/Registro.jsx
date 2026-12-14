import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UsuarioForm from '../components/UsuarioForm.jsx';
import GoogleButton from '../components/GoogleButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Registro() {
  const { registro } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (datos) => {
    setError('');
    setEnviando(true);
    try {
      const { rol, ...resto } = datos; // el rol siempre lo asigna el backend (CLIENTE)
      await registro(resto);
      navigate('/');
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container my-4" style={{ maxWidth: 760 }}>
      <h1 className="h2">Crear cuenta</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="mb-3"><GoogleButton onExito={() => navigate('/')} onError={setError} /><p className="text-center text-muted small mt-2 mb-0">o completa el formulario</p></div>
      <UsuarioForm onSubmit={enviar} enviando={enviando} textoBoton="Registrarme" />
      <p className="mt-3">¿Ya tienes cuenta? <Link to="/iniciar-sesion">Inicia sesión</Link></p>
    </main>
  );
}

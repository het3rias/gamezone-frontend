import { useState } from 'react';
import FormField, { claseInput } from '../components/FormField.jsx';
import { contactoService } from '../api/servicios.js';
import { validarCorreo, validarTexto, hayErrores } from '../utils/validators.js';

export function validarContacto(v) {
  return {
    nombre: validarTexto(v.nombre, { campo: 'El nombre', max: 100 }),
    correo: validarCorreo(v.correo),
    comentario: validarTexto(v.comentario, { campo: 'El comentario', max: 500 }),
  };
}

export default function Contacto() {
  const [v, setV] = useState({ nombre: '', correo: '', comentario: '' });
  const [tocado, setTocado] = useState({});
  const [estado, setEstado] = useState({ ok: false, error: '' });
  const errores = validarContacto(v);

  const cambiar = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const blur = (e) => setTocado({ ...tocado, [e.target.name]: true });

  const enviar = async (e) => {
    e.preventDefault();
    setTocado({ nombre: true, correo: true, comentario: true });
    setEstado({ ok: false, error: '' });
    if (hayErrores(errores)) return;
    try {
      await contactoService.enviar(v);
      setEstado({ ok: true, error: '' });
      setV({ nombre: '', correo: '', comentario: '' });
      setTocado({});
    } catch (err) {
      setEstado({ ok: false, error: err.message });
    }
  };

  return (
    <main className="container my-4" style={{ maxWidth: 640 }}>
      <h1 className="h2">Contacto</h1>
      <p>¿Tienes dudas o sugerencias? Escríbenos.</p>
      {estado.ok && <div className="alert alert-success" role="status">¡Mensaje enviado! Te responderemos pronto.</div>}
      {estado.error && <div className="alert alert-danger" role="alert">{estado.error}</div>}
      <form onSubmit={enviar} noValidate>
        <FormField id="nombre" label="Nombre" required error={tocado.nombre && errores.nombre}>
          <input id="nombre" name="nombre" className={claseInput(tocado.nombre && errores.nombre, tocado.nombre)} value={v.nombre} onChange={cambiar} onBlur={blur} autoComplete="name" />
        </FormField>
        <FormField id="correo" label="Correo" required hint="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com" error={tocado.correo && errores.correo}>
          <input id="correo" name="correo" type="email" className={claseInput(tocado.correo && errores.correo, tocado.correo)} value={v.correo} onChange={cambiar} onBlur={blur} autoComplete="email" />
        </FormField>
        <FormField id="comentario" label="Comentario" required hint={`${v.comentario.length}/500 caracteres`} error={tocado.comentario && errores.comentario}>
          <textarea id="comentario" name="comentario" rows="5" className={claseInput(tocado.comentario && errores.comentario, tocado.comentario)} value={v.comentario} onChange={cambiar} onBlur={blur} />
        </FormField>
        <button className="btn btn-primary" type="submit">Enviar</button>
      </form>
    </main>
  );
}

import { useState } from 'react';
import FormField, { claseInput } from './FormField.jsx';
import { regiones, comunas } from '../data/zonas.js';
import { validarCorreo, validarPassword, validarRun, validarTexto, hayErrores } from '../utils/validators.js';

export function validarUsuario(v, { editar = false } = {}) {
  return {
    run: editar ? '' : validarRun(v.run),
    nombre: validarTexto(v.nombre, { campo: 'El nombre', max: 50 }),
    apellidos: validarTexto(v.apellidos, { campo: 'Los apellidos', max: 100, plural: true }),
    correo: validarCorreo(v.correo),
    password: editar && !v.password ? '' : validarPassword(v.password),
    direccion: validarTexto(v.direccion, { campo: 'La dirección', max: 300 }),
    region: v.region ? '' : 'Selecciona una región.',
    comuna: v.comuna ? '' : 'Selecciona una comuna.',
  };
}

export const usuarioVacio = {
  run: '', nombre: '', apellidos: '', correo: '', password: '', fechaNacimiento: '',
  rol: 'CLIENTE', region: '', comuna: '', direccion: '',
};

// Formulario compartido: registro de clientes (tienda) y mantenedor de usuarios (admin).
export default function UsuarioForm({ inicial = usuarioVacio, mostrarRol = false, editar = false, bloquearCorreo = false, onSubmit, enviando, textoBoton = 'Guardar' }) {
  const [v, setV] = useState({ ...usuarioVacio, ...inicial });
  const [tocado, setTocado] = useState({});
  const errores = validarUsuario(v, { editar });

  const cambiar = (e) => {
    const { name, value } = e.target;
    setV((prev) => ({ ...prev, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }));
  };
  const blur = (e) => setTocado((t) => ({ ...t, [e.target.name]: true }));
  const err = (n) => tocado[n] && errores[n];
  const cls = (n) => claseInput(err(n), tocado[n]);

  const regionSel = regiones.find((r) => r.nombre === v.region);
  const comunasRegion = regionSel ? comunas.filter((c) => c.id_region === regionSel.id) : [];

  const enviar = (e) => {
    e.preventDefault();
    setTocado(Object.fromEntries(Object.keys(errores).map((k) => [k, true])));
    if (hayErrores(errores)) return;
    onSubmit({ ...v, fechaNacimiento: v.fechaNacimiento || null });
  };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="row">
        <div className="col-md-6">
          <FormField id="run" label="RUN" required hint="Sin puntos ni guion, ej: 19011022K" error={err('run')}>
            <input id="run" name="run" className={cls('run')} value={v.run} onChange={cambiar} onBlur={blur} maxLength={9} disabled={editar} />
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="correo" label="Correo" required hint="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com" error={err('correo')}>
            <input id="correo" name="correo" type="email" className={cls('correo')} value={v.correo} onChange={cambiar} onBlur={blur} autoComplete="email" disabled={bloquearCorreo} />
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="nombre" label="Nombre" required error={err('nombre')}>
            <input id="nombre" name="nombre" className={cls('nombre')} value={v.nombre} onChange={cambiar} onBlur={blur} autoComplete="given-name" />
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="apellidos" label="Apellidos" required error={err('apellidos')}>
            <input id="apellidos" name="apellidos" className={cls('apellidos')} value={v.apellidos} onChange={cambiar} onBlur={blur} autoComplete="family-name" />
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="password" label="Contraseña" required={!editar} hint={editar ? 'Déjala vacía para no cambiarla (4 a 10 caracteres)' : 'Entre 4 y 10 caracteres'} error={err('password')}>
            <input id="password" name="password" type="password" className={cls('password')} value={v.password} onChange={cambiar} onBlur={blur} autoComplete="new-password" />
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="fechaNacimiento" label="Fecha de nacimiento" hint="Opcional">
            <input id="fechaNacimiento" name="fechaNacimiento" type="date" className="form-control" value={v.fechaNacimiento || ''} onChange={cambiar} />
          </FormField>
        </div>
        {mostrarRol && (
          <div className="col-md-6">
            <FormField id="rol" label="Tipo de usuario" required>
              <select id="rol" name="rol" className="form-select" value={v.rol} onChange={cambiar}>
                <option value="ADMIN">Administrador</option>
                <option value="CLIENTE">Cliente</option>
                <option value="VENDEDOR">Vendedor</option>
              </select>
            </FormField>
          </div>
        )}
        <div className="col-md-6">
          <FormField id="region" label="Región" required error={err('region')}>
            <select id="region" name="region" className={claseInput(err('region'), tocado.region).replace('form-control', 'form-select')} value={v.region} onChange={cambiar} onBlur={blur}>
              <option value="">Selecciona una región</option>
              {regiones.map((r) => (<option key={r.id} value={r.nombre}>{r.nombre}</option>))}
            </select>
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField id="comuna" label="Comuna" required error={err('comuna')}>
            <select id="comuna" name="comuna" className={claseInput(err('comuna'), tocado.comuna).replace('form-control', 'form-select')} value={v.comuna} onChange={cambiar} onBlur={blur} disabled={!regionSel}>
              <option value="">Selecciona una comuna</option>
              {comunasRegion.map((c) => (<option key={c.id} value={c.nombre}>{c.nombre}</option>))}
            </select>
          </FormField>
        </div>
        <div className="col-12">
          <FormField id="direccion" label="Dirección" required error={err('direccion')}>
            <input id="direccion" name="direccion" className={cls('direccion')} value={v.direccion} onChange={cambiar} onBlur={blur} autoComplete="street-address" />
          </FormField>
        </div>
      </div>
      <button className="btn btn-primary" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : textoBoton}</button>
    </form>
  );
}

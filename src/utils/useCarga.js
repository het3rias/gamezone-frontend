import { useCallback, useEffect, useState } from 'react';

// Hook simple para cargar datos asíncronos: { datos, cargando, error, recargar }
export default function useCarga(fn, deps = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    let activo = true;
    setCargando(true);
    setError('');
    fn()
      .then((d) => activo && setDatos(d))
      .catch((e) => activo && setError(e.message || 'Error al cargar los datos'))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => cargar(), [cargar]);

  return { datos, cargando, error, recargar: cargar };
}

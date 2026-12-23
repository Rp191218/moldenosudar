// Reglas de "Molde sin sudar". Sin dependencias: sirve igual en el navegador y en Netlify Functions.
// index.html lleva una copia literal de este bloque; test/ falla si dejan de coincidir.

export const REGLAS = {
  restaChiller: 1,             // °C que el chiller va por debajo del agua fría
  chillerSeguro: 5,            // por debajo de esto no se ordena un valor: el agua se puede congelar
  temp: { min: 0, max: 50 },   // rango aceptado de Temp OUT, °C
  hr: { min: 10, max: 100 },   // rango aceptado de HR, %
};

// Punto de rocío en °C, fórmula de Magnus
export function puntoDeRocio(temp, hr) {
  const g = Math.log(hr / 100) + (17.625 * temp) / (243.04 + temp);
  return (243.04 * g) / (17.625 - g);
}

// Acepta número o texto, con coma o punto. Vacío = null, ilegible = NaN
export function leerNumero(valor) {
  const s = String(valor ?? '').trim().replace(',', '.');
  if (s === '') return null;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

// Entrada: lo que se leyó del equipo. Salida: siempre la misma forma, con estado
// 'ok' | 'seco' | 'incompleto' | 'error'. El chiller solo trae número cuando estado es 'ok'.
export function evaluar(entrada) {
  const temp = leerNumero(entrada.temp), hr = leerNumero(entrada.hr);
  const salida = (estado, titulo, mensaje, datos) =>
    ({ estado, titulo, mensaje, rocio: null, aguaMinima: null, chiller: null, ...datos });
  const fuera = (n, r) => n !== null && !(n >= r.min && n <= r.max);

  if (fuera(temp, REGLAS.temp)) return salida('error', 'Revisa el dato', temp > REGLAS.temp.max
    ? 'Temp OUT muy alta. ¿No la cruzaste con la HR?'
    : `Revisa la Temp OUT: debe estar entre ${REGLAS.temp.min} y ${REGLAS.temp.max} °C.`);
  if (fuera(hr, REGLAS.hr)) return salida('error', 'Revisa el dato',
    `Revisa la HR: debe estar entre ${REGLAS.hr.min} y ${REGLAS.hr.max} %.`);
  if (temp === null || hr === null) return salida('incompleto', 'Escribe Temp OUT y HR',
    temp === null && hr === null ? 'Copia los dos números de tu equipo.' : temp === null ? 'Falta la Temp OUT.' : 'Falta la HR.');

  // + 0 evita mostrar "-0"
  const rocio = Math.round(puntoDeRocio(temp, hr) * 10) / 10 + 0;
  const aguaMinima = Math.ceil(rocio) + 0;
  const chiller = aguaMinima - REGLAS.restaChiller;
  if (chiller < REGLAS.chillerSeguro) return salida('seco', 'Aire seco: el molde no suda',
    'Deja el chiller en su temperatura normal, no hace falta cambiarlo.', { rocio, aguaMinima });
  return salida('ok', `Pon el chiller en ${chiller} °C`,
    `Con el agua a ${aguaMinima} °C o más, el molde no suda.`, { rocio, aguaMinima, chiller });
}

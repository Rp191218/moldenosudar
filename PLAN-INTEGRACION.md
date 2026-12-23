# Plan de trabajo: agregar «Molde sin sudar» a la app

Para Claude. Trabaja sobre el código de la app que tienes en esta sesión: una app web instalable (PWA) alojada en Netlify.

## Objetivo

Agregar una sección donde el operario escribe la **Temp OUT** y la **HR** que marca el termohigrómetro HTC-2, y la app le dice:

1. El punto de rocío.
2. La temperatura mínima del agua fría para que el molde no sude.
3. A cuánto poner el chiller: 1 °C menos que el agua fría.

Debe funcionar en el celular, sin internet y con el diseño que ya tiene la app.

## Contexto: qué se habló y qué se decidió

- **El problema:** si el agua fría baja del punto de rocío, el molde suda. El operario necesita saber hasta cuánto puede bajarla sin calcular nada.
- **Lo pedido:** colocar la HR y la Temp OUT del equipo, ver el punto de rocío, y que el chiller salga 1 grado menos que el agua fría (si pide agua a 20 como mínimo, chiller a 19). Con una guía en una esquina que muestre la foto con flechas, y con el logo y los colores de Layconsa.
- **Primera versión, ya hecha:** `index.html`, una calculadora completa para celular y computadora. Sirve de referencia visual.
- **Después se decidió** llevar la idea a otra app web instalable en Netlify, que ya existe. Por eso las reglas se separaron en un núcleo y se agregó un endpoint. No se ha desplegado ni probado todavía en un sitio real de Netlify.
- **La foto de ejemplo muestra MAX:** esos números son el máximo guardado, no los del momento. De ahí el aviso sobre el botón MEMORY.
- **La HR se mide en la caja y la Temp OUT en la punta del cable.** Si están separadas, el resultado se desvía: en la foto, usar IN (30.1) en vez de OUT (30.7) da chiller a 26 y no a 27. De ahí el aviso de ponerlas juntas.
- **Con aire muy seco** el cálculo daba valores como −9 °C. Se decidió no mostrar un número de chiller en ese caso.
- **Pendiente:** integrar en la otra app, que es lo que pide este plan, y definir si se guardará un historial.

## Archivos de partida

Repositorio: https://github.com/Rp191218/moldenosudar (rama `claude/compassionate-rubin-063cw6`)

| Archivo | Uso |
|---|---|
| [`nucleo/molde-sin-sudar.mjs`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/nucleo/molde-sin-sudar.mjs) | Todas las reglas. Cópialo tal cual, no reescribas la fórmula. |
| [`netlify/functions/molde-sin-sudar.mjs`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/netlify/functions/molde-sin-sudar.mjs) | Endpoint `/api/molde-sin-sudar`. |
| [`recursos/guia-htc2.svg`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/recursos/guia-htc2.svg) | Foto del equipo con las flechas a Temp OUT y HR. |
| [`recursos/logo-layconsa.png`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/recursos/logo-layconsa.png) | Logo, solo si la app todavía no lo tiene. |
| [`index.html`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/index.html) | Pantalla de referencia ya funcionando. |
| [`test/molde-sin-sudar.test.mjs`](https://raw.githubusercontent.com/Rp191218/moldenosudar/claude/compassionate-rubin-063cw6/test/molde-sin-sudar.test.mjs) | Pruebas de referencia. |

Si no puedes abrir el repositorio, el código del núcleo y del endpoint está completo al final. La foto y el logo, en ese caso, pídemelos.

## Pasos

### 1. Conocer la app antes de tocarla
- Identifica con qué está hecha, cómo se construye, cómo navega entre secciones y qué colores, letras y componentes usa.
- Ubica el `manifest`, el service worker, `netlify.toml` y la carpeta de funciones, si existen.
- Dime en pocas líneas dónde pondrás la sección y qué archivos cambiarás. Luego sigue, salvo que haya una duda que solo yo pueda resolver.

### 2. Copiar el núcleo
- Ponlo donde la app guarda su lógica compartida. Un solo archivo, sin duplicar reglas en la pantalla.
- La pantalla llama a `evaluar({ temp, hr })` directo en el navegador, no al endpoint. Así funciona sin señal.

### 3. Hacer la pantalla
- Entrada nueva en el menú: **Molde sin sudar**.
- De arriba a abajo: `titulo` en grande, miniatura de la guía en una esquina, campos Temp OUT y HR, `mensaje`, y los tres resultados con el chiller como el más destacado.
- Temp OUT en rojo y HR en azul, los mismos colores de las flechas de la foto. Lo demás, con el diseño de la app.
- Campos con `inputmode="decimal"`. El resultado se actualiza al escribir, sin botón de calcular.
- Los campos empiezan vacíos. Un dato `null` se muestra como «–», nunca como 0.
- Al tocar la miniatura se abre la foto en grande con estos dos avisos:
  - «Si aparece MAX o MIN, es un valor guardado y no el de ahora. Presiona MEMORY hasta que desaparezca.»
  - «Pon el equipo y la punta del cable juntos, cerca del molde, y espera a que el número deje de moverse.»
- En computadora, la guía va siempre visible al costado.

### 4. Agregar el endpoint
- Cópialo a la carpeta de funciones de la app y corrige la ruta del `import` hacia el núcleo.
- Si la app redirige todas las rutas a `index.html`, comprueba que `/api/molde-sin-sudar` siga devolviendo JSON.

### 5. Dejarlo disponible sin internet
- Agrega al service worker los archivos nuevos: pantalla, núcleo y foto guía.
- Sube la versión de la caché para que quienes ya instalaron la app reciban el cambio.
- Si la app no tiene service worker, dímelo antes de crear uno.

### 6. Probar
- Que estos valores salgan exactos:

| Temp OUT | HR | Estado | Rocío | Agua mínima | Chiller |
|---|---|---|---|---|---|
| 30.7 | 82 | ok | 27.3 | 28 | 27 |
| 30,7 (con coma) | 82 | ok | 27.3 | 28 | 27 |
| 25 | 74 | ok | 20.0 | 20 | 19 |
| 20 | 50 | ok | 9.3 | 10 | 9 |
| 8 | 30 | seco | -8.5 | -8 | – |
| 82 | 30.7 | error | – | – | – |
| 25 | vacío | incompleto | – | – | – |

- En celular (360 px de ancho) y en computadora, sin desplazamiento horizontal.
- Sin conexión, después de haber abierto la app una vez.
- Que las secciones que ya existían sigan funcionando, con las pruebas que tenga la app.

### 7. Entregar
- Trabaja en una rama aparte. No despliegues a producción ni cambies la configuración de Netlify sin preguntarme.
- Al final dime qué archivos cambiaste, qué probaste y qué faltó, y muéstrame una captura en celular.

## Reglas que no se cambian

- Agua fría mínima = punto de rocío redondeado al grado entero de arriba.
- Chiller = agua fría mínima − 1 °C.
- Se usa la temperatura **OUT**, no la IN.
- Rangos: Temp OUT de 0 a 50 °C, HR de 10 a 100 %.
- Si el chiller saldría menor a 5 °C, no se muestra un valor, porque el agua se puede congelar.
- No toques lo que ya funciona en la app fuera de lo que pide este plan.

## Fuera de este plan

No guardes lecturas todavía. Si ves que la app ya tiene base de datos, propónme al final cómo sería un historial con hora, máquina, molde y operario, sin construirlo.

## Código completo

### `nucleo/molde-sin-sudar.mjs`

```js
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
```

### `netlify/functions/molde-sin-sudar.mjs`

```js
import { evaluar } from '../../nucleo/molde-sin-sudar.mjs';

export const config = { path: '/api/molde-sin-sudar' };

const json = (cuerpo, status, extra) =>
  Response.json(cuerpo, { status, headers: { 'cache-control': 'no-store', ...extra } });
const fallo = (mensaje, status, extra) => json({ estado: 'error', titulo: 'Solicitud no válida', mensaje,
  rocio: null, aguaMinima: null, chiller: null }, status, extra);

// GET ?temp=30.7&hr=82   o   POST {"temp":30.7,"hr":82}
export default async (req) => {
  let entrada;
  if (req.method === 'GET') entrada = Object.fromEntries(new URL(req.url).searchParams);
  else if (req.method === 'POST') {
    entrada = await req.json().catch(() => null);
    if (!entrada || typeof entrada !== 'object') return fallo('Envía un JSON con temp y hr.', 400);
  } else return fallo('Usa GET o POST.', 405, { allow: 'GET, POST' });

  const r = evaluar(entrada);
  return json(r, r.estado === 'ok' || r.estado === 'seco' ? 200 : 400);
};
```

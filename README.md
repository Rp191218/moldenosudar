# Molde sin sudar

Con la **Temp OUT** y la **HR** del termohigrómetro HTC-2 da el punto de rocío, el agua fría mínima y a cuánto poner el chiller.

## Mapa

| Pieza | Archivo | Para qué |
|---|---|---|
| Núcleo | `nucleo/molde-sin-sudar.mjs` | Todas las reglas: fórmula, redondeo, rangos y mensajes. Único lugar donde se cambian. |
| Backend | `netlify/functions/molde-sin-sudar.mjs` | Publica el núcleo en `/api/molde-sin-sudar`. |
| Pantalla | `index.html` | Interfaz de celular y computadora. Lleva una copia del núcleo y funciona sin internet. |
| Guía y logo | `recursos/` | Foto con flechas y logo, sueltos para usarlos en otra app. |
| Plan | `PLAN-INTEGRACION.md` | Instrucciones para que Claude agregue esto a otra app. |
| Pruebas | `test/` | `node --test`. Falla si la pantalla y el núcleo dejan de coincidir. |

## Flujo

Temp OUT y HR → `leerNumero` (coma o punto) → rangos → punto de rocío (Magnus) → agua mínima (grado entero de arriba) → chiller (1 °C menos) → `estado`, `titulo` y `mensaje`.

## Usarlo en otra app

**En el navegador (recomendado: responde al instante y sin señal)**

```js
import { evaluar } from './nucleo/molde-sin-sudar.mjs';
const r = evaluar({ temp: '30,7', hr: '82' });
```

**Por el backend**

```
GET  /api/molde-sin-sudar?temp=30.7&hr=82
POST /api/molde-sin-sudar   {"temp": 30.7, "hr": 82}
```

Los dos devuelven lo mismo:

```json
{
  "estado": "ok",
  "titulo": "Pon el chiller en 27 °C",
  "mensaje": "Con el agua a 28 °C o más, el molde no suda.",
  "rocio": 27.3,
  "aguaMinima": 28,
  "chiller": 27
}
```

| `estado` | Cuándo | `chiller` | HTTP |
|---|---|---|---|
| `ok` | Cálculo normal | número | 200 |
| `seco` | El chiller saldría menor a 5 °C y el agua se puede congelar | `null` | 200 |
| `incompleto` | Falta un dato | `null` | 400 |
| `error` | Dato ilegible o fuera de rango (Temp OUT 0 a 50 °C, HR 10 a 100 %) | `null` | 400 |

Con otro método, la API responde 405. No guarda lecturas ni pide usuario.

## Netlify

Se despliega sin configuración ni paso de build. Para pasarlo a otro sitio, copia `nucleo/` y `netlify/functions/molde-sin-sudar.mjs` respetando las carpetas. Si la app es instalable, agrega el archivo del núcleo a lo que guarda su service worker.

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

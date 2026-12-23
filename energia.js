// Energía: 1 por partida, 3 cada día; las ganadas con vídeos no se pierden al cambiar de día.
// shortcut: vive en el navegador (se puede trampear borrando datos), pasar a servidor si algún día hay premios.
export const AL_DIA = 3;
let estado = { dia: '', n: 0 };

export function energia() {
  try { estado = JSON.parse(localStorage.energia) ?? estado; } catch {} // sin guardar o bloqueado: vale la memoria
  const hoy = new Date().toDateString();
  if (estado.dia !== hoy) guardar({ dia: hoy, n: Math.max(AL_DIA, estado.n || 0) });
  return estado.n;
}

export function sumar(cuanto) {
  guardar({ n: energia() + cuanto, dia: estado.dia });
}

function guardar(nuevo) {
  estado = nuevo;
  try { localStorage.energia = JSON.stringify(estado); } catch {}
}

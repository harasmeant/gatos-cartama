// Melodías de dominio público, transcritas a mano: "nota" o "nota:duración en tiempos" (por defecto 1).
// `larga`: solo de pago. `velocidad`: teclas por segundo al empezar.
const ELISA_A = 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 C4 E4 A4 B4:2 E4 G#4 B4 C5:2 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 C4 E4 A4 B4:2 E4 C5 B4 A4:3';
const ELISA_B = 'B4 C5 D5 E5:3 G4 F5 E5 D5:3 F4 E5 D5 C5:3 E4 D5 C5 B4:3 E4 E5 E4 E5 E6 D#5 E5 D#5';
const CANON_TEMA = 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2';

export const CANCIONES = [
  { titulo: 'Estrellita (popular francesa)', velocidad: 2.5, tiempo: 0.4,
    notas: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2' },
  { titulo: 'Frère Jacques (popular francesa)', velocidad: 3, tiempo: 0.4,
    notas: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2' },
  { titulo: 'Himno de la alegría (Beethoven)', velocidad: 3, tiempo: 0.4,
    notas: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2' },
  { titulo: 'Para Elisa, tema (Beethoven)', velocidad: 3.5, tiempo: 0.25, notas: ELISA_A },
  { titulo: 'Para Elisa, versión larga (Beethoven)', velocidad: 3.5, tiempo: 0.25, larga: true,
    notas: [ELISA_A, ELISA_B, ELISA_A, ELISA_B, ELISA_A].join(' ') },
  { titulo: 'Canon en re (Pachelbel)', velocidad: 3, tiempo: 0.35, larga: true,
    notas: [CANON_TEMA,
      'D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4 F#4 D4 E4 C#5 D5 F#5 A5 A4 B4 G4 A4 F#4 D4 D5 D5:1.5 C#5:.5',
      'A5 F#5:.5 G5:.5 A5 F#5:.5 G5:.5 A5:.5 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 F#5 D5:.5 E5:.5 F#5 F#4:.5 G4:.5 A4:.5 B4:.5 A4:.5 G4:.5 A4:.5 F#4:.5 G4:.5 A4:.5',
      CANON_TEMA].join(' ') },
];

const SEMITONO = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C#5:.5" → { hz, tiempos } */
export function leer(notas) {
  return notas.split(' ').map((n) => {
    const [, letra, sostenido, octava, tiempos] = /^([A-G])(#?)(\d)(?::([\d.]+))?$/.exec(n);
    const midi = 12 * (+octava + 1) + SEMITONO[letra] + (sostenido ? 1 : 0);
    return { hz: 440 * 2 ** ((midi - 69) / 12), tiempos: +(tiempos ?? 1) };
  });
}

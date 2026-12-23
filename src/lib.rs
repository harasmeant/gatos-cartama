//! "Tres Bigotes": juego de unir tres fichas en línea. La lógica vive aquí y se
//! exporta a WebAssembly como funciones con números, sin dependencias.

use std::cell::RefCell;

mod ordena;
mod salto;
mod sudoku;
mod teclas;

/// xorshift32: basta para un juego. La semilla no puede ser 0.
fn xorshift(x: &mut u32) -> u32 {
    *x ^= *x << 13;
    *x ^= *x >> 17;
    *x ^= *x << 5;
    *x
}

fn barajar<T>(v: &mut [T], semilla: &mut u32) {
    for i in (1..v.len()).rev() {
        v.swap(i, xorshift(semilla) as usize % (i + 1));
    }
}

pub const LADO: usize = 8;
pub const TIPOS: u32 = 5; // el JS decide el dibujo de cada tipo
pub const MOVIMIENTOS: u32 = 25;
const N: usize = LADO * LADO;
const HUECO: u32 = u32::MAX;

pub struct Juego {
    pub g: [u32; N],
    pub puntos: u32,
    pub quedan: u32,
    semilla: u32,
}

impl Juego {
    pub fn nuevo(semilla: u32) -> Self {
        let mut j = Juego { g: [0; N], puntos: 0, quedan: MOVIMIENTOS, semilla: semilla.max(1) };
        for i in 0..N {
            // no empezar con líneas de tres ya hechas
            loop {
                let v = j.azar();
                let fila = i % LADO >= 2 && j.g[i - 1] == v && j.g[i - 2] == v;
                let col = i >= 2 * LADO && j.g[i - LADO] == v && j.g[i - 2 * LADO] == v;
                if !fila && !col {
                    j.g[i] = v;
                    break;
                }
            }
        }
        j
    }

    fn azar(&mut self) -> u32 {
        xorshift(&mut self.semilla) % TIPOS
    }

    pub fn coincidencias(&self) -> [bool; N] {
        let mut fuera = [false; N];
        let g = &self.g;
        for i in 0..N {
            if g[i] == HUECO {
                continue;
            }
            if i % LADO + 2 < LADO && g[i + 1] == g[i] && g[i + 2] == g[i] {
                fuera[i] = true;
                fuera[i + 1] = true;
                fuera[i + 2] = true;
            }
            if i + 2 * LADO < N && g[i + LADO] == g[i] && g[i + 2 * LADO] == g[i] {
                fuera[i] = true;
                fuera[i + LADO] = true;
                fuera[i + 2 * LADO] = true;
            }
        }
        fuera
    }

    fn caer(&mut self) {
        for c in 0..LADO {
            let mut abajo = LADO; // siguiente fila libre, contando desde el fondo
            for f in (0..LADO).rev() {
                let v = self.g[f * LADO + c];
                if v != HUECO {
                    abajo -= 1;
                    self.g[abajo * LADO + c] = v;
                }
            }
            for f in 0..abajo {
                self.g[f * LADO + c] = self.azar();
            }
        }
    }

    /// Intercambia a y b. Devuelve los puntos ganados; 0 si la jugada no vale.
    pub fn jugar(&mut self, a: usize, b: usize) -> u32 {
        let vecinos = (a.abs_diff(b) == 1 && a / LADO == b / LADO) || a.abs_diff(b) == LADO;
        if self.quedan == 0 || a >= N || b >= N || !vecinos {
            return 0;
        }
        self.g.swap(a, b);
        let mut fuera = self.coincidencias();
        if !fuera.contains(&true) {
            self.g.swap(a, b);
            return 0;
        }
        let (mut ganados, mut combo) = (0, 1);
        while fuera.contains(&true) {
            for i in (0..N).filter(|&i| fuera[i]) {
                self.g[i] = HUECO;
            }
            ganados += fuera.iter().filter(|&&x| x).count() as u32 * 10 * combo;
            combo += 1;
            self.caer();
            fuera = self.coincidencias();
        }
        self.puntos += ganados;
        self.quedan -= 1;
        ganados
    }
}
// shortcut: no detecta tableros sin jugadas posibles (raro con 5 tipos en 8x8); el botón "Nueva partida" lo resuelve.

// --- Exportaciones a WebAssembly (un solo hilo: thread_local basta) ---

thread_local!(static JUEGO: RefCell<Juego> = RefCell::new(Juego::nuevo(1)));

#[no_mangle]
pub extern "C" fn iniciar(semilla: u32) {
    JUEGO.with(|j| *j.borrow_mut() = Juego::nuevo(semilla));
}
#[no_mangle]
pub extern "C" fn intercambiar(a: u32, b: u32) -> u32 {
    JUEGO.with(|j| j.borrow_mut().jugar(a as usize, b as usize))
}
#[no_mangle]
pub extern "C" fn ficha(i: u32) -> u32 {
    JUEGO.with(|j| j.borrow().g[i as usize % N])
}
#[no_mangle]
pub extern "C" fn puntos() -> u32 {
    JUEGO.with(|j| j.borrow().puntos)
}
#[no_mangle]
pub extern "C" fn quedan() -> u32 {
    JUEGO.with(|j| j.borrow().quedan)
}
#[no_mangle]
pub extern "C" fn lado() -> u32 {
    LADO as u32
}

#[cfg(test)]
mod tests {
    use super::*;

    fn alguna_jugada(j: &Juego) -> Option<(usize, usize)> {
        for a in 0..N {
            for b in [a + 1, a + LADO] {
                if b < N && (b != a + 1 || a % LADO + 1 < LADO) {
                    let mut t = Juego { g: j.g, puntos: 0, quedan: 1, semilla: 1 };
                    if t.jugar(a, b) > 0 {
                        return Some((a, b));
                    }
                }
            }
        }
        None
    }

    #[test]
    fn empieza_sin_lineas() {
        for s in 1..200 {
            assert!(!Juego::nuevo(s).coincidencias().contains(&true));
        }
    }

    #[test]
    fn jugada_invalida_no_cambia_nada() {
        let mut j = Juego::nuevo(7);
        let antes = j.g;
        assert_eq!(j.jugar(0, 9), 0); // diagonal
        assert_eq!(j.jugar(7, 8), 0); // cruza de fila
        assert_eq!(j.g, antes);
        assert_eq!(j.quedan, MOVIMIENTOS);
    }

    #[test]
    fn partida_completa_termina_y_suma() {
        let mut j = Juego::nuevo(42);
        while j.quedan > 0 {
            let Some((a, b)) = alguna_jugada(&j) else { break };
            assert!(j.jugar(a, b) >= 30);
            assert!(!j.coincidencias().contains(&true), "quedan líneas sin resolver");
            assert!(j.g.iter().all(|&v| v < TIPOS), "quedan huecos");
        }
        assert!(j.puntos > 0);
    }
}

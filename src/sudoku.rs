//! Sudoku con solución única. Solo se guardan los aciertos.
use crate::{barajar, xorshift};
use std::cell::RefCell;

type Tablero = [u8; 81];
pub const ACIERTO: u32 = 1;
pub const FILA: u32 = 2;
pub const BLOQUE: u32 = 4;
pub const NUMERO: u32 = 8;
pub const FIN: u32 = 16;

fn bloque(i: usize) -> usize {
    i / 27 * 3 + i % 9 / 3
}

fn candidatos(g: &Tablero, i: usize) -> u16 {
    let mut usados = 0;
    for j in 0..81 {
        if j / 9 == i / 9 || j % 9 == i % 9 || bloque(j) == bloque(i) {
            usados |= 1 << g[j];
        }
    }
    !usados & 0b11_1111_1110
}

/// Cuenta soluciones hasta `limite`. Con limite 1 deja la solución en `g`.
fn resolver(g: &mut Tablero, limite: u32) -> u32 {
    let vacia = (0..81).filter(|&i| g[i] == 0).map(|i| (candidatos(g, i), i)).min_by_key(|(c, _)| c.count_ones());
    let Some((cand, i)) = vacia else { return 1 };
    let mut n = 0;
    for v in (1..=9).filter(|v| cand & (1 << v) != 0) {
        g[i] = v;
        n += resolver(g, limite - n);
        if n >= limite {
            return n;
        }
    }
    g[i] = 0;
    n
}

pub struct Sudoku {
    pub g: Tablero,
    solucion: Tablero,
}

impl Sudoku {
    /// Quita hasta `huecos` casillas mientras la solución siga siendo única.
    pub fn nuevo(semilla: u32, huecos: usize) -> Self {
        let mut azar = semilla.max(1);
        xorshift(&mut azar);
        let mut g = [0; 81];
        // los tres bloques de la diagonal no se estorban: se rellenan al azar y el resto se resuelve
        for b in 0..3 {
            let mut nums: [u8; 9] = std::array::from_fn(|k| k as u8 + 1);
            barajar(&mut nums, &mut azar);
            for (k, v) in nums.into_iter().enumerate() {
                g[b * 30 + k / 3 * 9 + k % 3] = v;
            }
        }
        resolver(&mut g, 1);
        let solucion = g;
        let mut orden: [usize; 81] = std::array::from_fn(|i| i);
        barajar(&mut orden, &mut azar);
        let mut quitadas = 0;
        for i in orden {
            if quitadas == huecos {
                break;
            }
            g[i] = 0;
            if resolver(&mut g.clone(), 2) == 1 {
                quitadas += 1;
            } else {
                g[i] = solucion[i];
            }
        }
        Sudoku { g, solucion }
    }

    /// 0 si es un error; si acierta, ACIERTO más lo que se haya completado.
    pub fn poner(&mut self, i: usize, v: u8) -> u32 {
        if i >= 81 || self.g[i] != 0 || self.solucion[i] != v {
            return 0;
        }
        self.g[i] = v;
        let g = &self.g;
        let lleno = |f: &dyn Fn(usize) -> bool| (0..81).filter(|&j| f(j)).all(|j| g[j] != 0);
        let mut r = ACIERTO;
        if lleno(&|j| j / 9 == i / 9) {
            r |= FILA;
        }
        if lleno(&|j| bloque(j) == bloque(i)) {
            r |= BLOQUE;
        }
        if g.iter().filter(|&&x| x == v).count() == 9 {
            r |= NUMERO;
        }
        if lleno(&|_| true) {
            r |= FIN;
        }
        r
    }
}

thread_local!(static S: RefCell<Sudoku> = const { RefCell::new(Sudoku { g: [0; 81], solucion: [0; 81] }) });

#[no_mangle]
pub extern "C" fn sudoku_nuevo(semilla: u32, huecos: u32) {
    S.with(|s| *s.borrow_mut() = Sudoku::nuevo(semilla, huecos as usize));
}
#[no_mangle]
pub extern "C" fn sudoku_valor(i: u32) -> u32 {
    S.with(|s| s.borrow().g[i as usize % 81] as u32)
}
#[no_mangle]
pub extern "C" fn sudoku_poner(i: u32, v: u32) -> u32 {
    S.with(|s| s.borrow_mut().poner(i as usize, v as u8))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn solucion_unica_y_correcta() {
        for s in 1..30 {
            for huecos in [38, 46, 53] {
                let j = Sudoku::nuevo(s, huecos);
                assert_eq!(resolver(&mut j.g.clone(), 2), 1);
                assert!(j.g.iter().filter(|&&v| v == 0).count() >= huecos.min(46), "pocos huecos");
                for i in 0..81 {
                    let mut t = j.solucion;
                    t[i] = 0;
                    assert_eq!(candidatos(&t, i), 1 << j.solucion[i], "solución inválida");
                }
            }
        }
    }

    #[test]
    fn avisa_de_lo_completado() {
        let mut j = Sudoku::nuevo(3, 46);
        let sol = j.solucion;
        let vacias: Vec<usize> = (0..81).filter(|&i| j.g[i] == 0).collect();
        assert_eq!(j.poner(vacias[0], sol[vacias[0]] % 9 + 1), 0);
        let mut todo = 0;
        for (k, &i) in vacias.iter().enumerate() {
            let r = j.poner(i, sol[i]);
            assert_eq!(r & ACIERTO, 1);
            assert_eq!(r & FIN != 0, k + 1 == vacias.len());
            todo |= r;
        }
        assert_eq!(todo, ACIERTO | FILA | BLOQUE | NUMERO | FIN);
        assert_eq!(j.poner(0, sol[0]), 0, "casilla ocupada");
    }
}

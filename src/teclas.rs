//! Teclas Gatunas: caen teclas en 4 columnas, una por nota, y hay que tocarlas en orden.
//! La tecla i ocupa las filas [i, i+1); `pos` es la fila que toca el borde de abajo.
use crate::xorshift;
use std::cell::RefCell;

pub const VISIBLES: f32 = 4.0;
const FALLO: u32 = 0;
const BIEN: u32 = 1;
const COMPLETA: u32 = 2;

pub struct Teclas {
    columnas: Vec<u32>,
    hechas: usize,
    pos: f32,
    velocidad: f32, // filas por segundo
    viva: bool,
}

impl Teclas {
    pub fn nuevo(semilla: u32, notas: usize, velocidad: f32) -> Self {
        let mut azar = semilla.max(1);
        let mut anterior = 0;
        let columnas = (0..notas)
            .map(|_| {
                anterior = (anterior + 1 + (xorshift(&mut azar) >> 8) % 3) % 4; // nunca dos seguidas en la misma
                anterior
            })
            .collect();
        Teclas { columnas, hechas: 0, pos: 0.0, velocidad, viva: true }
    }

    fn jugando(&self) -> bool {
        self.viva && self.hechas > 0 && self.hechas < self.columnas.len()
    }

    /// Avanza (solo tras la primera nota). Devuelve false si se ha escapado una tecla.
    pub fn tick(&mut self, ms: f32) -> bool {
        if self.jugando() {
            let avance = self.hechas as f32 / self.columnas.len() as f32;
            self.pos += self.velocidad * (1.0 + avance / 2.0) * ms / 1000.0;
            self.viva = self.pos < self.hechas as f32 + 1.0;
        }
        self.viva
    }

    pub fn tocar(&mut self, columna: u32) -> u32 {
        if !self.viva || self.hechas >= self.columnas.len() {
            return FALLO;
        }
        if self.hechas as f32 >= self.pos + VISIBLES {
            return BIEN; // aún no se ve ninguna tecla: no se castiga
        }
        if self.columnas[self.hechas] != columna {
            self.viva = false;
            return FALLO;
        }
        self.hechas += 1;
        if self.hechas == self.columnas.len() { COMPLETA } else { BIEN }
    }
}

thread_local!(static S: RefCell<Teclas> = RefCell::new(Teclas::nuevo(1, 1, 1.0)));

#[no_mangle]
pub extern "C" fn teclas_nuevo(semilla: u32, notas: u32, velocidad: f32) {
    S.with(|s| *s.borrow_mut() = Teclas::nuevo(semilla, notas as usize, velocidad));
}
#[no_mangle]
pub extern "C" fn teclas_tick(ms: f32) -> u32 {
    S.with(|s| s.borrow_mut().tick(ms) as u32)
}
#[no_mangle]
pub extern "C" fn teclas_tocar(columna: u32) -> u32 {
    S.with(|s| s.borrow_mut().tocar(columna))
}
#[no_mangle]
pub extern "C" fn teclas_pos() -> f32 {
    S.with(|s| s.borrow().pos)
}
#[no_mangle]
pub extern "C" fn teclas_hechas() -> u32 {
    S.with(|s| s.borrow().hechas as u32)
}
#[no_mangle]
pub extern "C" fn teclas_columna(i: u32) -> u32 {
    S.with(|s| s.borrow().columnas[i as usize])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cancion_perfecta() {
        let mut t = Teclas::nuevo(8, 40, 3.0);
        assert!(t.tick(60_000.0), "no arranca hasta la primera nota");
        for i in 0..40 {
            assert_eq!(t.tocar(t.columnas[i]), if i == 39 { COMPLETA } else { BIEN });
            t.pos = t.pos.max(i as f32);
            assert!(t.tick(16.0));
        }
        assert!(t.columnas.windows(2).all(|p| p[0] != p[1] && p[0] < 4));
    }

    #[test]
    fn fallar_o_dejar_escapar_termina() {
        let mut t = Teclas::nuevo(8, 10, 3.0);
        assert_eq!(t.tocar((t.columnas[0] + 1) % 4), FALLO);
        assert!(!t.viva);
        let mut t = Teclas::nuevo(8, 10, 3.0);
        t.tocar(t.columnas[0]);
        assert!(!t.tick(5_000.0));
        assert_eq!(t.tocar(t.columnas[1]), FALLO);
    }
}

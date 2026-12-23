//! Salto Gatuno: el gato cruza la carretera. Las posiciones van en casillas.
use crate::xorshift;
use std::cell::RefCell;

pub const COLS: i32 = 9;
pub const FILAS: i32 = 11; // 0 = meta, 5 = mediana, 10 = salida; el resto, carriles
const VUELTA: f32 = COLS as f32 + 3.0; // los coches salen por un lado y vuelven por el otro
const NADA: u32 = 0;
const ATROPELLO: u32 = 1;
const META: u32 = 2;

#[derive(Clone, Copy, Default)]
struct Carril {
    coches: u32,
    largo: f32,
    velocidad: f32, // casillas por segundo, con signo
    desfase: f32,
}

pub struct Salto {
    x: i32,
    y: i32,
    vidas: u32,
    nivel: u32,
    carriles: [Carril; FILAS as usize],
    semilla: u32,
}

impl Salto {
    pub fn nuevo(semilla: u32) -> Self {
        let mut s = Salto { x: COLS / 2, y: FILAS - 1, vidas: 3, nivel: 1, carriles: Default::default(), semilla: semilla.max(1) };
        s.preparar();
        s
    }

    fn preparar(&mut self) {
        for f in (1..FILAS as usize - 1).filter(|&f| f != 5) {
            let mut dado = |n: u32| (xorshift(&mut self.semilla) >> 8) % n;
            let rapidez = (1.0 + dado(100) as f32 / 100.0) * (1.0 + 0.15 * (self.nivel - 1) as f32);
            self.carriles[f] = Carril {
                coches: 2 + dado(2),
                largo: 1.0 + dado(2) as f32 * 0.8,
                velocidad: rapidez.min(5.0) * if f % 2 == 0 { 1.0 } else { -1.0 },
                desfase: dado(120) as f32 / 10.0,
            };
        }
    }

    fn salida(&mut self) {
        (self.x, self.y) = (COLS / 2, FILAS - 1);
    }

    fn coche(&self, fila: usize, k: u32) -> f32 {
        let c = &self.carriles[fila];
        (c.desfase + k as f32 * VUELTA / c.coches as f32).rem_euclid(VUELTA) - 2.0
    }

    fn atropellado(&self) -> bool {
        let (f, x) = (self.y as usize, self.x as f32);
        let c = &self.carriles[f];
        (0..c.coches).any(|k| {
            let a = self.coche(f, k);
            a < x + 0.8 && a + c.largo > x + 0.2
        })
    }

    fn comprobar(&mut self) -> u32 {
        if self.atropellado() {
            self.vidas -= 1;
            self.salida();
            return ATROPELLO;
        }
        if self.y == 0 {
            self.nivel += 1;
            self.salida();
            self.preparar();
            return META;
        }
        NADA
    }

    pub fn tick(&mut self, ms: f32) -> u32 {
        if self.vidas == 0 {
            return NADA;
        }
        for c in &mut self.carriles {
            c.desfase = (c.desfase + c.velocidad * ms / 1000.0).rem_euclid(VUELTA);
        }
        self.comprobar()
    }

    pub fn mover(&mut self, dx: i32, dy: i32) -> u32 {
        if self.vidas == 0 {
            return NADA;
        }
        self.x = (self.x + dx.signum()).clamp(0, COLS - 1);
        self.y = (self.y + dy.signum()).clamp(0, FILAS - 1);
        self.comprobar()
    }
}

thread_local!(static S: RefCell<Salto> = RefCell::new(Salto::nuevo(1)));

#[no_mangle]
pub extern "C" fn salto_nuevo(semilla: u32) {
    S.with(|s| *s.borrow_mut() = Salto::nuevo(semilla));
}
#[no_mangle]
pub extern "C" fn salto_tick(ms: f32) -> u32 {
    S.with(|s| s.borrow_mut().tick(ms))
}
#[no_mangle]
pub extern "C" fn salto_mover(dx: i32, dy: i32) -> u32 {
    S.with(|s| s.borrow_mut().mover(dx, dy))
}
#[no_mangle]
pub extern "C" fn salto_x() -> i32 {
    S.with(|s| s.borrow().x)
}
#[no_mangle]
pub extern "C" fn salto_y() -> i32 {
    S.with(|s| s.borrow().y)
}
#[no_mangle]
pub extern "C" fn salto_vidas() -> u32 {
    S.with(|s| s.borrow().vidas)
}
#[no_mangle]
pub extern "C" fn salto_nivel() -> u32 {
    S.with(|s| s.borrow().nivel)
}
#[no_mangle]
pub extern "C" fn salto_coches(fila: u32) -> u32 {
    S.with(|s| s.borrow().carriles[fila as usize].coches)
}
#[no_mangle]
pub extern "C" fn salto_largo(fila: u32) -> f32 {
    S.with(|s| s.borrow().carriles[fila as usize].largo)
}
#[no_mangle]
pub extern "C" fn salto_coche(fila: u32, k: u32) -> f32 {
    S.with(|s| s.borrow().coche(fila as usize, k))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sin_coches_se_llega_y_sube_de_nivel() {
        let mut s = Salto::nuevo(5);
        s.carriles = Default::default();
        for _ in 0..FILAS - 2 {
            assert_eq!(s.mover(0, -1), NADA);
        }
        assert_eq!(s.mover(0, -1), META);
        assert_eq!((s.nivel, s.y, s.vidas), (2, FILAS - 1, 3));
    }

    #[test]
    fn quieto_en_un_carril_acaba_atropellado_y_sin_vidas() {
        let mut s = Salto::nuevo(5);
        for vidas in (0..3).rev() {
            s.y = 9;
            let mut golpe = false;
            for _ in 0..2000 {
                if s.tick(16.0) == ATROPELLO {
                    golpe = true;
                    break;
                }
            }
            assert!(golpe);
            assert_eq!((s.vidas, s.y), (vidas, FILAS - 1));
        }
        assert_eq!(s.mover(0, -1), NADA);
        assert_eq!(s.y, FILAS - 1, "sin vidas no se mueve");
    }

    #[test]
    fn no_se_sale_del_tablero() {
        let mut s = Salto::nuevo(9);
        for _ in 0..20 {
            s.mover(-1, 0);
        }
        assert_eq!(s.x, 0);
        s.mover(0, 1);
        assert_eq!(s.y, FILAS - 1);
    }
}

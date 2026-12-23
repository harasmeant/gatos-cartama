//! Ordena Gatitos: juntar en cada cesta los gatos del mismo color.
use crate::barajar;
use std::cell::RefCell;
use std::collections::HashSet;

pub const ALTO: usize = 4;
type Cestas = Vec<Vec<u8>>;

/// Pasa de `a` a `b` los gatos iguales de arriba que quepan.
fn mover(c: &mut Cestas, a: usize, b: usize) -> bool {
    if a == b || a >= c.len() || b >= c.len() {
        return false;
    }
    let Some(&color) = c[a].last() else { return false };
    if c[b].last().is_some_and(|&x| x != color) || c[b].len() == ALTO {
        return false;
    }
    while c[a].last() == Some(&color) && c[b].len() < ALTO {
        c[a].pop();
        c[b].push(color);
    }
    true
}

fn resuelto(c: &Cestas) -> bool {
    c.iter().all(|t| t.is_empty() || (t.len() == ALTO && t.iter().all(|&x| x == t[0])))
}

/// Búsqueda en profundidad con tope: si no la encuentra pronto, se reparte de nuevo.
fn tiene_solucion(inicio: &Cestas) -> bool {
    let mut vistos = HashSet::new();
    let mut pila = vec![inicio.clone()];
    while let Some(c) = pila.pop() {
        if resuelto(&c) {
            return true;
        }
        let mut clave = c.clone();
        clave.sort(); // el orden de las cestas da igual
        if vistos.len() > 20_000 || !vistos.insert(clave) {
            continue;
        }
        for a in 0..c.len() {
            for b in 0..c.len() {
                let mut d = c.clone();
                if mover(&mut d, a, b) {
                    pila.push(d);
                }
            }
        }
    }
    false
}

pub fn nuevo(semilla: u32, colores: usize) -> Cestas {
    let mut azar = semilla.max(1);
    let mut gatos: Vec<u8> = (0..colores * ALTO).map(|i| (i / ALTO) as u8).collect();
    loop {
        barajar(&mut gatos, &mut azar);
        let mut c: Cestas = gatos.chunks(ALTO).map(<[u8]>::to_vec).collect();
        c.extend([vec![], vec![]]);
        if !resuelto(&c) && tiene_solucion(&c) {
            return c;
        }
    }
}

thread_local!(static S: RefCell<Cestas> = const { RefCell::new(vec![]) });

#[no_mangle]
pub extern "C" fn ordena_nuevo(semilla: u32, colores: u32) {
    S.with(|s| *s.borrow_mut() = nuevo(semilla, colores.clamp(2, 8) as usize));
}
/// Color del gato `h` (0 = abajo) de la cesta `c`, o -1 si no hay.
#[no_mangle]
pub extern "C" fn ordena_gato(c: u32, h: u32) -> i32 {
    S.with(|s| s.borrow()[c as usize].get(h as usize).map_or(-1, |&v| v as i32))
}
/// 0 = no se puede, 1 = movido, 2 = nivel resuelto.
#[no_mangle]
pub extern "C" fn ordena_mover(a: u32, b: u32) -> u32 {
    S.with(|s| {
        let mut c = s.borrow_mut();
        if !mover(&mut c, a as usize, b as usize) {
            0
        } else {
            1 + resuelto(&c) as u32
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reparte_bien_y_con_solucion() {
        for s in 1..20 {
            for colores in 3..=8 {
                let c = nuevo(s, colores);
                assert_eq!(c.len(), colores + 2);
                for v in 0..colores as u8 {
                    assert_eq!(c.iter().flatten().filter(|&&x| x == v).count(), ALTO);
                }
            }
        }
    }

    #[test]
    fn reglas_de_mover() {
        let mut c = vec![vec![0, 1, 1], vec![1, 1, 1], vec![], vec![0]];
        assert!(!mover(&mut c, 0, 0) && !mover(&mut c, 2, 0) && !mover(&mut c, 0, 3) && !mover(&mut c, 0, 9));
        assert!(mover(&mut c, 0, 1)); // solo cabe uno
        assert_eq!(c, vec![vec![0, 1], vec![1, 1, 1, 1], vec![], vec![0]]);
        assert!(!mover(&mut c, 0, 1), "cesta llena");
    }
}

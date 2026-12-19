// One local wardrobe per browser. Low ten bits are ownership. Two nibbles
// store the equipped skin and accessory. Item IDs and prices are stable.
struct Item {
    name: &'static str,
    price: u32,
}
const ITEMS: [Item; 10] = [
    Item {
        name: "Classic",
        price: 0,
    },
    Item {
        name: "Blueberry",
        price: 10,
    },
    Item {
        name: "Mint chip",
        price: 20,
    },
    Item {
        name: "Orchid",
        price: 30,
    },
    Item {
        name: "Solar flare",
        price: 50,
    },
    Item {
        name: "No gear",
        price: 0,
    },
    Item {
        name: "Shades",
        price: 10,
    },
    Item {
        name: "Headband",
        price: 15,
    },
    Item {
        name: "Headphones",
        price: 25,
    },
    Item {
        name: "Crown",
        price: 50,
    },
];
const FREE: u32 = 1 | (1 << 5);
#[cfg(test)]
const MASK: u32 = (1 << 10) - 1;

#[no_mangle]
pub extern "C" fn initial() -> u32 {
    FREE | (5 << 14)
}
#[no_mangle]
pub extern "C" fn equipped(state: u32, tab: u32) -> u32 {
    (state >> (10 + 4 * tab.min(1))) & 15
}
#[no_mangle]
pub extern "C" fn owned(state: u32, id: u32) -> bool {
    id < 10 && state & (1 << id) != 0
}
#[no_mangle]
pub extern "C" fn valid(state: u32) -> bool {
    let skin = equipped(state, 0);
    let gear = equipped(state, 1);
    state < (1 << 18)
        && state & FREE == FREE
        && skin < 5
        && gear >= 5
        && owned(state, skin)
        && owned(state, gear)
}
#[no_mangle]
pub extern "C" fn price(id: u32) -> u32 {
    ITEMS[id as usize].price
}
#[no_mangle]
pub extern "C" fn name_ptr(id: u32) -> *const u8 {
    ITEMS[id as usize].name.as_ptr()
}
#[no_mangle]
pub extern "C" fn name_len(id: u32) -> usize {
    ITEMS[id as usize].name.len()
}
#[no_mangle]
pub extern "C" fn balance(state: u32, xp: u32) -> u32 {
    let spent = (0..10).filter(|&i| owned(state, i)).map(|i| price(i)).sum();
    xp.saturating_sub(spent)
}
#[no_mangle]
pub extern "C" fn preview(state: u32, id: u32) -> u32 {
    if id >= 10 {
        return state;
    }
    let shift = if id < 5 { 10 } else { 14 };
    (state & !(15 << shift)) | (id << shift)
}
#[no_mangle]
pub extern "C" fn shortfall(state: u32, xp: u32, id: u32) -> u32 {
    if owned(state, id) {
        0
    } else {
        price(id).saturating_sub(balance(state, xp))
    }
}
#[no_mangle]
pub extern "C" fn purchase(state: u32, xp: u32, id: u32) -> u32 {
    if !valid(state) || id >= 10 || shortfall(state, xp, id) > 0 {
        return state;
    }
    preview(state | (1 << id), id)
}
// Adapt the shop to the visible viewport, including split-screen and rotation.
#[no_mangle]
pub extern "C" fn side_by_side(width: u32, height: u32) -> bool {
    width >= 540 && height < 540
}
#[no_mangle]
pub extern "C" fn columns(width: u32, height: u32) -> u32 {
    if side_by_side(width, height) || width < 380 {
        2
    } else {
        3
    }
}
#[no_mangle]
pub extern "C" fn stage(width: u32, height: u32) -> u32 {
    if side_by_side(width, height) {
        (height * 40 / 100).clamp(86, 160)
    } else {
        (height * 20 / 100).clamp(78, 166).min(width / 2)
    }
}
#[no_mangle]
pub extern "C" fn step(id: u32, direction: i32) -> u32 {
    let base = (id / 5) * 5;
    base + ((id - base) as i32 + direction.signum()).rem_euclid(5) as u32
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn wallet() {
        let a = initial();
        assert!(valid(a));
        assert!(!valid(0));
        assert_eq!(a, purchase(a, 9, 1));
        let b = purchase(a, 10, 1);
        assert_eq!(balance(b, 10), 0);
        assert_eq!(purchase(b, 10, 1), b);
        let c = purchase(b, 20, 6);
        assert_eq!(equipped(c, 0), 1);
        assert_eq!(equipped(c, 1), 6);
        let d = purchase(c, 0, 5);
        assert!(owned(d, 6));
        assert_eq!(balance(d, 0), 0);
        assert_eq!(purchase(d, 0, 6), c);
        assert_eq!(balance(c, 25), 5);
        assert_eq!(c, purchase(c, 20, 9));
        assert_eq!(c & MASK, preview(c, 4) & MASK);
    }
    #[test]
    fn phone() {
        assert_eq!(columns(320, 568), 2);
        assert!(side_by_side(667, 375));
        assert_eq!(step(5, -1), 9);
        assert_eq!(step(4, 1), 0)
    }
}

// A vertical drag scrolls the catalog. Only horizontal swipes on Dash
// change the preview, and swipes never trigger purchases.
#[no_mangle]
pub extern "C" fn swipe(id: u32, dx: i32, dy: i32, width: u32) -> u32 {
    let threshold = (width / 9).clamp(30, 56);
    if dx.unsigned_abs() < threshold || dx.unsigned_abs() <= dy.unsigned_abs() {
        id
    } else {
        step(id, -dx.signum())
    }
}
#[no_mangle]
pub extern "C" fn status(state: u32, xp: u32, id: u32) -> u32 {
    if equipped(state, id / 5) == id {
        0
    } else if owned(state, id) {
        1
    } else if shortfall(state, xp, id) > 0 {
        2
    } else {
        3
    }
}
#[test]
fn touch() {
    assert_eq!(swipe(1, 8, 1, 320), 1);
    assert_eq!(swipe(1, -80, 95, 320), 1);
    assert_eq!(swipe(1, -80, 10, 320), 2);
    assert_eq!(status(initial(), 10, 1), 3);
    assert_eq!(status(initial(), 0, 0), 0);
}

import { useState, useRef, useEffect } from "react";
import { ShoppingBag, X, ChevronLeft, ChevronRight, Check } from "lucide-react";
import Buddy from "./Buddy";
import bytes from "./shop.wasm";
import "./shop.css";

const raw = Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0));
function loadEngine() {
  try {
    return new WebAssembly.Instance(new WebAssembly.Module(raw)).exports;
  } catch {
    return null;
  }
}
const engine = loadEngine();
const rust = engine as unknown as Record<string, (...args: number[]) => number>;
function label(id: number) {
  return new TextDecoder().decode(
    new Uint8Array(
      (engine!.memory as WebAssembly.Memory).buffer,
      rust.name_ptr(id),
      rust.name_len(id),
    ),
  );
}
const key = "fitstreak:dash:closet:v1";
function read() {
  const raw = localStorage.getItem(key);
  if (raw === null) return rust.initial();
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n >= 2 ** 18 || !rust.valid(n))
    throw Error();
  return n;
}
export function useOutfit() {
  const [state, set] = useState(() => {
    try {
      return read();
    } catch {
      return engine ? rust.initial() : 0;
    }
  });
  useEffect(() => {
    function sync() {
      try {
        set(read());
      } catch {
        /* Preserve last good outfit */
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return {
    state,
    set,
    skin: engine ? rust.equipped(state, 0) : 0,
    gear: engine ? rust.equipped(state, 1) : 5,
  };
}
type Props = { xp: number; outfit: ReturnType<typeof useOutfit> };
export function Shop({ xp, outfit }: Props) {
  const [open, toggle] = useState(false);
  if (!engine) return <p>Dash Shop requires WebAssembly in your browser.</p>;
  return (
    <>
      <button
        type="button"
        className="shopOpen"
        onClick={() => toggle(true)}
        aria-haspopup="dialog"
      >
        <ShoppingBag size={18} />
        Dash Shop <span>{rust.balance(outfit.state, xp)} XP available</span>
        <ChevronRight size={17} />
      </button>
      {open && <Wardrobe xp={xp} outfit={outfit} close={() => toggle(false)} />}
    </>
  );
}
function Wardrobe({ xp, outfit, close }: Props & { close: () => void }) {
  const { state, set, skin, gear } = outfit;
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<number[]>([]);
  const [id, pick] = useState(skin);
  const [message, announce] = useState("");
  const [busy, pending] = useState(false);
  const [size, resize] = useState([innerWidth, innerHeight]);
  const [w, h] = size;
  const tab = Number(id >= 5);
  const view = rust.preview(state, id);
  const status = rust.status(state, xp, id);
  const balance = rust.balance(state, xp);
  const deficit = rust.shortfall(state, xp, id);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const measure = () => resize([innerWidth, innerHeight]);
    window.addEventListener("resize", measure);
    return () => {
      el.close();
      window.removeEventListener("resize", measure);
    };
  }, []);
  function select(next: number) {
    if (!busy) {
      announce("");
      pick(next);
    }
  }
  async function confirm() {
    pending(true);
    const save = () => {
      const actual = read();
      if (actual !== state) {
        set(actual);
        announce("Outfit changed in another tab. Check your selection.");
        return;
      }
      const next = rust.purchase(actual, xp, id);
      if (next === actual) return;
      localStorage.setItem(key, String(next));
      set(next);
      announce(
        label(id) + (status === 3 ? " unlocked and equipped!" : " equipped!"),
      );
    };
    try {
      if (navigator.locks) await navigator.locks.request(key, save);
      else save();
    } catch {
      announce("Could not save. Check browser storage. No XP spent.");
    } finally {
      pending(false);
    }
  }
  return (
    <dialog
      className={"wardrobe " + (rust.side_by_side(w, h) ? "wide" : "")}
      ref={dialog}
      aria-labelledby="shopTitle"
      onCancel={(event) => {
        event.stopPropagation();
        close();
      }}
    >
      <div className="shopTop">
        <h2 id="shopTitle">Dash Shop</h2>
        <b>{balance} XP</b>
        <button onClick={close} aria-label="Close shop">
          <X size={21} />
        </button>
      </div>
      <div className="tryOn">
        <div
          className="stage"
          style={{ height: rust.stage(w, h) }}
          onTouchStart={(e) => {
            drag.current = [e.touches[0].clientX, e.touches[0].clientY];
          }}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0];
            select(
              rust.swipe(
                id,
                t.clientX - drag.current[0],
                t.clientY - drag.current[1],
                w,
              ),
            );
          }}
        >
          <button
            aria-label="Previous item"
            onClick={() => select(rust.step(id, -1))}
          >
            <ChevronLeft />
          </button>
          <div
            key={id + "-" + state}
            className={message && status === 0 ? "prize" : "fitting"}
          >
            <Buddy
              happy={!!message}
              skin={rust.equipped(view, 0)}
              gear={rust.equipped(view, 1)}
            />
          </div>
          <button
            aria-label="Next item"
            onClick={() => select(rust.step(id, 1))}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="shopNote" role="status">
          {message || label(id) + (status === 0 ? " · Wearing" : " · Preview")}
        </div>
      </div>
      <div className="stock">
        <div className="shopTabs">
          {["Skins", "Accessories"].map((name, i) => (
            <button
              key={name}
              aria-pressed={tab === i}
              onClick={() => select(i ? gear : skin)}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          className="rack"
          style={{
            gridTemplateColumns:
              "repeat(" + rust.columns(w, h) + ",minmax(0,1fr))",
          }}
        >
          {Array.from({ length: 5 }, (_, i) => {
            const item = i + tab * 5,
              look = rust.preview(state, item);
            return (
              <button
                key={item}
                aria-pressed={item === id}
                onClick={() => select(item)}
              >
                <Buddy
                  happy={false}
                  skin={rust.equipped(look, 0)}
                  gear={rust.equipped(look, 1)}
                />
                <b>{label(item)}</b>
                <small>
                  {item === rust.equipped(state, tab) ? (
                    <>
                      <Check size={13} />
                      Wearing
                    </>
                  ) : rust.owned(state, item) ? (
                    "Owned"
                  ) : (
                    rust.price(item) + " XP"
                  )}
                </small>
              </button>
            );
          })}
        </div>
      </div>
      <div className="buy">
        <button
          className="primary"
          disabled={busy || status === 0 || status === 2}
          onClick={confirm}
        >
          {
            [
              "Equipped",
              "Equip for free",
              "Earn " + deficit + " more XP",
              "Unlock & equip · " + rust.price(id) + " XP",
            ][status]
          }
        </button>
        <small>Spending XP keeps your level and streak.</small>
      </div>
    </dialog>
  );
}

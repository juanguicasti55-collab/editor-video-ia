// Grupo S (subtítulos de tema) y grupo M (temas completos) del menú: references/menu-efectos.md y references/temas.md.
// Copiar a remotion/src/temas.tsx del reel. Necesita de theme.ts: C, TITLE, BODY, HAND, ANGOSTA, TYPE.
//
// Origen: adaptado de los estilos de subtítulos y texturas de ContentSkills (Blotato, github.com/blotato/contentskills,
// licencia MIT, © 2026 Blotato; ver THIRD_PARTY_NOTICES.md). Allá son HTML/CSS; aquí se reescribieron como piezas de
// Remotion con el formato de palabras de la skill (WORDS: {w, s, e}). No se copió ningún texto, imagen ni video suyo.
//
// Colores y letras: por defecto salen de la marca de cada video (theme.ts: C.lime = acento, C.violet = segundo color;
// TITLE, BODY, HAND, ANGOSTA, TYPE). Con `paleta="tema"` se usan los colores originales del tema (pizarra verde, cómic
// amarillo y rojo…): SOLO si la persona lo pide o dice que sí en la ficha de estilo. `letra` cambia la letra de una pieza.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, TITLE, BODY, HAND, ANGOSTA, TYPE } from "./theme";
import { WORDS } from "./words";
import { useT } from "./lib";

// ---------- utilidades ----------
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const back = (x: number) => { x = clamp(x); return 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); };
const subeA = (t: number, s: number, len = 0.22) => 1 - Math.pow(1 - clamp((t - s) / len), 3);
const hash = (n: number, s = 0) => { const x = Math.sin(n * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const sinPunto = (w: string) => w.replace(/[,.…;:]+$/, "");
const limpia = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[.,;:¿?¡!«»"“”…]/g, "");
const fuera = (t: number, ocultar: [number, number][]) => ocultar.some(([a, b]) => t >= a && t <= b);
const BORDE = "0 0 12px #000, 0 3px 6px #000";

type W = (typeof WORDS)[number];
type Frase = { words: W[]; s: number; e: number };

/** Frases cortas: cortan en pausas, puntos y tope de palabras o letras (igual que el motor de ContentSkills). */
const frases = (maxWords: number, maxChars: number, pausa = 0.3): Frase[] => {
  const out: Frase[] = [];
  let cur: W[] = [];
  const cierra = () => { if (cur.length) { out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; } };
  for (const w of WORDS) {
    const prev = cur[cur.length - 1];
    const letras = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (prev && (cur.length >= maxWords || letras + w.w.length > maxChars || w.s - prev.e > pausa || /[.!?…]$/.test(prev.w))) cierra();
    cur.push(w);
  }
  cierra();
  out.forEach((f, i) => { f.e = Math.min(out[i + 1]?.s ?? Infinity, f.e + 0.6); });
  return out;
};
const cache = new Map<string, Frase[]>();
const frasesDe = (max: number, chars: number) => {
  const k = `${max}-${chars}`;
  if (!cache.has(k)) cache.set(k, frases(max, chars));
  return cache.get(k)!;
};
/** Índice de la palabra que se está diciendo en t (queda activa hasta que empieza la siguiente). */
const activa = (f: Frase, t: number) => { let i = -1; f.words.forEach((w, j) => { if (t >= w.s) i = j; }); return i; };
/** Texto que va escrito hasta t (máquina de escribir que sigue a la voz). */
const escrito = (f: Frase, t: number) => f.words.map((w, i) => {
  const s = sinPunto(w.w);
  if (t < w.s) return "";
  const q = clamp((t - w.s) / Math.max(0.08, Math.min(0.3, w.e - w.s)));
  return (i ? " " : "") + s.slice(0, Math.max(1, Math.round(s.length * q)));
}).join("");

// ---------- paletas ----------
type Pal = { acento: string; segundo: string; claro: string; oscuro: string; extra: string };
const PALETA_TEMA: Record<string, Pal> = {
  futurista: { acento: "#3EF0FF", segundo: "#FFB300", claro: "#E9FCFF", oscuro: "#04070C", extra: "#FF3FA4" },
  vidrio: { acento: "#2563EB", segundo: "#3D7BFF", claro: "#FFFFFF", oscuro: "#0A0F1C", extra: "#F3F6FB" },
  grunge: { acento: "#F2440F", segundo: "#B9F227", claro: "#ECE6D8", oscuro: "#0B0A09", extra: "#D6CDB9" },
  pizarra: { acento: "#F7D95B", segundo: "#8FD3F0", claro: "#F5F2E6", oscuro: "#1F3A30", extra: "#8A6642" },
  comic: { acento: "#FFD61E", segundo: "#E2242C", claro: "#FFFBF0", oscuro: "#16121C", extra: "#49B8EA" },
  terror: { acento: "#E0556B", segundo: "#8D979F", claro: "#E9E6DF", oscuro: "#030405", extra: "#2B343B" },
  luz: { acento: "#FF2E40", segundo: "#286EFF", claro: "#F5F3FF", oscuro: "#040506", extra: "#F0D6F2" },
};
const TEMA_DE: Record<EstiloTema, keyof typeof PALETA_TEMA> = {
  s1: "futurista", s2: "futurista", s3: "futurista", s4: "vidrio", s5: "vidrio", s6: "vidrio", s7: "grunge", s8: "grunge",
  s9: "grunge", s10: "grunge", s11: "pizarra", s12: "comic", s13: "comic", s14: "comic", s15: "terror", s16: "terror",
  s17: "luz", s18: "luz",
};
const paletaDe = (estilo: EstiloTema, paleta: "marca" | "tema"): Pal => {
  const tema = PALETA_TEMA[TEMA_DE[estilo]];
  if (paleta === "tema") return tema;
  // Marca: el acento y el segundo color salen de theme.ts; claros y oscuros quedan neutros para que se lea.
  return { ...tema, acento: C.lime, segundo: C.violet, claro: "#F7F5F0", oscuro: "#0D0D0F", extra: "#D9D4C7" };
};
/** Negro o blanco, lo que se lea mejor encima de `hex`. */
const tintaSobre = (hex: string) => {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m) return "#0D0D0F";
  const [r, g, b] = m.map((x) => parseInt(x, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? "#0D0D0F" : "#FFFFFF";
};

// ---------- S · subtítulos de tema ----------
export type EstiloTema =
  | "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "s8" | "s9"
  | "s10" | "s11" | "s12" | "s13" | "s14" | "s15" | "s16" | "s17" | "s18";

// palabras y letras por frase de cada estilo (tope que cabe en 1080 px)
const GRUPO: Record<EstiloTema, [number, number]> = {
  s1: [3, 18], s2: [3, 15], s3: [4, 22], s4: [3, 20], s5: [1, 14], s6: [3, 18], s7: [3, 16], s8: [3, 16], s9: [1, 14],
  s10: [3, 16], s11: [3, 18], s12: [4, 20], s13: [3, 16], s14: [4, 20], s15: [3, 18], s16: [4, 22], s17: [4, 20], s18: [3, 14],
};

/**
 * Subtítulos de tema (grupo S). Uno solo por video, como los C.
 * s1 HUD · s2 palabra que se enciende · s3 terminal · s4 pastilla de vidrio · s5 letras desde el desenfoque ·
 * s6 barra de tinta · s7 papel rasgado · s8 resaltador · s9 sello · s10 recortes · s11 pizarra · s12 cartela de cómic ·
 * s13 grito de cómic · s14 globo de diálogo · s15 parpadeo · s16 desclasificado · s17 eco de luz · s18 aterrizaje.
 * `y` = centro vertical del bloque (por defecto 1480: debajo del mentón en un plano de cintura; mirar caras.py).
 * `claves` (sin tildes, en minúsculas) solo cambian algo en s9, s11 y s13 (van en el color de acento).
 */
export const SubsTema: React.FC<{
  estilo: EstiloTema;
  ocultar?: [number, number][];
  claves?: string[];
  y?: number;
  paleta?: "marca" | "tema";
  letra?: string;
}> = ({ estilo, ocultar = [], claves = [], y = 1480, paleta = "marca", letra }) => {
  const t = useT();
  if (fuera(t, ocultar)) return null;
  const [mw, mc] = GRUPO[estilo];
  const f = frasesDe(mw, mc).find((x) => t >= x.s && t < x.e);
  if (!f) return null;
  const P = paletaDe(estilo, paleta as "marca" | "tema");
  const k = new Set(claves);
  const esClave = (w: W) => k.has(limpia(w.w));
  const a = activa(f, t);
  const caja: React.CSSProperties = { position: "absolute", left: 60, right: 60, top: y, transform: "translateY(-50%)", textAlign: "center" };
  const palabras = (fn: (w: W, i: number, on: boolean, dicha: boolean) => React.ReactNode) =>
    f.words.map((w, i) => <React.Fragment key={i}>{fn(w, i, i === a, i <= a)}{i < f.words.length - 1 ? " " : null}</React.Fragment>);

  switch (estilo) {
    // ---- futurista ----
    case "s1": // HUD: mayúsculas técnicas; la palabra dicha en un bloque con muesca y brillo
      return (
        <div style={{ ...caja, fontFamily: letra ?? ANGOSTA, fontWeight: 700, fontSize: 82, lineHeight: 1.4, color: P.claro, textTransform: "uppercase", letterSpacing: "0.04em", textShadow: BORDE }}>
          {palabras((w, i, on) => (
            <span style={{ display: "inline-block", padding: "0.02em 0.2em", ...(on ? { background: P.acento, color: tintaSobre(P.acento), textShadow: "none",
              clipPath: "polygon(.22em 0,100% 0,100% calc(100% - .22em),calc(100% - .22em) 100%,0 100%,0 .22em)", filter: `drop-shadow(0 0 16px ${P.acento})` } : {}) }}>{sinPunto(w.w)}</span>
          ))}
        </div>
      );
    case "s2": // palabra que se enciende y queda tenue
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 800, fontSize: 66, lineHeight: 1.35, color: `${P.claro}99`, textTransform: "uppercase", textShadow: BORDE }}>
          {palabras((w, i, on, dicha) => (
            <span style={on ? { color: "#fff", textShadow: `0 0 11px ${P.acento}, 0 0 32px ${P.acento}, 0 0 54px ${P.acento}` } : dicha ? { color: P.claro } : {}}>{sinPunto(w.w)}</span>
          ))}
        </div>
      );
    case "s3": { // terminal: se escribe con la voz detrás de «>» y un cursor
      const txt = escrito(f, t);
      return (
        <div style={{ ...caja, fontFamily: letra ?? TYPE, fontWeight: 700, fontSize: 54, lineHeight: 1.4, color: P.acento, textTransform: "uppercase" }}>
          <span style={{ background: `${P.oscuro}E0`, padding: "0.35em 0.6em", borderLeft: `8px solid ${P.acento}`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
            &gt; {txt}<i style={{ display: "inline-block", width: "0.5em", height: "0.95em", background: P.segundo, verticalAlign: "-0.12em", marginLeft: "0.12em", opacity: Math.floor(t * 4) % 2 ? 0.25 : 1 }} />
          </span>
        </div>
      );
    }
    // ---- vidrio ----
    case "s4": { // pastilla de vidrio ahumado; la palabra dicha en una pastilla del acento
      const pastilla: React.CSSProperties = { display: "inline-block", background: "linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.02) 55%),rgba(10,15,28,.66)",
        border: "2px solid rgba(255,255,255,.42)", boxShadow: "0 13px 32px rgba(5,10,26,.45), inset 0 3px 0 rgba(255,255,255,.35)", borderRadius: "1em", padding: "0.22em 0.32em 0.26em" };
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: "#fff", letterSpacing: "-0.02em" }}>
          <span style={pastilla}>
            {palabras((w, i, on, dicha) => {
              const q = t >= w.s ? subeA(t, w.s, 0.14) : 0;
              return on ? (
                <b style={{ display: "inline-block", padding: "0.04em 0.2em 0.08em", borderRadius: "0.4em", background: P.acento, color: tintaSobre(P.acento), transform: `scale(${1.12 - 0.12 * q})`, boxShadow: "inset 0 .08em 0 rgba(255,255,255,.35)" }}>{sinPunto(w.w)}</b>
              ) : <span style={{ display: "inline-block", padding: "0 0.2em", opacity: dicha ? 1 : 0.55 }}>{sinPunto(w.w)}</span>;
            })}
          </span>
        </div>
      );
    }
    case "s5": { // una palabra a la vez, sus letras salen del desenfoque
      const w = f.words[0];
      const letras = [...sinPunto(w.w)];
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: "#fff", textTransform: "uppercase", letterSpacing: "-0.012em", textShadow: BORDE }}>
          {letras.map((c, i) => {
            const paso = Math.min(0.028, 0.22 / letras.length);
            const e = 1 - Math.pow(1 - clamp((t - w.s - i * paso) / 0.16), 3);
            return <i key={i} style={{ fontStyle: "normal", display: "inline-block", opacity: e, filter: `blur(${(1 - e) * 11}px)` }}>{c === " " ? " " : c}</i>;
          })}
        </div>
      );
    }
    case "s6": // barra de tinta: mayúsculas blancas sobre barra oscura; la dicha subrayada en el acento
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 700, fontSize: 50, lineHeight: 1.4, color: "#fff", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          <span style={{ display: "inline-block", background: P.oscuro, padding: "0.5em 1em" }}>
            {palabras((w, i, on) => <span style={on ? { boxShadow: `0 0.12em 0 ${P.acento}` } : {}}>{sinPunto(w.w)}</span>)}
          </span>
        </div>
      );
    // ---- grunge ----
    case "s7": { // papel rasgado: la dicha en un trozo de papel del acento, roto en los bordes
      const roto = (seed: number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 10; i++) pts.push(`${i * 10}% ${(hash(i, seed) * 14).toFixed(1)}%`);
        for (let i = 10; i >= 0; i--) pts.push(`${i * 10}% ${(100 - hash(i, seed + 5) * 14).toFixed(1)}%`);
        return `polygon(${pts.join(",")})`;
      };
      const hervor = Math.floor(t * 8);
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 900, fontSize: 78, lineHeight: 1.45, color: P.claro, textTransform: "uppercase", letterSpacing: "-0.01em", textShadow: BORDE }}>
          {palabras((w, i, on) => on ? (
            <span style={{ display: "inline-block", padding: "0.02em 0.2em", background: P.acento, color: tintaSobre(P.acento), textShadow: "none", clipPath: roto(i + w.s * 10),
              filter: `drop-shadow(3px 4px 0 ${P.oscuro})`, transform: `rotate(${((hash(i, w.s) - 0.5) * 5 + (hash(hervor, i) - 0.5) * 1.4).toFixed(2)}deg)` }}>{sinPunto(w.w)}</span>
          ) : <span style={{ display: "inline-block", padding: "0.02em 0.2em" }}>{sinPunto(w.w)}</span>)}
        </div>
      );
    }
    case "s8": // resaltador: un trazo del segundo color se arrastra detrás de cada palabra al decirla
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 900, fontSize: 76, lineHeight: 1.45, color: P.claro, textTransform: "uppercase", textShadow: BORDE }}>
          {palabras((w, i, on) => (
            <span style={{ display: "inline-block", padding: "0 0.16em", position: "relative", ...(on ? { color: tintaSobre(P.segundo), textShadow: "none" } : {}) }}>
              {on ? <i style={{ position: "absolute", left: 0, top: "0.12em", bottom: "0.1em", zIndex: -1, background: P.segundo, borderRadius: ".1em .3em .12em .25em",
                transform: "skewX(-8deg) rotate(-1.2deg)", width: `${(clamp(Math.floor((t - w.s) * 24) / 24 / 0.12) * 100).toFixed(0)}%` }} /> : null}
              <span style={{ position: "relative" }}>{sinPunto(w.w)}</span>
            </span>
          ))}
        </div>
      );
    case "s9": { // sello: una palabra a la vez, cae grande y torcida y se asienta
      const w = f.words[0];
      const d = Math.floor((t - w.s) * 24) / 24;
      const s = d < 0.04 ? 1.9 : d < 0.08 ? 1.3 : d < 0.12 ? 0.94 : 1;
      const r = (hash(w.s * 7, 1) - 0.5) * 7 + (hash(Math.floor(t * 8), 2) - 0.5) * 1.2;
      return (
        <div style={{ ...caja, fontFamily: letra ?? ANGOSTA, fontWeight: 700, fontSize: 140, lineHeight: 1.1, color: esClave(w) ? P.segundo : P.acento, textTransform: "uppercase", letterSpacing: "0.01em", textShadow: `5px 6px 0 ${P.oscuro}, 0 0 15px #000` }}>
          <span style={{ display: "inline-block", transform: `scale(${s}) rotate(${r.toFixed(2)}deg)`, opacity: d < 0.04 ? 0.7 : 1 }}>{sinPunto(w.w)}</span>
        </div>
      );
    }
    case "s10": { // recortes: cada palabra en su papelito (tres fondos y letras distintas), pegado al decirla
      const hervor = Math.floor(t * 8);
      const tipos: React.CSSProperties[] = [
        { background: P.claro, color: P.oscuro, fontFamily: TITLE, fontWeight: 900 },
        { background: P.oscuro, color: P.claro, fontFamily: ANGOSTA, fontWeight: 700, fontSize: "1.2em", outline: `0.08em solid ${P.claro}` },
        { background: P.acento, color: tintaSobre(P.acento), fontFamily: TYPE, fontWeight: 700 },
        { background: P.extra, color: P.acento, fontFamily: BODY, fontWeight: 700, fontSize: "0.85em" },
      ];
      return (
        <div style={{ ...caja, fontSize: 66, lineHeight: 1.7, textTransform: "uppercase" }}>
          {palabras((w, i, on, dicha) => {
            const tipo = tipos[Math.floor(hash(i, w.s * 3) * 4)];
            const r = (hash(i, w.s) - 0.5) * 9 + (hash(hervor, i + 3) - 0.5) * 1.6;
            return <span style={{ display: "inline-block", padding: "0.12em 0.28em 0.06em", margin: "0 0.06em", boxShadow: `3px 4px 0 ${P.oscuro}`, ...tipo,
              fontFamily: letra ?? tipo.fontFamily, transform: `rotate(${r.toFixed(2)}deg) scale(${on && t - w.s < 0.08 ? 1.25 : 1})`, visibility: dicha ? "visible" : "hidden" }}>{sinPunto(w.w)}</span>;
          })}
        </div>
      );
    }
    // ---- pizarra ----
    case "s11": { // pizarra con marco de madera; tiza blanca y la palabra dicha en tiza de color
      const fondo = paleta === "tema" ? P.oscuro : "#1E2A25";
      return (
        <div style={{ ...caja, fontFamily: letra ?? HAND, fontWeight: 700, fontSize: 90, lineHeight: 1, color: P.claro }}>
          <span style={{ display: "inline-block", background: fondo, border: `6px solid ${PALETA_TEMA.pizarra.extra}`, borderRadius: 10, padding: "0.14em 0.42em 0.2em",
            boxShadow: "0 11px 28px rgba(4,12,8,.55), inset 0 0 32px rgba(0,0,0,.35)" }}>
            {palabras((w, i, on, dicha) => {
              const q = t >= w.s ? subeA(t, w.s, 0.14) : 0;
              return on ? <b style={{ display: "inline-block", margin: "0 0.06em", color: esClave(w) ? P.segundo : P.acento, transform: `scale(${1.16 - 0.1 * q})` }}>{sinPunto(w.w)}</b>
                : <span style={{ display: "inline-block", margin: "0 0.06em", opacity: dicha ? 1 : 0.5 }}>{sinPunto(w.w)}</span>;
            })}
          </span>
        </div>
      );
    }
    // ---- cómic ----
    case "s12": // cartela: mayúsculas en una caja del acento con borde de tinta y sombra dura; la dicha en el segundo color
      return (
        <div style={{ ...caja, fontFamily: letra ?? BODY, fontWeight: 700, fontSize: 64, lineHeight: 1.5, textTransform: "uppercase", color: P.oscuro }}>
          <div style={{ display: "inline-block", background: P.acento, color: tintaSobre(P.acento), border: `7px solid ${P.oscuro}`, boxShadow: `12px 12px 0 ${P.oscuro}`, padding: "0.25em 0.55em", transform: "rotate(-1.5deg)" }}>
            {palabras((w, i, on) => (
              <span style={{ display: "inline-block", padding: "0 0.18em", ...(on ? { background: P.segundo, color: tintaSobre(P.segundo), boxShadow: `0 0 0 4px ${P.oscuro}`,
                transform: `scale(${(0.85 + 0.15 * back((t - w.s) / 0.16)).toFixed(3)}) rotate(${((i * 7919) % 5 - 2) * 1.5}deg)` } : {}) }}>{sinPunto(w.w)}</span>
            ))}
          </div>
        </div>
      );
    case "s13": // grito: mayúsculas grandes con contorno de tinta y sombra dura; la dicha crece, se tuerce y toma el acento
      return (
        <div style={{ ...caja, fontFamily: letra ?? ANGOSTA, fontWeight: 700, fontSize: 112, lineHeight: 1.25, letterSpacing: "0.04em", textTransform: "uppercase", color: P.claro }}>
          {palabras((w, i, on) => (
            <span style={{ display: "inline-block", margin: "0 0.1em", WebkitTextStroke: `18px ${P.oscuro}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${P.oscuro}`,
              ...(on ? { color: esClave(w) ? P.segundo : P.acento, transform: `scale(${(1 + 0.22 * back((t - w.s) / 0.16)).toFixed(3)}) rotate(${-4 + ((i * 7919) % 5 - 2)}deg)` } : {}) }}>{sinPunto(w.w)}</span>
          ))}
        </div>
      );
    case "s14": // globo de diálogo blanco con cola; las palabras se escriben al decirlas
      return (
        <div style={{ ...caja, fontFamily: letra ?? BODY, fontWeight: 700, fontSize: 62, lineHeight: 1.3, textTransform: "uppercase", color: P.oscuro }}>
          <div style={{ position: "relative", display: "inline-block", background: "#FFFBF0", border: `7px solid ${P.oscuro}`, borderRadius: 54, boxShadow: `12px 12px 0 ${P.oscuro}`,
            padding: "0.5em 0.95em", transform: `scale(${(0.6 + 0.4 * back((t - f.s) / 0.2)).toFixed(3)})` }}>
            <div style={{ position: "absolute", left: "24%", top: -34, width: 54, height: 54, background: "#FFFBF0", borderLeft: `7px solid ${P.oscuro}`, borderTop: `7px solid ${P.oscuro}`,
              transform: "skewX(28deg) rotate(45deg) scale(.8,1.25)" }} />
            <span style={{ position: "relative" }}>
              {palabras((w, i, on, dicha) => (
                <span style={{ display: "inline-block", color: on ? P.segundo : P.oscuro, ...(dicha ? { transform: `scale(${(0.5 + 0.5 * back((t - w.s) / 0.12)).toFixed(3)})` } : { visibility: "hidden" }) }}>{w.w}</span>
              ))}
            </span>
          </div>
        </div>
      );
    // ---- terror / true crime ----
    case "s15": { // parpadeo: cada palabra se enciende como un tubo que falla; la primera letra de la dicha en el acento
      const tarta = (s: number, seed: number) => { const q = (t - s) / 0.22; return q <= 0 ? 0 : q >= 1 ? 1 : hash(Math.floor(q * 7), seed) < 0.45 ? 0.15 : 1; };
      return (
        <div style={{ ...caja, fontFamily: letra ?? ANGOSTA, fontWeight: 500, fontSize: 98, lineHeight: 1.25, color: P.claro, letterSpacing: "0.14em", textTransform: "uppercase", textShadow: BORDE }}>
          {palabras((w, i, on, dicha) => {
            const s = sinPunto(w.w);
            return <span style={{ display: "inline-block", padding: "0 0.1em", opacity: dicha ? tarta(w.s, i + 3) : 0 }}>
              {on ? <><i style={{ fontStyle: "normal", color: P.acento }}>{s[0]}</i>{s.slice(1)}</> : s}
            </span>;
          })}
        </div>
      );
    }
    case "s16": // desclasificado: cada palabra empieza tapada con una barra negra y se destapa al decirla
      return (
        <div style={{ ...caja, fontFamily: letra ?? TYPE, fontWeight: 700, fontSize: 60, lineHeight: 1.75, color: P.claro, textShadow: BORDE }}>
          {palabras((w, i, on, dicha) => (
            <span style={{ display: "inline-block", padding: "0 0.22em", margin: "0 0.04em",
              ...(!dicha ? { background: "#030405", color: "transparent", textShadow: "none", boxShadow: "0 0 0 2px #2b343b" } : on ? { color: P.acento } : {}) }}>{sinPunto(w.w)}</span>
          ))}
        </div>
      );
    // ---- líneas de luz ----
    case "s17": // eco de luz: la dicha con un eco del acento arriba a la izquierda y del segundo color abajo a la derecha
      return (
        <div style={{ ...caja, fontFamily: letra ?? TITLE, fontWeight: 600, fontSize: 56, lineHeight: 1.6, color: P.claro, textTransform: "uppercase", letterSpacing: "0.2em" }}>
          {palabras((w, i, on, dicha) => (
            <span style={{ display: "inline-block", padding: "0 0.1em", opacity: on ? 1 : dicha ? 0.85 : 0.4,
              textShadow: on ? `-2.5px -2px 0 ${P.acento}BF, 2.5px 2px 0 ${P.segundo}BF, ${BORDE}, 0 0 28px ${P.extra}B3` : BORDE }}>{sinPunto(w.w)}</span>
          ))}
        </div>
      );
    case "s18": { // aterrizaje: cada palabra cae encendida en el acento y se enfría a blanco mientras se cierra el espaciado
      const mezcla = (k: number) => { // acento → blanco
        const m = P.acento.replace("#", "").match(/.{2}/g) ?? ["ff", "2e", "40"];
        const [r, g, b] = m.map((x) => parseInt(x, 16));
        const c = [r, g, b].map((v) => Math.round(v + (255 - v) * k));
        return `rgb(${c.join(",")})`;
      };
      return (
        <div style={{ ...caja, left: 200, right: 200, fontFamily: letra ?? TITLE, fontWeight: 600, fontSize: 56, lineHeight: 1.6, textTransform: "uppercase" }}>
          {palabras((w, i, on, dicha) => {
            const e = dicha ? 1 - Math.pow(1 - clamp((t - w.s) / 0.55), 4) : 0;
            const kk = clamp((e - 0.2) / 0.8);
            return <span style={{ display: "inline-block", padding: "0 0.14em", opacity: dicha ? Math.min(1, e * 5) : 0, color: mezcla(kk),
              letterSpacing: `${(0.22 + (1 - e) * 0.2).toFixed(3)}em`, textShadow: `${BORDE}, 0 0 24px ${P.acento}${Math.round((0.25 + 0.5 * (1 - kk)) * 255).toString(16).padStart(2, "0")}` }}>{sinPunto(w.w)}</span>;
          })}
        </div>
      );
    }
  }
};

// ---------- texturas de tema (encima de la cámara, debajo de los textos) ----------
export type TipoTextura = "lineas" | "puntos" | "polvo" | "pelicula" | "fotocopia";
/**
 * Textura del tema sobre todo el cuadro. lineas = líneas de pantalla (futurista) · puntos = trama de puntos de cómic ·
 * polvo = polvo de tiza (pizarra) · pelicula = grano, rayones y parpadeo (terror) · fotocopia = grano duro y manchas (grunge).
 * `fuerza` 0–1 (0,5 por defecto: se nota sin ensuciar la cara). Va justo después de Cam2/CamV.
 */
export const TexturaTema: React.FC<{ tipo: TipoTextura; from?: number; to?: number; fuerza?: number }> = ({ tipo, from = 0, to = 1e9, fuerza = 0.5 }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const cuadro = Math.floor(t * 12);
  if (tipo === "lineas") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.55 * fuerza * 2,
        backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 2px, transparent 2px 5px)", mixBlendMode: "multiply" }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${(t * 40) % 100}%, rgba(62,240,255,.06) ${((t * 40) % 100) + 3}%, transparent ${((t * 40) % 100) + 8}%)` }} />
      </AbsoluteFill>
    );
  }
  if (tipo === "puntos") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.35 * fuerza * 2, mixBlendMode: "multiply",
        backgroundImage: "radial-gradient(circle, rgba(22,18,28,.55) 0 28%, transparent 31%)", backgroundSize: "14px 14px" }} />
    );
  }
  // grano y manchas por semilla (cambian a 12 cuadros por segundo, nunca al azar)
  const motas = Array.from({ length: tipo === "polvo" ? 70 : 40 }, (_, i) => ({
    x: hash(i, cuadro) * 1080, y: hash(i + 99, cuadro) * 1920, r: 1 + hash(i + 7, cuadro) * (tipo === "polvo" ? 5 : 3), o: 0.15 + hash(i + 3, cuadro) * 0.5,
  }));
  const rayas = tipo === "pelicula" ? Array.from({ length: 3 }, (_, i) => ({ x: hash(i, Math.floor(t * 6)) * 1080, o: hash(i + 11, Math.floor(t * 6)) * 0.5 })) : [];
  const parpadeo = tipo === "pelicula" ? 1 - (hash(cuadro, 5) < 0.12 ? 0.12 : 0) : 1;
  const color = tipo === "polvo" ? "245,242,230" : tipo === "fotocopia" ? "11,10,9" : "233,230,223";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fuerza * 2 > 1 ? 1 : fuerza * 2 }}>
      {tipo !== "polvo" ? <AbsoluteFill style={{ background: tipo === "fotocopia" ? "rgba(214,205,185,.08)" : "rgba(3,4,5,.18)", mixBlendMode: "multiply" }} /> : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {motas.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={`rgba(${color},${m.o})`} />)}
        {rayas.map((r, i) => <rect key={i} x={r.x} y={0} width={1.5} height={1920} fill={`rgba(233,230,223,${r.o})`} />)}
      </svg>
      {tipo === "pelicula" ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6) 100%)", opacity: parpadeo }} /> : null}
    </AbsoluteFill>
  );
};

/**
 * Marco HUD (tema futurista): esquinas en ángulo y una lectura chica en monoespaciada que cuenta el tiempo.
 * `etiqueta` abajo a la izquierda (ej. «SISTEMA · DÍA 03»), sobre las esquinas de abajo: arriba queda libre para el título
 * del gancho. Nunca sobre la cara: todo va en los bordes del cuadro.
 */
export const MarcoHUD: React.FC<{ from?: number; to?: number; etiqueta?: string; paleta?: "marca" | "tema" }> = ({ from = 0, to = 1e9, etiqueta = "REC", paleta = "marca" }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const col = paleta === "tema" ? PALETA_TEMA.futurista.acento : C.lime;
  const q = clamp((t - from) / 0.5);
  const esq = (st: React.CSSProperties) => <div style={{ position: "absolute", width: 90 * q, height: 90 * q, borderColor: col, borderStyle: "solid", borderWidth: 0, filter: `drop-shadow(0 0 8px ${col})`, ...st }} />;
  const seg = Math.max(0, t - from);
  const reloj = `${String(Math.floor(seg / 60)).padStart(2, "0")}:${String(Math.floor(seg % 60)).padStart(2, "0")}:${String(Math.floor((seg % 1) * 30)).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {esq({ left: 48, top: 300, borderLeftWidth: 4, borderTopWidth: 4 })}
      {esq({ right: 48, top: 300, borderRightWidth: 4, borderTopWidth: 4 })}
      {esq({ left: 48, bottom: 300, borderLeftWidth: 4, borderBottomWidth: 4 })}
      {esq({ right: 48, bottom: 300, borderRightWidth: 4, borderBottomWidth: 4 })}
      <div style={{ position: "absolute", left: 70, bottom: 318, fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: "0.18em", color: col, opacity: q, textShadow: `0 0 10px ${col}` }}>
        <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, background: Math.floor(t * 2) % 2 ? col : "transparent", marginRight: 12, boxShadow: `0 0 10px ${col}` }} />
        {etiqueta}
      </div>
      <div style={{ position: "absolute", right: 70, bottom: 318, fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", color: col, opacity: q * 0.85 }}>{reloj}</div>
    </AbsoluteFill>
  );
};

import { cn } from "@/lib/utils";

/**
 * Azulejo: a marca visual de cada assistente e de cada base, no espírito dos painéis modulares de
 * Athos Bulcão. Quatro células com o mesmo módulo geométrico em rotações diferentes, em cobalto,
 * ocre e tinta sobre o branco do azulejo. O desenho sai do nome (`seed`), então o mesmo assistente
 * tem sempre o mesmo azulejo: na conversa, no Painel e no diagrama de Agentes.
 *
 * É só identificação visual: o nome sempre aparece ao lado, por isso o SVG fica `aria-hidden`.
 */
export function Tile({ seed, size = 20, className }: { seed: string; size?: number; className?: string }) {
  const cells = tileCells(seed);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/10 dark:ring-white/15", className)}
    >
      <rect width="20" height="20" fill="var(--tile-ground)" />
      {cells.map((c, i) => (
        <g key={i} transform={`translate(${(i % 2) * 10} ${Math.floor(i / 2) * 10}) rotate(${c.rotation} 5 5)`}>
          <Module shape={c.shape} fill={COLORS[c.color]} />
        </g>
      ))}
    </svg>
  );
}

const COLORS = ["var(--tile-cobalt)", "var(--tile-ochre)", "var(--tile-ink)"] as const;
const SHAPES = ["quarter", "triangle", "half", "arch"] as const;
type Shape = (typeof SHAPES)[number];

function Module({ shape, fill }: { shape: Shape; fill: string }) {
  switch (shape) {
    case "quarter":
      return <path d="M0 0H10A10 10 0 0 1 0 10Z" fill={fill} />;
    case "triangle":
      return <path d="M0 0H10L0 10Z" fill={fill} />;
    case "half":
      return <rect width="10" height="5" fill={fill} />;
    case "arch":
      return <path d="M0 10A5 5 0 0 1 10 10Z" fill={fill} />;
  }
}

/** Mesmo nome, mesmo azulejo: hash FNV-1a do nome alimenta um gerador pequeno e determinístico. */
export function tileCells(seed: string) {
  let h = 0x811c9dc5;
  for (const ch of seed.trim().toLowerCase()) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const next = () => {
    h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return h;
  };
  // Um módulo por azulejo (como nos painéis), duas cores, e a rotação de cada célula varia.
  const shape = SHAPES[next() % SHAPES.length];
  const main = next() % COLORS.length;
  const second = (main + 1 + (next() % (COLORS.length - 1))) % COLORS.length;
  const base = next() % 4;
  return Array.from({ length: 4 }, (_, i) => ({
    shape,
    color: i === 0 || i === 3 ? main : second,
    rotation: ((base + [0, 1, 3, 2][i] * (next() % 2 === 0 ? 1 : 3)) % 4) * 90,
  }));
}

/** "Vendas v3" → "Vendas": a versão muda, o azulejo do assistente não. */
export function tileSeed(label: string) {
  return label.replace(/\s+v\d+$/i, "");
}

/**
 * Painel de azulejos: o mesmo módulo repetido em rotações, como uma parede de Athos Bulcão. Ocupa o
 * espaço vazio (debaixo da fila, por exemplo) e é só decoração. O desenho sai da `seed`: estável entre
 * visitas, sem sorteio na renderização.
 */
export function TileWall({ seed, className }: { seed: string; className?: string }) {
  const cols = 8;
  const rows = 14;
  const cells = wallCells(seed, cols * rows);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${cols * 10} ${rows * 10}`}
      preserveAspectRatio="xMidYMin slice"
      className={cn("block size-full", className)}
    >
      <rect width={cols * 10} height={rows * 10} fill="var(--tile-ground)" />
      {cells.map((c, i) =>
        c.color === null ? null : (
          <g key={i} transform={`translate(${(i % cols) * 10} ${Math.floor(i / cols) * 10}) rotate(${c.rotation} 5 5)`}>
            <Module shape={c.shape} fill={COLORS[c.color]} />
          </g>
        ),
      )}
    </svg>
  );
}

/** Um módulo para a parede toda; cor e rotação variam por célula, e algumas ficam em branco para respirar. */
export function wallCells(seed: string, count: number) {
  let h = 0x811c9dc5;
  for (const ch of seed.trim().toLowerCase()) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const next = () => {
    h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return h;
  };
  const shape = SHAPES[next() % SHAPES.length];
  return Array.from({ length: count }, () => {
    const r = next();
    // Cobalto domina, ocre e tinta pontuam, um quarto das células fica vazio.
    const pick = r % 8;
    const color = pick < 3 ? 0 : pick < 5 ? 1 : pick < 6 ? 2 : null;
    return { shape, color, rotation: ((r >>> 8) % 4) * 90 };
  });
}

import type { Estado } from "./poses";

/**
 * A cauda é uma corrente de 20 elos. Cada estado define a curva de repouso; por cima dela passa uma
 * onda que chega atrasada na ponta, e o pulo do corpo a dobra por inércia. Ela nasce fina, engrossa
 * no caminho e termina numa bolinha.
 */
type Postura = {
  /** Onde ela nasce. */
  x: number;
  y: number;
  /** Direção do primeiro elo e o quanto a curva gira até a ponta, em graus. */
  inicio: number;
  volta: number;
  /** Maior que 1 deixa a base reta e concentra a curva na ponta. */
  curva: number;
  comprimento: number;
  /** Tamanho do balanço, em graus, e velocidade. */
  amplitude: number;
  ritmo: number;
};

const SENTADO: Postura = {
  x: 180,
  y: 151,
  inicio: 4,
  volta: -315,
  curva: 1.95,
  comprimento: 187,
  amplitude: 11,
  ritmo: 1.9,
};
const POSTURAS: Record<Estado, Postura> = {
  acordado: SENTADO,
  estudando: { ...SENTADO, amplitude: 6, ritmo: 1.1 },
  mimado: { ...SENTADO, volta: -335, amplitude: 14, ritmo: 3.4 },
  feliz: { ...SENTADO, inicio: -8, volta: -290, amplitude: 20, ritmo: 11 },
  dormindo: {
    x: 236,
    y: 148,
    inicio: 4,
    volta: 132,
    curva: 0.55,
    comprimento: 98,
    amplitude: 9,
    ritmo: 1,
  },
};

const ELOS = 20;
/** A partir deste elo a ponta pode ter outra cor. */
const ELO_DA_PONTA = 14;
const RAD = Math.PI / 180;
const meiaLargura = (s: number) => 3.8 + 4.6 * s ** 1.2 + 2.6 * Math.max(0, (s - 0.8) / 0.2) ** 2;

type Ponto = { x: number; y: number; nx: number; ny: number; w: number };

function espinha(p: Postura, fase: number, inercia: number): Ponto[] {
  const passo = p.comprimento / ELOS;
  let { x, y } = p;
  const pontos: Ponto[] = [];
  for (let i = 0; i <= ELOS; i++) {
    const s = i / ELOS;
    const angulo =
      (p.inicio +
        p.volta * s ** p.curva +
        p.amplitude * s * Math.sin(fase - s * 3.1) +
        inercia * s) *
      RAD;
    pontos.push({ x, y, nx: -Math.sin(angulo), ny: Math.cos(angulo), w: meiaLargura(s) });
    x += Math.cos(angulo) * passo;
    y += Math.sin(angulo) * passo;
  }
  return pontos;
}

const n = (v: number) => v.toFixed(1);

/** Contorno fechado e liso: cada elo é ponto de controle, e a curva passa pelo meio dos vizinhos. */
function tracar(pontos: Ponto[]) {
  const lado = (sinal: 1 | -1) =>
    pontos.map((p) => [p.x + p.nx * p.w * sinal, p.y + p.ny * p.w * sinal]);
  const liso = (l: number[][]) =>
    l
      .slice(1, -1)
      .map(
        (p, i) =>
          `Q${n(p[0])} ${n(p[1])} ${n((p[0] + l[i + 2][0]) / 2)} ${n((p[1] + l[i + 2][1]) / 2)}`,
      )
      .join("");
  const ida = lado(-1);
  const volta = lado(1).reverse();
  const w = pontos[pontos.length - 1].w;
  const w0 = pontos[0].w;
  return `M${n(ida[0][0])} ${n(ida[0][1])}${liso(ida)}L${n(ida[ida.length - 1][0])} ${n(ida[ida.length - 1][1])}A${n(w)} ${n(w)} 0 0 1 ${n(volta[0][0])} ${n(volta[0][1])}${liso(volta)}L${n(volta[volta.length - 1][0])} ${n(volta[volta.length - 1][1])}A${n(w0)} ${n(w0)} 0 0 1 ${n(ida[0][0])} ${n(ida[0][1])}Z`;
}

/** Guarda a curva atual e devolve o desenho da cauda inteira e o da ponta a cada passo. */
export function criarCauda(estado: Estado) {
  const atual = { ...POSTURAS[estado] };
  let fase = 0;
  let inercia = 0;
  return (dt: number, novo: Estado, velocidadeDoPulo: number) => {
    const alvo = POSTURAS[novo];
    const k = 1 - Math.exp(-dt * 7);
    for (const c of Object.keys(alvo) as (keyof Postura)[]) atual[c] += (alvo[c] - atual[c]) * k;
    if (Number.isFinite(dt)) {
      fase += dt * atual.ritmo;
      const puxao = Math.max(-70, Math.min(70, velocidadeDoPulo * 0.16));
      inercia += (puxao - inercia) * (1 - Math.exp(-dt * 11));
    }
    const pontos = espinha(atual, fase, inercia);
    return { inteira: tracar(pontos), ponta: tracar(pontos.slice(ELO_DA_PONTA)) };
  };
}

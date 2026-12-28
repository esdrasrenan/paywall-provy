import type { CSSProperties, ReactNode } from "react";

/**
 * Cada benefício é um adesivo que faz o que promete: o horário cai na agenda, a caneta risca o item,
 * o cartão que a pessoa errou fura a fila. O desenho parado já é o fim da cena, então ele continua
 * claro para quem reduz animações. O traço é o mesmo dos adesivos do gato.
 */

/** Atraso dentro da cena, em segundos. */
const em = (s: number) => ({ "--em": `${s}s` }) as CSSProperties;

function Folha({ x, y, l, a, r = 8 }: { x: number; y: number; l: number; a: number; r?: number }) {
  return (
    <>
      <rect className="borda" x={x} y={y} width={l} height={a} rx={r} />
      <rect className="folha" x={x} y={y} width={l} height={a} rx={r} />
    </>
  );
}

const COLUNAS = [20, 31.7, 43.4, 55.1];
const LINHAS = [23.5, 34, 44.5];
const OCUPADOS = [
  [0, 0],
  [2, 0],
  [1, 1],
  [3, 1],
  [0, 2],
  [3, 2],
];

const DESENHOS = {
  agenda: (
    <>
      <Folha x={14} y={6} l={56} a={52} r={9} />
      <path className="tinta" d="M14 18v-3a9 9 0 0 1 9-9h38a9 9 0 0 1 9 9v3Z" />
      <path className="claro" d="M29 3.5v6M55 3.5v6" />
      {OCUPADOS.map(([c, l]) => (
        <rect
          key={`${c}${l}`}
          className="areia"
          x={COLUNAS[c]}
          y={LINHAS[l]}
          width="9"
          height="7.5"
          rx="2"
        />
      ))}
      <rect className="ouro cai" x={COLUNAS[2]} y={LINHAS[1]} width="9" height="18" rx="2" />
      <rect
        className="ouro cai"
        style={em(0.25)}
        x={COLUNAS[1]}
        y={LINHAS[0]}
        width="9"
        height="7.5"
        rx="2"
      />
    </>
  ),
  lista: (
    <>
      <Folha x={16} y={4} l={52} a={56} />
      <path className="risco areia" d="M40 17h18M40 32h18M40 47h14" />
      <circle className="ouro" cx="28.5" cy="17" r="5.5" />
      <path className="risco fino" d="m26 17.2 1.9 1.9 3.4-3.8" />
      <path className="risco fino" d="M37.5 17c3-2 5.5 2 8.5 0s5.5 2 8.5 0 4-1 6-.5" />
      <circle className="vazio" cx="28.5" cy="32" r="5" />
      <circle className="ouro brota" cx="28.5" cy="32" r="5.5" />
      <path
        className="risco fino desenha"
        style={em(0.15)}
        pathLength="1"
        d="m26 32.2 1.9 1.9 3.4-3.8"
      />
      <path
        className="risco fino desenha"
        style={em(0.4)}
        pathLength="1"
        d="M37.5 32c3-2 5.5 2 8.5 0s5.5 2 8.5 0 4-1 6-.5"
      />
      <circle className="vazio" cx="28.5" cy="47" r="5" />
    </>
  ),
  volta: (
    <>
      <path className="risco fino tracejado" d="M62 19C54 5 28 4 20 16" />
      <path className="risco fino" d="m19 10 .6 6.6 6.4-1.4" />
      <g className="cede">
        <Folha x={33} y={25} l={19} a={30} r={5} />
        <path className="risco areia" d="M38.5 36h8M38.5 43h5" />
        <Folha x={57} y={25} l={19} a={30} r={5} />
        <path className="risco areia" d="M62.5 36h8M62.5 43h5" />
      </g>
      <g className="fura">
        <rect className="borda" x="9" y="25" width="19" height="30" rx="5" />
        <rect className="ouro" x="9" y="25" width="19" height="30" rx="5" />
        <path className="risco" d="m15 36.5 7 7M22 36.5l-7 7" />
      </g>
    </>
  ),
  lapis: (
    <>
      <Folha x={13} y={4} l={50} a={56} />
      <rect className="rosa brota" x="18" y="31.5" width="40" height="11" rx="4" />
      <path className="risco areia" d="M31 15h23M31 26h19M31 37h12M31 48h21" />
      <g className="tinta">
        <circle cx="24" cy="15" r="2.4" />
        <circle cx="24" cy="26" r="2.4" />
        <circle cx="24" cy="37" r="2.4" />
        <circle cx="24" cy="48" r="2.4" />
      </g>
      <path className="risco desenha" style={em(0.35)} pathLength="1" d="M31 37h12" />
      <g className="escreve" style={em(0.35)}>
        <g transform="translate(45 38) rotate(38)">
          <path className="borda" d="m0 0-4-8v-22h8v22Z" />
          <path className="folha" d="m0 0-4-8h8Z" />
          <path className="ouro" d="M-4-8v-17h8v17Z" />
          <path className="rosa" d="M-4-25v-3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3Z" />
          <path className="tinta" d="m0 0-1.7-3.4h3.4Z" />
        </g>
      </g>
    </>
  ),
  livro: (
    <>
      <path
        className="borda"
        d="M42 15C33 9 20 8 7 10v43c13-2 26-1 35 5 9-6 22-7 35-5V10c-13-2-26-1-35 5Z"
      />
      <path
        className="tinta"
        d="M42 15C33 9 20 8 7 10v43c13-2 26-1 35 5 9-6 22-7 35-5V10c-13-2-26-1-35 5Z"
      />
      <path
        className="folha"
        d="M42 14C34 8 23 6.5 11 8v40c12-1.5 23 0 31 6 8-6 19-7.5 31-6V8c-12-1.5-23 0-31 6Z"
      />
      <path
        className="risco areia"
        d="M18 18c6-.4 11 .5 16 3M18 27c6-.4 11 .5 16 3M18 36c4-.3 7 0 10 1M66 18c-6-.4-11 .5-16 3M66 27c-6-.4-11 .5-16 3M66 36c-4-.3-7 0-10 1"
      />
      <path className="ouro" d="M58 6.8c3-.3 6-.3 8 0V25l-4-3.5-4 3.5Z" />
      <g className="folheia">
        <path className="folha" d="M42 14C34 8 23 6.5 11 8v40c12-1.5 23 0 31 6Z" />
        <path
          className="risco areia"
          d="M18 18c6-.4 11 .5 16 3M18 27c6-.4 11 .5 16 3M18 36c4-.3 7 0 10 1"
        />
      </g>
      <path className="risco fino" d="M42 14v40" />
    </>
  ),
  relogio: (
    <>
      <g transform="rotate(4 60 32)">
        <Folha x={45} y={7} l={31} a={50} r={7} />
        <text x="60.5" y="21">
          2ª
        </text>
        <path
          className="risco fino desenha"
          style={em(0.7)}
          pathLength="1"
          d="M52 31c3-2 5 2 8 0s5 2 9 0"
        />
        <path
          className="risco fino desenha"
          style={em(0.95)}
          pathLength="1"
          d="M52 39c3-2 5 2 8 0s5 2 9 0"
        />
        <path
          className="risco fino desenha"
          style={em(1.2)}
          pathLength="1"
          d="M52 47c3-2 5 2 8 0"
        />
      </g>
      <g transform="rotate(-4 24 32)">
        <Folha x={8} y={7} l={31} a={50} r={7} />
        <text x="23.5" y="21">
          1ª
        </text>
        {[30, 39, 48].flatMap((y) =>
          [15.5, 23.5, 31.5].map((x) => (
            <circle key={`${x}${y}`} className="vazio" cx={x} cy={y} r="2.7" />
          )),
        )}
        <circle className="tinta brota" cx="23.5" cy="30" r="3.3" />
        <circle className="tinta brota" style={em(0.2)} cx="15.5" cy="39" r="3.3" />
        <circle className="tinta brota" style={em(0.4)} cx="31.5" cy="48" r="3.3" />
      </g>
    </>
  ),
  papel: (
    <>
      <g className="sai" style={em(0.2)}>
        <g transform="rotate(14 60 38)">
          <Folha x={49} y={20} l={24} a={33} r={5} />
          <path className="risco areia" d="M56 31h10M56 38h6" />
        </g>
      </g>
      <g className="sai">
        <g transform="rotate(3 50 38)">
          <rect className="borda" x="39" y="20" width="24" height="33" rx="5" />
          <rect className="ouro" x="39" y="20" width="24" height="33" rx="5" />
          <path className="risco" d="M46 32h10M46 39h6" />
        </g>
      </g>
      <path
        className="borda"
        d="M16 5h17l11 11v36a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7Z"
      />
      <path
        className="folha"
        d="M16 5h17l11 11v36a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7Z"
      />
      <path className="areia" d="M33 5v8a3 3 0 0 0 3 3h8Z" />
      <rect className="tinta" x="13.5" y="22" width="26" height="13" rx="4" />
      <text className="claro" x="26.5" y="32">
        PDF
      </text>
      <path className="risco areia" d="M16 43h20M16 50h12" />
    </>
  ),
  falta: (
    <>
      <Folha x={9} y={11} l={66} a={42} r={10} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x = 21 + (i % 4) * 14;
        const y = i < 4 ? 24 : 40;
        return i < 3 ? (
          <g key={i}>
            <circle className="rosa" cx={x} cy={y} r="5.5" />
            <path className="risco fino" d={`m${x - 2} ${y - 2} 4 4m0-4-4 4`} />
          </g>
        ) : (
          <g key={i}>
            <circle className="vazio" cx={x} cy={y} r="5" />
            <circle className="ouro brota" style={em((i - 3) * 0.13)} cx={x} cy={y} r="5.5" />
          </g>
        );
      })}
    </>
  ),
  grade: (
    <>
      <path
        className="risco"
        d="M8 13V8a4 4 0 0 1 4-4h5M67 4h5a4 4 0 0 1 4 4v5M76 51v5a4 4 0 0 1-4 4h-5M17 60h-5a4 4 0 0 1-4-4v-5"
      />
      <Folha x={15} y={10} l={54} a={44} r={7} />
      {["azul", "", "rosa", "ouro", "", "verde", "rosa", "", "ouro", "azul", "", "verde"].map(
        (cor, i) => (
          <rect
            key={i}
            className={cor ? `${cor} brota` : "creme"}
            style={em((i % 4) * 0.12 + Math.floor(i / 4) * 0.08)}
            x={20 + (i % 4) * 11.5}
            y={15.5 + Math.floor(i / 4) * 11.5}
            width="9.5"
            height="10"
            rx="2.5"
          />
        ),
      )}
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomeDaMiniatura = keyof typeof DESENHOS;

/** `vez`: a posição na fila. As três cenas se revezam, para só uma se mexer de cada vez. */
export function Miniatura({ nome, vez }: { nome: NomeDaMiniatura; vez: number }) {
  return (
    <svg
      viewBox="0 0 84 64"
      className="miniatura"
      style={{ "--vez": vez } as CSSProperties}
      aria-hidden="true"
    >
      {DESENHOS[nome]}
    </svg>
  );
}

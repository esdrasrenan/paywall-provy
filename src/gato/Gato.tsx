import { useRef } from "react";
import { useAnimacao } from "./animar";
import type { Humor, Pelo } from "./tipos";

/**
 * O gato no traço do Provy: cabeça que afina para o queixo, olhos em pílula, bochechas, boquinha e
 * um contorno branco de adesivo em volta da silhueta inteira.
 *
 * As peças são desenhadas duas vezes: por baixo em branco e mais grossas, por cima com a cor. Assim o
 * contorno segue o movimento sem filtro, que ficaria pesado e serrilhado no Safari. O que tem data-p
 * é movido por animar.ts.
 */
const CRANIO =
  "M-50.5-20C-50.5-32-30-37.5 0-37.5S50.5-32 50.5-20C50.5-6 47 9 38 22 28 37 14 45 0 45S-28 37-38 22C-47 9-50.5-6-50.5-20Z";
const ORELHA_E =
  "M-44 9C-48 1-50-7-50.5-14-52.5-30-50-48-45-56-41-62.5-34-62.5-28.5-57-21-50-14-43-7-35.5L-14-12Z";
const ORELHA_D =
  "M44 9C48 1 50-7 50.5-14 52.5-30 50-48 45-56 41-62.5 34-62.5 28.5-57 21-50 14-43 7-35.5L14-12Z";
const MIOLO_E = "M-44-24C-44-37-42-45-39.5-47.5-37.5-49.5-35-48.5-33-46L-24-33Z";
const MIOLO_D = "M44-24C44-37 42-45 39.5-47.5 37.5-49.5 35-48.5 33-46L24-33Z";
const BIGODES = "M-43 3-61-3M-42 14.5-58 18M43 3 61-3M42 14.5 58 18";
const CORPO =
  "M160 98C149 98 143 105 141 114 138 126 130 134 128 146 127 155 132 160 141 160H179C188 160 193 155 192 146 190 134 182 126 179 114 177 105 171 98 160 98Z";
const LOMBO = "M150 160C150 122 170 103 200 103 233 103 252 128 252 149 252 156 247 160 240 160Z";
const BOCA = "M-7.4 20.8C-7 25.2-.6 25.2 0 21.6 .6 25.2 7 25.2 7.4 20.8";

export function Gato({
  humor,
  pelo,
  mimo = false,
  className = "",
}: {
  humor: Humor;
  pelo: Pelo;
  /** Alguém está passando a mão nele. */
  mimo?: boolean;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const estado = mimo && humor === "acordado" ? "mimado" : humor;
  useAnimacao(svg, estado);

  return (
    <svg
      ref={svg}
      viewBox="0 0 320 200"
      className={`gato ${className}`}
      data-pelo={pelo}
      data-humor={estado}
      aria-hidden="true"
    >
      <g data-p="salto">
        <Bandeira />
        <g className="gato-contorno">
          <Pecas />
        </g>
        <Pecas pelo={pelo} />
        <Notebook />
        <Pata lado="E" />
        <Pata lado="D" />
      </g>
      {humor === "dormindo" && <Ronco />}
    </svg>
  );
}

/** Só o rosto: serve de avatar, ícone de menu ou tela vazia. */
export function RostoGato({
  pelo,
  simples = false,
  className = "",
}: {
  pelo: Pelo;
  /** Sem bochechas nem boca, que viram borrão abaixo de uns 40 px. */
  simples?: boolean;
  className?: string;
}) {
  const cabeca = (
    <>
      <path d={BIGODES} className="gato-bigodes" />
      <path d={ORELHA_E} fill="var(--orelha)" />
      <path d={ORELHA_D} fill="var(--orelha)" />
      <path d={MIOLO_E} fill="var(--miolo)" />
      <path d={MIOLO_D} fill="var(--miolo)" />
      <path d={CRANIO} fill="var(--corpo)" />
    </>
  );
  return (
    <svg
      viewBox="-72 -69 144 121"
      className={`gato ${className}`}
      data-pelo={pelo}
      aria-hidden="true"
    >
      <g className="gato-contorno">{cabeca}</g>
      {cabeca}
      <Manchas pelo={pelo} />
      {pelo === "frajola" && <Focinho />}
      <path d="M-13.8-1.3V9.3M13.8-1.3V9.3" className="gato-olho" strokeWidth="11" />
      {!simples && (
        <>
          <Bochechas />
          <path d={BOCA} className="gato-boca" />
        </>
      )}
    </svg>
  );
}

/** A silhueta. Sem pelo, é a camada do contorno: as mesmas formas, sem os detalhes de dentro. */
function Pecas({ pelo }: { pelo?: Pelo }) {
  return (
    <>
      <path data-p="cauda" fill="var(--cauda)" />
      {pelo && <path data-p="ponta" fill="var(--ponta)" />}
      <g data-p="corpo">
        <path d={CORPO} fill="var(--corpo)" />
        <ellipse cx="135" cy="153" rx="14" ry="7.5" fill="var(--corpo)" />
        <ellipse cx="185" cy="153" rx="14" ry="7.5" fill="var(--corpo)" />
        {pelo && <ellipse cx="160" cy="124" rx="13" ry="19" fill="var(--peito)" />}
      </g>
      <g data-p="lombo">
        <path d={LOMBO} fill="var(--corpo)" />
      </g>
      <path data-p="bracoE" className="gato-braco" />
      <path data-p="bracoD" className="gato-braco" />
      <g data-p="cabeca">
        <g data-p="bigodes">
          <path d={BIGODES} className="gato-bigodes" />
        </g>
        <g data-p="orelhas">
          <g data-p="orelhaE">
            <path d={ORELHA_E} fill="var(--orelha)" />
            {pelo && <path d={MIOLO_E} fill="var(--miolo)" />}
          </g>
          <g data-p="orelhaD">
            <path d={ORELHA_D} fill="var(--orelha)" />
            {pelo && <path d={MIOLO_D} fill="var(--miolo)" />}
          </g>
        </g>
        <path d={CRANIO} fill="var(--corpo)" />
        {pelo && (
          <>
            <g data-p="manchas">
              <Manchas pelo={pelo} />
            </g>
            <g data-p="bochechas">
              <Bochechas />
            </g>
            <g data-p="rosto">
              {pelo === "frajola" && <Focinho />}
              <g data-p="olhos">
                <Olho lado="E" />
                <Olho lado="D" />
              </g>
              <path d={BOCA} className="gato-boca" />
            </g>
          </>
        )}
        <Capelo />
      </g>
    </>
  );
}

function Olho({ lado }: { lado: "E" | "D" }) {
  return (
    <g data-p={`olho${lado}`} className="gato-olho">
      <path data-p={`pilula${lado}`} d="M0-5.3V5.3" strokeWidth="11" />
      <path data-p={`arco${lado}`} d="M-6.5 3Q0-6.5 6.5 3" strokeWidth="4.6" />
      <path data-p={`sono${lado}`} d="M-6.5 0Q0 7.5 6.5 0" strokeWidth="4.6" />
    </g>
  );
}

function Bochechas() {
  return (
    <>
      <ellipse cx="-26.5" cy="18.2" rx="6.4" ry="4" fill="var(--bochecha)" />
      <ellipse cx="26.5" cy="18.2" rx="6.4" ry="4" fill="var(--bochecha)" />
    </>
  );
}

/**
 * O focinho branco do frajola: um risco entre os olhos que abre em volta da boca. Ele anda junto com
 * a boca, então precisa caber inteiro no rosto, com preto em volta até no olhar mais extremo. Se
 * encostasse no queixo, escorregaria por cima da borda e viraria uma barba. Também guarda um respiro
 * dos olhos, que andam de lado quando ele lê.
 */
function Focinho() {
  return (
    <path
      d="M0-12C1.6-12 1.9-6 2.1 0 2.3 6 2.2 14.6 7 17.3 12.6 17.8 16.7 21 16.2 26.4 15.5 32 8 34.5 0 34.5S-15.5 32-16.2 26.4C-16.7 21-12.6 17.8-7 17.3-2.2 14.6-2.3 6-2.1 0-1.9-6-1.6-12 0-12Z"
      fill="var(--mascara)"
    />
  );
}

/** As manchas pintadas na cabeça. Quase não andam: são do pelo, e não do rosto. */
function Manchas({ pelo }: { pelo: Pelo }) {
  if (pelo === "siames")
    return (
      <path
        d="M0-29C22-29 38-16 37 2 36 21 18 40 0 40S-36 21-37 2C-38-16-22-29 0-29Z"
        fill="var(--mascara)"
      />
    );
  if (pelo === "caramelo" || pelo === "cinza")
    return (
      <path
        d="M0-32v13M-12-30l2 9M12-30l-2 9"
        stroke="var(--linha)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    );
  return null;
}

/** Fica por cima de tudo, até do notebook. Apoiada numa borda, ganha o contorno branco inteiro. */
function Pata({ lado }: { lado: "E" | "D" }) {
  return (
    <g data-p={`pata${lado}`} className="gato-pata">
      <ellipse rx="11" ry="9.3" fill="var(--pata)" />
    </g>
  );
}

function Capelo() {
  return (
    <g data-p="capelo">
      <path
        d="M-17.5-37V-26C-17.5-20.5-9-17.5 0-17.5S17.5-20.5 17.5-26V-37Z"
        fill="var(--laranja-escuro)"
      />
      <path
        d="M-2-57.5Q0-58.5 2-57.5L33.5-44.5Q36-43 33.5-41.5L2-28.5Q0-27.5-2-28.5L-33.5-41.5Q-36-43-33.5-44.5Z"
        fill="var(--ouro)"
      />
      <g className="gato-borla">
        <path d="M0-43 22-36.5Q24-36 24-34V-25" />
        <circle cy="-43" r="2.5" />
        <path d="M21.5-25H26.5L28.5-14Q24-12 19.5-14Z" />
      </g>
    </g>
  );
}

const CASAS = Array.from({ length: 24 }, (_, i) => [i % 6, Math.floor(i / 6)]).filter(
  ([x, y]) => (x + y) % 2 === 0,
);

function Bandeira() {
  const pano = "M-3-60H-45V-34H-3Z";
  return (
    <g data-p="bandeira">
      <g className="gato-contorno">
        <path d="M0 0V-62" strokeLinecap="round" />
        <g data-p="pano">
          <path d={pano} />
        </g>
      </g>
      <path d="M0 0V-62" stroke="var(--laranja)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cy="-63" r="3.8" fill="var(--ouro)" />
      <g data-p="pano">
        <path d={pano} fill="white" />
        {CASAS.map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={-45 + x * 7}
            y={-60 + y * 6.5}
            width="7"
            height="6.5"
            fill="var(--tinta)"
          />
        ))}
      </g>
    </g>
  );
}

const BLOCOS = ["ouro", "laranja", "ouro", "tinta", "ouro", "laranja"].flatMap((cor, i) => [
  { cor, x: 113 + i * 16, y: 118 },
  { cor: i % 2 ? "ouro" : "tinta", x: 113 + i * 16, y: 135 },
]);

/** A semana de estudos, que vai se enchendo enquanto o foco roda. */
function Notebook() {
  const tampa = <rect x="101" y="98" width="118" height="59" rx="9" fill="var(--tinta)" />;
  const base = "M103 154H217L225 160Q225 164 221 164H99Q95 164 95 160Z";
  return (
    <g data-p="notebook">
      <g className="gato-contorno">
        {tampa}
        <path d={base} />
      </g>
      {tampa}
      <rect x="106.5" y="103.5" width="107" height="49" rx="4.5" fill="var(--papel)" />
      <rect x="136" y="108.5" width="28" height="4.5" rx="2.25" fill="var(--tinta)" />
      <rect x="169" y="108.5" width="14" height="4.5" rx="2.25" fill="var(--ouro)" />
      {BLOCOS.map((b) => (
        <rect
          key={`${b.x}-${b.y}`}
          data-p="bloco"
          className="gato-bloco"
          style={{ "--cor": `var(--${b.cor})` } as React.CSSProperties}
          x={b.x}
          y={b.y}
          width="13"
          height="14"
          rx="3"
        />
      ))}
      <path d={base} fill="var(--creme)" />
      <path d="M95 160H225Q225 164 221 164H99Q95 164 95 160Z" fill="var(--laranja)" />
    </g>
  );
}

function Ronco() {
  return (
    <>
      {[
        [80, 60, 19, 0],
        [66, 44, 26, 1.2],
      ].map(([x, y, tamanho, atraso]) => (
        <text
          key={x}
          x={x}
          y={y}
          fontSize={tamanho}
          className="gato-ronco"
          style={{ animationDelay: `${atraso}s` }}
        >
          z
        </text>
      ))}
    </>
  );
}

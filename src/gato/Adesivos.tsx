import type { CSSProperties, ReactNode } from "react";

/** Os objetos que flutuam atrás do gato, no estilo das telas de boas-vindas do Provy. */

/** Uma medida do desenho (320 de largura), já na escala da cena. */
export const u = (n: number) => `calc(var(--u) * ${n})`;

function Adesivo({
  x,
  y,
  largura,
  altura,
  giro,
  atraso,
  children,
}: {
  x: number;
  y: number;
  largura: number;
  altura: number;
  giro: number;
  atraso: number;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      className="gato-adesivo"
      style={
        {
          left: u(x),
          top: u(y),
          width: u(largura),
          "--giro": `${giro}deg`,
          animationDelay: `${atraso}s`,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** O cronômetro de 25 minutos. */
export function Celular({ x, y }: { x: number; y: number }) {
  return (
    <Adesivo x={x} y={y} largura={76} altura={134} giro={-11} atraso={-2}>
      <rect className="gato-borda" x="5" y="5" width="66" height="124" rx="16" />
      <rect x="5" y="5" width="66" height="124" rx="16" fill="var(--tinta)" />
      <rect x="10.5" y="10.5" width="55" height="113" rx="11" fill="var(--papel)" />
      <rect x="28" y="15" width="20" height="6" rx="3" fill="var(--tinta)" />
      <g fill="none" strokeWidth="6" strokeLinecap="round">
        <circle cx="38" cy="51" r="20" stroke="var(--creme)" />
        <path d="M38 31A20 20 0 1 1 18.3 54.5" stroke="var(--ouro)" />
      </g>
      <text x="38" y="54.6" fontSize="10.5" textAnchor="middle">
        25:00
      </text>
      <circle cx="19.5" cy="83" r="2.8" fill="var(--ouro)" />
      <circle cx="19.5" cy="94" r="2.8" fill="var(--creme)" />
      <path d="M28 83H55" stroke="var(--tinta)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 94H46" stroke="var(--areia)" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="15" y="104" width="46" height="14" rx="7" fill="var(--tinta)" />
      <path d="M36 108v6M40.5 108v6" stroke="var(--ouro)" strokeWidth="2" strokeLinecap="round" />
    </Adesivo>
  );
}

const MARCADAS = new Set([2, 5, 13, 16, 24, 28]);

/** A folha de respostas com a nota 10. */
export function Simulado({ x, y }: { x: number; y: number }) {
  return (
    <Adesivo x={x} y={y} largura={116} altura={148} giro={9} atraso={-5}>
      <rect className="gato-borda" x="5" y="5" width="106" height="138" rx="13" />
      <rect x="5" y="5" width="106" height="138" rx="13" fill="var(--papel)" />
      <text x="15" y="29" fontSize="14.5">
        Simulado
      </text>
      <path d="M17.5 38H52" stroke="var(--areia)" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="96" cy="24" r="10" fill="var(--ouro)" />
      <text x="95.6" y="28.2" fontSize="11.5" textAnchor="middle">
        10
      </text>
      {Array.from({ length: 30 }, (_, i) => (
        <circle
          key={i}
          cx={24 + (i % 5) * 17}
          cy={54 + Math.floor(i / 5) * 15.5}
          r="5"
          fill={MARCADAS.has(i) ? "var(--tinta)" : "white"}
          stroke={MARCADAS.has(i) ? "var(--tinta)" : "var(--areia)"}
          strokeWidth="1.6"
        />
      ))}
    </Adesivo>
  );
}

/** Um svg por estrela: como elemento da página, a animação roda fora da thread principal. */
export function Estrela({
  x,
  y,
  tamanho,
  atraso = 0,
}: {
  x: number;
  y: number;
  tamanho: number;
  atraso?: number;
}) {
  return (
    <svg
      viewBox="-12 -12 24 24"
      className="gato-estrela"
      style={{ left: u(x), top: u(y), width: u(tamanho), animationDelay: `${atraso}s` }}
      aria-hidden="true"
    >
      <path d="M0-11C.8-11 1.2-10.2 1.5-9 2.8-3.8 3.8-2.8 9-1.5 10.2-1.2 11-.8 11 0S10.2 1.2 9 1.5C3.8 2.8 2.8 3.8 1.5 9 1.2 10.200.8 11 0 11S-1.2 10.2-1.5 9C-2.8 3.8-3.8 2.8-9 1.5-10.2 1.2-11 .8-11 0S-10.2-1.2-9-1.5C-3.8-2.8-2.8-3.8-1.5-9-1.2-10.2-.8-11 0-11Z" />
    </svg>
  );
}

/** Os dois risquinhos de vento. */
export function Vento({ x, y }: { x: number; y: number }) {
  return (
    <svg
      viewBox="0 0 52 24"
      className="gato-vento"
      style={{ left: u(x), top: u(y), width: u(52) }}
      aria-hidden="true"
    >
      <path d="M3 10Q25 0 49 5M13 21Q27 15 41 18" />
    </svg>
  );
}

import { type CSSProperties, type PointerEvent, useRef, useState } from "react";
import { Celular, Estrela, Simulado, u, Vento } from "./Adesivos";
import { Gato } from "./Gato";
import type { Humor, Pelo } from "./tipos";

export type Livro = { titulo: string; aoAbrir?: () => void };

/**
 * O gato com o cenário.
 *
 * O desenho usa um bloco de 320 de largura, e ele senta na linha 160. Com livros, a pilha continua
 * abaixo dessa linha, e os adesivos flutuam atrás dele. Sem livros, a cena termina ali: encoste a
 * base dela na borda de cima de um card, e um morrinho da cor do card nasce atrás do gato.
 */
const ASSENTO = 160;
const PILHA = [
  { altura: 34, largura: 254, recuo: 32 },
  { altura: 35, largura: 240, recuo: 46 },
  { altura: 37, largura: 278, recuo: 20 },
];

export function CenaDoGato({
  humor,
  pelo = "provy",
  livros = [],
  aoTocar,
  rotulo = "Fazer carinho no gato",
  className = "",
  style,
}: {
  humor: Humor;
  pelo?: Pelo;
  /** Até três, de cima para baixo. Sem nenhum, ele senta na borda do que estiver embaixo. */
  livros?: Livro[];
  aoTocar?: () => void;
  rotulo?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const [mimo, setMimo] = useState(false);
  const afago = useRef(0);
  const ultimo = useRef<{ x: number; y: number }>(undefined);

  // Carinho é ir e voltar com o ponteiro ou com o dedo: só passar por cima não conta.
  const passarAMao = (e: PointerEvent) => {
    const p = ultimo.current;
    if (p) afago.current += Math.hypot(e.clientX - p.x, e.clientY - p.y);
    ultimo.current = { x: e.clientX, y: e.clientY };
    if (afago.current > 90) setMimo(true);
  };
  const soltar = () => {
    afago.current = 0;
    ultimo.current = undefined;
    setMimo(false);
  };

  const usados = livros.slice(0, PILHA.length);
  const formatos = PILHA.slice(PILHA.length - usados.length);
  const altura = ASSENTO + formatos.reduce((soma, f) => soma + f.altura, 0);

  return (
    <div className={`gato-cena ${className}`} style={{ height: u(altura), ...style }}>
      {usados.length ? (
        <>
          <Vento x={-16} y={2} />
          <Simulado x={218} y={-16} />
          <Celular x={-18} y={36} />
          <Estrela x={84} y={-14} tamanho={20} />
          <Estrela x={-34} y={128} tamanho={15} atraso={1.4} />
        </>
      ) : (
        <>
          <Morrinho />
          <Estrela x={46} y={52} tamanho={24} />
          <Estrela x={272} y={34} tamanho={20} atraso={1.4} />
        </>
      )}
      {usados.map((livro, i) => {
        const f = formatos[i];
        const Lombada = livro.aoAbrir ? "button" : "span";
        return (
          <Lombada
            key={livro.titulo}
            {...(livro.aoAbrir && { type: "button" as const, onClick: livro.aoAbrir })}
            className="gato-livro"
            data-lombada={PILHA.indexOf(f) + 1}
            style={{
              top: u(ASSENTO + formatos.slice(0, i).reduce((soma, x) => soma + x.altura, 0)),
              left: u(f.recuo),
              width: u(f.largura),
              height: u(f.altura),
            }}
          >
            <span>{livro.titulo}</span>
          </Lombada>
        );
      })}
      <Gato humor={humor} pelo={pelo} mimo={mimo} className="gato-inteiro" />
      {humor === "feliz" && <Festa />}
      <button
        type="button"
        className="gato-toque"
        aria-label={rotulo}
        onClick={aoTocar}
        onPointerMove={passarAMao}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
      />
    </div>
  );
}

/** O fundo do card: degradê e dois círculos claros que respiram devagar. Vai antes do conteúdo. */
export function Fundo({ className = "" }: { className?: string }) {
  return (
    <div className={`gato-fundo ${className}`} aria-hidden="true">
      <i />
    </div>
  );
}

/** O corte na altura da cena é o que faz o morrinho parecer nascer do card. */
function Morrinho() {
  return (
    <svg viewBox={`0 0 320 ${ASSENTO}`} className="gato-morrinho" aria-hidden="true">
      <circle cx="166" cy="124" r="104" />
      <circle cx="166" cy="124" r="78" />
    </svg>
  );
}

const TRACOS = Array.from({ length: 12 }, (_, i) => ({
  angulo: i * 30 + 12,
  cor: ["var(--gato-estrela, white)", "var(--laranja)", "var(--tinta)"][i % 3],
  longe: 128 + (i % 4) * 9,
  atraso: 0.24 + (i % 4) * 0.02,
}));

/** Tracinhos saltam de trás do gato quando ele comemora. */
function Festa() {
  return (
    <svg viewBox="0 0 320 264" className="gato-festa" aria-hidden="true">
      {TRACOS.map((t) => (
        <g key={t.angulo} transform={`translate(160 100) rotate(${t.angulo})`}>
          <path
            d="M0 0h11"
            stroke={t.cor}
            style={{ "--longe": `${t.longe}px`, animationDelay: `${t.atraso}s` } as CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}

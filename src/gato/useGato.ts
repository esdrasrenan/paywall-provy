import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import type { Humor } from "./tipos";

/** Quanto ele demora para voltar a dormir. No toque não existe "passar por cima", então espera mais. */
const SONECA = { mouse: 2200, toque: 6000 };
const COMEMORACAO = 1800;

/**
 * Decide o humor do gato. Espalhe `area` no elemento que deve acordá-lo (o card inteiro, por
 * exemplo) e chame `comemorar` quando algo der certo: tarefa concluída, foco encerrado, meta batida.
 */
export function useGato({
  estudando = false,
  acordado = false,
}: {
  /** Há uma sessão de foco rodando: ele abre o notebook e estuda junto. */
  estudando?: boolean;
  /** Deixa de dormir quando está sozinho. Use nos dias que têm estudo marcado. */
  acordado?: boolean;
} = {}) {
  const [perto, setPerto] = useState(false);
  const [feliz, setFeliz] = useState(false);
  const sono = useRef<ReturnType<typeof setTimeout>>(undefined);
  const festa = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(sono.current);
      clearTimeout(festa.current);
    },
    [],
  );

  const chegou = useCallback(() => {
    clearTimeout(sono.current);
    setPerto(true);
  }, []);
  const saiu = useCallback((e: PointerEvent) => {
    clearTimeout(sono.current);
    sono.current = setTimeout(
      () => setPerto(false),
      e.pointerType === "touch" ? SONECA.toque : SONECA.mouse,
    );
  }, []);
  const comemorar = useCallback(() => {
    clearTimeout(festa.current);
    setFeliz(true);
    festa.current = setTimeout(() => setFeliz(false), COMEMORACAO);
  }, []);

  const humor: Humor = feliz
    ? "feliz"
    : estudando
      ? "estudando"
      : perto || acordado
        ? "acordado"
        : "dormindo";

  return { humor, comemorar, area: { onPointerEnter: chegou, onPointerLeave: saiu } };
}

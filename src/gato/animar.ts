import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { criarCauda } from "./cauda";
import { type Estado, type Olho, OLHOS, type Pose, POSES } from "./poses";

/**
 * O movimento do gato. O React desenha as peças uma vez; daqui para frente, cada quadro escreve
 * direto nos atributos do SVG das peças marcadas com data-p. O contorno branco e o gato têm as
 * mesmas peças, e por isso andam sempre juntos.
 */
type Mola = { v: number; vel: number };
type Gesto = "orelhaE" | "orelhaD" | "inclinar" | "acenar" | "piscadela";

const DURACAO: Record<Gesto, number> = {
  orelhaE: 0.42,
  orelhaD: 0.42,
  inclinar: 1.5,
  acenar: 1.4,
  piscadela: 0.65,
};
const GESTOS = Object.keys(DURACAO) as Gesto[];
/** Estudando, ele só mexe a orelha: nada que tire a atenção de quem está em foco. */
const GESTOS_QUIETOS: Gesto[] = ["orelhaE", "orelhaD"];

const sorteio = (a: number, b: number) => a + Math.random() * (b - a);
const f = (v: number) => v.toFixed(2);

/** Passos curtos: a mola não explode quando a aba volta depois de um tempo parada. */
function puxar(m: Mola, alvo: number, dt: number, rigidez: number, atrito: number) {
  if (!Number.isFinite(dt)) {
    m.v = alvo;
    m.vel = 0;
    return;
  }
  for (let resto = dt; resto > 0; resto -= 0.012) {
    const h = Math.min(resto, 0.012);
    m.vel += (rigidez * (alvo - m.v) - atrito * m.vel) * h;
    m.v += m.vel * h;
  }
}

/** Valor de uma sequência de quadros-chave no instante t (0 a 1), com freada em cada um. */
function quadros(t: number, tempos: number[], valores: number[]) {
  if (t >= 1) return valores[valores.length - 1];
  const i = tempos.findLastIndex((x) => x <= t);
  const u = (t - tempos[i]) / (tempos[i + 1] - tempos[i]);
  return valores[i] + (valores[i + 1] - valores[i]) * (u * u * (3 - 2 * u));
}

// O pulo: abaixa para pegar impulso, estica no ar, amassa na chegada e quica uma vez.
const PULO = [0, 0.13, 0.36, 0.55, 0.7, 0.86, 1];
const PULO_ALTURA = [0, 0, -30, 0, -10, 0, 0];
const PULO_CORPO = [1, 0.86, 1.07, 0.9, 1.03, 0.98, 1];

function criarGato(svg: SVGSVGElement, estadoInicial: Estado) {
  const pecas = new Map<string, Element[]>();
  for (const el of svg.querySelectorAll("[data-p]")) {
    const nome = el.getAttribute("data-p") ?? "";
    pecas.set(nome, [...(pecas.get(nome) ?? []), el]);
  }
  const por = (nome: string, atributo: string, valor: string) => {
    for (const el of pecas.get(nome) ?? []) el.setAttribute(atributo, valor);
  };
  const mover = (nome: string, valor: string) => por(nome, "transform", valor);
  const mostrar = (nome: string, sim: boolean) =>
    por(nome, "visibility", sim ? "inherit" : "hidden");

  let estado = estadoInicial;
  const pose = Object.fromEntries(
    Object.entries(POSES[estado]).map(([k, v]) => [k, { v, vel: 0 }]),
  ) as Record<keyof Pose, Mola>;
  const cauda = criarCauda(estado);

  // Para onde ele olha, de -1 a 1. Os olhos chegam primeiro e a cabeça vem atrás, com peso.
  const alvo = { x: 0, y: 0 };
  const olho = { x: { v: 0, vel: 0 }, y: { v: 0, vel: 0 } };
  const cabeca = { x: { v: 0, vel: 0 }, y: { v: 0, vel: 0 } };
  const inclinado: Mola = { v: 0, vel: 0 };
  const palpebras = {
    E: { forma: OLHOS[estado], abertura: 1 },
    D: { forma: OLHOS[estado], abertura: 1 },
  };

  let relogio = 0;
  let noEstado = 0;
  let folego = 0;
  let ronrom = 0;
  let olharDaLeitura = 0;
  let semPonteiro = 0;
  let proximoPasseio = 0;
  let proximaPiscada = sorteio(0.9, 2.4);
  let proximoGesto = sorteio(1.8, 4.2);
  let gesto: Gesto | null = null;
  let noGesto = 0;
  let puloAntes = 0;

  /** Piscadas e gestos em intervalos irregulares: repetição marcada é o que faz parecer robô. */
  function viver(dt: number) {
    if (estado !== "acordado" && estado !== "estudando") {
      gesto = null;
      return;
    }
    proximaPiscada -= dt;
    if (proximaPiscada < -0.11) proximaPiscada = Math.random() < 0.25 ? 0.13 : sorteio(2.2, 5.2);
    if (gesto) {
      noGesto += dt;
      if (noGesto < DURACAO[gesto]) return;
      gesto = null;
      proximoGesto = estado === "estudando" ? sorteio(7, 14) : sorteio(2.6, 6);
      return;
    }
    proximoGesto -= dt;
    if (proximoGesto > 0) return;
    const opcoes = estado === "estudando" ? GESTOS_QUIETOS : GESTOS;
    gesto = opcoes[Math.floor(Math.random() * opcoes.length)];
    noGesto = 0;
  }

  /** Sem ponteiro por perto (ou no celular), ele passeia o olhar sozinho. */
  function olhar(dt: number) {
    if (estado === "acordado") {
      semPonteiro += Number.isFinite(dt) ? dt : 0;
      proximoPasseio -= dt;
      if (semPonteiro > 4.5 && proximoPasseio < 0) {
        const parado = Math.random() < 0.4;
        alvo.x = parado ? 0 : sorteio(-0.9, 0.9);
        alvo.y = parado ? 0 : sorteio(-0.5, 0.6);
        proximoPasseio = 2.6;
      }
    } else {
      alvo.x = 0;
      alvo.y = estado === "estudando" ? 0.8 : 0;
    }
    for (const eixo of ["x", "y"] as const) {
      puxar(olho[eixo], alvo[eixo], dt, 840, 64);
      puxar(cabeca[eixo], alvo[eixo], dt, 186, 21);
    }
  }

  /** Trocar de expressão passa por uma piscada: a de antes achata, a nova abre. */
  function abrirOlhos(dt: number) {
    for (const lado of ["E", "D"] as const) {
      const p = palpebras[lado];
      const forma: Olho = gesto === "piscadela" && lado === "D" ? "arco" : OLHOS[estado];
      const fechar = p.forma !== forma || (proximaPiscada < 0 && forma === "pilula");
      if (!Number.isFinite(dt)) {
        p.forma = forma;
        p.abertura = 1;
      } else {
        p.abertura = Math.max(0.12, Math.min(1, p.abertura + (fechar ? -dt : dt) / 0.075));
        if (p.abertura === 0.12) p.forma = forma;
      }
      for (const o of ["pilula", "arco", "sono"] as const) mostrar(`${o}${lado}`, o === p.forma);
      mover(`olho${lado}`, `translate(${lado === "E" ? -13.8 : 13.8} 4) scale(1 ${f(p.abertura)})`);
    }
  }

  function braco(lado: "E" | "D", x: number, y: number, curva: number) {
    const sinal = lado === "E" ? 1 : -1;
    const ombroX = 160 - 12 * sinal;
    const ombroY = pose.ombros.v;
    const dx = x - ombroX;
    const dy = y - ombroY;
    const d = Math.hypot(dx, dy) || 1;
    const cx = ombroX + dx / 2 + ((dy * sinal) / d) * curva;
    const cy = ombroY + dy / 2 - ((dx * sinal) / d) * curva;
    por(`braco${lado}`, "d", `M${f(ombroX)} ${f(ombroY)}Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`);
    mover(`pata${lado}`, `translate(${f(x)} ${f(y)})`);
    por(`pata${lado}`, "stroke-width", f(Math.max(0, pose.apoio.v) * 8));
  }

  /** Um quadro. Com dt infinito, vai direto para a pose final: é o movimento reduzido. */
  function passo(dt: number, novo: Estado) {
    const direto = !Number.isFinite(dt);
    if (novo !== estado) {
      estado = novo;
      noEstado = 0;
      proximoGesto = sorteio(1.8, 4.2);
    }
    if (!direto) {
      relogio += dt;
      noEstado += dt;
      folego += (dt * Math.PI * 2) / (estado === "dormindo" ? 5 : 3.4);
      ronrom += ((estado === "mimado" ? 1 : 0) - ronrom) * (1 - Math.exp(-dt * 8));
      viver(dt);
    }
    olhar(dt);
    abrirOlhos(dt);

    const destino = { ...POSES[estado] };
    if (gesto === "acenar") {
      destino.dirX = 217 + 7 * Math.sin(noGesto * 13);
      destino.dirY = 92;
      destino.dirCurva = 24;
      destino.apoio = 0;
    }
    for (const k of Object.keys(destino) as (keyof Pose)[]) puxar(pose[k], destino[k], dt, 250, 22);
    puxar(inclinado, gesto === "inclinar" ? 11 : 0, dt, 200, 20);
    const v = (k: keyof Pose) => pose[k].v;

    const pulando = estado === "feliz" && !direto && noEstado < 1.15;
    const t = noEstado / 1.15;
    const altura = pulando ? quadros(t, PULO, PULO_ALTURA) : 0;
    const estica = pulando ? quadros(t, PULO, PULO_CORPO) : 1;
    const ar = (1 - Math.cos(folego)) / 2;

    mover(
      "salto",
      `translate(160 ${f(160 + altura)}) scale(${f(1 + (1 - estica) * 0.7)} ${f(estica)}) translate(-160 -160)`,
    );
    const curva = cauda(dt, estado, direto || dt === 0 ? 0 : (altura - puloAntes) / dt);
    puloAntes = altura;
    por("cauda", "d", curva.inteira);
    por("ponta", "d", curva.ponta);

    mover(
      "corpo",
      `translate(${f(160 + v("corpoX"))} 160) scale(${(v("corpoLargura") + 0.012 * ar).toFixed(3)} ${(v("corpoAltura") + 0.03 * ar).toFixed(3)}) translate(-160 -160)`,
    );

    mover(
      "lombo",
      `translate(168 160) scale(${f(v("lombo"))} ${f(v("lombo") * (1 + 0.04 * ar))}) translate(-168 -160)`,
    );
    mostrar("lombo", v("lombo") > 0.02);

    // A cabeça quase não sai do lugar; o que dá a volta é a diferença entre as camadas.
    const cx = cabeca.x.v;
    const cy = cabeca.y.v;
    const giro = v("cabecaGiro") + cx * 5 + inclinado.v + 3.5 * ronrom * Math.sin(relogio * 4.2);
    mover(
      "cabeca",
      `translate(${f(160 + v("cabecaX") + cx * 4)} ${f(72 + v("cabecaY") + cy * 3 - 1.6 * ar)}) rotate(${f(giro)} 0 36)`,
    );
    mover("bigodes", `translate(${f(cx * 4)} 0)`);
    mover("orelhas", `translate(${f(cx * -1.2)} 0)`);
    mover("manchas", `translate(${f(cx * 2.5)} ${f(cy * 1.5)})`);
    for (const [lado, sinal] of [["E", 1] as const, ["D", -1] as const]) {
      const mexe =
        gesto === `orelha${lado}`
          ? quadros(noGesto / 0.42, [0, 0.25, 0.5, 0.75, 1], [0, -15, 6, -9, 0])
          : 0;
      mover(`orelha${lado}`, `rotate(${f((v("orelhas") + mexe) * sinal)} ${-32 * sinal} -26)`);
    }

    // Três paradas por linha e a volta rápida: é assim que o olho anda num texto.
    const estudando = estado === "estudando";
    const linha = (noEstado % 3.2) / 3.2;
    const parada = !estudando ? 0 : linha < 0.2 ? -4 : linha < 0.4 ? 0 : linha < 0.62 ? 4 : -4;
    olharDaLeitura += (parada - olharDaLeitura) * (1 - Math.exp(-dt * 22));
    mover("rosto", `translate(${f(olho.x.v * 8)} ${f(olho.y.v * 5)})`);
    // As bochechas andam menos que os olhos, para não passarem da borda do rosto.
    mover("bochechas", `translate(${f(olho.x.v * 4.5)} ${f(olho.y.v * 4)})`);
    mover("olhos", `translate(${f(olharDaLeitura)} 0)`);

    // Digitando: de vez em quando uma pata bate na borda do notebook.
    const toque = estudando && !direto && noEstado % 5 > 4.4 ? Math.abs(Math.sin(relogio * 16)) : 0;
    braco("E", v("esqX"), v("esqY") - 4 * toque, v("esqCurva"));
    braco("D", v("dirX"), v("dirY"), v("dirCurva"));

    const note = v("notebook");
    mostrar("notebook", note > 0.02);
    por("notebook", "opacity", f(Math.min(1, note * 2.5)));
    mover(
      "notebook",
      `translate(160 160) rotate(-2) scale(${f(0.75 + 0.25 * note)}) translate(-160 -160)`,
    );
    // Um bloco da semana a cada 2,4 s; cheia, ela recomeça.
    const feitos = estudando ? Math.floor(noEstado / 2.4) % 13 : 0;
    (pecas.get("bloco") ?? []).forEach((el, i) => el.toggleAttribute("data-feito", i < feitos));

    const capelo = v("capelo");
    mostrar("capelo", capelo > 0.02);
    mover("capelo", `translate(0 ${f((1 - capelo) * -44)}) rotate(${f(-4 - (1 - capelo) * 30)})`);

    const bandeira = v("bandeira");
    mostrar("bandeira", bandeira > 0.02);
    mover(
      "bandeira",
      `translate(${f(v("esqX"))} ${f(v("esqY"))}) rotate(${f(-15 + 6 * Math.sin(relogio * 9))}) scale(${f(Math.max(0, bandeira))})`,
    );
    mover("pano", `skewY(${f(5 * Math.sin(relogio * 9 - 1.2))})`);
  }

  return {
    passo,
    /** O ponteiro se mexeu: alvo do olhar, de -1 a 1 em cada eixo. */
    seguir(x: number, y: number) {
      if (estado !== "acordado") return;
      semPonteiro = 0;
      alvo.x = x;
      alvo.y = y;
    },
    agitado: () => estado === "feliz" || estado === "mimado" || gesto === "acenar",
  };
}

/**
 * Liga o relógio. São movimentos lentos: em repouso bastam uns 36 quadros por segundo, e 60 quando
 * ele pula, acena ou troca de pose. Sem isso, numa tela de 180 Hz ele redesenharia 180 vezes por
 * segundo e gastaria bateria à toa. Fora da tela, para.
 */
export function useAnimacao(svg: RefObject<SVGSVGElement | null>, estado: Estado) {
  const reduz = useMedia("(prefers-reduced-motion: reduce)");
  const gato = useRef<ReturnType<typeof criarGato>>(undefined);
  const agora = useRef(estado);
  const fluidoAte = useRef(0);

  useLayoutEffect(() => {
    if (!svg.current) return;
    gato.current = criarGato(svg.current, agora.current);
    gato.current.passo(Number.POSITIVE_INFINITY, agora.current);
  }, [svg]);

  useLayoutEffect(() => {
    agora.current = estado;
    fluidoAte.current = performance.now() + 900;
    if (reduz) gato.current?.passo(Number.POSITIVE_INFINITY, estado);
  }, [estado, reduz]);

  useEffect(() => {
    const el = svg.current;
    if (!el || reduz) return;
    let espera: ReturnType<typeof setTimeout>;
    let quadro = 0;
    let ultimo = 0;
    const marcar = () => {
      const t = performance.now();
      gato.current?.passo(Math.min(t - ultimo, 60) / 1000, agora.current);
      ultimo = t;
      // Dorme entre um quadro e outro, em vez de acordar a página a cada atualização da tela.
      espera = setTimeout(
        () => {
          quadro = requestAnimationFrame(marcar);
        },
        gato.current?.agitado() || t < fluidoAte.current ? 11 : 22,
      );
    };
    const parar = () => {
      clearTimeout(espera);
      cancelAnimationFrame(quadro);
    };
    const visao = new IntersectionObserver(([e]) => {
      parar();
      if (!e.isIntersecting) return;
      ultimo = performance.now();
      quadro = requestAnimationFrame(marcar);
    });
    visao.observe(el);

    const seguir = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.37);
      const d = Math.max(180, Math.hypot(dx, dy));
      gato.current?.seguir(dx / d, dy / d);
    };
    addEventListener("pointermove", seguir, { passive: true });
    return () => {
      parar();
      visao.disconnect();
      removeEventListener("pointermove", seguir);
    };
  }, [svg, reduz]);
}

function useMedia(consulta: string) {
  const [vale, setVale] = useState(() => matchMedia(consulta).matches);
  useEffect(() => {
    const m = matchMedia(consulta);
    const mudar = () => setVale(m.matches);
    m.addEventListener("change", mudar);
    return () => m.removeEventListener("change", mudar);
  }, [consulta]);
  return vale;
}

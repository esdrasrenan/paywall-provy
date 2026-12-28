import type { Humor } from "./tipos";

/** Os humores de fora mais o carinho, que só existe enquanto alguém passa a mão. */
export type Estado = Humor | "mimado";
export type Olho = "pilula" | "arco" | "sono";

/**
 * Tudo que muda entre uma pose e outra, em medidas do desenho (320 de largura, assento em y=160).
 * Cada número tem uma mola própria, então dá para trocar de pose no meio do caminho sem solavanco.
 */
const PARADO = {
  corpoX: 0,
  corpoLargura: 1,
  corpoAltura: 1,
  cabecaX: 0,
  cabecaY: 0,
  cabecaGiro: 0,
  orelhas: 0,
  /** Altura dos ombros. As mãos ficam livres, e o braço se curva entre os dois pontos. */
  ombros: 118,
  esqX: 140,
  esqY: 156,
  esqCurva: -7,
  dirX: 180,
  dirY: 156,
  dirCurva: -7,
  /** 1 quando as patas se apoiam numa borda: é o que acende o contorno branco em volta delas. */
  apoio: 1,
  /** O morrinho das costas, só de quando ele deita. */
  lombo: 0,
  notebook: 0,
  capelo: 0,
  bandeira: 0,
};
export type Pose = typeof PARADO;

export const POSES: Record<Estado, Pose> = {
  acordado: PARADO,
  mimado: { ...PARADO, corpoLargura: 1.04, corpoAltura: 0.96, cabecaY: 5, orelhas: -12 },
  // Atrás do notebook, com as patas na borda da tela.
  estudando: {
    ...PARADO,
    cabecaY: -11,
    orelhas: -3,
    esqX: 121,
    esqY: 100,
    dirX: 198,
    dirY: 97,
    notebook: 1,
  },
  // Capelo na cabeça e a bandeira de chegada na mão.
  feliz: {
    ...PARADO,
    cabecaY: -3,
    orelhas: 5,
    esqX: 95,
    esqY: 102,
    esqCurva: 22,
    dirX: 208,
    dirY: 134,
    dirCurva: 7,
    apoio: 0,
    capelo: 1,
    bandeira: 1,
  },
  // Enrolado: o queixo pousa na borda, entre as patas, e o corpo vira o morrinho atrás dele.
  dormindo: {
    ...PARADO,
    corpoX: -10,
    corpoAltura: 0.5,
    lombo: 1,
    cabecaX: -26,
    cabecaY: 44,
    cabecaGiro: -4,
    orelhas: -12,
    ombros: 142,
    esqX: 104,
    esqY: 159,
    dirX: 166,
    dirY: 159,
  },
};

export const OLHOS: Record<Estado, Olho> = {
  acordado: "pilula",
  estudando: "pilula",
  mimado: "arco",
  feliz: "arco",
  dormindo: "sono",
};

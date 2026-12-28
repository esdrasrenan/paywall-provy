import type { NomeDaMiniatura } from "./Miniatura";

/**
 * Tudo aqui saiu de provyapp.com, conferido em 28/12/2026: a prévia "O que mais cai na sua prova?",
 * o checklist da CPA e a prévia de notas da Faculdade. Nenhum número foi arredondado para cima.
 */
type Barra = { nome: string; valor: number; meta?: boolean };

export type Conteudo = {
  nome: string;
  titulo: string;
  /** O cabeçalho do papel em que o gato senta: é ele que diz de qual prova é o título. */
  assunto: string;
  /** Sempre três: assim o papel tem a mesma altura em todas as provas. */
  barras: [Barra, Barra, Barra];
  /** Escala das barras. Sem ela, a maior barra ocupa a largura toda. */
  maximo?: number;
  unidade: "%" | "";
  fonte: string;
  /** Três adesivos lado a lado: cada legenda cabe em duas linhas. */
  ganhos: [NomeDaMiniatura, string][];
  tambem: string[];
};

const CRONOGRAMA: Conteudo["ganhos"][number] = ["agenda", "Cronograma nos horários livres"];
const REVISAO: Conteudo["ganhos"][number] = ["volta", "O que você erra volta antes"];
const FASES: Conteudo["ganhos"][number] = ["relogio", "Simulado de cada fase"];

/** O que vale para qualquer prova, para quando o app ainda não sabe qual é a da pessoa. */
export const GANHOS_GERAIS: Conteudo["ganhos"] = [
  CRONOGRAMA,
  ["lista", "Checklist do que falta estudar"],
  REVISAO,
];

export const VESTIBULARES = ["enem", "fuvest", "unicamp", "unesp"] as const;
export const TOTAL_DE_VESTIBULARES = 24;

export const CONTEUDO = {
  enem: {
    nome: "ENEM",
    titulo: "3 assuntos são quase metade de Matemática",
    assunto: "Matemática no ENEM",
    barras: [
      { nome: "Proporcionalidade", valor: 21 },
      { nome: "Estatística", valor: 15.4 },
      { nome: "Funções", valor: 12.5 },
    ],
    unidade: "%",
    fonte: "495 questões, de 2016 a 2026",
    ganhos: [CRONOGRAMA, ["lapis", "Redação por competência"], REVISAO],
    tambem: [],
  },
  fuvest: {
    nome: "FUVEST",
    titulo: "Literatura é quase metade de Português",
    assunto: "Português na FUVEST",
    barras: [
      { nome: "Literatura", valor: 48.9 },
      { nome: "Semântica", valor: 17.4 },
      { nome: "Gramática", valor: 14 },
    ],
    unidade: "%",
    fonte: "178 questões, em 12 edições da 1ª fase",
    ganhos: [["livro", "As 9 obras, com páginas por dia"], FASES, REVISAO],
    tambem: [],
  },
  unicamp: {
    nome: "UNICAMP",
    titulo: "3 assuntos são mais da metade de Matemática",
    assunto: "Matemática na UNICAMP",
    barras: [
      { nome: "Álgebra", valor: 23.9 },
      { nome: "Funções", valor: 19 },
      { nome: "Geometria plana", valor: 12 },
    ],
    unidade: "%",
    fonte: "142 questões, em 11 edições da 1ª fase",
    ganhos: [CRONOGRAMA, ["lapis", "Redação por gênero"], REVISAO],
    tambem: [],
  },
  unesp: {
    nome: "UNESP",
    titulo: "2 assuntos são mais da metade de Português",
    assunto: "Português na UNESP",
    barras: [
      { nome: "Literatura", valor: 31.1 },
      { nome: "Interpretação", valor: 26.7 },
      { nome: "Gramática", valor: 22.8 },
    ],
    unidade: "%",
    fonte: "180 questões, em 10 edições da 1ª fase",
    ganhos: [CRONOGRAMA, FASES, REVISAO],
    tambem: [],
  },
  cpa: {
    nome: "CPA",
    titulo: "40% da prova está em uma matéria só",
    assunto: "Peso das matérias na CPA",
    barras: [
      { nome: "Produtos e serviços financeiros", valor: 40 },
      { nome: "Atendimento e finanças pessoais", valor: 30 },
      { nome: "Sistema financeiro e economia", valor: 20 },
    ],
    unidade: "%",
    fonte: "1.169 flashcards prontos para revisar",
    ganhos: [["lista", "Checklist do seu edital"], ["papel", "Seu PDF vira flashcards"], REVISAO],
    tambem: ["AWS", "Azure", "CFA", "CFP", "CNPI", "ANCORD"],
  },
  faculdade: {
    nome: "Faculdade",
    titulo: "Veja quanto falta para passar direto",
    assunto: "Direito Penal II",
    barras: [
      { nome: "P1, sua nota", valor: 5.5 },
      { nome: "P2, para passar direto", valor: 8.5, meta: true },
      { nome: "Média final", valor: 7 },
    ],
    maximo: 10,
    unidade: "",
    fonte: "Exemplo. Conta peso, exame e ponto extra",
    ganhos: [
      ["falta", "Faltas que ainda cabem"],
      ["lista", "Disciplinas de 54 cursos"],
      ["grade", "Seu print vira a grade"],
    ],
    tambem: [],
  },
} satisfies Record<string, Conteudo>;

export type Formato = "duas" | "uma";
export type Celular = "iphone" | "android";
export type Prova = keyof typeof CONTEUDO;

/** Uma de cada perfil: é entre elas que o topo alterna. */
export const ALTERNA: Prova[] = ["enem", "fuvest", "cpa", "faculdade"];

/**
 * Quanto uma prova fica na tela enquanto o topo alterna: 200 palavras por minuto, que é uma leitura
 * sem pressa, mais um instante para a pessoa perceber que o texto mudou.
 */
export function tempoDeLeitura({ titulo, assunto, barras, fonte }: Conteudo) {
  const textos = [titulo, assunto, fonte, ...barras.map((b) => `${b.nome} ${b.valor}`)];
  const palavras = textos.join(" ").split(/\s+/).length;
  return 1500 + palavras * (60_000 / 200);
}

/** Quem abre o paywall e a pergunta que essa pessoa precisa ver respondida antes de pagar. */
export const PERFIS: { prova: Prova | null; quem: string; pergunta: string }[] = [
  { prova: null, quem: "O app ainda não sabe", pergunta: "O topo alterna até a pessoa escolher" },
  { prova: "enem", quem: "Primeiro ENEM", pergunta: "Por onde eu começo?" },
  { prova: "fuvest", quem: "Tentando a FUVEST de novo", pergunta: "Onde estou perdendo ponto?" },
  {
    prova: "cpa",
    quem: "Certificação para o trabalho",
    pergunta: "Cobre o edital da minha prova?",
  },
  { prova: "faculdade", quem: "Na faculdade", pergunta: "Quanto falta para eu passar?" },
];

/** Os valores ficam ocultos nesta versão pública. No app, troque os pontos pelos preços. */
export const PLANOS = {
  mensal: { nome: "Mensal", preco: "•••", periodo: "mês" },
  anual: { nome: "Anual", preco: "•••", periodo: "ano" },
} as const;
export const ANUAL_POR_MES = "•••";
export const ECONOMIA = "•••";
export type Plano = keyof typeof PLANOS;

export const DIAS = { aviso: 5, fim: 7 };

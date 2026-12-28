import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  ALTERNA,
  type Celular,
  CONTEUDO,
  type Conteudo,
  DIAS,
  ANUAL_POR_MES,
  ECONOMIA,
  type Formato,
  GANHOS_GERAIS,
  type Plano,
  PLANOS,
  type Prova,
  TOTAL_DE_VESTIBULARES,
  tempoDeLeitura,
  VESTIBULARES,
} from "./dados";
import { CenaDoGato, useGato } from "./gato";
import { Icone } from "./Icone";
import { Miniatura } from "./Miniatura";

const SAIDA_DO_PAINEL = 200;

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Espaço que não quebra: valor e data ficam inteiros numa linha.
const reais = (v: string) => `R$\u00a0${v}`;

function daquiA(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }).replaceAll(" ", "\u00a0");
}

type Props = {
  formato: Formato;
  celular: Celular;
  /** A prova que a pessoa já informou no app. Com null, o topo alterna até ela tocar em uma. */
  perfil: Prova | null;
};

/**
 * Em duas telas, a primeira fala da prova e a segunda do pagamento. O gato e o papel em que ele
 * senta são os mesmos nas duas: ficam no lugar, e só o que está escrito muda.
 */
export function Paywall({ formato, celular, perfil }: Props) {
  const [plano, setPlano] = useState<Plano>("anual");
  const [pagamento, setPagamento] = useState(false);
  const [cobranca, setCobranca] = useState<"fechada" | "aberta" | "saindo">("fechada");
  const [segurando, setSegurando] = useState(false);
  const gato = useGato({ acordado: useAcordar() });
  const titulo = useRef<HTMLHeadingElement>(null);
  const rolagem = useRef<HTMLDivElement>(null);
  const abreCobranca = useRef<HTMLButtonElement>(null);

  const { prova, alternando, escolher, proxima } = useProva(perfil);
  const c: Conteudo = CONTEUDO[prova];
  const { preco, periodo } = PLANOS[plano];
  const umaTela = formato === "uma";
  const vestibular = (VESTIBULARES as readonly string[]).includes(prova);
  const conjunto: readonly Prova[] =
    perfil === null ? ALTERNA : vestibular ? VESTIBULARES : [prova];
  const testeGratis = `Teste o\u00a0Pro grátis\u00a0até ${daquiA(DIAS.fim)}`;
  const comoCancelar =
    celular === "android"
      ? "Para cancelar: Play Store, seu perfil, Assinaturas"
      : "Para cancelar: Ajustes, seu nome, Assinaturas";
  // Quem presta vestibular costuma ter 17 ou 18 anos, e quem paga pode ser outra pessoa.
  const enviar = (alternando || vestibular) && <Enviar plano={plano} comoCancelar={comoCancelar} />;

  // Com o dedo ou o mouse em cima, a pessoa está lendo ou escolhendo: o tempo espera.
  const segurar = {
    onPointerEnter: () => setSegurando(true),
    onPointerLeave: () => setSegurando(false),
  };
  // A barra é o relógio: quando ela enche, vem a próxima prova. Com movimento reduzido ela não anda.
  const tempo = (
    <span
      className="tempo"
      aria-hidden="true"
      data-pausado={segurando || cobranca !== "fechada"}
      style={{ animationDuration: `${tempoDeLeitura(c)}ms` }}
      onAnimationEnd={proxima}
    />
  );

  const irPara = (paraPagamento: boolean) => {
    setPagamento(paraPagamento);
    rolagem.current?.scrollTo({ top: 0 });
    titulo.current?.focus({ preventScroll: true });
  };

  const fecharCobranca = () => {
    setCobranca("saindo");
    setTimeout(
      () => {
        setCobranca("fechada");
        // Só depois que o conteúdo deixa de estar inerte o botão volta a aceitar foco.
        requestAnimationFrame(() => abreCobranca.current?.focus({ preventScroll: true }));
      },
      semMovimento() ? 0 : SAIDA_DO_PAINEL,
    );
  };

  return (
    <div className="paywall" data-formato={formato}>
      <div ref={rolagem} className="rolagem" inert={cobranca !== "fechada"}>
        <div className="topo" />

        <header>
          {pagamento ? (
            <button type="button" className="voltar" onClick={() => irPara(false)}>
              <Icone nome="voltar" />
              Voltar
            </button>
          ) : (
            <p className="produto">Provy Pro</p>
          )}
          <button type="button" className="agoraNao">
            Agora não
          </button>
        </header>

        <h1 ref={titulo} tabIndex={-1}>
          <Troca
            textos={[...conjunto.map((p) => CONTEUDO[p].titulo), ...(umaTela ? [] : [testeGratis])]}
            ativo={pagamento ? testeGratis : c.titulo}
          />
        </h1>

        <section className="papel" {...segurar}>
          <CenaDoGato humor={gato.humor} aoTocar={gato.comemorar} />
          {pagamento ? (
            <>
              <h2>Nenhuma cobrança hoje</h2>
              <Datas preco={preco} />
              <p className="fonte">{comoCancelar}</p>
              {enviar}
            </>
          ) : (
            <>
              <h2>
                <Troca textos={conjunto.map((p) => CONTEUDO[p].assunto)} ativo={c.assunto} />
              </h2>
              <Barras conteudo={c} conjunto={conjunto.map((p) => CONTEUDO[p])} />
              <p className="fonte">
                <Troca textos={conjunto.map((p) => CONTEUDO[p].fonte)} ativo={c.fonte} />
              </p>
              {umaTela && alternando && (
                <button
                  type="button"
                  className="passos"
                  aria-label="Parar de alternar"
                  onClick={() => escolher(prova)}
                >
                  {ALTERNA.map((p, i) => (
                    <i key={p} data-lida={i < ALTERNA.indexOf(prova)}>
                      {p === prova && tempo}
                    </i>
                  ))}
                </button>
              )}
            </>
          )}
        </section>

        {!umaTela && !pagamento && conjunto.length > 1 && (
          <fieldset
            className="provas"
            data-pergunta={perfil === null}
            data-alternando={alternando}
            {...segurar}
          >
            <legend>Você estuda para qual?</legend>
            {conjunto.map((p) => (
              <label key={p}>
                {/* O clique também vale para a prova que já está à mostra: aí ela para de alternar. */}
                <input
                  type="radio"
                  name="prova"
                  checked={p === prova}
                  onChange={() => escolher(p)}
                  onClick={() => escolher(p)}
                />
                {CONTEUDO[p].nome}
                {alternando && p === prova && tempo}
              </label>
            ))}
            {perfil !== null && (
              <span className="mais">+{TOTAL_DE_VESTIBULARES - VESTIBULARES.length}</span>
            )}
          </fieldset>
        )}
        {!umaTela && !pagamento && perfil !== null && c.tambem.length > 0 && (
          <p className="provas">
            {c.tambem.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
        )}

        {!pagamento && (
          <ul key={alternando ? "geral" : prova} className="ganhos entra">
            {(alternando ? GANHOS_GERAIS : c.ganhos).map(([desenho, texto], i) => (
              <li key={texto}>
                <Miniatura nome={desenho} vez={i} />
                {texto}
              </li>
            ))}
          </ul>
        )}

        {(umaTela || pagamento) && <Planos plano={plano} aoEscolher={setPlano} />}

        <div className="acao">
          {umaTela || pagamento ? (
            <button type="button" className="principal" onClick={gato.comemorar}>
              Começar 7 dias grátis
            </button>
          ) : (
            <button type="button" className="principal" onClick={() => irPara(true)}>
              Ver planos
            </button>
          )}
          {umaTela ? (
            <button
              ref={abreCobranca}
              type="button"
              className="prazo"
              aria-haspopup="dialog"
              onClick={() => setCobranca("aberta")}
            >
              Grátis até {daquiA(DIAS.fim)}, depois {reais(preco)} por {periodo}
              <Icone nome="info" />
            </button>
          ) : (
            <p className="prazo">
              {pagamento
                ? `Depois, ${reais(preco)} por ${periodo}`
                : "Os primeiros 7 dias são grátis"}
            </p>
          )}
        </div>

        {(umaTela || pagamento) && (
          <footer>
            <button type="button">Restaurar compra</button>
            <a href="#termos">Termos</a>
            <a href="#privacidade">Privacidade</a>
          </footer>
        )}
      </div>

      {cobranca !== "fechada" && (
        <Cobranca saindo={cobranca === "saindo"} aoFechar={fecharCobranca}>
          <Datas preco={preco} />
          <p className="fonte">{comoCancelar}</p>
          <button type="button" className="principal" onClick={fecharCobranca}>
            Entendi
          </button>
          {enviar}
        </Cobranca>
      )}
    </div>
  );
}

/** Sem saber a prova, alterna entre uma de cada perfil. Um toque escolhe, e aí ela não muda mais. */
function useProva(perfil: Prova | null) {
  const [de, setDe] = useState(perfil);
  const [prova, setProva] = useState<Prova>(perfil ?? ALTERNA[0]);
  const [escolheu, setEscolheu] = useState(false);
  if (perfil !== de) {
    setDe(perfil);
    setProva(perfil ?? ALTERNA[0]);
    setEscolheu(false);
  }
  const alternando = perfil === null && !escolheu;

  const proxima = () => setProva(ALTERNA[(ALTERNA.indexOf(prova) + 1) % ALTERNA.length]);
  const escolher = (p: Prova) => {
    setProva(p);
    setEscolheu(true);
  };
  return { prova, alternando, escolher, proxima };
}

/**
 * Todos os textos ocupam o mesmo lugar e só um aparece. O espaço é sempre o do maior, e por isso
 * nada abaixo se mexe quando o texto muda.
 */
function Troca({ textos, ativo }: { textos: string[]; ativo: string }) {
  return (
    <span className="troca">
      {[...new Set(textos)].map((t) => (
        <span key={t} data-ativo={t === ativo}>
          {t}
        </span>
      ))}
    </span>
  );
}

function Barras({ conteudo, conjunto }: { conteudo: Conteudo; conjunto: Conteudo[] }) {
  const valor = (c: Conteudo, i: number) => c.barras[i].valor.toLocaleString("pt-BR") + c.unidade;
  return (
    <ul className="barras" data-total={conteudo.maximo}>
      {conteudo.barras.map((b, i) => (
        // A linha é a mesma em todas as provas: a barra estica ou encolhe até o valor novo.
        <li
          key={i}
          data-meta={b.meta}
          style={
            {
              "--parte": b.valor / (conteudo.maximo ?? conteudo.barras[0].valor),
              "--ordem": i,
            } as CSSProperties
          }
        >
          <Troca textos={conjunto.map((c) => c.barras[i].nome)} ativo={b.nome} />
          <b>
            <Troca textos={conjunto.map((c) => valor(c, i))} ativo={valor(conteudo, i)} />
          </b>
          <i />
        </li>
      ))}
    </ul>
  );
}

const Datas = ({ preco }: { preco: string }) => (
  <ol className="datas">
    <li>
      <b>Hoje</b> Tudo liberado
    </li>
    <li>
      <b>{daquiA(DIAS.aviso)}</b> Aviso no celular
    </li>
    <li>
      <b>{daquiA(DIAS.fim)}</b> Cobrança de {reais(preco)}
    </li>
  </ol>
);

function Planos({ plano, aoEscolher }: { plano: Plano; aoEscolher: (p: Plano) => void }) {
  return (
    <fieldset className="planos">
      <legend>Escolha o plano</legend>
      {(Object.keys(PLANOS) as Plano[]).map((id) => (
        <label key={id}>
          <input type="radio" name="plano" checked={id === plano} onChange={() => aoEscolher(id)} />
          <span className="nome">{PLANOS[id].nome}</span>
          <span className="preco">
            <b>{reais(PLANOS[id].preco)}</b>/{PLANOS[id].periodo}
          </span>
          {id === "anual" && (
            <>
              <span className="porMes">{reais(ANUAL_POR_MES)} por mês</span>
              <span className="economia">Economize {reais(ECONOMIA)}</span>
            </>
          )}
        </label>
      ))}
    </fieldset>
  );
}

function Enviar({ plano, comoCancelar }: { plano: Plano; comoCancelar: string }) {
  const [copiado, setCopiado] = useState(false);
  const { preco, periodo } = PLANOS[plano];

  const enviar = async () => {
    const text = `Provy Pro: grátis até ${daquiA(DIAS.fim)}, depois ${reais(preco)} por ${periodo}. ${comoCancelar}.`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopiado(true);
      }
    } catch {
      // Fechou o compartilhamento sem enviar: não há o que fazer.
    }
  };

  return (
    <button type="button" className="enviar" onClick={enviar}>
      <Icone nome="enviar" />
      {copiado ? "Resumo copiado" : "Enviar para quem vai pagar"}
    </button>
  );
}

/** Ele começa cochilando e acorda quando a tela termina de abrir. */
function useAcordar() {
  const [acordado, setAcordado] = useState(semMovimento);
  useEffect(() => {
    const id = setTimeout(() => setAcordado(true), 900);
    return () => clearTimeout(id);
  }, []);
  return acordado;
}

function Cobranca({
  saindo,
  aoFechar,
  children,
}: {
  saindo: boolean;
  aoFechar: () => void;
  children: ReactNode;
}) {
  const titulo = useId();
  const painel = useRef<HTMLDivElement>(null);
  // Sem preventScroll, o navegador rola a tela até o painel, que ainda está fora dela, e tudo pula.
  useEffect(() => painel.current?.focus({ preventScroll: true }), []);

  return (
    <div
      className="veu"
      data-saindo={saindo}
      onClick={aoFechar}
      onKeyDown={(e) => e.key === "Escape" && aoFechar()}
    >
      <div
        ref={painel}
        className="painel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titulo}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titulo}>Quando vou ser cobrado?</h2>
        {children}
      </div>
    </div>
  );
}

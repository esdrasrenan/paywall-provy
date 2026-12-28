import { useEffect, useState } from "react";
import { type Celular, CONTEUDO, type Formato, PERFIS, type Prova } from "./dados";
import { Paywall } from "./Paywall";

const ALTURA = 878;

const consulta = new URLSearchParams(location.search);
const pedida = consulta.get("prova") ?? "";
const noAndroid = /android/i.test(navigator.userAgent) || consulta.get("celular") === "android";

export function App() {
  const [perfil, setPerfil] = useState<Prova | null>(pedida in CONTEUDO ? (pedida as Prova) : null);
  const [escuro, setEscuro] = useState(consulta.get("tema") === "escuro");
  const [formato, setFormato] = useState<Formato>(
    consulta.get("formato") === "uma" ? "uma" : "duas",
  );
  const [celular, setCelular] = useState<Celular>(noAndroid ? "android" : "iphone");
  const escala = useEscala();

  useEffect(() => {
    document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
  }, [escuro]);

  return (
    <div className="mesa">
      <aside>
        <fieldset className="perfis">
          <legend>Quem está vendo esta tela?</legend>
          {PERFIS.map((p) => (
            <label key={p.quem}>
              <input
                type="radio"
                name="perfil"
                checked={p.prova === perfil}
                onChange={() => setPerfil(p.prova)}
              />
              <b>{p.quem}</b>
              <span>{p.pergunta}</span>
            </label>
          ))}
        </fieldset>
        <Escolha
          nome="Formato"
          opcoes={{ duas: "Duas telas", uma: "Uma tela" }}
          valor={formato}
          aoMudar={setFormato}
        />
        <Escolha
          nome="Celular"
          opcoes={{ iphone: "iPhone", android: "Android" }}
          valor={celular}
          aoMudar={setCelular}
        />
        <label className="tema">
          <input
            type="checkbox"
            role="switch"
            checked={escuro}
            onChange={(e) => setEscuro(e.target.checked)}
          />
          Tema escuro
        </label>
        <p className="nota">Preços ocultos nesta demonstração</p>
      </aside>

      <figure className="nossa" style={{ zoom: escala }}>
        <div className="aparelho" data-celular={celular}>
          <div className="barraDoSistema" aria-hidden="true">
            <span>9:41</span>
            <i />
          </div>
          <Paywall key={formato} formato={formato} celular={celular} perfil={perfil} />
          <div className="barraDeBaixo" aria-hidden="true">
            {celular === "android" && (
              <svg viewBox="0 0 168 20">
                <path d="M15 3 5 10l10 7V3Z" />
                <circle cx="84" cy="10" r="7.5" />
                <rect x="151" y="3.5" width="13" height="13" rx="2" />
              </svg>
            )}
          </div>
        </div>
      </figure>
    </div>
  );
}

function Escolha<T extends string>({
  nome,
  opcoes,
  valor,
  aoMudar,
}: {
  nome: string;
  opcoes: Record<T, string>;
  valor: T;
  aoMudar: (v: T) => void;
}) {
  return (
    <fieldset className="escolha">
      <legend>{nome}</legend>
      {(Object.keys(opcoes) as T[]).map((o) => (
        <label key={o}>
          <input type="radio" name={nome} checked={o === valor} onChange={() => aoMudar(o)} />
          {opcoes[o]}
        </label>
      ))}
    </fieldset>
  );
}

/** Encolhe o aparelho para caber na altura da janela. No celular, a tela é a janela. */
function useEscala() {
  const medir = () =>
    innerWidth < 760 ? 1 : Math.max(0.6, Math.min(1, (innerHeight - 48) / ALTURA));
  const [escala, setEscala] = useState(medir);
  useEffect(() => {
    const aoMudar = () => setEscala(medir());
    addEventListener("resize", aoMudar);
    return () => removeEventListener("resize", aoMudar);
  }, []);
  return escala;
}

/** Traço único de 1,8 e cantos redondos: apoio para o texto, sem disputar com o gato. */
const TRACOS = {
  info: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 11.5v4.5M12 8v.01",
  enviar: "M12 14.5V3.5M8 7l4-3.5L16 7M6 11H5v9.5h14V11h-1",
  voltar: "m14.5 5-7 7 7 7",
} as const;

export type NomeDoIcone = keyof typeof TRACOS;

export function Icone({ nome }: { nome: NomeDoIcone }) {
  return (
    <svg viewBox="0 0 24 24" className="icone" aria-hidden="true">
      <path d={TRACOS[nome]} />
    </svg>
  );
}

# Uma ideia para o paywall do Provy

Uma sugestão em cima do paywall que o Provy já tem. A base é a mesma. O que muda é a ordem: a tela abre com um dado da prova da pessoa, e o preço vem depois, com o dia da cobrança.

**[Abrir a demonstração](https://esdrasrenan.github.io/paywall-provy/)** (funciona no celular)

![Três telas: a primeira com o que mais cai em Matemática no ENEM, a segunda com as datas e os planos, e a versão em uma tela só](docs/telas.webp)

Os preços aparecem como `R$ •••`. Os outros números saíram do [provyapp.com](https://provyapp.com) em 28/12/2026.

## O que já funcionava e ficou

- O gato no topo, sobre o amarelo.
- A linha do tempo, com o lembrete antes da cobrança. Aqui ela ganhou as datas.
- Os dois planos lado a lado, com a economia do anual.
- O botão de 7 dias grátis.

## O que eu testaria e por quê

1. **Um dado da prova no título.** "3 assuntos são quase metade de Matemática" diz por onde começar antes de falar em pagar.
2. **Um toque diz qual é a prova.** Enquanto o app não sabe, o topo passa por quatro perfis e a base fica parada. Cada um fica o tempo de ler, e segurar pausa.
3. **Benefícios que mostram o que fazem.** O horário cai na agenda, a caneta risca o item, o cartão errado fura a fila. São três por prova, e só um se mexe por vez.
4. **O preço com as datas.** O dia do aviso, o dia da cobrança e como cancelar aparecem antes do botão.
5. **Enviar para quem vai pagar.** Muita gente que estuda para vestibular não é quem paga.

## Duas telas ou uma

| Formato | Quando usar |
| --- | --- |
| Duas telas | No primeiro acesso: a pessoa ainda não conhece o Pro |
| Uma tela | Quando ela toca em um recurso bloqueado: já sabe o que quer |

A demonstração tem os dois formatos, iPhone e Android, tema claro e escuro.

## Levar para o seu app

| Arquivo | O que tem |
| --- | --- |
| [`src/dados.ts`](src/dados.ts) | Textos, números e preços. Troque os `•••` pelos valores |
| [`src/Paywall.tsx`](src/Paywall.tsx) | A tela. `perfil` recebe a prova da pessoa, ou `null` se o app não sabe |
| [`src/Miniatura.tsx`](src/Miniatura.tsx) | Os nove adesivos animados, em SVG |
| [`src/gato`](src/gato) | O mascote, o mesmo do [gato-provy](https://github.com/esdrasrenan/gato-provy) |

Só precisa do React. As animações param para quem reduz movimento no sistema.

## Rodar aqui

```sh
bun install
bun run dev
```

## Licença

Código sob [MIT](LICENSE). O gato, a identidade visual e o nome são do Provy. Este repositório é uma sugestão, não um projeto oficial: nada aqui cobra ou assina.

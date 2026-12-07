# DESIGN.md

## Premissa
A pele tem o seu tempo. O cuidado tem método.
Estética de bairro com padrão de clínica: conversa antes de protocolo, avaliação antes de produto,
e nenhuma promessa que a pele não possa cumprir. Toda seção reforça uma ideia só: aqui o tempo de
cada pele é respeitado, e o método é o que garante o resultado possível.

Público: mulheres de 20 a 55 anos, em Posse e região, que já se frustraram com atendimento apressado
e desconfiam de promessa de resultado rápido. O que elas temem: ser empurradas para um pacote,
sair sem saber o que foi aplicado, gastar e não ver diferença.

Ação principal: abrir o WhatsApp com a mensagem pronta. Uma mensagem por página (home, limpeza de
pele, estética facial, avaliação).

## Direção de arte
Luz líquida, na versão vinho da marca (a logo real da casa é vinho e rosa, não bege).
Fotografia de atmosfera em luz de fim de tarde, matéria (vidro canelado, água, linho, pedra,
cerâmica), nunca o espaço real da clínica. Corpus visual em creme rosado, acento vinho profundo,
fio dourado discreto. Nada de creme com terracota, nada de roxo.

Assinatura (o que muda a página se sair):
1. O campo de luz líquida em WebGL atrás do hero, em vinho/rosé, que muda de temperatura com o scroll.
2. A seção em que se segura o botão para acender a luz da sala, revelando a frase.
3. O fio vinho que se desenha no scroll e amarra as seções.

## Tokens
- canvas #f6efe9 (creme rosado, nunca #fff), panel #fbf6f1, night #1d1116
- texto #2b1a1e, texto 2 #6e5b5e
- acento #7b1e3e (vinho da logo), hover #5c122c, on-accent #fdf6f3
- dourado de fio #b9945d, usado em 1px e num número
- raios 12 / 20 / 32 / 999; easings cubic-bezier(.22,1,.36,1) e (.65,0,.35,1)
- display Fraunces (300, variável, itálico para uma palavra), texto Manrope. Duas famílias, self-hosted.
- escala fluida com clamp(); entrelinha .95 no display, 1.62 no corpo; tracking -.03em no display.

## Mapa da home
Hero (luz líquida + vidro, 3 bandas no desktop) → prova (5,0 · 18 · 2017 · Posse) →
tratamentos (lista editorial) → método (4 passos) → silêncio/segure para acender →
quem cuida (retrato real) → avaliações no Google → dúvidas (9) → visita (mapa, horários, formulário) →
CTA final → rodapé curto.

Páginas: `/`, `/limpeza-de-pele`, `/estetica-facial`, `/privacidade`, `/404`.

## Skills aplicadas
- design-taste-frontend: anti-slop, tipografia grande assimétrica, proibição de cartões iguais.
- frontend-design / human-grade-frontend-design: direção de arte única, escala e ritmo.
- ui-styling: foco visível, alvos de toque, contraste, estados de componente.
- web-design-guidelines: landmarks, alt, formulário, reduced motion.
- imagegen-frontend-web: direção de imagem por seção e espaço negativo para o texto.
- 10k-websites: narrativa de scroll por seções, não por cards.
- brainstorming: premissa e objeções antes de escrever a copy.

## Guia de estilo das imagens (usado em todo prompt)
1. Luz: fim de tarde, rasante, 3200K, sombra longa e suave.
2. Paleta como matéria: osso, pérola, areia quente, bronze fosco, sombra vinho.
3. Lente: 85 a 100 mm, f/2.8 a f/5.6, altura da mesa, fundo desfocado.
4. Textura: grão fino, poros do travertino, condensação, fibra de linho.
5. Humor: silêncio de sala preparada, luxo sem brilho.

## Inventário do material real (`site/assets/src`)
| arquivo | o que mostra | uso | nota |
|---|---|---|---|
| real-izabelle.webp (328×410) | retrato da responsável, jaleco branco, fundo claro com letreiro rosa | seção Quem cuida, recorte oval | 4 (baixa resolução, upscale leve) |
| real-logo.webp (1536×1024) | logo oficial, vinho e rosa, moldura ornamental | guardada em /assets/src: em 30 px o emblema glossy perde a forma, então o cabeçalho usa o monograma tipográfico Ib; com um SVG a logo entra no lugar | 4 |
| real-atendimento.webp | cliente em maca recebendo massagem facial, enquadramento torto, luz dura | descartada: sem autorização escrita e abaixo da nota 3 | 2 |
| real-antes-depois.webp | antes e depois de cliente | descartada: regra de publicidade em saúde e falta de autorização | 2 |

## Imagens criadas (atmosfera, nunca o espaço real)
| arquivo | conteúdo | nota |
|---|---|---|
| hero-liquid.jpg | bloco de vidro canelado com água sobre travertino, espaço calmo à esquerda | 5 |
| atm-glass-light.jpg | luz atravessando vidro canelado, linho e cerâmica | 4,5 |
| atm-drop.jpg | gota em poça perolada, anéis concêntricos | 4,5 |
| hero-glass.jpg | copo canelado com água na luz da janela | 4 |
| sup-serum.jpg | frasco conta-gotas em pedra, ramo de oliveira | 4 |
| sup-towels.jpg | linho dobrado, tigela e frasco âmbar | 4,5 (reserva, não usada) |
| sup-light.jpg | luz de mesa em parede de pedra, atmosfera noturna | 4 (reserva, não usada) |

## Conteúdo que não foi criado (vai para o kit / pendências)
Vídeo cinematográfico do hero (não há ferramenta de vídeo nesta máquina), foto real do espaço,
depoimentos com autorização, registro profissional. Nada disso foi inventado no site.

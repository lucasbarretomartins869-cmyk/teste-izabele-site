# KIT DE MÍDIA

O site está completo sem estes arquivos. O que falta é o vídeo do hero (não há ferramenta de
vídeo nesta máquina) e três atmosferas extras. Tudo abaixo é atmosfera: nada representa o espaço
real da clínica, a equipe, clientes ou resultados.

**Onde colocar:** salve os arquivos em `site/assets/src/` com os nomes exatos desta ficha e escreva
"mídia pronta". Eu processo com FFmpeg e sharp, ligo no site, meço de novo e entrego.

**Guia de estilo (todo prompt começa com ele):** warm late-afternoon editorial still life, raking
window light from the upper right at about 3200K, long soft shadows; palette of bone white, warm
greige, pearl, muted bronze and a dusty-rose shadow; 85 to 100mm lens at f/2.8 to f/5.6, table-height
camera; fine film grain, plaster and stone microtexture, natural condensation; quiet, tactile luxury
beauty campaign mood. No text, no logos, no watermark, no people, no hands, no plastic look.

---

## 1. `hero-start.png` → `site/assets/src` (16:9, 2048×1152, PNG)

Onde gerar: Google AI Studio, modelo de imagem (Nano Banana). Peça 4 variações, baixe em PNG.

Prompt:

> Warm late-afternoon editorial still life, raking window light from the upper right at about 3200K.
> A thick block of ribbed translucent glass stands on a slab of pale travertine, a thin sheet of water
> sliding over its face and pooling at the base, fine condensation beads on the glass, one soft
> reflection of a window on the wet stone. Palette of bone white, warm greige, pearl and muted bronze
> with a faint dusty-rose shadow. 85mm lens at f/2.8, low camera at table height, the glass block
> occupying the right third and a calm, almost empty dark warm area across the left half for a
> headline. Shallow depth of field, fine film grain, natural imperfections, photorealistic editorial
> beauty campaign. No text, no logos, no watermark, no people, no hands, no flowers, no bottles, no
> clutter, no oversaturation, no HDR halos.

Como escolher: a melhor é a que tem espaço calmo à esquerda, água legível e nenhum objeto extra.
Se vier um copo comum em vez do bloco, escreva "a solid rectangular block of fluted glass, not a
drinking glass". Se a água virar plástico, acrescente "wet glass with real refraction and water
droplets, natural physics". Guarde também o último quadro estável do vídeo como poster.

## 2. `hero-start-m.png` → `site/assets/src` (9:16, 1080×1920, PNG)

Mesmo prompt, mesma luz e mesma paleta, com esta troca de composição:

> Vertical 9:16 composition, the ribbed glass block in the lower third, water falling toward the
> bottom edge, calm dark warm space in the upper half for the headline, 50mm lens at f/2.8, camera at
> chest height looking slightly down.

Selecione a variação em que o vidro não encoste nas bordas (15% de margem em cada lado).

## 3. `hero-raw.mp4` → `site/assets/src` (6 a 8 s, 16:9, 1080p, sem áudio)

Onde gerar: Google Flow (Veo), Kling, Hailuo ou Dreamina, no modo imagem para vídeo. Suba
`hero-start.png` como primeiro quadro e cole:

> Locked-off camera, one continuous slow-motion shot, no cuts. The camera pushes in slowly and
> steadily toward the ribbed glass block. Water keeps sliding down the fluted surface in thin,
> continuous ribbons, small droplets gather and release, the pool at the base ripples gently, and the
> warm window reflection drifts across the wet stone. Light moves softly over the glass. The shot ends
> at rest, the surface almost still. Smooth natural motion, no camera shake, no morphing, no melting,
> no new objects, no text, no logos, no watermark, no people.

Gere de 2 a 4 tomadas. Escolha a que se move para dentro (como o scroll), termina em repouso e não
deforma o vidro. Se falhar 3 vezes, mude o conceito: água escorrendo em macro, sem vidro.

## 4. `atm-1.png` → `site/assets/src` (4:3, 1600×1200) — seção da luz

> Warm late-afternoon editorial still life, raking window light from the upper right at about 3200K.
> Sunlight passes through a fluted frosted glass panel and lands in soft rippled caustic bands on a
> warm plaster wall and a smooth stone ledge, one folded linen towel and a small unglazed ceramic bowl
> resting on the ledge. Palette of bone white, warm sand, pearl and muted bronze. 35mm lens at f/5.6,
> low camera angle, objects in the lower right, calm empty plaster in the upper left. Fine grain,
> painterly shadows, photorealistic interior editorial. No text, no logos, no watermark, no people,
> no hands, no clutter.

## 5. `atm-2.png` → `site/assets/src` (4:5, 1200×1500) — seção de visita

> Warm late-afternoon editorial still life, raking window light from the upper right at about 3200K.
> A stack of folded raw linen in bone white, a shallow ceramic dish with clear water and one smooth
> river stone, on a pale travertine counter, a soft shadow of a window frame crossing the wall behind.
> Palette of bone white, warm greige, pearl and muted bronze. 100mm lens at f/4, camera at counter
> height, linen in the lower third, calm wall space above. Fine film grain, natural fibre texture,
> photorealistic editorial. No text, no logos, no watermark, no people, no hands, no flowers, no
> bottles with labels.

## 6. `atm-3.png` → `site/assets/src` (1:1, 1400×1400) — textura da página de estética facial

> Macro photograph of a still pool of pearl-white liquid with one drop landing, thin concentric rings
> spreading from the centre, tiny airborne droplets frozen mid-air, warm diffused light from the left
> with a bronze reflection. Palette of bone white, pearl, warm sand and a faint rose shadow. 100mm
> macro lens at f/2.8, droplet at the centre, very shallow depth of field, dark warm background. Fine
> film grain, natural micro-texture, photorealistic editorial beauty still life. No text, no logos,
> no watermark, no people, no hands, no bottles.

---

## Antes de usar

Confirme na ferramenta os termos de uso comercial e se a marca d'água aparece no arquivo final. Se
vier marca d'água ou texto deformado, descarte e gere de novo. Os vídeos entram mudos e são cortados
para 6 s no celular, então o trecho mais bonito precisa estar no começo.

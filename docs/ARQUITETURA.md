# Arquitetura

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `core/math.js` | Constantes, interpolação, sorteio com semente |
| `core/mesh.js` | Classe `Shape`: construção de malhas 3D |
| `core/deform.js` | `swimWave`, ondulação de corpo reaproveitável |
| `core/route.js` | Classe `Route`: percurso fechado em velocidade constante |
| `core/engine.js` | Classe `Wallpaper`: projeção, luz, profundidade e escolha das letras |
| `core/pixels.js` | Letras em pixels pela CPU, para PNG e navegador sem WebGL |
| `core/display.js` | Página: WebGL, escolha da resolução, teclado e clique |
| `core/page.html`, `core/font.bin` | Molde da página e atlas de letras de 6 × 8 px |
| `themes/<id>/layout.js` | Âncoras da composição por largura |
| `themes/<id>/scene.js` | Pintura do cenário. Roda só na compilação |
| `themes/<id>/models.js` | Malhas do tema |
| `themes/<id>/motion.js` | Rotas, deformações, coreografia, partículas e o objeto `THEME` |
| `themes/<id>/maps/` | Cenário já pintado, três PNGs por largura |
| `themes/<id>/theme.json` | Nome, título, descrição e opções |
| `themes/<id>/test.cjs` | Teste próprio do tema, opcional |

## Compilação

`paint` executa `scene.js`, que devolve três planos na resolução cheia, e os reduz para `W/3 × 270`. `pack` junta código, mapas e fonte em um HTML e monta o ZIP do Lively.

## Um quadro

1. **`pose`** limpa os buffers e chama `THEME.pose`, que desenha cada malha com `w.surface(...)` em um buffer com 2 × 2 amostras por letra e teste de profundidade.
2. **`resolve`** combina malhas e cenário em uma cor por letra e aplica sombras, raios de luz e cáusticas.
3. **`ambient`**, se o tema tiver, anima o próprio cenário.
4. **`typeset`** troca cor por letra. O brilho escolhe o caractere, e as bordas viram `/ \ | _`. Corpos, membranas e cenário usam alfabetos diferentes.
5. **`particles`** escreve letras soltas por cima e chama `THEME.particles`.
6. A página envia a grade à placa de vídeo, que desenha as letras e um brilho leve em volta.

## Profundidade

O eixo `z` cresce em direção a quem olha.

| Valor de `z` | Resultado |
| --- | --- |
| `z <= 0` | Atrás do plano do meio |
| `0 < z <= frontZ` (padrão 2600) | Entre o plano do meio e o da frente |
| `z > frontZ` | Na frente de tudo |

O plano do fundo nunca esconde malhas. Dê a cada objeto grande uma faixa própria de `z`, para que os cruzamentos fiquem limpos. O `z` não muda o tamanho: ajuste `size` se quiser perspectiva.

## Tempo

- `time`: segundos desde o início. As rotas usam este relógio e fecham em `JOURNEY` (120 s).
- `a`: uma volta a cada `DURATION` (40 s). Luz, bolhas e oscilações usam `a` em múltiplos inteiros.

`JOURNEY` precisa ser múltiplo de `DURATION`.

## Opções de `THEME`

| Campo | Uso |
| --- | --- |
| `layout(W)` | Obrigatório. Âncoras da composição, em `w.L` |
| `models()` | Obrigatório. Malhas prontas, em `w.models` |
| `routes(L, W)` | Obrigatório, pode devolver `{}`. Rotas, em `w.routes` |
| `pose(w, time, now, feed, a)` | Obrigatório. Desenha as malhas do quadro |
| `ambient(w, a)` | Opcional. Roda entre a luz e as letras e pode recolorir `w.raw` (r, g, b, tipo) e `w.shade` por célula. O Cânion usa para água, nuvens e vento |
| `particles(w, put, a)` | Opcional. `put(x, y, código, r, g, b)` |
| `meshes` | Obrigatório, pode ser `{}`. Por tipo de malha: `deform`, `solid`, `small` e `codes`, que troca o tipo de letra de uma junta (`{23: 3}` faz a junta 23 sair com o tipo 3) |
| `frontZ` | Limite do plano da frente |
| `light` | `shafts` raios, `caustics` reflexos de água, `sway` balanço das plantas verdes da frente (0 desliga, 1 padrão), `shimmer` cintilação geral da luz (1 padrão), `glitter` brilho que corre pelo corpo dos animais, bom para escamas e ruim para pelo (1 padrão), `horizon` altura acima da qual o fundo escurece |
| `dust` | `density` e `color` dos pontos em suspensão |

Os padrões de `light` e `dust` são subaquáticos. Em outros ambientes, comece zerando-os, como no `_modelo`.

`feed` é o último clique (`x`, `y`, `at`) ou `null`. Em `themes/abissal/motion.js` ele atrai os peixes.

## Cliques no teste do navegador

`theme.json` aceita dois pontos, em pixels de uma tela de 1920: `click`, onde o clique deve mudar a cena, e `quiet`, onde não deve. `tools/test-browser.py` confere os dois.

# Criar um tema

```sh
npm run new -- castelo "CASTELO" "Castle · Night"
npm run build -- castelo
```

O tema nasce funcionando, com a cena do `_modelo`. Escreva `title`, `description` e `hint` do `theme.json` em inglês: eles aparecem na galeria e no Lively. Troque uma parte por vez e olhe os PNGs a cada passo.

## Ordem sugerida

1. **Composição (`layout.js`).** Uma massa grande de cada lado, espaço escuro no meio e no alto para o movimento.
2. **Cenário (`scene.js`).** Desenhe com a API de canvas em três planos: fundo opaco, meio e frente com transparência.
3. **Modelos (`models.js`).** Comece pelos dois ou três elementos principais.
4. **Percursos (`motion.js`).** Uma `Route` por personagem, atravessando boa parte da tela.
5. **Detalhes.** Criaturas pequenas nos cantos, partículas e, se quiser, reação ao clique.

## Modelos

Frente em `+X`, alto em `Y`, lados em `Z`, cerca de 2 unidades de comprimento.

| Método | Para quê | Entrada |
| --- | --- | --- |
| `loft` | Corpos | Seções `[x, y, raioY, raioZ]` |
| `ball` | Cabeças, olhos, cascos | Centro e três raios |
| `tube` | Braços, caudas, antenas | Pontos `[x, y, z, raio]` |
| `fin` | Asas, nadadeiras, velas | Borda da frente e de trás |
| `patch` | Superfície livre | Função `(u, v) => [x, y, z]` |

A cor pode ser um número (`0xff8800`) ou uma função `(ponto, u, v)`. Termine com `return m.done()`.

O número da junta diz como a parte se move e aparece. `7` vira um ponto branco brilhante, bom para olhos. `1` e `2` são membranas, desenhadas com letras ralas, a menos que o tipo tenha `solid: true`. As demais são livres para a função `deform`.

`deform(q, wave, theta)` move cada vértice: altere `q.x`, `q.y`, `q.z` e, em curvas fortes, a normal `q.a`, `q.b`, `q.c`. Há exemplos de nado, asas, patas e tentáculos em `themes/abissal/motion.js`.

## Desenhar

```js
w.surface(malha, x, y, tamanho, yaw, bank, pitch, wave, z, luz, elevação)
```

- `yaw`: `0` olha para a direita, `PI/2` para quem vê, `PI` para a esquerda.
- `bank` e `pitch`: inclinação lateral e do nariz.
- `elevação`: `0.3` vista de lado, `1` quase de cima.
- `w.cast(x, y, rx, ry, força)` escurece o cenário e destaca o que vier na frente.
- `w.crest(x)` dá a altura do topo do plano do meio, para algo andar sobre ele.

## Percursos

```js
new Route(W, [[.12, 300], [.60, 180], [.88, 520], [.40, 760]], lift, ease, turns)
```

Os pontos são `[x/W, y, z]` e a curva fecha sozinha. `route.at(time, atraso)` devolve `x, y, z, yaw, climb, bank`. O atraso, de 0 a 1, muda o ponto de partida e serve para fazer um grupo seguir o líder. Use de 8 a 15 pontos, passando por alturas diferentes. `turns` é o número inteiro de voltas em 120 s.

## Vídeo para Instagram

Cada tema também vira um vídeo vertical de 19 a 25 segundos. Uma câmera passeia pela cena de 1920 px: abre de perto, com as letras grandes, visita os personagens e **termina com o wallpaper inteiro na tela**, de ponta a ponta, sobre fundo preto. O percurso fica em `themes/<id>/social.json`:

```json
{
  "start": 2.7,
  "duration": 20,
  "cover": 12.8,
  "clicks": [[4.3, 600, 950]],
  "camera": [[0, 1375, 520, 2.6], [3.4, 1230, 540, 1], [15.2, 960, 540, 0], [20, 960, 540, 0]]
}
```

- `start`: instante da cena, em segundos, em que o vídeo começa.
- `camera`: `[instante do vídeo, x, y, zoom]`. `x` e `y` são o centro, em pixels da cena de 1920 × 1080. Zoom `1` mostra a altura toda e 864 px de largura. Zoom `0` mostra o wallpaper inteiro.
- `clicks`: opcional, `[instante do vídeo, x, y]`, para mostrar a interação do tema.
- `cover`: instante usado como capa.

As duas últimas posições da câmera têm zoom `0`, com pelo menos 2 segundos entre elas (o ideal são 4). `npm test` confere.

```sh
npm run social -- castelo --sheet   # um quadro por segundo, para acertar a câmera
npm run social -- castelo           # MP4 de 1080 x 1350 e capa, em dist/castelo/
npm run social -- castelo --reels   # versão de 1080 x 1920
```

O que funciona:

- **Comece pelo rosto ou pelo olho do personagem**, com zoom entre 2,5 e 3. As letras aparecem e a curiosidade segura quem está passando.
- **Mostre a cena inteira até os 4 segundos**, com o melhor acontecimento do tema nesse trecho.
- **Guarde um bom acontecimento para o final**, com o wallpaper inteiro à vista: o fogo do dragão, os rojões. Se ele não cair na hora certa, use `clicks` para provocá-lo.
- **Dois ou três destinos bastam.** Fique de 1 a 2 segundos em cada um.
- **Confira onde os personagens estão em cada segundo.** Eles andam, a câmera não os segue sozinha.

## Lições do Abissal

- **Detalhe com menos de 12 px some.** Cada letra tem 6 × 8 px. Engrosse patas, antenas e garras além do natural.
- **Silhueta vale mais que textura.** Se não dá para reconhecer o bicho em preto, a cor não salva.
- **Contraste com o que está atrás.** A lagosta vermelha sumia nos corais até andar por cima deles, contra o escuro.
- **Partes largas em letras ralas parecem transparentes.** Use `solid: true`.
- **Movimento pequeno em torno de um ponto parece defeito.** Atravesse a tela.
- **Modelos com dois lados:** confira se `z` positivo e negativo existem. A raia passou um tempo com uma asa só.
- **Escala relativa importa.** Compare os personagens lado a lado antes de fechar os tamanhos.
- **Patas acompanham a distância percorrida**, não o relógio. Assim não patinam.
- **Quadro parado engana.** Olhe ao menos quatro momentos, em cada largura.
- **Cenário parado parece morto.** Anime água, nuvens e copas com `THEME.ambient`, como no Cânion.
- **Sombra colorida, não preta.** Roxo e azul mantêm a cena viva sobre o fundo preto.
- **Letra menor não é sempre melhor.** Com 4 × 6 px e fundo colorido o Xeque ficou bonito, mas deixou de parecer ASCII. Por isso ele tem três versões.
- **O que não se mexe pode ser desenhado uma vez só.** No Xeque, os corpos das peças ficam guardados e só as cabeças são refeitas.
- **Preto de verdade no fundo** dá profundidade e descansa a vista atrás dos ícones.

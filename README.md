# ASCII Wallpapers

Coleção pública dos papéis de parede animados que faço para mim, todos desenhados só com letras (ASCII).

Cada cena combina modelos 3D, convertidos em caracteres a cada quadro, com um cenário pintado por código. O resultado é um único arquivo HTML, sem internet nem bibliotecas, que roda como papel de parede no [Lively Wallpaper](https://www.rocksdanister.com/lively/) (Windows) ou direto no navegador.

## Temas

Cada ZIP serve para todos os tamanhos de tela da lista abaixo.

### Cânion · Entardecer

![Cânion · Entardecer](themes/canion/preview.jpg)

Um vale ao pôr do sol. A águia cruza o céu, quatro alces pastam cada um no seu ritmo, o rio corre, as nuvens passam devagar, o vento balança as árvores e um cavaleiro observa tudo do alto do penhasco.

- Clique no **céu** e a águia voa até lá.
- Clique no **rio** e um salmão salta, cada vez para um lado.
- Clique no **campo** ou nas árvores dele e os alces levantam a cabeça. No cânion o clique não faz nada.

**[Baixar para o Lively (ZIP, 2 MB)](https://github.com/ArturLauriano/ascii-wallpapers/raw/main/downloads/CANION-Lively.zip)** · [Código do tema](themes/canion)

### Abissal II · Recife

![Abissal II · Recife](themes/abissal/preview.jpg)

Tubarão-martelo, raia, tartaruga, cavalos-marinhos, lula, lagosta, caranguejo e cardumes em volta de um naufrágio. Clique para alimentar os peixes.

**[Baixar para o Lively (ZIP, 2 MB)](https://github.com/ArturLauriano/ascii-wallpapers/raw/main/downloads/ABISSAL-II-Lively.zip)** · [Código do tema](themes/abissal)

## Resoluções

O mesmo HTML escolhe a composição pela proporção da tela.

| Tela | Desenhado em |
| --- | --- |
| 1920 × 1080, Full HD | 1920 px |
| 2560 × 1080, ultrawide (também serve 3440 × 1440, ampliado) | 2562 px |
| 3840 × 1080, dois monitores Full HD lado a lado | 3840 px |

## Como o projeto é organizado

O motor é um só, e cada papel de parede é uma pasta. Um tema novo não mexe no motor.

```text
core/               motor: malhas 3D, luz, rotas, escolha das letras e página
themes/
  canion/           vale ao entardecer
  abissal/          recife
  _modelo/          molde de exemplo, copiado para começar outro tema
    layout.js       posição das grandes massas em cada largura
    scene.js        cenário, pintado em três planos de profundidade
    models.js       modelos 3D dos personagens
    motion.js       percursos, movimento e partículas
    theme.json      nome, título e descrição
    maps/           cenário já pintado
tools/              pintar, empacotar, gerar imagens e vídeos, testar
downloads/          ZIPs prontos para o Lively
docs/               arquitetura e guia de criação de temas
```

Do código à tela:

1. `scene.js` pinta o cenário uma única vez, na compilação.
2. A cada quadro, `motion.js` posiciona os modelos 3D.
3. O motor ilumina tudo e troca cada bloco de 6 × 8 pixels por uma letra: o brilho escolhe o caractere, e os contornos viram `/ \ | _`.
4. A placa de vídeo desenha as letras na tela.

## Compilar

Só é necessário para mudar o código. Requer Node.js 20 ou mais novo. Funciona no Windows, no Linux e no macOS.

```sh
npm install
npm run build -- canion
```

Os arquivos saem em `dist/canion/`: o HTML e o ZIP do Lively.

## Instalar no Windows

1. Baixe o ZIP do tema que você quer, em [Temas](#temas).
2. Abra o Lively e arraste o ZIP para a biblioteca, sem descompactar.
3. Escolha o monitor. Para duas telas, use a opção de estender o papel de parede por todas elas (Span).
4. Para clicar na cena, habilite o mouse nas opções de entrada do Lively.

No navegador: `H` mostra os controles, `F` abre em tela cheia, `D` muda o tamanho das letras e `Espaço` pausa.

## Criar um tema

```sh
npm run new -- castelo "CASTELO" "Castelo · Noite"
npm run build -- castelo
npm run still -- castelo 2560 still 0 20 40
npm test -- castelo
```

O comando `new` copia o molde de `themes/_modelo`, uma cena simples com uma nave e um planeta, só para você ter algo funcionando desde o começo. O passo a passo está em [`docs/CRIAR-TEMA.md`](docs/CRIAR-TEMA.md), e o funcionamento do motor, em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md). Agentes de código devem começar por [`AGENTS.md`](AGENTS.md).

## Vídeo em loop

Opcional, para quem prefere MP4. Requer Linux, macOS ou WSL com Python 3, g++ e FFmpeg.

```sh
python3 tools/video.py abissal 3840
```

O recife de 2 minutos passa de 200 MB. O GitHub recusa arquivos acima de 100 MB no repositório, então publique vídeos em Releases.

## Licença

[MIT](LICENSE). Pode usar, modificar e distribuir, mantendo o aviso de autoria. As letras vêm da fonte DejaVu Sans Mono Bold, já convertida em `core/font.bin`, que segue a [licença da própria fonte](https://dejavu-fonts.github.io/License.html).

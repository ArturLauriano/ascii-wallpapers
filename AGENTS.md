# Instruções para agentes de código

Repositório de papéis de parede animados em ASCII. O motor fica em `core/` e cada papel de parede é uma pasta em `themes/`. Converse em português do Brasil. Comentários de código e identificadores ficam em inglês.

**O que o público vê é em inglês:** `README.md`, a galeria, os controles da página, `title`, `description` e `hint` de cada `theme.json`, textos desenhados na cena, e título e descrição dos pull requests. Este arquivo e os guias em `docs/` continuam em português.

## Leia antes de editar

1. `docs/ARQUITETURA.md`: caminho de um quadro, do modelo 3D à letra.
2. `docs/CRIAR-TEMA.md`: contrato do tema e lições já aprendidas.
3. `themes/_modelo/`: menor tema completo. `themes/abissal/`: cena com muitos personagens. `themes/canion/`: cenário vivo, com água, nuvens e vento.

## Comandos

```sh
npm install
npm run new -- <id> "<NOME>" "<Title>"    # copia themes/_modelo; título em inglês
npm run build -- <id>                     # pinta os mapas e gera dist/<id>/
npm run build -- <id> --thumb             # também refaz miniatura e prévia
npm run pack -- <id>                      # só reempacota, sem repintar
npm run still -- <id> 2560 still 0 20 40  # PNGs em study/<id>/
npm run still -- <id> 3840 bench          # tempo por quadro
npm test -- <id>
npm run gallery                           # galeria ao vivo em dist/site/
npm run social -- <id> --sheet            # quadros do vídeo de Instagram, um por segundo
npm run social -- <id>                    # vídeo de Instagram e capa em dist/<id>/
```

## Gerar o vídeo para postar

Para entregar o vídeo de Instagram de um tema que já existe, não mude nada no código:

1. Confira `node`, `python3`, `g++` e `ffmpeg`. Em Debian ou Ubuntu, `apt-get install -y g++ ffmpeg`.
2. Rode `npm install` e `npm run social -- <id>`. Os ids são as pastas de `themes/`: `abissal`, `canion`, `chuva`, `estadio`, `gatas`, `jazz`, `skate`, `treno`, `xeque` e os temas novos.
3. Entregue `dist/<id>/<NOME>-instagram.mp4` e a capa `dist/<id>/<NOME>-instagram-capa.jpg`. O comando imprime o caminho.

Não faça commit dos vídeos.

## Regras

- **Tema novo não altera `core/`.** Se faltar um recurso, acrescente uma opção em `THEME` cujo valor padrão preserve os temas atuais, e rode `npm test` sem argumento.
- **Editou `scene.js` ou `layout.js`, repinte** com `npm run build`. Para `models.js` e `motion.js` basta `npm run pack`.
- **O loop precisa fechar.** Na animação, use múltiplos inteiros de `a` (`sin(3*a)`) ou rotas `Route`. Nada de `Math.random()` nem `Date` por quadro: use `rng(semente)` na preparação.
- **Três larguras sempre:** 1920, 2562 e 3840, com altura 1080. Posições derivam de `W` ou de `layout(W)`.
- **Temas com `extends`** (como `xeque-ascii`) não têm código próprio. Edite o tema original e recompile as versões.
- **2562 não é erro.** É a largura mais próxima de 2560 divisível por 6, a largura da letra. As larguras precisam ser múltiplas de 6.
- **Sem dependências em tempo de execução.** O HTML final não acessa a rede. As dependências do npm servem só para compilar.
- **Os arquivos não são módulos.** São concatenados em um único escopo, na ordem de `tools/lib/load.cjs`. Não use `import`, `export` ou `require` em `core/` e nos arquivos do tema, e não repita nomes globais do motor (`H`, `PI`, `mix`, `sub`, `add`, `unit`, `spline` e outros).
- **Passar o mouse não altera a cena.** Só o clique interage, e só quando `interactive` é `true`.
- **Não versione** `dist/`, `study/`, `node_modules/` ou MP4.
- Temas usam criaturas, naves e lugares originais ou genéricos, sem personagens ou marcas de terceiros.

## Pronto quando

1. `npm test -- <id>` passa.
2. Você abriu os PNGs de `npm run still` nas três larguras, em pelo menos quatro momentos, e cada elemento é reconhecível.
3. O `bench` em 3840 fica abaixo de 41,7 ms por quadro.
4. O ZIP do Lively foi copiado de `dist/<id>/` para `downloads/`.
5. A tabela de temas e o link de download do `README.md` foram atualizados.
6. A posição do tema em `gallery/themes.json` foi conferida. Sem entrada ali, ele aparece no topo da galeria.
7. `themes/<id>/social.json` tem um percurso de câmera próprio do tema, não o copiado do `_modelo`, que termina com o wallpaper inteiro na tela, e você olhou os quadros de `npm run social -- <id> --sheet`. Veja "Vídeo para Instagram" em `docs/CRIAR-TEMA.md`.

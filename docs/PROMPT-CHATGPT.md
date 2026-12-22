# Prompt para o ChatGPT ou Codex

Anexe o ZIP do repositório, ou abra a pasta no Codex, e cole:

---

Este é o repositório `ascii-wallpapers`: papéis de parede animados em ASCII para Windows, com um motor próprio em `core/` e um tema por pasta em `themes/`. O tema `abissal` (recife) está pronto e é a referência de qualidade.

Antes de qualquer coisa, leia `AGENTS.md`, `docs/ARQUITETURA.md`, `docs/CRIAR-TEMA.md` e os arquivos de `themes/_modelo/`. Use `themes/abissal/` como exemplo de cena rica.

Quero criar um tema novo:

- **Tema:** [ex.: castelo medieval à noite]
- **Cenário:** [o que fica à esquerda, no centro e à direita]
- **Personagens principais:** [2 a 4, com o tamanho de um em relação ao outro]
- **Personagens pequenos e onde ficam:** [ex.: um gato andando no muro]
- **Clima e cores:** [ex.: azul-escuro, com luz quente nas janelas]
- **O clique faz:** [ex.: solta fogos, ou nada]

Regras: não altere `core/` nem os outros temas. Funcione em 1920, 2560 e 3840 × 1080. Todos os personagens principais atravessam a tela, e o loop fecha sem salto. Só o clique interage; passar o mouse não muda nada.

Trabalhe em etapas: primeiro me mostre composição e cenário em PNG, depois os personagens, depois o movimento. Em cada etapa, gere os quadros, olhe as imagens e corrija o que não der para reconhecer antes de me mostrar. No fim, rode `npm test`, meça o desempenho em 3840 e me entregue o HTML e o ZIP do Lively.

---

Para mudar um tema existente:

> Leia `AGENTS.md`. No tema `abissal`, [mudança]. Não altere mais nada. Compare quadros de antes e depois em 2560 e 3840 e rode `npm test -- abissal`.

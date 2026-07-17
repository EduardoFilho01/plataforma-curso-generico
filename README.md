# Plataforma de Cursos

Um app pra assistir e acompanhar cursos a partir de uma pasta de vídeos que já
está no seu computador. Roda 100% na sua máquina — sem hospedagem, sem banco de
dados, sem login, sem nada rodando na nuvem.

A ideia é simples: você aponta pra uma pasta organizada em
`Curso → Módulo → Aula.mp4` e o app transforma isso numa espécie de "Netflix
particular" dos seus cursos. Ele cuida de:

- Organizar cursos, módulos e aulas automaticamente a partir das pastas
- Marcar/desmarcar aulas como assistidas, com barra de progresso por módulo, curso e geral
- Anotações por aula, salvas sozinhas enquanto você digita
- Player com seek de verdade (streaming via HTTP Range), retomando de onde você parou, autoplay pra próxima aula e lembrando a velocidade que você escolheu
- Atalhos de teclado (`←` `→` trocam de aula, `M` marca/desmarca)
- Busca de aulas e um bloco de "Continuar assistindo"
- Marcar um módulo inteiro de uma vez
- Organizar módulos arrastando aulas, sem depender da estrutura de pastas
- Capa por curso (opcional) e uma cor/ícone padrão pros que não têm
- Tema escuro/claro
- Backup — exportar/importar progresso e anotações
- Legendas, se você quiser adicionar arquivos `.vtt`

---

## Como rodar

Precisa de Node.js 20 ou mais recente.

```bash
# instala as dependências
npm install

# configura onde estão seus vídeos
cp .env.example .env.local
# abra o .env.local e ajuste CURSO_ROOT pro caminho da sua pasta

# gera o catálogo a partir da pasta de vídeos
npm run scan

# sobe o app
npm run dev
```

Abre em **http://localhost:3000**.

Pra uma versão mais rápida no dia a dia (build otimizado em vez de dev):
```bash
npm run build && npm start
```

---

## Onde ficam os vídeos

Os vídeos não entram no projeto — o app lê direto de uma pasta no seu disco,
definida pela variável `CURSO_ROOT` no `.env.local` (tem um exemplo em
`.env.example`).

Sempre que mudar o caminho, ou adicionar/renomear vídeos, precisa rodar
`npm run scan` de novo pra atualizar o catálogo.

A pasta precisa seguir essa estrutura:

```
Curso/
 ├─ Nome do Curso/
 │   ├─ 01. Nome do Módulo/
 │   │   ├─ 01. Nome da Aula.mp4
 │   │   └─ 02. Outra Aula.mp4
 │   └─ 02. Outro Módulo/ ...
 └─ Outro Curso/ ...
```

Formatos aceitos: `.mp4`, `.mkv`, `.webm`, `.mov`, `.m4v`.

### Capa de curso (opcional)

Bota um arquivo `cover.jpg` (ou `.png`/`.webp`) na raiz da pasta de um curso e
ele passa a ser o fundo do card e do banner desse curso. Sem capa, o curso usa
uma cor/ícone padrão mesmo. Depois de adicionar ou remover uma capa, roda
`npm run scan` de novo.

```
Curso/
 └─ Nome do Curso/
     ├─ cover.jpg        ← capa opcional
     └─ 01. Módulo/ ...
```

### Legendas (opcional)

Se você tiver um arquivo de legenda `.vtt` de alguma aula, coloque-o em
`data/transcripts/<id-da-aula>.vtt` — o id de cada aula aparece em
`data/catalog.json` depois de rodar `npm run scan`. A legenda aparece sozinha
no player.

### Organizar módulos manualmente (opcional)

Por padrão a estrutura de módulos vem direto das pastas, mas dá pra
reorganizar sem tocar em nada no disco: abre a página de um curso e clica em
"Organizar módulos" pra criar blocos, renomear, reordenar e arrastar aulas
entre eles — pode até misturar aulas de pastas diferentes num mesmo bloco.

Essa organização fica salva em `data/layout.json` (local, não versionado) e
sobrevive a um `npm run scan` novo: vídeos que você adicionar depois caem num
bloco "Não organizados" até você posicioná-los onde quiser. Se nunca mexer
nessa tela, o curso continua exatamente como está nas pastas.

## Progresso e anotações

Tudo que você marca ou escreve fica salvo em `data/state.json` (local, não
versionado). Tem um botão de backup (ícone de banco de dados, lá no topo) pra
exportar isso num arquivo `.json` ou importar um backup antigo.

## Personalizar o nome da plataforma

Define `NEXT_PUBLIC_APP_NAME` no `.env.local` (tem exemplo no `.env.example`)
pra trocar o nome que aparece no cabeçalho e no título da aba do navegador.

---

## Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) (ícones) · [next-themes](https://github.com/pacocoursey/next-themes) (tema)

## Estrutura

```
scripts/scan.mjs        gera data/catalog.json a partir da pasta de vídeos
data/catalog.json        catálogo (cursos → módulos → aulas) — gerado, não versionado
data/layout.json         organização manual de módulos/blocos (local, não versionado)
data/state.json          progresso + anotações (local, não versionado)
src/lib/                 catalog, layout, config, lesson-path, state, progress
src/app/api/video/…      streaming de vídeo com HTTP Range
src/app/(app)/           dashboard, página de curso e página de aula
src/components/          UI (cards, accordion, player, anotações…)
```

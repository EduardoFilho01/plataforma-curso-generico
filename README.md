# 🎓 Plataforma de Cursos

Plataforma web para assistir e acompanhar cursos a partir de uma pasta de vídeos
local. Roda **100% na sua máquina** — sem hospedagem, sem banco de dados e sem
login.

Transforma uma pasta (organizada em `Curso → Módulo → Aula.mp4`) numa experiência
tipo "Netflix de cursos", com:

- 📚 Cursos, módulos e aulas organizados automaticamente
- ✅ Marcar/desmarcar aulas como assistidas
- 📊 Barra de progresso por módulo, por curso e geral
- 📝 Anotações por aula (salvas automaticamente)
- ▶️ Player com streaming/*seek* (HTTP Range), **retomar de onde parou**, autoplay da próxima aula e velocidade lembrada
- ⌨️ Atalhos de teclado (`←` `→` trocam de aula, `M` marca/desmarca)
- 🔎 Busca de aulas e seção "Continuar assistindo"
- ✅ Marcar módulo inteiro de uma vez
- 🗂️ Organizar módulos arrastando aulas (independente das pastas no disco)
- 🖼️ Capa por curso (opcional) + identidade visual por cor/ícone
- 🌙 Tema escuro/claro
- 💾 Backup (exportar/importar) do progresso e anotações
- 📄 Legendas (opcional, se você adicionar arquivos `.vtt`)

---

## 🚀 Como rodar

Pré-requisitos: **Node.js 20+**.

```bash
# 1. Instalar dependências
npm install

# 2. Configurar a pasta de vídeos
cp .env.example .env.local
# edite .env.local e ajuste CURSO_ROOT para o caminho da sua pasta

# 3. Gerar o catálogo a partir da pasta de vídeos
npm run scan

# 4. Iniciar a plataforma
npm run dev
```

Abra **http://localhost:3000** no navegador.

> Para uma versão mais rápida (build otimizado):
> ```bash
> npm run build && npm start
> ```

---

## 📁 Onde ficam os vídeos

Os vídeos **não** ficam dentro do projeto — são lidos direto de uma pasta no disco,
definida pela variável `CURSO_ROOT` em `.env.local` (veja `.env.example`).

Depois de mudar o caminho (ou adicionar/renomear vídeos), rode `npm run scan` de novo.

Estrutura esperada da pasta:

```
Curso/
 ├─ Nome do Curso/
 │   ├─ 01. Nome do Módulo/
 │   │   ├─ 01. Nome da Aula.mp4
 │   │   └─ 02. Outra Aula.mp4
 │   └─ 02. Outro Módulo/ ...
 └─ Outro Curso/ ...
```

Formatos de vídeo suportados: `.mp4`, `.mkv`, `.webm`, `.mov`, `.m4v`.

### 🖼️ Capa de curso (opcional)

Coloque um arquivo `cover.jpg` (ou `.png` / `.webp`) **na raiz da pasta de um
curso** e ele vira o fundo do card e do banner desse curso. Sem capa, o curso
usa uma cor/ícone padrão. Rode `npm run scan` depois de adicionar/remover uma capa.

```
Curso/
 └─ Nome do Curso/
     ├─ cover.jpg        ← capa opcional
     └─ 01. Módulo/ ...
```

### 📄 Legendas (opcional)

Se você tiver um arquivo de legenda `.vtt` para uma aula, coloque-o em
`data/transcripts/<id-da-aula>.vtt` (o id de cada aula aparece em
`data/catalog.json` após rodar `npm run scan`) e a legenda aparece automaticamente
no player.

### 🗂️ Organizar módulos manualmente (opcional)

A estrutura de módulos vem das pastas por padrão, mas você pode reorganizá-la
sem mexer no disco: na página de um curso, clique em **"Organizar módulos"**
para criar blocos, renomear, reordenar e arrastar aulas entre eles — inclusive
misturando aulas de pastas diferentes num mesmo bloco.

Essa organização fica salva em `data/layout.json` (local, não versionado) e
sobrevive a um novo `npm run scan`: vídeos novos aparecem num bloco
"Não organizados" até você posicioná-los. Se você nunca usar essa tela, o curso
continua exibido exatamente como está nas pastas.

## 💾 Progresso e anotações

Tudo que você marca e escreve é salvo em `data/state.json` (local, não
versionado). Use o botão de **backup** (ícone de banco de dados no topo) para
**exportar** um arquivo `.json` ou **importar** um backup anterior.

## 🎨 Personalizar o nome da plataforma

Defina `NEXT_PUBLIC_APP_NAME` em `.env.local` (veja `.env.example`) para trocar o
nome exibido no cabeçalho e no título da aba do navegador.

---

## 🛠️ Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) (ícones) · [next-themes](https://github.com/pacocoursey/next-themes) (tema)

## 📂 Estrutura

```
scripts/scan.mjs        Gera data/catalog.json a partir da pasta de vídeos
data/catalog.json       Catálogo (cursos → módulos → aulas) — gerado, não versionado
data/layout.json        Organização manual de módulos/blocos (local, não versionado)
data/state.json         Progresso + anotações (local, não versionado)
src/lib/                catalog, layout, config, lesson-path, state, progress
src/app/api/video/…     Streaming de vídeo com HTTP Range
src/app/(app)/          Dashboard, página de curso e página de aula
src/components/         UI (cards, accordion, player, anotações…)
```

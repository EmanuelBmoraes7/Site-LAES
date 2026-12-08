# Site oficial da LAES

Site da **LAES — Liga Acadêmica de Engenharia de Software** da UniCatólica (Palmas, TO). É onde calouros, alunos, professores, empresas e a comunidade conhecem a Liga, acompanham eventos e projetos e descobrem como participar.

Visual "tech minimalista": modo escuro em roxo por padrão (com modo claro), cards de vidro, um **diagrama vivo da Liga** no topo da página inicial (estudantes, professores e empresas → LAES → estudos, projetos e eventos → portfólio, comunidade e carreira) e o **escudo da LAES em partículas 3D**.

## Páginas

| Página | Arquivo | O que tem |
|---|---|---|
| Início | `index.html` | Diagrama vivo, abas por público, números lidos dos JSON, por que participar, sobre (com escudo 3D), frentes, jornada do processo seletivo, projetos, diretoria, notícias e agenda |
| Sobre | `sobre.html` | Quem somos, missão, visão, valores, fundação, orientação e linha do tempo |
| Diretoria e membros | `diretoria.html` | Diretoria, orientador(a) e membros |
| Projetos | `projetos.html` | Busca e filtro por situação |
| Eventos e agenda | `eventos.html` | Busca, filtro por tipo e período, inscrição e "Adicionar à agenda" (.ics) |
| Notícias | `noticias.html` | Filtro por categoria |
| Processo seletivo | `processo-seletivo.html` | Situação das inscrições, requisitos, etapas e perguntas frequentes |
| Parceiros | `parceiros.html` | Logos dos parceiros ou convite para parceria |
| Contato | `contato.html` | Canais oficiais e formulário que envia de verdade |
| 404 | `404.html` | Página não encontrada |

## Tecnologias

React 19 + TypeScript + Vite (multipágina), Tailwind CSS v4, Motion (antigo Framer Motion), Three.js (escudo 3D) e ícones Lucide. As fontes Geist vêm embutidas no projeto, sem depender de CDN.

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:5173
npm run build      # gera o site pronto na pasta dist/
npm run preview    # serve a pasta dist/ para conferir
```

> Abrir os arquivos `.html` com dois cliques não funciona: o navegador bloqueia a leitura dos JSON. Use `npm run dev`.

## Como o build funciona

`npm run build` faz três coisas:

1. `vite build`: gera o site em `dist/`.
2. `vite build --ssr src/entry-server.tsx`: gera uma versão do site que roda no Node.
3. `node scripts/prerender.mjs`: usa essa versão para **pré-renderizar** o HTML de cada página dentro de `dist/*.html`, incluindo o conteúdo de `config.json`.

Resultado: o título, o menu e os textos da Liga aparecem antes do JavaScript carregar (mais rápido e melhor para o Google), e o React só "hidrata" a página. Eventos, projetos, notícias e diretoria continuam vindo dos JSON com `fetch`, porque dependem da data do dia (próximos e realizados). Depois que a página carrega, o site também baixa o `config.json` atualizado.

## Como a Liga atualiza o conteúdo

**Ninguém precisa mexer no código.** Todo o conteúdo fica em `public/data/`, e o site lê esses arquivos com `fetch`:

| Arquivo | Conteúdo |
|---|---|
| `public/data/config.json` | Dados da Liga (resumo, missão, visão, valores, história), contatos, formulário e processo seletivo |
| `public/data/eventos.json` | Eventos |
| `public/data/projetos.json` | Projetos |
| `public/data/diretoria.json` | Diretoria e membros |
| `public/data/noticias.json` | Notícias |
| `public/data/parceiros.json` | Parceiros |

**No GitHub:** abra o arquivo → ícone de lápis → edite → **Commit changes**. Com o repositório ligado à Netlify, o site atualiza sozinho em 1 ou 2 minutos.

Texto entre colchetes, como `[conteúdo a confirmar pela LAES]`, aparece destacado em amarelo no site. É conteúdo provisório: troque pelo texto real. Registros com `"exemplo": true` aparecem com o selo "Exemplo"; apague essa linha nos registros reais.

### Adicionar um evento — `public/data/eventos.json`

Copie um bloco `{ ... }`, cole depois do último (com uma vírgula entre eles) e altere:

```json
{
  "id": "palestra-carreira-2027",
  "titulo": "Carreira em engenharia de software",
  "tipo": "Palestra",
  "data": "2027-03-18",
  "horario": "19:00",
  "local": "Auditório da UniCatólica",
  "descricao": "Uma frase sobre o evento.",
  "inscricao": true,
  "vagas": 60
}
```

- `id`: único, sem espaços nem acentos.
- `data`: sempre `AAAA-MM-DD`. O site separa sozinho "Próximos" e "Realizados" e mostra o próximo evento na página inicial.
- `tipo`: o filtro de tipos é montado com os valores escritos aqui. Escreva sempre igual (Palestra, Minicurso, Hackathon, Visita técnica, Encontro…).
- `inscricao: true` mostra o botão "Inscrever-se".

### Projetos — `public/data/projetos.json`

```json
{ "id": "app-x", "nome": "App X", "descricao": "1 ou 2 linhas.", "status": "Em andamento", "tags": ["Python", "API"], "link": "https://github.com/..." }
```

`status`: `Em andamento`, `Concluído` ou `Planejado`. `link` pode ficar vazio (`""`).

### Diretoria e membros — `public/data/diretoria.json`

```json
{
  "diretoria": [{ "nome": "Nome Sobrenome", "cargo": "Presidência", "foto": "", "linkedin": "" }],
  "membros":   [{ "nome": "Nome Sobrenome", "cargo": "Membro", "foto": "", "linkedin": "" }]
}
```

Só publique nome e foto de quem autorizou. Sem foto, o site mostra as iniciais. Foto: coloque o arquivo em `public/img/` (quadrada, até ~100 KB) e preencha `"foto": "img/nome.webp"`.

### Notícias — `public/data/noticias.json`

```json
{ "id": "inscricoes-2027", "titulo": "Inscrições abertas para 2027", "data": "2027-02-01", "categoria": "Processo seletivo", "resumo": "Uma ou duas frases.", "link": "" }
```

### Parceiros — `public/data/parceiros.json`

Com a lista vazia (`[]`), a página mostra um convite para empresas. Para adicionar: `{ "nome": "Empresa X", "site": "https://...", "logo": "img/parceiro-x.svg" }`.

### Processo seletivo e contatos — `public/data/config.json`

- `processoSeletivo.aberto`: `true` quando as inscrições abrirem, mais o `linkInscricao` (Google Forms, por exemplo), o período, os requisitos, as etapas e as perguntas frequentes.
- `contato`: e-mail e links completos das redes. Campo vazio = não aparece.

### Onde chegam as mensagens dos formulários

Os formulários de contato e de inscrição em evento já enviam pelo **Netlify Forms** (gratuito, incluso na hospedagem). Não é preciso configurar nada:

- As mensagens aparecem no painel da Netlify → projeto `laes-site-oficial` → **Forms** (`contato` e `inscricao`).
- Para receber cada mensagem por e-mail: **Forms → Form notifications → Add notification → Email notification**, com o e-mail da Liga.
- Mensagens suspeitas vão para a aba **Spam** do mesmo painel.

Como funciona: `contato.html` e `eventos.html` têm um `<form netlify hidden>` que a Netlify detecta no deploy, e a função `submitForm` (`src/lib/forms.ts`) envia os campos com `fetch` para `/`.

Alternativas, se a Liga sair da Netlify: colar um endpoint do [Formspree](https://formspree.io) em `public/data/config.json` → `"formulario": { "endpoint": "..." }` (tem prioridade), ou preencher `contato.email` para o site abrir o e-mail do visitante com a mensagem pronta.

## Cópia no GitHub Pages

Além da Netlify (endereço oficial), o site também é publicado em **https://emanuelbmoraes7.github.io/Site-LAES/**.
O workflow `.github/workflows/github-pages.yml` roda a cada commit na `main`: monta o site (`npm run build`) e envia a pasta `dist` para a branch `gh-pages`, que o GitHub Pages publica. É grátis e não tem limite de publicações.

No GitHub Pages os formulários não usam o Netlify Forms: o botão de enviar abre o e-mail do visitante já com a mensagem para liga.engsoft@gmail.com.

## Publicação na Netlify

1. Suba este projeto para um repositório **público** no GitHub.
2. Em [app.netlify.com](https://app.netlify.com): **Add new project → Import an existing project → GitHub** → escolha o repositório.
3. A configuração vem do `netlify.toml` (build `npm run build`, pasta `dist`). Clique em **Deploy**.

Endereço atual: **https://laes-site-oficial.netlify.app**

## Como ligar o domínio da LAES (ex.: `laes.com.br`)

Quando a Liga registrar o domínio (no Registro.br, para `.com.br`):

**Na Netlify:** projeto → **Domain management → Add a domain** → digite `laes.com.br` → **Verify → Add domain**. Escolha **Configure external DNS** para manter o DNS no Registro.br.

**No Registro.br** (painel do domínio → **DNS → Configurar zona DNS**):

| Tipo | Nome | Valor |
|---|---|---|
| A | *(vazio / @)* | `75.2.60.5` |
| CNAME | `www` | `laes-site-oficial.netlify.app` |

Depois volte à Netlify → **Domain management → HTTPS → Verify DNS configuration**. Quando o DNS propagar (de minutos a algumas horas), o certificado HTTPS é emitido automaticamente. Para conferir: `nslookup laes.com.br` deve retornar `75.2.60.5`.

**Depois que o domínio funcionar**, troque `https://laes-site-oficial.netlify.app/` por `https://laes.com.br/` nos 10 arquivos `.html` (tags `canonical`, `og:url` e `og:image`) e em `public/sitemap.xml` e `public/robots.txt`.

## Estrutura do código

```
├── index.html, sobre.html, …, 404.html   uma por página (título e descrição próprios)
├── scripts/prerender.mjs                  pré-renderiza o HTML no build
├── public/
│   ├── data/*.json                        ← conteúdo editado pela Liga
│   └── img/                               logo, escudo do 3D, favicon, imagem de compartilhamento
├── src/
│   ├── main.tsx                           lê <body data-page>, carrega a página e hidrata o HTML
│   ├── entry-server.tsx                   gera o HTML de cada página no build
│   ├── index.css                          cores do tema (claro/escuro) e utilitários visuais
│   ├── data/nav.ts, types.ts              menu, textos das abas do início e formato dos JSON
│   ├── lib/                               data.ts (fetch dos JSON), forms.ts (envio), ics.ts (agenda), useTheme.ts
│   ├── pages/                             uma por página
│   └── components/
│       ├── layout/    Layout, Header, Footer, Logo, PageHero, ThemeToggle
│       ├── home/      Hero, ArchitectureCanvas (diagrama vivo), PersonaSwitcher, Sections, CrestScene (escudo 3D), shapes.ts
│       ├── content/   EventCard, ProjectCard, NewsCard, PersonCard, InscricaoDialog, FormFields
│       └── ui/        Button, GlassCard, SectionHeading, Reveal, Avatar, Txt, States, Container
└── netlify.toml
```

## Identidade visual

| Cor | Escuro | Claro | Uso |
|---|---|---|---|
| Fundo | `#0B0820` | `#F7F5FF` | derivado do marinho do escudo (`#1F1750`) |
| Violeta (marca) | `#A78BFA` | `#6D28D9` | botões, links, partículas do 3D |
| Ciano (faísca) | `#22D3EE` | `#0E7490` | detalhes e pontos de destaque do 3D |
| Âmbar | `#FCD34D` | `#8A5A00` | só para conteúdo "a confirmar" |

As cores ficam no topo de `src/index.css`. Os componentes usam nomes (`bg-bg`, `text-fg`, `text-accent`), então trocar uma cor não exige mexer em componente nenhum. Para trocar a logo, substitua os arquivos de `public/img/` mantendo os nomes; `crest-mask.png` precisa ter traços brancos sobre fundo transparente.

## Navegadores e telas

Testado automaticamente, sem erros nem rolagem horizontal, nos três motores de navegador:

| Motor | Navegadores |
|---|---|
| Chromium | Chrome, Edge, Opera, Samsung Internet, Brave |
| Firefox (Gecko) | Firefox |
| WebKit | Safari (Mac, iPhone e iPad) |

Tamanhos testados: 320×640, 375×812, 414×896, 844×390 (celular deitado), 768×1024, 1024×768, 1280×800, 1440×900 e 1920×1080.

Versões mínimas para tudo funcionar como projetado (requisito do Tailwind CSS v4): Chrome/Edge 111, Safari 16.4 e Firefox 128, todos de 2023 ou 2024. Em navegadores mais antigos o site continua abrindo e usável (o Tailwind 4.1+ gera alternativas), com alguns detalhes visuais mais simples. Sem WebGL, o escudo 3D vira a logo parada; sem suporte a transição entre páginas, a navegação acontece normalmente.

Para testar no seu computador nos três motores: `npx playwright install` e rode os testes que preferir, ou abra o site no Chrome, no Firefox e no Safari.

## Medições (Lighthouse, celular simulado)

| Página | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---|---|---|---|
| Início | 91–94 | 100 | 100 | 100 |
| Sobre | 100 | 100 | 100 | 100 |
| Eventos | 100 | 100 | 100 | 100 |
| Projetos | 100 | 100 | 100 | 100 |
| Processo seletivo | 100 | 100 | 100 | 100 |
| Diretoria | 99 | 100 | 100 | 100 |
| Contato | 100 | 100 | 100 | 100 |

LCP (tempo até o conteúdo principal aparecer) de cerca de 1,1 s e CLS (quanto a página pula) próximo de 0. A auditoria automática de acessibilidade (axe-core, WCAG 2.1 AA) não encontra violações em nenhuma página, nos dois temas, no celular e no computador.

## Acessibilidade e qualidade

- `lang="pt-BR"`, título e descrição em cada página, favicon, imagem de compartilhamento.
- "Pular para o conteúdo", navegação completa por teclado, foco visível; abas seguem o padrão ARIA (setas mudam a aba).
- Contraste legível nos dois temas; testado de 320 px a 1920 px sem rolagem horizontal.
- Alvos de toque de 40 px ou mais nos botões, abas e filtros; listas mostram esqueletos enquanto carregam.
- Dados estruturados (Schema.org), manifesto para instalar na tela inicial do celular e `noindex` na página 404.
- `prefers-reduced-motion`: animações desligadas, e o 3D não é nem baixado (aparece a logo parada). Sem WebGL, também mostra a logo.
- O Three.js é baixado só na página inicial, quando o escudo aparece, e a animação pausa fora da tela.
- Nenhum erro no Console (F12).

## Onde cada exigência do enunciado é atendida

| Exigência | Onde |
|---|---|
| Início, Sobre (missão, visão, valores, história), Diretoria e membros, Projetos, Eventos e agenda, Processo seletivo, Parceiros, Contato | Uma página para cada item, mais Notícias e 404 |
| Identidade da Liga (logotipo e cores) | Logo oficial no cabeçalho, rodapé, favicon e escudo 3D; paleta derivada do escudo |
| Celular e computador | Layout responsivo, testado de 320 px a 1920 px no Chrome, Firefox e Safari (WebKit) |
| Conteúdo atualizável separado do HTML (JSON + `fetch`) | `public/data/*.json`, lidos por `src/lib/data.ts` |
| Formulário de contato que envia | `contato.html` + Netlify Forms (`src/lib/forms.ts`) |
| Filtro de eventos, busca de projetos, inscrição em evento, modo claro e escuro | `eventos.html`, `projetos.html`, janela de inscrição, botão de tema |
| Caminhos relativos, título e descrição, favicon, imagens leves, Console limpo | `base: "./"` no Vite; cada `.html` com suas metas |
| Conteúdo sem confirmação marcado `[conteúdo a confirmar pela LAES]` | Destacado em amarelo; exemplos com o selo "Exemplo" |
| README com atualização do conteúdo e passo a passo do domínio | Este arquivo |

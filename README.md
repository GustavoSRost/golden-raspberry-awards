# Golden Raspberry Awards — Pior Filme

Aplicação web para consultar os indicados e vencedores da categoria **Pior Filme** do Golden Raspberry Awards, consumindo a API `https://challenge.outsera.tech/api/movies`.

- **Dashboard** com quatro painéis:
  - anos com mais de um vencedor;
  - top 3 estúdios com mais vitórias;
  - produtores com o maior e o menor intervalo entre duas vitórias;
  - busca de vencedores por ano.
- **Lista de filmes** com paginação feita no servidor e filtros combináveis por ano e por vencedor (Yes/No).

## Tecnologias

- React 19 + TypeScript
- Redux Toolkit (`createSlice` + `createAsyncThunk`) e React Redux
- React Router
- Vite
- Vitest, Testing Library (`react`, `user-event`, `jest-dom`) e jsdom
- CSS puro, sem bibliotecas de componentes; HTTP com `fetch` nativo

## Pré-requisitos

- Node.js 20.19+ (testado com Node 26)
- npm 10+

## Instalação

```bash
npm install
```

## Executar

```bash
npm start
```

Acesse `http://localhost:5173`.

Build de produção: `npm run build` (faz type-check e gera o bundle) e `npm run preview`.

## Testes

```bash
npm test
```

Modo watch: `npm run test:watch`. Os testes nunca chamam a API real: as funções de `src/api/movies.ts` são mockadas com `vi.mock`, ou o `fetch` é mockado com `vi.spyOn`.

## Estrutura

```
src/
  api/movies.ts            tipos e chamadas HTTP (fetch)
  store/                   configureStore, dashboardSlice, moviesSlice
  components/
    atoms/                 Button, TextInput, Select (puros)
    molecules/             Card, DataTable, Pagination (puros)
    organisms/             Header, Sidebar, painéis do Dashboard, MoviesTable
  pages/                   Dashboard, MovieList
  App.tsx                  layout e rotas
```

## Decisões técnicas

- **Thunks + slices em vez de RTK Query.** Os estados `pending/fulfilled/rejected` ficam explícitos e são testados isoladamente.
- **Dashboard carregado uma única vez.** Os thunks usam `condition` e só disparam a requisição quando o recurso está `idle` ou `failed`. Navegar entre páginas não refaz as chamadas; depois de um erro, a requisição pode ser repetida.
- **Top 3 estúdios calculado no cliente** (`getTopStudios`). Os estúdios são ordenados por `winCount` decrescente com ordenação estável, ou seja, nos empates prevalece a ordem da API.
- **Paginação no servidor.** A API usa páginas começando em 0, e a interface mostra a partir de 1. Qualquer mudança de filtro volta para a primeira página. Respostas de requisições antigas são descartadas (comparação de `requestId`), o que evita condição de corrida ao digitar no filtro.
- **Filtro de ano** só é aplicado com 4 dígitos. Um valor incompleto ou vazio remove o filtro.
- **Ano sem vencedores.** A API responde `[]` (HTTP 200), e a interface mostra "No winners found for {ano}".
- **Erros.** Qualquer resposta não-OK gera um erro com o status HTTP, porque o corpo de erro real da API não segue o schema do OpenAPI. A mensagem aparece dentro da tabela do painel afetado, e os demais painéis continuam funcionando.
- **Estado local com `useState`** apenas para o texto dos inputs. Dados da API, filtros e página ficam no Redux.
- **Atomic Design.** Atoms e molecules recebem tudo por props; apenas organisms de dados e pages acessam o store.
- **Responsividade.** O grid do Dashboard passa a uma coluna abaixo de 1100px, e a sidebar vai para o topo abaixo de 768px.

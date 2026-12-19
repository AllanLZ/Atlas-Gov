<p align="center">
  <img src="docs/assets/atlas-gov-hero.svg" alt="Atlas Gov — Raio-X do Brasil" width="100%" />
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-em%20desenvolvimento-2ea043?style=flat-square" />
  <img alt="Desktop" src="https://img.shields.io/badge/desktop-Tauri%202-24C8DB?style=flat-square" />
  <img alt="Backend" src="https://img.shields.io/badge/backend-Rust-dea584?style=flat-square&logo=rust&logoColor=white" />
  <img alt="Interface" src="https://img.shields.io/badge/interface-React%20%2B%20TypeScript-3178C6?style=flat-square&logo=react&logoColor=white" />
  <img alt="Dados" src="https://img.shields.io/badge/dados-SQLite%20local-4385be?style=flat-square" />
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-pt--BR-59636e?style=flat-square" />
</p>

# Atlas Gov — Raio-X do Brasil 🇧🇷

**Um observatório desktop para explorar indicadores do Brasil, comparar governos, acompanhar contas públicas e consultar a atividade legislativa em uma única interface.**

O Atlas Gov reúne módulos de economia, política, finanças públicas, meio ambiente, recursos naturais e projeções. Sua proposta é ajudar a investigar perguntas como **“como evoluíram os indicadores brasileiros ao longo do tempo?”**, com visualizações, comparações por período e integração planejada com dados públicos.

> **Status:** projeto em desenvolvimento. O repositório disponibiliza o código-fonte; **não há instalador pronto publicado ou execução final validada neste README**. Algumas telas utilizam registros iniciais e valores de demonstração. O aplicativo **não constitui uma auditoria independente dos governos**, e os números presentes no banco inicial não devem ser confundidos com estatísticas oficiais certificadas.

## Visão geral

| Área | O que a interface permite explorar |
|---|---|
| **Painel geral** | Indicadores resumidos, gráficos e termômetro composto de evolução |
| **Dossiês de lideranças** | Perfis, períodos de mandato, eventos jurídicos e comparativos |
| **Governadores e estados** | Receitas, despesas, investimentos, dívida e indicadores estaduais |
| **Contas públicas** | Valores empenhados, liquidados, pagos, restos a pagar, dívida e resultado primário |
| **Meio ambiente e riquezas** | Desmatamento, focos de queimadas, petróleo, mineração e royalties |
| **Indicadores econômicos** | Séries de inflação, juros, câmbio, atividade econômica e poder de compra |
| **Congresso e leis** | Proposições, votações e indicadores legislativos, quando coletados |
| **Projeções futuras** | Expectativas por indicador e ano, incluindo mediana e intervalos |
| **Fontes e configurações** | Sincronização manual e visualização de fontes de dados |

As opções acima representam superfícies presentes no código da versão **0.1.0**, não uma garantia de que toda coleta ou cálculo esteja completo.

## O que existe no banco de dados incluído no projeto de origem?

Para documentar a aplicação, foi examinada uma **cópia do arquivo local `src-tauri/atlas_gov.sqlite` presente no pacote original**, sem publicá-la no GitHub. Ela contém **13 tabelas**, das quais oito têm registros e cinco estão vazias:

| Tabela | Registros na cópia examinada | Conteúdo |
|---|---:|---|
| `leaders_profile` | **5** | Perfis de lideranças |
| `leaders_legal_history` | **8** | Eventos e histórico jurídico cadastrados |
| `presidential_mandates_metrics` | **5** | Indicadores comparativos de mandatos |
| `states_fiscal` | **14** | Registros de indicadores por estado e ano |
| `federal_fiscal_accounts` | **7** | Séries de contas fiscais federais |
| `environmental_records` | **14** | Registros por ano e bioma |
| `natural_resources` | **9** | Produção e arrecadação associada a recursos naturais |
| `market_projections` | **12** | Valores de projeções por indicador/ano |
| **Total com dados** | **74** | Registros iniciais |
| `economic_indicators`, `propositions`, `votes`, `individual_votes`, `parties` | **0 cada** | Tabelas ainda sem dados nesta cópia |

**Proveniência:** esses 74 registros correspondem às inserções de inicialização implementadas em `src-tauri/src/db/mod.rs` (`seed_initial_data`). Portanto, os exemplos a seguir são **valores da base de demonstração do aplicativo, não medições independentes atualizadas e verificadas nesta documentação**.

### Exemplos concretos armazenados no SQLite original

**Comparação de mandatos — campos `gdp_growth_avg` e `inflation_ipca_avg`:**

| Mandato registrado | Crescimento médio do PIB (%) | IPCA médio (%) |
|---|---:|---:|
| Lula 1 e 2 (2003–2010) | 4,07 | 5,79 |
| Dilma Rousseff (2011–2016) | 0,52 | 6,90 |
| Michel Temer (2016–2018) | 1,30 | 4,20 |
| Jair Bolsonaro (2019–2022) | 1,48 | 6,42 |

**Governadores e contas estaduais — São Paulo, ano registrado de 2024:**

| Campo do banco | Exemplo armazenado |
|---|---:|
| Receita corrente (`current_revenue_bi`) | R$ 320,5 bilhões |
| Despesa orçamentária (`budgetary_expense_bi`) | R$ 305,2 bilhões |
| Despesas pagas (`paid_expenses_bi`) | R$ 288,4 bilhões |
| Investimentos (`investment_amount_bi`) | R$ 22,4 bilhões |

**Projeções econômicas — IPCA, referência armazenada de 25/10/2026:**

| Ano projetado | Mediana registrada | Mínimo | Máximo |
|---|---:|---:|---:|
| 2026 | 4,10% | 3,50% | 4,80% |
| 2027 | 3,80% | 3,20% | 4,50% |
| 2028 | 3,50% | 3,00% | 4,20% |

**Atenção:** a data na base é a data de referência *cadastrada*, não uma comprovação de consulta ao Boletim Focus nessa data. Nenhuma dessas tabelas deve ser utilizada como fonte oficial sem rastrear, revisar e atualizar seus registros na fonte correspondente.

## Como funciona

```mermaid
flowchart LR
    A["APIs e fontes públicas"] --> B["Coletores Rust"]
    B --> C["SQLite local"]
    C --> D["Comandos Tauri"]
    D --> E["React / dashboards"]
    E --> F["Consultas e comparações"]
```

O aplicativo utiliza **Tauri 2**, combinando frontend React/TypeScript com comandos nativos em **Rust**. Os módulos de coleta trabalham com `reqwest` e `tokio`, enquanto as consultas e agregações operam sobre uma base **SQLite** local.

Há conectores para **BCB, IBGE, Câmara, Senado, IPEA, INPE, SICONFI, Focus e Portal da Transparência**. A existência de um conector **não significa integração plenamente validada**: alguns módulos atuais fazem verificações de conectividade e podem retornar contagens fixas sem gravar registros correspondentes. **Não interprete a mensagem “sincronização concluída” nem os números reportados como prova de inserção real no SQLite.**

## Começando do zero (Windows / desenvolvimento)

Não existe um `.exe` de distribuição disponibilizado neste repositório neste momento. Para usar o código-fonte, é necessário compilar o projeto.

### 1. Instale os pré-requisitos

- **Git** para baixar o repositório.
- **Node.js** com **npm** para dependências e frontend.
- **Rust** com `rustup` e `cargo` para compilar o backend.
- No **Windows**, as ferramentas de compilação C++ do Visual Studio Build Tools e o **Microsoft Edge WebView2** exigidos pelo Tauri 2.

Consulte a [documentação oficial de pré-requisitos do Tauri](https://v2.tauri.app/start/prerequisites/) para configurar o sistema operacional e as dependências nativas.

### 2. Baixe o código

```bash
git clone https://github.com/AllanLZ/Atlas-Gov.git
cd Atlas-Gov
```

Se você baixou o ZIP do repositório pelo navegador, extraia-o e abra o terminal na pasta que contém `package.json`.

### 3. Instale as dependências JavaScript

```bash
npm ci
```

O `package-lock.json` foi incluído para permitir a instalação conforme as versões registradas no projeto. As dependências Rust são gerenciadas automaticamente pelo Cargo durante a compilação.

### 4. Abra o aplicativo em modo desenvolvimento

```bash
npm run tauri dev
```

Esse comando inicia o Vite, compila o aplicativo nativo Tauri e abre a janela desktop. A **primeira compilação pode exigir downloads e levar mais tempo**.

> `npm run dev` sozinho inicia apenas o frontend no navegador. Como os recursos reais usam comandos `invoke` do Tauri, **prefira `npm run tauri dev` para testar a aplicação completa**.

### 5. Primeiro uso na interface

1. Abra **Painel Geral** para explorar o dashboard.
2. Consulte **Dossiê Líderes**, **Governadores**, **Contas Públicas**, **Meio Ambiente** e **Projeções Futuras** para ver os módulos alimentados por registros de inicialização.
3. Abra **Fontes & Config** e escolha **Coletar Agora** em uma fonte, ou clique em **Sincronizar SQLite** na barra lateral para executar o fluxo disponível.
4. Volte ao painel e **confira se a quantidade de registros realmente mudou**. Algumas integrações ainda reportam sucesso sem persistir novos dados.
5. Para analisar números fora do contexto demonstrativo, confronte data, período, definição do indicador e publicação oficial de origem.

O backend cria as tabelas e executa a carga inicial quando abre o banco. **O arquivo `atlas_gov.sqlite` original não precisa ser baixado nem copiado manualmente.** Na versão atual, o banco é aberto no **diretório de trabalho do processo** (`current_dir`), o que pode variar conforme a forma de execução; o local ainda não está normalizado para a pasta de dados do usuário.

### 6. Gerar uma compilação de distribuição

```bash
npm run tauri build
```

Os artefatos Tauri costumam ser gerados sob `src-tauri/target/release/` e `src-tauri/target/release/bundle/`, conforme a plataforma e os alvos configurados.

**Importante:** essa sequência descreve o fluxo definido nos scripts do projeto; **o build não foi executado nem certificado durante esta revisão**. Eventuais erros de compilação ou requisitos adicionais precisam ser tratados antes de distribuir o aplicativo.

## Módulos técnicos

```text
Atlas-Gov/
├── docs/assets/                 # Cabeçalho e recursos da documentação
├── src/
│   ├── components/layout/       # Cabeçalho e navegação lateral
│   ├── pages/                   # Telas: economia, governos, contas, etc.
│   ├── lib/tauri.ts             # Tipos e comunicação com comandos nativos
│   └── styles/                  # Estilos globais
├── src-tauri/
│   ├── src/
│   │   ├── analysis/            # Índices compostos e poder de compra
│   │   ├── collectors/          # Integrações e consultas às fontes
│   │   ├── commands/            # Comandos públicos para a interface
│   │   ├── db/                  # Esquema, carga inicial e consultas SQLite
│   │   └── models/              # Estruturas de dados
│   ├── icons/                   # Ícones do aplicativo
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── package-lock.json
└── README.md
```

**Tecnologias:** Rust 2021, Tauri 2, Tokio, Reqwest, rusqlite, React 18, TypeScript, Vite 6, Tailwind CSS e Recharts.

## Limitações conhecidas e interpretação dos resultados

| Área | Estado observado no código |
|---|---|
| **Dados iniciais** | O banco é preenchido com registros demonstrativos no primeiro uso. São úteis para exercitar telas, mas não substituem consulta oficial. |
| **Coleta econômica e legislativa** | A cópia SQLite examinada possuía zero registros nessas cinco tabelas de captura. |
| **INPE, SICONFI e Focus** | Os coletores examinados incluem retornos numéricos predefinidos e não demonstram a persistência correspondente; não usar como comprovante de coleta concluída. |
| **Status de conexão** | O cabeçalho da interface usa um estado online fixo; não equivale a um teste de disponibilidade das fontes. |
| **Totais iniciais da interface** | Alguns números começam com valores padrão até a consulta ao banco responder. |
| **Portal da Transparência** | A tela permite salvar chave no `localStorage`, mas isso **não comprova** que ela seja transmitida ao coletor Rust. Evite inserir credenciais importantes até revisar essa integração. |
| **Dados jurídicos e políticos** | Informações do seed podem estar desatualizadas; confira processos e estados atuais em fontes primárias. |
| **Compilação e testes** | Não há, nesta revisão documental, execução registrada de testes de integração ou validação do instalador. |

### Transparência dos dados

**Dados iniciais ≠ dados sincronizados ≠ dados oficiais auditados.** Comparar governos ou construir pontuações compostas exige controles adicionais: critérios metodológicos, períodos comparáveis, rastreabilidade, datas de atualização e separação entre fatos, estimativas e interpretação. O projeto ainda está evoluindo nesses aspectos.

## Recursos oficiais úteis para conferência

- [Banco Central — Dados Abertos](https://dadosabertos.bcb.gov.br/)
- [IBGE — Agregados](https://sidra.ibge.gov.br/)
- [Câmara dos Deputados — Dados Abertos](https://dadosabertos.camara.leg.br/)
- [Senado Federal — Dados Abertos](https://www12.senado.leg.br/dados-abertos)
- [IPEA Data](http://www.ipeadata.gov.br/)
- [Portal da Transparência](https://portaldatransparencia.gov.br/)
- [INPE TerraBrasilis](https://terrabrasilis.dpi.inpe.br/)
- [Tesouro Nacional — SICONFI](https://siconfi.tesouro.gov.br/)

## Escopo do repositório

Este repositório contém o **código-fonte** da aplicação, a configuração do projeto e arquivos necessários ao desenvolvimento. **Não inclui** o banco SQLite pessoal de origem, arquivos `target/`, cache de dependências, pacotes de compilação ou segredos locais. Veja também `.gitignore`.

O Atlas Gov é um projeto independente e **não representa nem é endossado pelas instituições públicas cujas bases podem ser consultadas**.

---

<p align="center"><sub><strong>Atlas Gov</strong> — os números do Brasil, reunidos para análise crítica.</sub></p>

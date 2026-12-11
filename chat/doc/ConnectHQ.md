# ConnectHQ (Backoffice Master)

## Visão Geral

O ConnectHQ é o painel de controle central e isolado da plataforma ConnectDesk. Ele é acessado exclusivamente pela equipe interna (SuperAdmins) e tem como objetivo o gerenciamento financeiro, operacional e técnico de todos os clientes (Tenants) que assinam o SaaS.

1. **Níveis de Acesso (SuperAdmin Roles)**
   Para garantir a segurança interna, a tabela SuperAdmin possui diferentes níveis de permissão. Isso evita que um estagiário de suporte apague um cliente do banco de dados acidentalmente.

| Role    | Descrição e Permissões                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| OWNER   | "Acesso total. Pode criar/excluir SuperAdmins, alterar Planos base, deletar Tenants e acessar dados financeiros."                    |
| BILLING | "Focado no financeiro. Pode ver MRR, status de pagamento (Stripe/Pagar.me), e suspender Tenants inadimplentes."                      |
| SUPPORT | "Focado no cliente. Pode ver a lista de Tenants, responder aos tickets master e utilizar a função de Impersonation (Acesso Sombra)." |

2. **Módulos e Telas Principais**

**Dashboard (Visão Global)**

A tela inicial ao logar no ConnectHQ. Deve exibir métricas vitais para a saúde do negócio:

- Total de Tenants Ativos vs. Inativos (Inadimplentes ou Cancelados).
- MRR (Monthly Recurring Revenue): Faturamento mensal recorrente atual.
- Volumetria: Quantidade de mensagens e anexos trafegados nas últimas 24h.
- Consumo de Storage: Total de Gigabytes ocupados no S3 por todos os clientes somados.

**Gestão de Clientes (Tenants)**

O coração do ConnectHQ. Uma tabela (DataGrid) listando todas as empresas cadastradas.

- **Ações por Tenant:**
    - **Visualizar Detalhes:** Ver o plano atual, total de usuários (maxUsers vs ativos), e consumo de storage individual.
    - **Suspender Operação:** Um botão de emergência (soft delete isActive = false) que desloga imediatamente todos os usuários daquele cliente e bloqueia o Widget no site deles.
    - **Impersonation (Acesso Sombra):** Botão crítico que gera um token temporário, abrindo uma nova aba já logado no ConnectDesk como se fosse o Administrador daquele Tenant, para debugar erros relatados.

**Gestão de Planos (Billing Engine)**

Tela para a criação e edição das regras de negócio comerciais da tabela Plan.

- Criar novo plano definindo name, price, e maxUsers.
- Alterar o valor de um plano existente (afetando apenas novos assinantes ou aplicando reajuste geral).

**Suporte Nível 3 (Master Tickets)**

Quando o "Administrador" de um Tenant tem problemas com a plataforma ConnectDesk (ex: lentidão, erro no faturamento, dúvida sobre configuração), ele abre um chamado que cai diretamente nesta tela do ConnectHQ.

- Interface estilo Kanban ou Lista para a sua equipe responder aos clientes B2B.

3. **Requisitos Técnicos & Segurança Operacional**

- **Isolamento de Rota:** Todas as APIs consumidas pelo ConnectHQ devem ter o prefixo /api/hq/ (ex: /api/hq/tenants).
- **Middleware de Autenticação Estrito:** O backend deve validar não apenas se o JWT é válido, mas se o payload contém a confirmação de que é um SuperAdmin. Se um usuário comum do ConnectDesk tentar bater nessas rotas, a API deve retornar 403 Forbidden.
- **Trilha de Auditoria e Logs:** Toda ação destrutiva ou sensível (como usar o Impersonation ou suspender um Tenant) deve gerar um log imediato no servidor. Para manter a performance e padronização, o sistema utilizará formatação lazy em todos os eventos críticos:
    - logger.warn("Acesso Sombra iniciado pelo admin %s no tenant %s", adminId, tenantId);
    - logger.info("Plano %d atualizado pelo admin %s", planId, adminId);

4. **Visão Macro do Projeto**

```txt
portifolio/chat/
├── server/               # (Node.js/Express + Prisma) API única para tudo
├── client-hq/            # (React/Vite) Frontend do ConnectHQ (Seu painel)
├── client-tenant/        # (React/Vite) Frontend do ConnectDesk (App do cliente)
└── widget/               # (Vanilla JS/Vite) Script de chat embutível para o site
```

## Arquitetura

- **server/**

O seu servidor Express fará o papel de "guarda de trânsito". Precisamos isolar completamente as rotas do ConnectHQ para que nenhum usuário comum consiga sequer tentar bater nelas.

```txt
server/src/
├── config/
│   ├── db.ts               # Instância do Prisma Accelerate
│   └── logger.ts           # Configuração do seu Logger
├── middlewares/
│   ├── authTenant.ts       # Valida JWT de Usuários de Clientes
│   ├── authSuperAdmin.ts   # Valida JWT de SuperAdmins (Exclusivo do HQ)
│   └── rateLimiter.ts      # Proteção contra DDoS
├── controllers/
│   ├── hq/                 # 🛡️ Controllers exclusivos do ConnectHQ
│   │   ├── authHqController.ts
│   │   ├── tenantManagerController.ts
│   │   └── planController.ts
│   └── tenant/             # 🏢 Controllers do app do cliente
│       ├── authController.ts
│       ├── ticketController.ts
│       └── chatController.ts
├── routes/
│   ├── hqRoutes.ts         # Agrupa tudo que começa com /api/hq/*
│   └── tenantRoutes.ts     # Agrupa tudo que começa com /api/tenant/*
└── index.ts                # App Express unindo as rotas
```

_Nota sobre a formatação de logs: No seu authSuperAdmin.ts, quando uma tentativa de invasão ocorrer, você já aplicará a sua regra padrão: logger.warn("Tentativa de acesso ao HQ negada. IP: %s | URL: %s", req.ip, req.originalUrl)._

- **client-hq/**

Como o ConnectHQ é um painel administrativo (Backoffice), ele não precisa de animações complexas ou otimização extrema de SEO. Ele precisa ser seguro, rápido e focado em dados. Um setup com React + Vite + Tailwind CSS é perfeito.

```txt
client-hq/src/
├── assets/                 # Logo do ConnectHQ, ícones
├── components/             # Componentes reaproveitáveis
│   ├── ui/                 # Botões, Modais, Inputs (ex: shadcn/ui)
│   └── layout/             # Sidebar, HeaderMaster
├── hooks/                  # Regras de negócio do frontend
│   └── useHqAuth.ts        # Gerencia o JWT do SuperAdmin no LocalStorage
├── pages/                  # As telas do seu Backoffice
│   ├── Login/              # Tela de login isolada
│   ├── Dashboard/          # Gráficos de MRR, Tenants ativos
│   ├── Tenants/            # Lista de empresas (DataGrid)
│   │   ├── TenantList.tsx
│   │   └── TenantDetails.tsx
│   ├── Plans/              # Gestão de assinaturas
│   └── Settings/           # Configurações globais da plataforma
├── services/               # Comunicação com a API (Axios)
│   └── api.ts              # Instância do Axios apontando para /api/hq
└── routes/                 # Configuração do React Router Dom
    └── PrivateHqRoute.tsx  # Componente que expulsa quem não estiver logado
```

## **Plano de Ação**

Para que não fique apenas na teoria, a ordem ideal de desenvolvimento para fazer o sistema nascer é:

**Fase 1: A Fundação do HQ**

1. Configuração.
2. Log.
3. authSuperAdmin | Criar o middleware de segurança no backend (authSuperAdmin.ts).
4. routes | O Arquivo de Rotas. (routes/hqRoutes.ts)
5. plans | Criar a rota de listagem e criação de Planos (GET e POST /api/hq/plans), pois um Tenant precisa de um Plano para existir.
6. tenants | Criar a rota de criação de Tenants (POST /api/hq/tenants).

**Fase 2: O Visual do HQ**

1. Iniciar o projeto Vite em client-hq.
2. Criar a tela de Login Master.
3. Criar o Sidebar e o DataGrid para listar/criar as empresas.

### **Fase 1**

#### **1. Configuração**

Instale as novas dependências

```sh
npm install bcrypt
npm install -D @types/bcrypt
npm install pg @prisma/adapter-pg
npm install -D @types/pg
```

Executar o Prisma

```sh
npx prisma format
npx prisma migrate dev --name init_saas_architecture
npx prisma db seed
```

### **2. Logs**

Para suportar perfeitamente a sua formatação lazy (%s para strings, %d para números, %O para objetos) de forma nativa e assíncrona, o padrão absoluto de mercado no Node.js é a biblioteca Winston.

```sh
npm install winston
```

Crie o arquivo `server/src/config/logger.ts`.

Nesta configuração, nós vamos ativar o `winston.format.splat()`, que é a peça fundamental que entende os seus %s e processa a string apenas se o log for realmente disparado, economizando CPU do seu servidor. Além disso, já deixei configurado para salvar os logs em arquivos (o que vai te ajudar com o Marco Civil da Internet).

**Exigência Legal**

1. **A Lei (Marco Civil da Internet)**
   No Brasil, o ConnectDesk se enquadra como um Provedor de Aplicação de Internet. Segundo o Artigo 15 do Marco Civil da Internet (Lei 12.965/2014):

- **Tempo de Guarda:** Você é obrigado a manter os registros de acesso (Data, Hora, Fuso Horário e Endereço IP) de forma sigilosa e segura pelo prazo de 6 meses (180 dias).
- **O que acontece depois?** Após esse período, e para estar em conformidade com a LGPD (minimização de dados), o ideal é que esses logs sejam expurgados (deletados) se não houver nenhuma ordem judicial pedindo a retenção.

2. **A Solução Técnica (Log Rotation)**
   O código básico do Winston que fizemos joga tudo em um arquivo só. Para separar por data, compactar os arquivos antigos e apagar os que passarem de 6 meses automaticamente, o padrão de mercado é usar um plugin oficial chamado winston-daily-rotate-file.

**Instale o plugin**

```sh
npm install winston-daily-rotate-file
```

### **3. authSuperAdmin | Criar o middleware de segurança no backend (authSuperAdmin.ts).**

A função dele é interceptar qualquer requisição que chegue nas rotas /api/hq/\*. Ele vai abrir o token, verificar se é um SuperAdmin válido e se a conta não foi desativada.

### **4. routes | O Arquivo de Rotas (routes/hqRoutes.ts)**

É aqui que dizemos qual Rota chama qual Controller. Repare que eu já incluí uma rota extra protegida (/me) para que você possa testar se o seu middleware de segurança está funcionando corretamente com o token que você vai gerar.

### **5. plans | Criar a rota de listagem e criação de Planos (GET e POST /api/hq/plans), pois um Tenant precisa de um Plano para existir.**

Crie o arquivo server/src/controllers/hq/planController.ts.
Por enquanto, vamos fazer apenas a listagem (GET). No futuro, se você quiser mudar os preços, podemos adicionar um POST/PUT aqui.

### **6. tenants | Criar a rota de criação de Tenants (POST /api/hq/tenants).**

Aqui, temos um desafio clássico de engenharia: nós não podemos simplesmente criar a empresa. Se criarmos a empresa e a requisição falhar logo em seguida, teremos uma empresa "fantasma" sem nenhum usuário administrador para acessá-la.

Para resolver isso, vamos usar uma Transação (Transaction) do Prisma. Ou o banco de dados cria a Empresa e o Usuário Administrador juntos de uma só vez, ou ele não cria nenhum dos dois (faz rollback).

**Atualizar prisma**

```sh
npx prisma format
npx prisma generate
npx prisma db push
```

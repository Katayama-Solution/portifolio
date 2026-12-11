# Plataforma SaaS de Chat & Ticketing (B2B2C)

## Visão Geral

Este documento descreve a arquitetura de um sistema SaaS Multi-Tenant projetado para altíssima escala corporativa.

A plataforma permite que empresas (Tenants) assinem o serviço para prestar suporte aos seus próprios consumidores finais.

O sistema transita de um fluxo síncrono (Chat em tempo real) para um fluxo assíncrono (Tickets), suportado por uma máquina de estados dupla e uma infraestrutura isolada para garantir segurança, performance e controle de custos de storage.

## Arquitetura

1. **Topologia de Sistemas (Front-ends Separados)**
   Para garantir segurança e performance, a aplicação não será um monólito visual. Ela é dividida em três interfaces distintas que consomem a mesma API.

### App 1: Backoffice / Super Admin (A Sua Empresa)

**Acesso:** admin.seusistema.com
**Função:** Gestão do SaaS. Controle de assinaturas, suspensão de clientes inadimplentes, análise de faturamento (MRR) e suporte de nível de plataforma (quando seus clientes abrem chamados contra você).

### App 2: Tenant Dashboard (A Empresa Cliente)

**Acesso:** app.seusistema.com
**Função:** Área de trabalho do cliente. Contém a tela de chat ao vivo, painel de tickets (Kanban/Lista), gestão de equipe (atendentes) e configurações da máquina de estados.

### App 3: Widget de Chat (O Consumidor Final)

**Acesso:** Um script `<script>` embutido no site do seu cliente.
**Função:** Interface otimizada e leve para o cliente final abrir chamados, enviar anexos e conversar com a equipe do Tenant.

2. **Segurança, Autenticação e Tipos de Usuários**
   Misturar administradores da plataforma com usuários de clientes é um risco crítico. A arquitetura divide os usuários no banco de dados para impedir escalonamento de privilégios.

**SuperAdmin (Tabela Isolada):** Usuários da sua empresa. Eles não possuem tenantId. O JWT (JSON Web Token) gerado no login carrega uma flag isSuperAdmin: true. Nenhuma rota do "App 2" aceita esse token, e nenhuma rota do "App 1" aceita tokens normais.

**User (Equipe do Cliente):** Possuem obrigatoriamente um tenantId. Toda requisição feita por eles tem o tenantId extraído do JWT no backend, garantindo que o Prisma filtre os dados (where: { tenantId }) antes de qualquer operação.

**RBAC Interno (Role-Based Access Control):** Dentro do Tenant, existem níveis de acesso (ADMIN vs AGENT). Um AGENT não tem permissão para alterar planos de assinatura ou criar novos status internos.

3. **Motor SaaS: Multi-Tenant e Planos de Assinatura**
   O faturamento dita os limites lógicos do sistema.

**Isolamento de Dados:** Cada entidade criada no sistema (Tickets, Status, Usuários) pertence a um Tenant.

**Controles de Plano (Billing):** A tabela Plan define regras como maxUsers (assentos disponíveis).

**Validação de Limites:** Ao tentar convidar um novo membro para a equipe, a API verifica: total_users_do_tenant < plan.maxUsers. Se falso, a API bloqueia a criação e retorna um payload sugerindo o upgrade de plano.

4. **O Coração do Atendimento: Chat e Tickets**
   O fluxo lida com a volatilidade da internet e a necessidade de documentação oficial.

**Mensageria e Triagem:** Chats são processados por WebSockets e enfileirados em um Message Broker (como Redis) até encontrarem um atendente livre.

**Transição Chat ➔ Ticket:** Ao encerrar o chat, se o problema não foi resolvido, um evento assíncrono converte o histórico em um Ticket, gerando um protocolo único e enviando um e-mail com a transcrição ao cliente final.

**Máquina de Estados Dupla (De-Para):**

- Status Externo: Fixo na plataforma (ex: EM_ANÁLISE). Visível para o consumidor final.
- Status Interno: Criado de forma customizada pelo Tenant (ex: Aguardando Fornecedor).

Gatilho de Notificação: O consumidor só recebe um e-mail de atualização se a mudança do Status Interno refletir em uma mudança real do Status Externo mapeado.

5. **Gestão de Anexos e Controle de Storage (S3)**
   Arquivos (PDFs, imagens) exigem tratamento especial para não onerar o banco de dados principal nem a banda do servidor Node.js.

**Upload Direto (Pre-signed URLs):** O Frontend solicita ao Backend permissão para upload. O Backend retorna uma URL temporária da AWS S3 (ou Cloudflare R2). O Frontend faz o upload diretamente para o Bucket.

**Tabela Attachment:** Arquivos não são apenas uma string na mensagem. Eles possuem sua própria tabela, guardando fileName, fileType e, mais criticamente, o fileSize.

**Auditoria de Custos:** Armazenar o fileSize permite calcular exatamente quantos Gigabytes o Tenant X está consumindo do seu Bucket S3, possibilitando a criação de limites de storage por plano (ex: Plano Starter = 5GB) e cobranças adicionais (Add-ons).

6. **Modelagem de Dados (Prisma Schema)**
   O esquema abaixo consolida as entidades necessárias para operar a arquitetura B2B2C de forma segura e escalável.

```sql
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==========================================
// 1. SISTEMA INTERNO (O seu Backoffice)
// ==========================================

model SuperAdmin {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      String   @default("SUPPORT") // Roles: OWNER, SUPPORT, BILLING
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
}

// ==========================================
// 2. SAAS CORE (Planos e Tenants)
// ==========================================

model Plan {
  id        Int      @id @default(autoincrement())
  name      String
  maxUsers  Int
  price     Float

  // Auditoria e Controle
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  tenants   Tenant[]
}

model Tenant {
  id                    String    @id @default(uuid())
  companyName           String
  documentCnpj          String?   @unique
  slug                  String    @unique

  // Controle de Faturamento Externo (Stripe, Pagar.me, etc)
  gatewayCustomerId     String?   @unique
  gatewaySubscriptionId String?   @unique

  planId                Int
  plan                  Plan      @relation(fields: [planId], references: [id])

  // Auditoria e Soft Delete (Inadimplência/Cancelamento)
  isActive              Boolean   @default(true)
  deletedAt             DateTime?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  // Relacionamentos da Empresa
  users                 User[]
  tickets               Ticket[]
  internalStatuses      InternalStatus[]
  contacts              Contact[]
  tags                  Tag[]
}

// ==========================================
// 3. EQUIPE DO TENANT (Usuários/Atendentes)
// ==========================================

enum UserRole {
  ADMIN   // Pode gerenciar o Tenant, faturas e configurações
  AGENT   // Focado exclusivamente no atendimento de chats/tickets
}

model User {
  id          String      @id @default(uuid())
  name        String
  email       String      @unique
  password    String      // Hash gerado pelo bcrypt
  role        UserRole    @default(AGENT)

  // Isolamento Multi-Tenant (A Trava de Segurança)
  tenantId    String
  tenant      Tenant      @relation(fields: [tenantId], references: [id])

  // Auditoria e Soft Delete (Demissões/Afastamentos)
  lastLoginAt DateTime?
  isActive    Boolean     @default(true)
  deletedAt   DateTime?

  // Relacionamentos
  tickets     Ticket[]    // Relacionamento com os tickets atribuídos a ele
  accessLogs  AccessLog[] // NOVO: Histórico de acessos para o Marco Civil

  // Timestamps automáticos
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@index([tenantId]) // Vital para performance (Sempre buscaremos usuários DENTRO de um tenant)
  @@index([email])    // Vital para otimizar a query na hora do Login
}

// ==========================================
// 4. MINI-CRM & ORGANIZAÇÃO (Clientes e Tags)
// ==========================================

model Contact {
  id             String    @id @default(uuid())
  name           String
  email          String
  phone          String?

  // Controle LGPD
  isAnonymized   Boolean   @default(false)
  anonymizedAt   DateTime?

  tenantId       String
  tenant         Tenant    @relation(fields: [tenantId], references: [id])

  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  tickets        Ticket[]

  @@unique([email, tenantId])
  @@index([tenantId])
}

model Tag {
  id        String   @id @default(uuid())
  name      String
  color     String?  // Hexadecimal para a UI (#FF0000)

  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])

  tickets   Ticket[]

  @@index([tenantId])
}

// ==========================================
// 5. MÁQUINA DE ESTADOS (Status De-Para)
// ==========================================

model ExternalStatus {
  id               Int              @id @default(autoincrement())
  name             String           @unique
  internalStatuses InternalStatus[]
}

model InternalStatus {
  id               String         @id @default(uuid())
  name             String

  tenantId         String
  tenant           Tenant         @relation(fields: [tenantId], references: [id])
  externalStatusId Int
  externalStatus   ExternalStatus @relation(fields: [externalStatusId], references: [id])

  // Auditoria Crítica (Quem mexeu nas regras de negócio?)
  createdById      String?
  updatedById      String?
  deletedAt        DateTime?

  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt

  tickets          Ticket[]

  @@index([tenantId])
}

// ==========================================
// 6. TICKETS (Núcleo de Atendimento)
// ==========================================

enum Priority {
  LOW
  NORMAL
  HIGH
  URGENT
}

model Ticket {
  id               String         @id @default(uuid())
  protocol         String         @unique

  contactId        String
  contact          Contact        @relation(fields: [contactId], references: [id])

  tenantId         String
  tenant           Tenant         @relation(fields: [tenantId], references: [id])

  assignedToId     String?
  assignedTo       User?          @relation(fields: [assignedToId], references: [id])

  internalStatusId String
  internalStatus   InternalStatus @relation(fields: [internalStatusId], references: [id])

  // SLA e Prioridade
  priority         Priority       @default(NORMAL)
  dueAt            DateTime?      // Data limite para resolver o chamado

  resolvedAt       DateTime?
  closedById       String?

  deletedAt        DateTime?
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt

  messages         Message[]
  tags             Tag[]

  @@index([tenantId])
  @@index([contactId])
}

// ==========================================
// 7. MENSAGENS E ANEXOS
// ==========================================

enum SenderType {
  CUSTOMER
  AGENT
  SYSTEM
}

model Message {
  id          String       @id @default(uuid())
  content     String       @db.Text
  senderType  SenderType
  createdAt   DateTime     @default(now())

  ticketId    String
  ticket      Ticket       @relation(fields: [ticketId], references: [id], onDelete: Cascade)

  attachments Attachment[]
}

model Attachment {
  id        String   @id @default(uuid())
  fileUrl   String   // URL do S3 / Cloudflare R2
  fileName  String
  fileType  String
  fileSize  Int
  createdAt DateTime @default(now())

  messageId String
  message   Message  @relation(fields: [messageId], references: [id], onDelete: Cascade)
}

// ==========================================
// 8. LOGS
// ==========================================
model AccessLog {
  id        String   @id @default(uuid())
  ipAddress String
  userAgent String?
  action    String   // Ex: "LOGIN_SUCCESS", "LOGIN_FAILED"

  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@index([userId])
  @@index([createdAt]) // Para rotinas de expurgo de logs antigos (> 6 meses)
}
```

Agora, sempre que você quiser popular o banco (ou após criar as tabelas pela primeira vez), basta rodar:

```sh
npx prisma db push
npx prisma db seed
```

ConnectDesk entrega exatamente o valor comercial do produto (uma mesa de atendimento conectada), e ConnectHQ traz a autoridade de um "Headquarters" (Quartel-General) para a sua operação.

**Requisitos Jurídicos, Compliance e Faturamento**

Para que o ConnectDesk opere no mercado B2B brasileiro (e global) de forma legal e segura, a arquitetura deve suportar os seguintes pilares operacionais e jurídicos:

1. **Marco Civil da Internet (Lei 12.965/14)**

- **Obrigação:** Provedores de aplicação devem manter os registros de acesso (Data, Hora, Fuso Horário e Endereço IP) de todos os usuários por, no mínimo, 6 meses.
- **Solução Técnica:** O sistema possuirá uma tabela AccessLog (ou banco NoSQL para alta volumetria) que registrará cada evento de login e logout, vinculado ao ID do usuário.
- **Padrão de Log Interno:** Para manter a performance do servidor Node.js, os logs seguirão o padrão lazy formatting: `logger.info("Acesso registrado. UserID: %s | IP: %s | Agent: %s", userId, ipAddress, userAgent);`

2. **LGPD (Lei Geral de Proteção de Dados)**

- **Papéis:** O ConnectDesk atua como Operador dos dados. O Tenant (Empresa Cliente) atua como Controlador.
- **Direito ao Esquecimento (Anonimização):** O sistema não pode fazer um "Hard Delete" de tickets para não quebrar relatórios do cliente. Em vez disso, a tabela Contact possuirá uma flag isAnonymized. Quando ativada, uma rotina substitui o nome real por "Usuário Anonimizado", embaralha o e-mail e remove o telefone, mantendo a integridade referencial do banco de dados e cumprindo a lei.
- **Termos e DPA (Data Processing Agreement):** O painel do Tenant exigirá o aceite digital (com registro de timestamp e IP) dos Termos de Uso e do Acordo de Processamento de Dados no primeiro login.

3. **Faturamento e Gateways de Pagamento (Billing)**

- **Métodos B2B:** Suporte a PIX, Boleto Bancário (com registro e emissão de Nota Fiscal automática) e Cartão de Crédito.
- **Integração:** O backend utilizará webhooks de gateways focados em recorrência (ex: Asaas, Stripe ou Iugu). O campo gatewayCustomerId na tabela Tenant fará o vínculo.
- **Cobrança por Excedente (Overages):** Um cron job rodará no último dia do mês calculando a soma do fileSize (tabela Attachment) de cada Tenant. Se o consumo exceder o limite do Plan, a diferença é adicionada automaticamente à próxima fatura.

4. **SLA (Service Level Agreement) e Retenção**

- **Uptime:** Arquitetura desenhada (com balanceadores de carga e banco de dados gerenciado) para garantir 99.9% de disponibilidade.
- **Portabilidade:** O ConnectHQ proverá uma rota de API para que o Tenant possa exportar todo o seu histórico (Tickets, Mensagens e Contatos) em formato .csv ou .json.

// ==========================================
// 9. CONFIGURAÇÕES VSCODE
// ==========================================

Crie em:

```sh
.vscode/settings.json
```

```json
{
    // ===== FORMATACAO =====
    "editor.formatOnSave": true,
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.codeActionsOnSave": {
        "source.fixAll.eslint": "explicit"
    },

    // ===== ESLINT =====
    "eslint.validate": ["javascript", "javascriptreact", "typescript", "typescriptreact"],
    "eslint.alwaysShowStatus": true,

    // ===== TYPESCRIPT =====
    "typescript.updateImportsOnFileMove.enabled": "always",
    "typescript.preferences.importModuleSpecifier": "relative",

    // ===== PADRAO VISUAL =====
    "editor.tabSize": 2,
    "editor.insertSpaces": true,
    "editor.detectIndentation": false,
    "files.eol": "\n",
    "files.trimTrailingWhitespace": true,
    "files.insertFinalNewline": true,

    // ===== MELHORIA DE ERROS =====
    "errorLens.enabled": true,

    // ===== PRISMA =====
    "[prisma]": {
        "editor.defaultFormatter": "Prisma.prisma"
    }
}
```

Instale no projeto

```sh
npm install -D eslint prettier eslint-config-prettier eslint-plugin-prettier @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

Para React

```sh
npm install -D eslint-plugin-react eslint-plugin-react-hooks
```

Crie o arquivo `.eslintrc.cjs`

```js
module.exports = {
    parser: '@typescript-eslint/parser',
    plugins: ['@typescript-eslint', 'react', 'react-hooks', 'prettier'],
    extends: [
        'eslint:recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:react/recommended',
        'plugin:react-hooks/recommended',
        'plugin:prettier/recommended',
    ],
    env: {
        browser: true,
        node: true,
        es2021: true,
    },
    settings: {
        react: {
            version: 'detect',
        },
    },
    rules: {
        'prettier/prettier': 'error',
        '@typescript-eslint/no-unused-vars': ['error'],
        'react/react-in-jsx-scope': 'off',
    },
}
```

Crie o arquivo `.prettierrc`

```json
{
    "semi": false,
    "singleQuote": true,
    "trailingComma": "all",
    "printWidth": 90,
    "tabWidth": 2
}
```

Crie o arquivo `.editorconfig` (fortemente recomendado)

```text
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
```

Adicione no package.json:

```json
"scripts": {
  "lint": "eslint . --ext .ts,.tsx",
  "lint:fix": "eslint . --ext .ts,.tsx --fix"
}
```

**"lint": "eslint . --ext .ts,.tsx"**: “Rode o ESLint em todos os arquivos da pasta atual (.) que terminem com .ts ou .tsx”

Você executa com:

```sh
npm run lint
```

Ele apenas verifica e mostra erros como:

- Variável não usada
- Imports errados
- Tipos incorretos
- Código fora do padrão
- Problemas de React Hooks
  etc.

Mas não corrige automaticamente.

**"lint:fix": "eslint . --ext .ts,.tsx --fix"**:

Mesma coisa, porém com --fix.

```sh
npm run lint:fix
```

Agora ele:

- Corrige formatação
- Remove imports não usados
- Ajusta aspas
- Corrige espaçamento
- Organiza coisas automaticamente

Durante desenvolvimento:

```sh
npm run lint
```

Antes de commit:

```sh
npm run lint:fix
```

```text
chat-app/
├── server/ # Backend (Node, Express, Socket.io, SQLite)
│ ├── src/
│ │ ├── config/ # DB e Variáveis de ambiente
│ │ ├── controllers/ # Lógica das rotas
│ │ ├── middlewares/ # Auth JWT e Upload
│ │ ├── routes/ # Definição dos caminhos HTTP
│ │ ├── socket/ # Handlers de eventos em tempo real
│ │ └── index.ts # Ponto de entrada
│ ├── uploads/ # Ficheiros estáticos
│ └── package.json
├── client/ # Frontend (React 19+, Vite, Tailwind 4.0)
│ ├── src/
│ │ ├── assets/
│ │ ├── components/ # Componentes reutilizáveis (Botões, Cards)
│ │ ├── hooks/ # Custom hooks (ex: useSocket, useAuth)
│ │ ├── pages/ # Telas (Login, Cadastro, Chat)
│ │ ├── services/ # Chamadas de API (Axios)
│ │ └── App.tsx
│ ├── index.html
│ └── package.json
└── .gitignore # Na raiz para ignorar ambos os módulos
```

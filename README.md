# 🚀 Marcos Katayama | Desenvolvedor Fullstack

Desenvolvo sistemas web com React, automatizo processos com Python e integro APIs e agentes de IA a aplicações. Criei a NTKT, uma plataforma SaaS que centraliza atendimentos do WhatsApp e do site, com gestão de tickets e a Nati, agente de IA para atendimento ao cliente.

## 👨‍💻 Sobre mim

- **Formação:** Análise e Desenvolvimento de Sistemas, Marketing e mestrado em Desenvolvimento de Sistemas com Python pela UniCesumar.
- **Experiência na Kralen Sistemas:** desenvolvimento de plataformas de força de vendas e integrações com Bling, Wix e Mercado Pago.
- **Foco atual:** automação de processos com Python e IA, desenvolvimento de agentes conversacionais, interfaces web com React e Next.js e aplicativos mobile com React Native.

---

## 🛠️ Tecnologias

### Frontend e mobile

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Next.js](https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React Native](https://img.shields.io/badge/react_native-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

### Backend e banco de dados

![Python](https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)
![PostgreSQL](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)

### Inteligência artificial

![Claude Code](https://img.shields.io/badge/claude_code-D97757?style=for-the-badge&logo=claude&logoColor=white)
![ChatGPT Codex](https://img.shields.io/badge/chatgpt_codex-412991?style=for-the-badge)
![Gemini API](https://img.shields.io/badge/gemini_api-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

---

## 📂 Portfólio de projetos

| Projeto                                                    | Status       | Descrição                                                                                            | Tecnologias e integrações                         |
| :--------------------------------------------------------- | :----------- | :--------------------------------------------------------------------------------------------------- | :------------------------------------------------ |
| **[NTKT](#ntkt)**                                          | ✅ Concluído | SaaS de atendimento multicanal com agente de IA, tickets, pedidos e agenda.                          | WhatsApp Business API, Gemini API                 |
| **[Vitali Sênior](#vitali-s%C3%AAnior)**                   | ✅ Concluído | Site institucional de acompanhamento hospitalar e domiciliar para idosos em Maringá.                 | Dados estruturados, WebP, WhatsApp                |
| **[Product Store](./api-consumer)**                        | ✅ Concluído | Vitrine de e-commerce com filtros em tempo real, paginação e alternância de layout.                  | React, TypeScript, Tailwind CSS, Lucide           |
| **[Finanças Pro](./financas-dashboard)**                   | ✅ Concluído | Painel financeiro com armazenamento local e visualização de dados.                                   | Next.js, Zustand, Recharts                        |
| **[Katayama Solution](https://www.katayamasolution.com/)** | ✅ Concluído | Site da empresa com apresentação de serviços e projetos e integração de IA para geração de conteúdo. | Next.js, Tailwind CSS, OpenAI API, GitHub Actions |
| **Kralen Web**                                             | ✅ Concluído | Plataforma de automação de vendas.                                                                   | Python, TypeScript, APIs                          |
| **kIwi**                                                   | ✅ Concluído | Plataforma interna de gerenciamento e automação de tarefas de TI.                                    | Python, TypeScript, APIs                          |

### NTKT

Desenvolvi a NTKT para ajudar pequenas e médias empresas a centralizar o atendimento de WhatsApp, Instagram, Messenger e chat do site em um só lugar. A Nati, agente de IA da plataforma, responde dúvidas, agenda horários, abre tickets e anota pedidos seguindo as regras de cada loja. Quando precisa, passa a conversa para a equipe.

A Nati usa a Gemini API. No desenvolvimento da plataforma, usei Claude Code e ChatGPT Codex como assistentes de código.

[Conheça a NTKT](https://www.ntkt.com.br/)

![Visão geral da NTKT com conversas atendidas, clientes novos, tickets abertos e gráfico de mensagens por dia](./ntkt/home.png)

**O que a plataforma oferece**

- **Atendimento multicanal:** WhatsApp, Instagram, Messenger e chat no site em uma única caixa de entrada.
- **Fluxo do robô:** editor de roteiro com passos e menus de opções, com pré-visualização de como o cliente vê a conversa.
- **Tickets e negócios:** quadros por etapa para acompanhar atendimentos e vendas em negociação.
- **Pedidos e entregas:** montagem do pedido (itens, entrega, pagamento e resumo), baixa automática de estoque e histórico de alterações.
- **Agenda:** horários por pessoa ou entregador, com status de confirmação e lembretes.
- **Produtos e serviços:** catálogo com preço, custo, estoque e importação/exportação de planilhas.
- **Clientes e tarefas:** cadastro unificado de quem falou com a loja em qualquer canal, com retornos e lembretes para a equipe.

<table>
  <tr>
    <td align="center"><img src="./ntkt/fluxo-atendimento-modelo-2.png" alt="Editor do fluxo do robô com menu de opções e pré-visualização no celular" /><br /><sub>Fluxo do robô com menu de opções</sub></td>
    <td align="center"><img src="./ntkt/tickets.png" alt="Quadro de tickets organizado por etapa" /><br /><sub>Quadro de tickets</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/pedido-resumo.png" alt="Resumo de pedido com itens, frete, pagamento e histórico" /><br /><sub>Resumo do pedido</sub></td>
    <td align="center"><img src="./ntkt/agenda.png" alt="Agenda do dia com colunas por pessoa e entregador" /><br /><sub>Agenda por pessoa e entregador</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/produtos.png" alt="Lista de produtos com preço, custo e estoque" /><br /><sub>Produtos e estoque</sub></td>
    <td align="center"><img src="./ntkt/negocios.png" alt="Quadro de negócios por etapa de venda" /><br /><sub>Funil de negócios</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/clientes.png" alt="Lista de clientes com canal de origem, vendedor e tickets abertos" /><br /><sub>Clientes de todos os canais</sub></td>
    <td align="center"><img src="./ntkt/tarefa.png" alt="Tela de tarefas com retornos e lembretes da equipe" /><br /><sub>Tarefas e lembretes</sub></td>
  </tr>
</table>

<details>
<summary><b>Mais telas</b></summary>
<br />

<table>
  <tr>
    <td align="center"><img src="./ntkt/fluxo-atendimento-modelo-1.png" alt="Fluxo do robô com mensagem de boas-vindas e resposta da Nati" /><br /><sub>Fluxo simples com a Nati</sub></td>
    <td align="center"><img src="./ntkt/tickets-novo.png" alt="Cadastro de novo ticket" /><br /><sub>Novo ticket</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/pedido.png" alt="Montagem de pedido" /><br /><sub>Montagem do pedido</sub></td>
    <td align="center"><img src="./ntkt/agenda-novo.png" alt="Novo agendamento" /><br /><sub>Novo agendamento</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/produtos-novo.png" alt="Cadastro de produto" /><br /><sub>Novo produto</sub></td>
    <td align="center"><img src="./ntkt/produtos-editar.png" alt="Edição de produto" /><br /><sub>Edição de produto</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="./ntkt/negocios-novo.png" alt="Cadastro de negócio" /><br /><sub>Novo negócio</sub></td>
    <td align="center"><img src="./ntkt/tarefa-novo.png" alt="Cadastro de tarefa" /><br /><sub>Nova tarefa</sub></td>
  </tr>
  <tr>
    <td align="center" colspan="2"><img src="./ntkt/clientes-novo.png" alt="Cadastro de cliente" width="50%" /><br /><sub>Novo cliente</sub></td>
  </tr>
</table>

</details>

### Vitali Sênior

Desenvolvi o site institucional da Vitali Sênior para ajudar famílias em Maringá a conhecer os serviços de acompanhamento hospitalar e domiciliar para idosos. A página apresenta os serviços, reúne depoimentos e facilita o contato pelo WhatsApp.

[Visitar o site da Vitali Sênior](https://www.vitalisenior.com.br/)

---

## 📈 Decisões técnicas nos projetos

- **Quadro de tickets da NTKT** — Organizei os atendimentos por etapas para que a equipe identifique quais tickets estão em andamento e quais aguardam o cliente ou terceiros.
- **Agente de IA da NTKT** — Desenvolvi a Nati para responder com base nas regras de cada empresa e encaminhar o atendimento à equipe quando necessário.
- **Performance e SEO local da Vitali Sênior** — Usei imagens em WebP para reduzir o peso da página e dados estruturados para identificar os serviços e a região atendida.
- **Experiência mobile da Vitali Sênior** — Organizei a página para que as famílias encontrem os serviços, leiam depoimentos e acessem o WhatsApp pelo celular.

---

## ✉️ Contato

- [LinkedIn](https://www.linkedin.com/in/marcoskatayama/)
- [katayamasolution@gmail.com](mailto:katayamasolution@gmail.com)

# 🏭 Sistema de Gestão de Paradas Industriais

Aplicação web para registrar e acompanhar paradas de máquinas, organizar informações de produção e apoiar a gestão de ocorrências industriais.

## Funcionalidades disponíveis

- **Autenticação:** login com e-mail e senha; a API usa tokens JWT e armazena senhas com hash.
- **Linhas e máquinas:** cadastro e consulta de linhas de produção e das máquinas associadas.
- **Paradas:** cadastro de motivos e registro de ocorrências com máquina, motivo, observações e ação corretiva. Uma parada pode permanecer em andamento e ser encerrada depois.
- **Notificações internas:** ao registrar uma parada, o sistema cria notificações para usuários ativos com perfil de supervisor, coordenador ou gerente. É possível marcá-las como lidas.
- **Preferências de notificação:** configuração de dias da semana e horários permitidos, além de opção para informar telefone e habilitar notificações por WhatsApp.
- **Dashboard:** consulta de paradas por período, linha e máquina; exibe status das máquinas, total de paradas, tempo parado, MTTR, MTBF e gráficos por categoria e máquina.
- **Relatórios de turno:** geração e consulta de relatórios por turma, turno e intervalo de datas. Os turnos considerados são diurno (05:00–17:00) e noturno (17:00–05:00).

> **WhatsApp:** a integração com um provedor ainda não está implementada. Mesmo com a preferência habilitada, o backend apenas registra no console as mensagens elegíveis (paradas de pelo menos 15 minutos, dentro dos dias e horários configurados).

## Tecnologias

- **Frontend:** React, TypeScript, Vite, React Router, Axios e Recharts.
- **Backend:** Node.js, Express e TypeScript.
- **Banco de dados:** PostgreSQL, acessado por Prisma.
- **Autenticação:** JWT e bcrypt.

## Requisitos

- Node.js e npm.
- PostgreSQL em execução.

## Como executar localmente

### 1. Configurar o banco e o backend

Crie um banco PostgreSQL e configure `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:sua_senha@localhost:5432/gestao_paradas?schema=public"
JWT_SECRET="defina-uma-chave-secreta"
PORT=3333
```

No terminal, instale as dependências, aplique as migrações e inicie a API:

```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

A API ficará disponível em `http://localhost:3333`. O endpoint `GET /health` pode ser usado para verificar se o servidor está ativo.

### 2. Criar o primeiro usuário

O frontend não possui tela de cadastro. Crie um usuário enviando uma requisição `POST` para `http://localhost:3333/auth/register` com um corpo JSON como:

```json
{
  "nome": "Administrador",
  "matricula": "001",
  "email": "admin@exemplo.com",
  "senha": "troque-esta-senha",
  "perfil": "gerente"
}
```

Os perfis usados nas notificações são `supervisor`, `coordenador` e `gerente`.

### 3. Iniciar o frontend

Em outro terminal, na raiz do projeto:

```bash
cd frontend
npm install
npm run dev
```

Abra no navegador o endereço informado pelo Vite. O frontend está configurado para acessar a API em `http://localhost:3333`.

## API

Com exceção do cadastro e do login, as rotas abaixo exigem autenticação e recebem o token no cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/auth/register` | Cadastra um usuário |
| `POST` | `/auth/login` | Autentica e retorna um token JWT |
| `GET`, `POST` | `/linhas` | Consulta ou cadastra linhas de produção |
| `GET`, `POST` | `/maquinas` | Consulta ou cadastra máquinas |
| `GET`, `POST` | `/motivos` | Consulta ou cadastra motivos de parada |
| `GET`, `POST` | `/paradas` | Consulta o histórico ou registra uma parada |
| `PATCH` | `/paradas/:id/encerrar` | Encerra uma parada em andamento |
| `GET` | `/notificacoes` | Consulta notificações do usuário autenticado |
| `PATCH` | `/notificacoes/:id/ler` | Marca uma notificação como lida |
| `GET`, `PUT` | `/notificacoes/preferencias` | Consulta ou atualiza preferências de notificação |
| `GET`, `POST` | `/relatorios/turno` | Consulta ou gera relatórios de turno |

## Status e próximos passos

**Status:** em desenvolvimento.

As funcionalidades de dashboard, indicadores e relatórios já estão disponíveis. Próximas evoluções podem incluir a integração efetiva com um provedor de WhatsApp e melhorias nas análises e nos relatórios.

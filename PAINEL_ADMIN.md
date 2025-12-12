# Painel Administrativo SIGRE

Sistema de Gestão de Locadora de Equipamentos para Eventos - Interface Web

## 🎯 Funcionalidades

### Dashboard Principal
- Visão geral de estatísticas do sistema
- Contadores em tempo real de:
  - Usuários cadastrados
  - Técnicos disponíveis
  - Clientes ativos
  - Equipamentos no inventário
  - Veículos da frota
  - Ordens de serviço ativas
  - Agendamentos do mês

### Módulos de Administração

#### 👥 Gestão de Usuários
- Cadastro, edição e exclusão de usuários
- Controle de permissões (Admin, Usuário, Técnico)
- Status ativo/inativo
- Campos: nome, email, senha, papel

#### 🔧 Gestão de Técnicos
- Gerenciamento completo da equipe técnica
- Controle de especialidades (Áudio, Vídeo, Iluminação, etc.)
- Status de disponibilidade
- Campos: nome, especialidade, telefone, email, CPF, endereço

#### 🤝 Gestão de Clientes
- Cadastro de clientes PF e PJ
- Controle de documentação (CPF/CNPJ)
- Dados de contato e endereço completo
- Campos: nome, tipo, CPF/CNPJ, email, telefone, endereço, observações

#### 🎤 Gestão de Equipamentos
- Inventário completo de equipamentos
- Categorização por tipo
- Controle de status (Disponível, Alugado, Manutenção, Inativo)
- Valores de diária
- Campos: nome, código, categoria, status, valor, marca, modelo, série, ano

#### 🚚 Gestão de Frota
- Controle de veículos para transporte
- Status operacional
- Controle de quilometragem
- Campos: placa, modelo, marca, ano, cor, RENAVAM, chassi, km atual, capacidade

#### 📋 Ordens de Serviço
- Criação e acompanhamento de OS
- Vinculação com clientes e técnicos
- Controle de status (Pendente, Em Andamento, Concluída, Cancelada)
- Campos: número, cliente, técnico, status, data evento, local, valor total

#### 📅 Agenda
- Calendário de eventos e compromissos
- Alocação de técnicos
- Controle de disponibilidade
- Campos: cliente, técnico, data/hora início/fim, título, descrição, local

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 14+
- npm ou yarn

### Instalação

```bash
cd frontend
npm install
```

### Configuração

1. Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

2. Configure a URL da API no arquivo `.env`:
```env
REACT_APP_API_URL=https://sigre.prismasolutions.info/api
```

### Executar em Desenvolvimento

```bash
npm start
```

O aplicativo estará disponível em `http://localhost:3000`

### Build para Produção

```bash
npm run build
```

Os arquivos otimizados estarão na pasta `build/`

## 🎨 Tecnologias Utilizadas

- **React 18.3** - Framework JavaScript
- **React Router 6** - Navegação
- **Bootstrap 5** - Framework CSS
- **@themesberg/react-bootstrap** - Componentes React Bootstrap
- **Font Awesome** - Ícones
- **Fetch API** - Comunicação com backend

## 📁 Estrutura do Projeto

```
frontend/src/
├── components/
│   ├── DataTable.js        # Componente de tabela reutilizável
│   ├── DataModal.js        # Modal para CRUD
│   ├── Sidebar.js          # Menu lateral
│   ├── Navbar.js           # Barra superior
│   └── ...
├── pages/
│   ├── admin/
│   │   ├── Dashboard.js    # Dashboard administrativo
│   │   ├── Usuarios.js     # Gestão de usuários
│   │   ├── Tecnicos.js     # Gestão de técnicos
│   │   ├── Clientes.js     # Gestão de clientes
│   │   ├── Equipamentos.js # Gestão de equipamentos
│   │   ├── Frota.js        # Gestão de frota
│   │   ├── OrdensServico.js # Gestão de OS
│   │   └── Agenda.js       # Gestão de agenda
│   └── ...
├── services/
│   └── api.js              # Serviço de comunicação com API
├── routes.js               # Definição de rotas
└── index.js                # Ponto de entrada
```

## 🔌 API Integration

O painel se comunica com o backend através do serviço `ApiService` que implementa:

- Métodos HTTP: GET, POST, PUT, DELETE
- Tratamento de erros
- Parsing de JSON
- Headers automáticos

### Exemplo de Uso:

```javascript
import ApiService from '../services/api';

// Listar todos
const clientes = await ApiService.getClientes();

// Buscar por ID
const cliente = await ApiService.getCliente(1);

// Criar novo
const novoCliente = await ApiService.createCliente({ nome: "...", ... });

// Atualizar
const atualizado = await ApiService.updateCliente(1, { nome: "..." });

// Deletar
await ApiService.deleteCliente(1);
```

## 🎯 Componentes Reutilizáveis

### DataTable
Tabela genérica com suporte a:
- Paginação automática
- Ações (visualizar, editar, deletar)
- Loading state
- Mensagens de vazio
- Formatação customizada de colunas

### DataModal
Modal CRUD com suporte a:
- Múltiplos tipos de campo (text, select, textarea, checkbox, etc.)
- Validação
- Modo criar/editar/visualizar
- Loading state
- Campos obrigatórios

## 🔐 Segurança

- Validação de campos obrigatórios
- Confirmação antes de deletar
- Tratamento de erros da API
- Feedback visual de ações

## 📱 Responsividade

O painel é totalmente responsivo e funciona em:
- Desktop (1920px+)
- Laptop (1366px+)
- Tablet (768px+)
- Mobile (320px+)

## 🐛 Troubleshooting

### Erro de CORS
Se encontrar erros de CORS, verifique se o backend está configurado corretamente para aceitar requisições do frontend.

### API não responde
Verifique se a URL da API no arquivo `.env` está correta e se o backend está rodando.

### Componentes não renderizam
Limpe o cache do navegador e reinicie o servidor de desenvolvimento:
```bash
npm start
```

## 📝 Licença

MIT License - Veja o arquivo LICENSE.md para detalhes

## 👥 Suporte

Para suporte e dúvidas, entre em contato através do repositório do projeto.

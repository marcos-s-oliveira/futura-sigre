# 🚀 Guia de Início Rápido - Painel SIGRE

## Acesso Rápido às Funcionalidades

### 1️⃣ Primeiro Acesso

1. Abra o navegador e acesse: `http://localhost:3000`
2. Use o menu lateral para navegar entre os módulos
3. O Dashboard mostra um resumo de todos os dados

### 2️⃣ Cadastrando Usuários

1. Menu lateral → **Administração** → **Usuários**
2. Clique no botão **"Adicionar"**
3. Preencha os campos:
   - Nome completo
   - Email
   - Senha
   - Papel (Admin/Usuário/Técnico)
   - Marque "Ativo"
4. Clique em **"Salvar"**

### 3️⃣ Cadastrando Técnicos

1. Menu lateral → **Administração** → **Técnicos**
2. Clique em **"Adicionar"**
3. Preencha:
   - Nome
   - Especialidade (ex: Áudio, Vídeo, Iluminação)
   - Telefone
   - Email
   - Marque "Disponível"
4. Salvar

### 4️⃣ Cadastrando Clientes

1. Menu lateral → **Administração** → **Clientes**
2. Clique em **"Adicionar"**
3. Selecione o tipo (Pessoa Física ou Jurídica)
4. Preencha os dados pessoais/empresariais
5. Complete o endereço
6. Salvar

### 5️⃣ Cadastrando Equipamentos

1. Menu lateral → **Administração** → **Equipamentos**
2. Clique em **"Adicionar"**
3. Preencha:
   - Nome do equipamento
   - Código único
   - Selecione a categoria
   - Status (Disponível)
   - Valor da diária
   - Marca e modelo
4. Salvar

### 6️⃣ Cadastrando Veículos da Frota

1. Menu lateral → **Administração** → **Frota**
2. Clique em **"Adicionar"**
3. Preencha:
   - Placa do veículo
   - Marca e modelo
   - Ano
   - Documentação (RENAVAM, Chassi)
   - Status (Disponível)
4. Salvar

### 7️⃣ Criando uma Ordem de Serviço

1. Menu lateral → **Operação** → **Ordens de Serviço**
2. Clique em **"Adicionar"**
3. Preencha:
   - Número da OS (ex: OS-001)
   - Selecione o cliente
   - Selecione técnico responsável (opcional)
   - Data do evento
   - Local do evento
   - Descrição dos serviços
   - Valor total
4. Status inicial: **Pendente**
5. Salvar

### 8️⃣ Criando um Agendamento

1. Menu lateral → **Operação** → **Agenda**
2. Clique em **"Adicionar"**
3. Preencha:
   - Selecione o cliente
   - Selecione técnico (opcional)
   - Data/hora início e fim
   - Título do evento
   - Local
   - Descrição
4. Status: **Agendado**
5. Salvar

## 📊 Visualizando Dados

### Tabelas
- Todas as páginas mostram tabelas com os dados cadastrados
- Use os ícones de ações:
  - 👁️ **Visualizar**: Ver detalhes (somente leitura)
  - ✏️ **Editar**: Modificar registro
  - 🗑️ **Deletar**: Excluir registro (com confirmação)

### Busca e Filtros
- As tabelas são scrolláveis
- Ordenação por colunas (clique no cabeçalho)

## 🎨 Interface

### Cores de Status

**Equipamentos e Frota:**
- 🟢 Verde: Disponível
- 🟡 Amarelo: Em uso/Alugado
- 🔴 Vermelho: Manutenção
- ⚫ Cinza: Inativo

**Ordens de Serviço:**
- 🟡 Amarelo: Pendente
- 🔵 Azul: Em Andamento
- 🟢 Verde: Concluída
- 🔴 Vermelho: Cancelada

**Agenda:**
- 🔵 Azul: Agendado
- 🟢 Verde: Confirmado
- 🔴 Vermelho: Cancelado
- 🟣 Roxo: Concluído

## ⚡ Dicas e Atalhos

1. **Edição Rápida**: Clique no ícone de lápis na linha da tabela
2. **Visualização**: Use o ícone de olho para ver detalhes sem editar
3. **Confirmação**: Ao deletar, sempre haverá uma confirmação
4. **Alertas**: Mensagens de sucesso (verde) ou erro (vermelho) aparecem no topo
5. **Menu Lateral**: Clique em "Administração" ou "Operação" para expandir submenus

## 🔄 Fluxo de Trabalho Recomendado

```
1. Cadastrar Usuários e Técnicos
   ↓
2. Cadastrar Clientes
   ↓
3. Cadastrar Categorias e Equipamentos
   ↓
4. Cadastrar Veículos da Frota
   ↓
5. Criar Ordens de Serviço
   ↓
6. Agendar Eventos
   ↓
7. Atualizar Status conforme andamento
```

## 🆘 Problemas Comuns

### Não consigo salvar um registro
- Verifique se todos os campos obrigatórios estão preenchidos
- Campos obrigatórios têm asterisco (*) vermelho
- Mensagem de erro aparecerá se houver problema

### Dados não aparecem
- Verifique se o backend está rodando
- Confira o arquivo `.env` com a URL correta da API
- Abra o console do navegador (F12) para ver erros

### Modal não abre
- Recarregue a página (F5)
- Limpe o cache do navegador
- Verifique se não há erros no console

## 📱 Usando no Celular

O painel é responsivo:
- Menu lateral vira hambúrguer (☰)
- Tabelas têm scroll horizontal
- Botões se ajustam ao tamanho da tela
- Formulários empilham verticalmente

## 🔐 Segurança

- Sempre faça logout ao terminar
- Não compartilhe credenciais
- Use senhas fortes para usuários Admin
- Confirme sempre antes de deletar dados importantes

## 📞 Suporte

Para dúvidas ou problemas:
1. Consulte a documentação completa em `PAINEL_ADMIN.md`
2. Verifique o README do backend
3. Abra uma issue no repositório do projeto

---

**Pronto para começar! 🎉**

Navegue pelo menu lateral e explore todas as funcionalidades do sistema SIGRE.

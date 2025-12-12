// API Service for Sigre Backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://sigre.prismasolutions.info/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Erro ao processar requisição' }));
        throw new Error(error.message || `HTTP Error ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Generic CRUD operations
  async getAll(resource) {
    return this.request(`/${resource}`);
  }

  async getById(resource, id) {
    return this.request(`/${resource}/${id}`);
  }

  async create(resource, data) {
    return this.request(`/${resource}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async update(resource, id, data) {
    return this.request(`/${resource}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(resource, id) {
    return this.request(`/${resource}/${id}`, {
      method: 'DELETE',
    });
  }

  // Usuarios
  getUsuarios = () => this.getAll('usuarios');
  getUsuario = (id) => this.getById('usuarios', id);
  createUsuario = (data) => this.create('usuarios', data);
  updateUsuario = (id, data) => this.update('usuarios', id, data);
  deleteUsuario = (id) => this.delete('usuarios', id);

  // Tecnicos
  getTecnicos = () => this.getAll('tecnicos');
  getTecnico = (id) => this.getById('tecnicos', id);
  createTecnico = (data) => this.create('tecnicos', data);
  updateTecnico = (id, data) => this.update('tecnicos', id, data);
  deleteTecnico = (id) => this.delete('tecnicos', id);

  // Clientes
  getClientes = () => this.getAll('clientes');
  getCliente = (id) => this.getById('clientes', id);
  createCliente = (data) => this.create('clientes', data);
  updateCliente = (id, data) => this.update('clientes', id, data);
  deleteCliente = (id) => this.delete('clientes', id);

  // Categorias de Equipamentos
  getCategoriasEquipamentos = () => this.getAll('categorias-equipamentos');
  getCategoriaEquipamento = (id) => this.getById('categorias-equipamentos', id);
  createCategoriaEquipamento = (data) => this.create('categorias-equipamentos', data);
  updateCategoriaEquipamento = (id, data) => this.update('categorias-equipamentos', id, data);
  deleteCategoriaEquipamento = (id) => this.delete('categorias-equipamentos', id);

  // Equipamentos
  getEquipamentos = () => this.getAll('equipamentos');
  getEquipamento = (id) => this.getById('equipamentos', id);
  createEquipamento = (data) => this.create('equipamentos', data);
  updateEquipamento = (id, data) => this.update('equipamentos', id, data);
  deleteEquipamento = (id) => this.delete('equipamentos', id);

  // Frota
  getFrota = () => this.getAll('frota');
  getVeiculo = (id) => this.getById('frota', id);
  createVeiculo = (data) => this.create('frota', data);
  updateVeiculo = (id, data) => this.update('frota', id, data);
  deleteVeiculo = (id) => this.delete('frota', id);

  // Orcamentos
  getOrcamentos = () => this.getAll('orcamentos');
  getOrcamento = (id) => this.getById('orcamentos', id);
  createOrcamento = (data) => this.create('orcamentos', data);
  updateOrcamento = (id, data) => this.update('orcamentos', id, data);
  deleteOrcamento = (id) => this.delete('orcamentos', id);

  // Ordens de Servico
  getOrdensServico = () => this.getAll('ordens-servico');
  getOrdemServico = (id) => this.getById('ordens-servico', id);
  createOrdemServico = (data) => this.create('ordens-servico', data);
  updateOrdemServico = (id, data) => this.update('ordens-servico', id, data);
  deleteOrdemServico = (id) => this.delete('ordens-servico', id);

  // Agenda
  getAgenda = () => this.getAll('agenda');
  getAgendamento = (id) => this.getById('agenda', id);
  checkDisponibilidade = (params) => this.request('/agenda/disponibilidade/check', {
    method: 'GET',
    params,
  });
  createAgendamento = (data) => this.create('agenda', data);
  updateAgendamento = (id, data) => this.update('agenda', id, data);
  deleteAgendamento = (id) => this.delete('agenda', id);

  // Fornecedores
  getFornecedores = () => this.getAll('fornecedores');
  getFornecedor = (id) => this.getById('fornecedores', id);
  createFornecedor = (data) => this.create('fornecedores', data);
  updateFornecedor = (id, data) => this.update('fornecedores', id, data);
  deleteFornecedor = (id) => this.delete('fornecedores', id);

  // Faturas
  getFaturas = () => this.getAll('faturas');
  getFatura = (id) => this.getById('faturas', id);
  createFatura = (data) => this.create('faturas', data);
  updateFatura = (id, data) => this.update('faturas', id, data);
  deleteFatura = (id) => this.delete('faturas', id);

  // Contas a Pagar
  getContasPagar = () => this.getAll('contas-pagar');
  getContaPagar = (id) => this.getById('contas-pagar', id);
  createContaPagar = (data) => this.create('contas-pagar', data);
  updateContaPagar = (id, data) => this.update('contas-pagar', id, data);
  deleteContaPagar = (id) => this.delete('contas-pagar', id);

  // Folha de Pagamento
  getFolhasPagamento = () => this.getAll('folha-pagamento');
  getFolhaPagamento = (id) => this.getById('folha-pagamento', id);
  createFolhaPagamento = (data) => this.create('folha-pagamento', data);
  updateFolhaPagamento = (id, data) => this.update('folha-pagamento', id, data);
  deleteFolhaPagamento = (id) => this.delete('folha-pagamento', id);

  // Manutencoes
  getManutencoes = () => this.getAll('manutencoes');
  getManutencao = (id) => this.getById('manutencoes', id);
  createManutencao = (data) => this.create('manutencoes', data);
  updateManutencao = (id, data) => this.update('manutencoes', id, data);
  deleteManutencao = (id) => this.delete('manutencoes', id);
}

const apiService = new ApiService();
export default apiService;

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Fornecedores = () => {
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedFornecedor, setSelectedFornecedor] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Razão Social', field: 'razaoSocial' },
    { label: 'Nome Fantasia', field: 'nomeFantasia' },
    { label: 'CNPJ', field: 'cnpj' },
    { label: 'Telefone', field: 'telefone' },
    { label: 'Email', field: 'email' },
    { 
      label: 'Ativo', 
      field: 'ativo',
      render: (value) => (
        <span className={`badge bg-${value ? 'success' : 'danger'}`}>
          {value ? 'Sim' : 'Não'}
        </span>
      )
    },
  ];

  const fields = [
    { name: 'razaoSocial', label: 'Razão Social', type: 'text', required: true, placeholder: 'Razão social do fornecedor' },
    { name: 'nomeFantasia', label: 'Nome Fantasia', type: 'text', placeholder: 'Nome fantasia' },
    { name: 'cnpj', label: 'CNPJ', type: 'text', required: true, placeholder: '00.000.000/0000-00' },
    { name: 'inscricaoEstadual', label: 'Inscrição Estadual', type: 'text', placeholder: 'IE' },
    { name: 'telefone', label: 'Telefone', type: 'text', required: true, placeholder: '(00) 00000-0000' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'email@fornecedor.com' },
    { name: 'endereco', label: 'Endereço', type: 'text', placeholder: 'Rua, número' },
    { name: 'cidade', label: 'Cidade', type: 'text', placeholder: 'Cidade' },
    { name: 'estado', label: 'Estado', type: 'text', placeholder: 'UF', maxLength: 2 },
    { name: 'cep', label: 'CEP', type: 'text', placeholder: '00000-000' },
    { name: 'banco', label: 'Banco', type: 'text', placeholder: 'Nome do banco' },
    { name: 'agencia', label: 'Agência', type: 'text', placeholder: 'Número da agência' },
    { name: 'conta', label: 'Conta', type: 'text', placeholder: 'Número da conta' },
    { name: 'chavePix', label: 'Chave PIX', type: 'text', placeholder: 'CPF, CNPJ, email ou telefone' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchFornecedores = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getFornecedores();
      setFornecedores(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar fornecedores: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFornecedores();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedFornecedor({ ativo: true });
    setShowModal(true);
  };

  const handleEdit = async (fornecedor) => {
    try {
      const fornecedorCompleto = await ApiService.getFornecedor(fornecedor.id);
      setModalMode('edit');
      setSelectedFornecedor(fornecedorCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do fornecedor: ' + err.message);
    }
  };

  const handleView = (fornecedor) => {
    setModalMode('view');
    setSelectedFornecedor(fornecedor);
    setShowModal(true);
  };

  const handleDelete = async (fornecedor) => {
    if (window.confirm(`Tem certeza que deseja excluir o fornecedor ${fornecedor.razaoSocial}?`)) {
      try {
        await ApiService.deleteFornecedor(fornecedor.id);
        setSuccess('Fornecedor excluído com sucesso!');
        fetchFornecedores();
      } catch (err) {
        setError('Erro ao excluir fornecedor: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await ApiService.createFornecedor(formData);
        setSuccess('Fornecedor criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateFornecedor(selectedFornecedor.id, formData);
        setSuccess('Fornecedor atualizado com sucesso!');
      }
      setShowModal(false);
      fetchFornecedores();
    } catch (err) {
      setError('Erro ao salvar fornecedor: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container fluid className="py-4">
      <Row>
        <Col xs={12}>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
              {success}
            </Alert>
          )}
          
          <DataTable
            title="Fornecedores"
            data={fornecedores}
            columns={columns}
            loading={loading}
            onAdd={handleAdd}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
          />
        </Col>
      </Row>

      <DataModal
        show={showModal}
        title={
          modalMode === 'create' ? 'Novo Fornecedor' :
          modalMode === 'edit' ? 'Editar Fornecedor' :
          'Visualizar Fornecedor'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedFornecedor}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Fornecedores;

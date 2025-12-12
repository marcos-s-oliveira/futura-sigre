import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedCliente, setSelectedCliente] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Nome', field: 'nome' },
    { label: 'CPF/CNPJ', field: 'cpfCnpj' },
    { label: 'Email', field: 'email' },
    { label: 'Telefone', field: 'telefone' },
    { label: 'Cidade', field: 'cidade' },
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
    { name: 'nome', label: 'Nome', type: 'text', required: true, placeholder: 'Nome do cliente' },
    { name: 'cpfCnpj', label: 'CPF/CNPJ', type: 'text', required: true, placeholder: '000.000.000-00 ou 00.000.000/0000-00' },
    { name: 'telefone', label: 'Telefone', type: 'text', required: true, placeholder: '(00) 00000-0000' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'email@exemplo.com' },
    { name: 'endereco', label: 'Endereço', type: 'text', placeholder: 'Rua, número' },
    { name: 'cidade', label: 'Cidade', type: 'text', placeholder: 'Cidade' },
    { name: 'estado', label: 'Estado', type: 'text', placeholder: 'UF', maxLength: 2 },
    { name: 'cep', label: 'CEP', type: 'text', placeholder: '00000-000' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchClientes = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getClientes();
      setClientes(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar clientes: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedCliente({ ativo: true });
    setShowModal(true);
  };

  const handleEdit = async (cliente) => {
    try {
      const clienteCompleto = await ApiService.getCliente(cliente.id);
      setModalMode('edit');
      setSelectedCliente(clienteCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do cliente: ' + err.message);
    }
  };

  const handleView = (cliente) => {
    setModalMode('view');
    setSelectedCliente(cliente);
    setShowModal(true);
  };

  const handleDelete = async (cliente) => {
    if (window.confirm(`Tem certeza que deseja excluir o cliente ${cliente.nome}?`)) {
      try {
        await ApiService.deleteCliente(cliente.id);
        setSuccess('Cliente excluído com sucesso!');
        fetchClientes();
      } catch (err) {
        setError('Erro ao excluir cliente: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await ApiService.createCliente(formData);
        setSuccess('Cliente criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateCliente(selectedCliente.id, formData);
        setSuccess('Cliente atualizado com sucesso!');
      }
      setShowModal(false);
      fetchClientes();
    } catch (err) {
      setError('Erro ao salvar cliente: ' + err.message);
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
            title="Clientes"
            data={clientes}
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
          modalMode === 'create' ? 'Novo Cliente' :
          modalMode === 'edit' ? 'Editar Cliente' :
          'Visualizar Cliente'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedCliente}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Clientes;

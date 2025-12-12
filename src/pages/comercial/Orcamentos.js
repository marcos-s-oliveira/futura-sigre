import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Orcamentos = () => {
  const [orcamentos, setOrcamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedOrcamento, setSelectedOrcamento] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Número', field: 'numero' },
    { 
      label: 'Cliente', 
      field: 'clienteId',
      render: (value, row) => row.Cliente?.nome || '-'
    },
    { 
      label: 'Data', 
      field: 'data',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    },
    { 
      label: 'Validade', 
      field: 'validade',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    },
    { 
      label: 'Valor Total', 
      field: 'valorTotal',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : '-'
    },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'PENDENTE': 'warning',
          'APROVADO': 'success',
          'REJEITADO': 'danger',
          'EXPIRADO': 'secondary'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value}
          </span>
        );
      }
    },
  ];

  const fields = [
    { name: 'numero', label: 'Número do Orçamento', type: 'text', required: true, placeholder: 'ORC-001' },
    { 
      name: 'clienteId', 
      label: 'Cliente', 
      type: 'select', 
      required: true,
      options: clientes.map(c => ({ value: c.id, label: c.nome }))
    },
    { name: 'data', label: 'Data', type: 'date', required: true },
    { name: 'validade', label: 'Validade', type: 'date', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      required: true,
      options: [
        { value: 'PENDENTE', label: 'Pendente' },
        { value: 'APROVADO', label: 'Aprovado' },
        { value: 'REJEITADO', label: 'Rejeitado' },
        { value: 'EXPIRADO', label: 'Expirado' }
      ]
    },
    { name: 'descricao', label: 'Descrição', type: 'textarea', placeholder: 'Descrição do orçamento' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
    { name: 'valorTotal', label: 'Valor Total (R$)', type: 'number', step: '0.01', required: true },
    { name: 'desconto', label: 'Desconto (R$)', type: 'number', step: '0.01' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [orcamentosData, clientesData] = await Promise.all([
        ApiService.getOrcamentos(),
        ApiService.getClientes()
      ]);
      setOrcamentos(orcamentosData);
      setClientes(clientesData);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar dados: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedOrcamento({ status: 'PENDENTE' });
    setShowModal(true);
  };

  const handleEdit = async (orcamento) => {
    try {
      const orcamentoCompleto = await ApiService.getOrcamento(orcamento.id);
      setModalMode('edit');
      setSelectedOrcamento(orcamentoCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do orçamento: ' + err.message);
    }
  };

  const handleView = (orcamento) => {
    setModalMode('view');
    setSelectedOrcamento(orcamento);
    setShowModal(true);
  };

  const handleDelete = async (orcamento) => {
    if (window.confirm(`Tem certeza que deseja excluir o orçamento ${orcamento.numero}?`)) {
      try {
        await ApiService.deleteOrcamento(orcamento.id);
        setSuccess('Orçamento excluído com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir orçamento: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        ...formData,
        clienteId: parseInt(formData.clienteId),
        valorTotal: parseFloat(formData.valorTotal),
        desconto: formData.desconto ? parseFloat(formData.desconto) : 0,
        data: new Date(formData.data).toISOString(),
        validade: new Date(formData.validade).toISOString()
      };
      
      if (modalMode === 'create') {
        await ApiService.createOrcamento(data);
        setSuccess('Orçamento criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateOrcamento(selectedOrcamento.id, data);
        setSuccess('Orçamento atualizado com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar orçamento: ' + err.message);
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
            title="Orçamentos"
            data={orcamentos}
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
          modalMode === 'create' ? 'Novo Orçamento' :
          modalMode === 'edit' ? 'Editar Orçamento' :
          'Visualizar Orçamento'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedOrcamento}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Orcamentos;

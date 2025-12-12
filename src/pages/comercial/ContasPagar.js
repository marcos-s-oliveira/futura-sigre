import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const ContasPagar = () => {
  const [contas, setContas] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedConta, setSelectedConta] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Número', field: 'numero' },
    { label: 'Descrição', field: 'descricao' },
    { 
      label: 'Fornecedor', 
      field: 'fornecedorId',
      render: (value, row) => row.fornecedor?.razaoSocial || '-'
    },
    { 
      label: 'Vencimento', 
      field: 'dataVencimento',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    },
    { 
      label: 'Valor', 
      field: 'valor',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : '-'
    },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'pendente': 'warning',
          'paga': 'success',
          'vencida': 'danger',
          'cancelada': 'secondary'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value?.toUpperCase()}
          </span>
        );
      }
    },
  ];

  const fields = [
    { name: 'numero', label: 'Número', type: 'text', required: true, placeholder: 'CP-001' },
    { name: 'descricao', label: 'Descrição', type: 'text', required: true, placeholder: 'Descrição da conta' },
    { 
      name: 'fornecedorId', 
      label: 'Fornecedor', 
      type: 'select',
      options: fornecedores.map(f => ({ value: f.id, label: f.razaoSocial || f.nomeFantasia }))
    },
    { name: 'manutencaoId', label: 'Manutenção ID', type: 'number', placeholder: 'Vincular a uma manutenção' },
    { name: 'categoriaId', label: 'Categoria ID', type: 'number', placeholder: 'ID da categoria financeira' },
    { name: 'dataVencimento', label: 'Data de Vencimento', type: 'date', required: true },
    { name: 'dataPagamento', label: 'Data de Pagamento', type: 'date' },
    { name: 'valor', label: 'Valor (R$)', type: 'number', step: '0.01', required: true },
    { name: 'valorPago', label: 'Valor Pago (R$)', type: 'number', step: '0.01' },
    { name: 'desconto', label: 'Desconto (R$)', type: 'number', step: '0.01' },
    { name: 'juros', label: 'Juros (R$)', type: 'number', step: '0.01' },
    { name: 'multa', label: 'Multa (R$)', type: 'number', step: '0.01' },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select',
      options: [
        { value: 'pendente', label: 'Pendente' },
        { value: 'paga', label: 'Paga' },
        { value: 'vencida', label: 'Vencida' },
        { value: 'cancelada', label: 'Cancelada' }
      ]
    },
    { name: 'formaPagamento', label: 'Forma de Pagamento', type: 'select', options: [
      { value: 'dinheiro', label: 'Dinheiro' },
      { value: 'pix', label: 'PIX' },
      { value: 'cartao_credito', label: 'Cartão de Crédito' },
      { value: 'cartao_debito', label: 'Cartão de Débito' },
      { value: 'boleto', label: 'Boleto' },
      { value: 'transferencia', label: 'Transferência' }
    ]},
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [contasData, fornecedoresData] = await Promise.all([
        ApiService.getContasPagar(),
        ApiService.getFornecedores()
      ]);
      setContas(contasData);
      setFornecedores(fornecedoresData);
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
    setSelectedConta({ status: 'pendente', valorPago: 0, desconto: 0, juros: 0, multa: 0 });
    setShowModal(true);
  };

  const handleEdit = async (conta) => {
    try {
      const contaCompleta = await ApiService.getContaPagar(conta.id);
      setModalMode('edit');
      setSelectedConta(contaCompleta);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados da conta: ' + err.message);
    }
  };

  const handleView = (conta) => {
    setModalMode('view');
    setSelectedConta(conta);
    setShowModal(true);
  };

  const handleDelete = async (conta) => {
    if (window.confirm(`Tem certeza que deseja excluir a conta ${conta.descricao}?`)) {
      try {
        await ApiService.deleteContaPagar(conta.id);
        setSuccess('Conta a pagar excluída com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir conta a pagar: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        numero: formData.numero,
        fornecedorId: formData.fornecedorId ? parseInt(formData.fornecedorId) : null,
        manutencaoId: formData.manutencaoId ? parseInt(formData.manutencaoId) : null,
        categoriaId: formData.categoriaId ? parseInt(formData.categoriaId) : null,
        descricao: formData.descricao,
        dataVencimento: new Date(formData.dataVencimento).toISOString(),
        dataPagamento: formData.dataPagamento ? new Date(formData.dataPagamento).toISOString() : null,
        valor: parseFloat(formData.valor),
        valorPago: formData.valorPago ? parseFloat(formData.valorPago) : 0,
        desconto: formData.desconto ? parseFloat(formData.desconto) : 0,
        juros: formData.juros ? parseFloat(formData.juros) : 0,
        multa: formData.multa ? parseFloat(formData.multa) : 0,
        status: formData.status || 'pendente',
        formaPagamento: formData.formaPagamento || null,
        observacoes: formData.observacoes || null
      };
      
      if (modalMode === 'create') {
        await ApiService.createContaPagar(data);
        setSuccess('Conta a pagar criada com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateContaPagar(selectedConta.id, data);
        setSuccess('Conta a pagar atualizada com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar conta a pagar: ' + err.message);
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
            title="Contas a Pagar"
            data={contas}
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
          modalMode === 'create' ? 'Nova Conta a Pagar' :
          modalMode === 'edit' ? 'Editar Conta a Pagar' :
          'Visualizar Conta a Pagar'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedConta}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default ContasPagar;

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Faturas = () => {
  const [faturas, setFaturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedFatura, setSelectedFatura] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Número', field: 'numero' },
    { 
      label: 'Cliente', 
      field: 'ordemServicoId',
      render: (value, row) => row.ordemServico?.cliente?.nome || '-'
    },
    { 
      label: 'Data Emissão', 
      field: 'dataEmissao',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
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
    { name: 'numero', label: 'Número da Fatura', type: 'text', required: true, placeholder: 'FAT-001' },
    { name: 'ordemServicoId', label: 'Ordem de Serviço ID', type: 'number', required: true, placeholder: 'ID da OS' },
    { name: 'usuarioId', label: 'Usuário ID', type: 'number', required: true, placeholder: 'ID do usuário' },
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
      const faturasData = await ApiService.getFaturas();
      setFaturas(faturasData);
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
    setSelectedFatura({ status: 'pendente', valorPago: 0, desconto: 0, juros: 0, multa: 0 });
    setShowModal(true);
  };

  const handleEdit = async (fatura) => {
    try {
      const faturaCompleta = await ApiService.getFatura(fatura.id);
      setModalMode('edit');
      setSelectedFatura(faturaCompleta);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados da fatura: ' + err.message);
    }
  };

  const handleView = (fatura) => {
    setModalMode('view');
    setSelectedFatura(fatura);
    setShowModal(true);
  };

  const handleDelete = async (fatura) => {
    if (window.confirm(`Tem certeza que deseja excluir a fatura ${fatura.numero}?`)) {
      try {
        await ApiService.deleteFatura(fatura.id);
        setSuccess('Fatura excluída com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir fatura: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        numero: formData.numero,
        ordemServicoId: parseInt(formData.ordemServicoId),
        usuarioId: parseInt(formData.usuarioId),
        categoriaId: formData.categoriaId ? parseInt(formData.categoriaId) : null,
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
        await ApiService.createFatura(data);
        setSuccess('Fatura criada com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateFatura(selectedFatura.id, data);
        setSuccess('Fatura atualizada com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar fatura: ' + err.message);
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
            title="Faturas"
            data={faturas}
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
          modalMode === 'create' ? 'Nova Fatura' :
          modalMode === 'edit' ? 'Editar Fatura' :
          'Visualizar Fatura'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedFatura}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Faturas;

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const OrdensServico = () => {
  const [ordensServico, setOrdensServico] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedOS, setSelectedOS] = useState({});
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
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'PENDENTE': 'warning',
          'EM_ANDAMENTO': 'info',
          'CONCLUIDA': 'success',
          'CANCELADA': 'danger'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value?.replace('_', ' ')}
          </span>
        );
      }
    },
    { 
      label: 'Data Evento', 
      field: 'dataEvento',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    },
    { 
      label: 'Valor Total', 
      field: 'valorTotal',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : '-'
    },
  ];

  const fields = [
    { name: 'numero', label: 'Número da OS', type: 'text', required: true, placeholder: 'OS-001' },
    { 
      name: 'clienteId', 
      label: 'Cliente', 
      type: 'select', 
      required: true,
      options: clientes.map(c => ({ value: c.id, label: c.nome }))
    },
    { 
      name: 'tecnicoId', 
      label: 'Técnico Responsável', 
      type: 'select',
      options: tecnicos.map(t => ({ value: t.id, label: t.nome }))
    },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      required: true,
      options: [
        { value: 'PENDENTE', label: 'Pendente' },
        { value: 'EM_ANDAMENTO', label: 'Em Andamento' },
        { value: 'CONCLUIDA', label: 'Concluída' },
        { value: 'CANCELADA', label: 'Cancelada' }
      ]
    },
    { name: 'dataEvento', label: 'Data do Evento', type: 'date', required: true },
    { name: 'horaInicio', label: 'Hora Início', type: 'time' },
    { name: 'horaFim', label: 'Hora Fim', type: 'time' },
    { name: 'localEvento', label: 'Local do Evento', type: 'text', placeholder: 'Endereço do evento' },
    { name: 'descricao', label: 'Descrição', type: 'textarea', placeholder: 'Descrição do serviço' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
    { name: 'valorTotal', label: 'Valor Total (R$)', type: 'number', step: '0.01' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [osData, clientesData, tecnicosData] = await Promise.all([
        ApiService.getOrdensServico(),
        ApiService.getClientes(),
        ApiService.getTecnicos()
      ]);
      setOrdensServico(osData);
      setClientes(clientesData);
      setTecnicos(tecnicosData);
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
    setSelectedOS({ status: 'PENDENTE' });
    setShowModal(true);
  };

  const handleEdit = async (os) => {
    try {
      const osCompleta = await ApiService.getOrdemServico(os.id);
      setModalMode('edit');
      setSelectedOS(osCompleta);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados da ordem de serviço: ' + err.message);
    }
  };

  const handleView = (os) => {
    setModalMode('view');
    setSelectedOS(os);
    setShowModal(true);
  };

  const handleDelete = async (os) => {
    if (window.confirm(`Tem certeza que deseja excluir a OS ${os.numero}?`)) {
      try {
        await ApiService.deleteOrdemServico(os.id);
        setSuccess('Ordem de serviço excluída com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir ordem de serviço: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        ...formData,
        clienteId: parseInt(formData.clienteId),
        tecnicoId: formData.tecnicoId ? parseInt(formData.tecnicoId) : null,
        valorTotal: formData.valorTotal ? parseFloat(formData.valorTotal) : null,
        dataEvento: formData.dataEvento ? new Date(formData.dataEvento).toISOString() : null
      };
      
      if (modalMode === 'create') {
        await ApiService.createOrdemServico(data);
        setSuccess('Ordem de serviço criada com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateOrdemServico(selectedOS.id, data);
        setSuccess('Ordem de serviço atualizada com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar ordem de serviço: ' + err.message);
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
            title="Ordens de Serviço"
            data={ordensServico}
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
          modalMode === 'create' ? 'Nova Ordem de Serviço' :
          modalMode === 'edit' ? 'Editar Ordem de Serviço' :
          'Visualizar Ordem de Serviço'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedOS}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default OrdensServico;

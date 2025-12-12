import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Agenda = () => {
  const [agenda, setAgenda] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedAgendamento, setSelectedAgendamento] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { 
      label: 'Data', 
      field: 'dataInicio',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    },
    { 
      label: 'Horário', 
      field: 'dataInicio',
      render: (value, row) => {
        if (!value) return '-';
        const inicio = new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const fim = row.dataFim ? new Date(row.dataFim).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
        return `${inicio} - ${fim}`;
      }
    },
    { 
      label: 'Cliente', 
      field: 'clienteId',
      render: (value, row) => row.Cliente?.nome || '-'
    },
    { 
      label: 'Técnico', 
      field: 'tecnicoId',
      render: (value, row) => row.Tecnico?.nome || '-'
    },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'AGENDADO': 'info',
          'CONFIRMADO': 'success',
          'CANCELADO': 'danger',
          'CONCLUIDO': 'primary'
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
    { 
      name: 'clienteId', 
      label: 'Cliente', 
      type: 'select', 
      required: true,
      options: clientes.map(c => ({ value: c.id, label: c.nome }))
    },
    { 
      name: 'tecnicoId', 
      label: 'Técnico', 
      type: 'select',
      options: tecnicos.map(t => ({ value: t.id, label: t.nome }))
    },
    { name: 'dataInicio', label: 'Data/Hora Início', type: 'datetime-local', required: true },
    { name: 'dataFim', label: 'Data/Hora Fim', type: 'datetime-local', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      required: true,
      options: [
        { value: 'AGENDADO', label: 'Agendado' },
        { value: 'CONFIRMADO', label: 'Confirmado' },
        { value: 'CANCELADO', label: 'Cancelado' },
        { value: 'CONCLUIDO', label: 'Concluído' }
      ]
    },
    { name: 'titulo', label: 'Título', type: 'text', required: true, placeholder: 'Título do agendamento' },
    { name: 'descricao', label: 'Descrição', type: 'textarea', placeholder: 'Descrição detalhada' },
    { name: 'local', label: 'Local', type: 'text', placeholder: 'Local do evento' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [agendaData, clientesData, tecnicosData] = await Promise.all([
        ApiService.getAgenda(),
        ApiService.getClientes(),
        ApiService.getTecnicos()
      ]);
      setAgenda(agendaData);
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
    setSelectedAgendamento({ status: 'AGENDADO' });
    setShowModal(true);
  };

  const handleEdit = async (agendamento) => {
    try {
      const agendamentoCompleto = await ApiService.getAgendamento(agendamento.id);
      setModalMode('edit');
      // Format dates for datetime-local input
      const formattedAgendamento = {
        ...agendamentoCompleto,
        dataInicio: agendamentoCompleto.dataInicio ? new Date(agendamentoCompleto.dataInicio).toISOString().slice(0, 16) : '',
        dataFim: agendamentoCompleto.dataFim ? new Date(agendamentoCompleto.dataFim).toISOString().slice(0, 16) : ''
      };
      setSelectedAgendamento(formattedAgendamento);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do agendamento: ' + err.message);
    }
  };

  const handleView = (agendamento) => {
    setModalMode('view');
    setSelectedAgendamento(agendamento);
    setShowModal(true);
  };

  const handleDelete = async (agendamento) => {
    if (window.confirm(`Tem certeza que deseja excluir este agendamento?`)) {
      try {
        await ApiService.deleteAgendamento(agendamento.id);
        setSuccess('Agendamento excluído com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir agendamento: ' + err.message);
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
        dataInicio: new Date(formData.dataInicio).toISOString(),
        dataFim: new Date(formData.dataFim).toISOString()
      };
      
      if (modalMode === 'create') {
        await ApiService.createAgendamento(data);
        setSuccess('Agendamento criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateAgendamento(selectedAgendamento.id, data);
        setSuccess('Agendamento atualizado com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar agendamento: ' + err.message);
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
            title="Agenda"
            data={agenda}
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
          modalMode === 'create' ? 'Novo Agendamento' :
          modalMode === 'edit' ? 'Editar Agendamento' :
          'Visualizar Agendamento'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedAgendamento}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Agenda;

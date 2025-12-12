import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Tecnicos = () => {
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedTecnico, setSelectedTecnico] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Nome', field: 'nome' },
    { label: 'CPF', field: 'cpf' },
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
    { name: 'nome', label: 'Nome', type: 'text', required: true, placeholder: 'Nome do técnico' },
    { name: 'cpf', label: 'CPF', type: 'text', required: true, placeholder: '000.000.000-00' },
    { name: 'telefone', label: 'Telefone', type: 'text', required: true, placeholder: '(00) 00000-0000' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'email@exemplo.com' },
    { name: 'cnhNumero', label: 'Número da CNH', type: 'text', placeholder: 'Número da CNH' },
    { name: 'cnhValidade', label: 'Validade da CNH', type: 'date', placeholder: 'Data de validade' },
  ];

  const fetchTecnicos = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getTecnicos();
      setTecnicos(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar técnicos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTecnicos();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedTecnico({ ativo: true });
    setShowModal(true);
  };

  const handleEdit = async (tecnico) => {
    try {
      const tecnicoCompleto = await ApiService.getTecnico(tecnico.id);
      setModalMode('edit');
      setSelectedTecnico(tecnicoCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do técnico: ' + err.message);
    }
  };

  const handleView = (tecnico) => {
    setModalMode('view');
    setSelectedTecnico(tecnico);
    setShowModal(true);
  };

  const handleDelete = async (tecnico) => {
    if (window.confirm(`Tem certeza que deseja excluir o técnico ${tecnico.nome}?`)) {
      try {
        await ApiService.deleteTecnico(tecnico.id);
        setSuccess('Técnico excluído com sucesso!');
        fetchTecnicos();
      } catch (err) {
        setError('Erro ao excluir técnico: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        nome: formData.nome,
        cpf: formData.cpf,
        telefone: formData.telefone,
        email: formData.email || null,
        cnhNumero: formData.cnhNumero || null,
        cnhValidade: formData.cnhValidade ? new Date(formData.cnhValidade).toISOString() : null,
        ativo: formData.ativo !== undefined ? formData.ativo : true
      };
      
      if (modalMode === 'create') {
        await ApiService.createTecnico(data);
        setSuccess('Técnico criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateTecnico(selectedTecnico.id, data);
        setSuccess('Técnico atualizado com sucesso!');
      }
      setShowModal(false);
      fetchTecnicos();
    } catch (err) {
      setError('Erro ao salvar técnico: ' + err.message);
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
            title="Técnicos"
            data={tecnicos}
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
          modalMode === 'create' ? 'Novo Técnico' :
          modalMode === 'edit' ? 'Editar Técnico' :
          'Visualizar Técnico'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedTecnico}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Tecnicos;

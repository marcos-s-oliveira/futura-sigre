import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUsuario, setSelectedUsuario] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Nome', field: 'nome' },
    { label: 'Email', field: 'email' },
    { label: 'Papel', field: 'papel' },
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
    { name: 'nome', label: 'Nome', type: 'text', required: true, placeholder: 'Nome completo' },
    { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'email@exemplo.com' },
    { name: 'senha', label: 'Senha', type: 'password', required: modalMode === 'create', placeholder: 'Digite a senha' },
    { 
      name: 'papel', 
      label: 'Papel', 
      type: 'select', 
      required: true,
      options: [
        { value: 'ADMIN', label: 'Administrador' },
        { value: 'USER', label: 'Usuário' },
        { value: 'TECNICO', label: 'Técnico' }
      ]
    },
    { name: 'ativo', label: 'Ativo', type: 'checkbox' },
  ];

  const fetchUsuarios = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getUsuarios();
      setUsuarios(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar usuários: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedUsuario({});
    setShowModal(true);
  };

  const handleEdit = async (usuario) => {
    try {
      const usuarioCompleto = await ApiService.getUsuario(usuario.id);
      setModalMode('edit');
      setSelectedUsuario(usuarioCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do usuário: ' + err.message);
    }
  };

  const handleView = (usuario) => {
    setModalMode('view');
    setSelectedUsuario(usuario);
    setShowModal(true);
  };

  const handleDelete = async (usuario) => {
    if (window.confirm(`Tem certeza que deseja excluir o usuário ${usuario.nome}?`)) {
      try {
        await ApiService.deleteUsuario(usuario.id);
        setSuccess('Usuário excluído com sucesso!');
        fetchUsuarios();
      } catch (err) {
        setError('Erro ao excluir usuário: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await ApiService.createUsuario(formData);
        setSuccess('Usuário criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateUsuario(selectedUsuario.id, formData);
        setSuccess('Usuário atualizado com sucesso!');
      }
      setShowModal(false);
      fetchUsuarios();
    } catch (err) {
      setError('Erro ao salvar usuário: ' + err.message);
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
            title="Usuários"
            data={usuarios}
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
          modalMode === 'create' ? 'Novo Usuário' :
          modalMode === 'edit' ? 'Editar Usuário' :
          'Visualizar Usuário'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedUsuario}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Usuarios;

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Equipamentos = () => {
  const [equipamentos, setEquipamentos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedEquipamento, setSelectedEquipamento] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Nome', field: 'nome' },
    { 
      label: 'Categoria', 
      field: 'categoriaId',
      render: (value, row) => row.categoria?.nome || '-'
    },
    { label: 'Modelo', field: 'modelo' },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'disponivel': 'success',
          'locado': 'warning',
          'manutencao': 'danger',
          'inativo': 'secondary'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value?.toUpperCase()}
          </span>
        );
      }
    },
    { 
      label: 'Valor Diária', 
      field: 'valorDiaria',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : '-'
    },
  ];

  const fields = [
    { name: 'nome', label: 'Nome', type: 'text', required: true, placeholder: 'Nome do equipamento' },
    { name: 'modelo', label: 'Modelo', type: 'text', placeholder: 'Modelo do equipamento' },
    { name: 'numeroSerie', label: 'Número de Série', type: 'text', placeholder: 'Número de série único' },
    { 
      name: 'categoriaId', 
      label: 'Categoria', 
      type: 'select', 
      required: true,
      options: categorias.map(cat => ({ value: cat.id, label: cat.nome }))
    },
    { name: 'valorDiaria', label: 'Valor Diária (R$)', type: 'number', step: '0.01', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select',
      options: [
        { value: 'disponivel', label: 'Disponível' },
        { value: 'locado', label: 'Locado' },
        { value: 'manutencao', label: 'Manutenção' },
        { value: 'inativo', label: 'Inativo' }
      ]
    },
    { name: 'descricao', label: 'Descrição', type: 'textarea', placeholder: 'Descrição detalhada' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [equipamentosData, categoriasData] = await Promise.all([
        ApiService.getEquipamentos(),
        ApiService.getCategoriasEquipamentos()
      ]);
      setEquipamentos(equipamentosData);
      setCategorias(categoriasData);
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
    setSelectedEquipamento({ status: 'disponivel' });
    setShowModal(true);
  };

  const handleEdit = async (equipamento) => {
    try {
      const equipamentoCompleto = await ApiService.getEquipamento(equipamento.id);
      setModalMode('edit');
      setSelectedEquipamento(equipamentoCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do equipamento: ' + err.message);
    }
  };

  const handleView = (equipamento) => {
    setModalMode('view');
    setSelectedEquipamento(equipamento);
    setShowModal(true);
  };

  const handleDelete = async (equipamento) => {
    if (window.confirm(`Tem certeza que deseja excluir o equipamento ${equipamento.nome}?`)) {
      try {
        await ApiService.deleteEquipamento(equipamento.id);
        setSuccess('Equipamento excluído com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir equipamento: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        nome: formData.nome,
        modelo: formData.modelo || null,
        numeroSerie: formData.numeroSerie || null,
        categoriaId: parseInt(formData.categoriaId),
        valorDiaria: parseFloat(formData.valorDiaria),
        status: formData.status || 'disponivel',
        descricao: formData.descricao || null,
        observacoes: formData.observacoes || null
      };
      
      if (modalMode === 'create') {
        await ApiService.createEquipamento(data);
        setSuccess('Equipamento criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateEquipamento(selectedEquipamento.id, data);
        setSuccess('Equipamento atualizado com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Erro ao salvar equipamento: ' + err.message);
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
            title="Equipamentos"
            data={equipamentos}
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
          modalMode === 'create' ? 'Novo Equipamento' :
          modalMode === 'edit' ? 'Editar Equipamento' :
          'Visualizar Equipamento'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedEquipamento}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Equipamentos;

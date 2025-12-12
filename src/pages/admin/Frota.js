import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const Frota = () => {
  const [frota, setFrota] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedVeiculo, setSelectedVeiculo] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { label: 'Placa', field: 'placa' },
    { label: 'Modelo', field: 'modelo' },
    { label: 'Marca', field: 'marca' },
    { label: 'Ano', field: 'ano' },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'disponivel': 'success',
          'em_uso': 'warning',
          'manutencao': 'danger'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value?.toUpperCase().replace('_', ' ')}
          </span>
        );
      }
    },
  ];

  const fields = [
    { name: 'placa', label: 'Placa', type: 'text', required: true, placeholder: 'ABC-1234' },
    { name: 'modelo', label: 'Modelo', type: 'text', required: true, placeholder: 'Ex: Sprinter' },
    { name: 'marca', label: 'Marca', type: 'text', required: true, placeholder: 'Ex: Mercedes-Benz' },
    { name: 'ano', label: 'Ano', type: 'number', placeholder: '2024' },
    { name: 'capacidade', label: 'Capacidade de Carga', type: 'text', placeholder: 'Ex: 1500kg, 10 passageiros' },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select',
      options: [
        { value: 'disponivel', label: 'Disponível' },
        { value: 'em_uso', label: 'Em Uso' },
        { value: 'manutencao', label: 'Manutenção' }
      ]
    },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchFrota = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getFrota();
      setFrota(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar frota: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFrota();
  }, []);

  const handleAdd = () => {
    setModalMode('create');
    setSelectedVeiculo({ status: 'disponivel' });
    setShowModal(true);
  };

  const handleEdit = async (veiculo) => {
    try {
      const veiculoCompleto = await ApiService.getVeiculo(veiculo.id);
      setModalMode('edit');
      setSelectedVeiculo(veiculoCompleto);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados do veículo: ' + err.message);
    }
  };

  const handleView = (veiculo) => {
    setModalMode('view');
    setSelectedVeiculo(veiculo);
    setShowModal(true);
  };

  const handleDelete = async (veiculo) => {
    if (window.confirm(`Tem certeza que deseja excluir o veículo ${veiculo.placa}?`)) {
      try {
        await ApiService.deleteVeiculo(veiculo.id);
        setSuccess('Veículo excluído com sucesso!');
        fetchFrota();
      } catch (err) {
        setError('Erro ao excluir veículo: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      const data = {
        placa: formData.placa,
        modelo: formData.modelo,
        marca: formData.marca,
        ano: formData.ano ? parseInt(formData.ano) : null,
        capacidade: formData.capacidade || null,
        categoriaHabilitacaoId: formData.categoriaHabilitacaoId ? parseInt(formData.categoriaHabilitacaoId) : null,
        status: formData.status || 'disponivel',
        observacoes: formData.observacoes || null
      };
      
      if (modalMode === 'create') {
        await ApiService.createVeiculo(data);
        setSuccess('Veículo criado com sucesso!');
      } else if (modalMode === 'edit') {
        await ApiService.updateVeiculo(selectedVeiculo.id, data);
        setSuccess('Veículo atualizado com sucesso!');
      }
      setShowModal(false);
      fetchFrota();
    } catch (err) {
      setError('Erro ao salvar veículo: ' + err.message);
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
            title="Frota de Veículos"
            data={frota}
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
          modalMode === 'create' ? 'Novo Veículo' :
          modalMode === 'edit' ? 'Editar Veículo' :
          'Visualizar Veículo'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedVeiculo}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default Frota;

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from '@themesberg/react-bootstrap';
import DataTable from '../../components/DataTable';
import DataModal from '../../components/DataModal';
import ApiService from '../../services/api';

const FolhaPagamento = () => {
  const [folhas, setFolhas] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedFolha, setSelectedFolha] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { label: 'ID', field: 'id' },
    { 
      label: 'Técnico/Funcionário', 
      field: 'tecnicoId',
      render: (value, row) => row.tecnico?.nome || '-'
    },
    { 
      label: 'Referência', 
      field: 'referencia',
      render: (value) => value || '-'
    },
    { 
      label: 'Salário Base', 
      field: 'salarioBase',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : '-'
    },
    { 
      label: 'Proventos', 
      field: 'horasExtras',
      render: (value, row) => {
        const total = (parseFloat(row.horasExtras || 0) + 
                      parseFloat(row.adicionalNoturno || 0) + 
                      parseFloat(row.bonificacoes || 0));
        return `R$ ${total.toFixed(2)}`;
      }
    },
    { 
      label: 'Descontos', 
      field: 'descontos',
      render: (value, row) => {
        const total = (parseFloat(row.descontos || 0) + 
                      parseFloat(row.inss || 0));
        return `R$ ${total.toFixed(2)}`;
      }
    },
    { 
      label: 'Líquido', 
      field: 'valorLiquido',
      render: (value) => value ? `R$ ${parseFloat(value).toFixed(2)}` : 'R$ 0,00'
    },
    { 
      label: 'Status', 
      field: 'status',
      render: (value) => {
        const statusColors = {
          'aberta': 'warning',
          'fechada': 'info',
          'paga': 'success',
          'cancelada': 'danger'
        };
        return (
          <span className={`badge bg-${statusColors[value] || 'secondary'}`}>
            {value?.toUpperCase() || 'ABERTA'}
          </span>
        );
      }
    },
  ];

  const fields = [
    { 
      name: 'tecnicoId', 
      label: 'Técnico', 
      type: 'select',
      required: true,
      options: tecnicos.filter(t => t.ativo !== false).map(t => ({ value: t.id, label: t.nome }))
    },
    { name: 'mesReferencia', label: 'Mês de Referência', type: 'number', required: true, placeholder: '1-12', min: 1, max: 12 },
    { name: 'anoReferencia', label: 'Ano de Referência', type: 'number', required: true, placeholder: '2025' },
    { name: 'salarioBase', label: 'Salário Base (R$)', type: 'number', step: '0.01', required: true, min: 0 },
    { name: 'horasExtras', label: 'Horas Extras (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'adicionalNoturno', label: 'Adicional Noturno (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'bonificacoes', label: 'Bonificações (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'inss', label: 'INSS (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'fgts', label: 'FGTS (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'outrosDescontos', label: 'Outros Descontos (R$)', type: 'number', step: '0.01', min: 0 },
    { name: 'dataPagamento', label: 'Data de Fechamento', type: 'date' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', placeholder: 'Observações adicionais' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [folhasData, tecnicosData] = await Promise.all([
        ApiService.getFolhasPagamento(),
        ApiService.getTecnicos()
      ]);
      
      // Transformar dados: cada folha pode ter múltiplos itens, vamos exibir cada item como uma linha
      const itensFlat = [];
      folhasData.forEach(folha => {
        if (folha.itens && folha.itens.length > 0) {
          folha.itens.forEach(item => {
            itensFlat.push({
              ...item,
              folhaId: folha.id,
              referencia: folha.referencia,
              dataFechamento: folha.dataFechamento,
              status: folha.status,
              observacoesFolha: folha.observacoes
            });
          });
        }
      });
      
      setFolhas(itensFlat);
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
    const now = new Date();
    setSelectedFolha({ 
      status: 'PENDENTE',
      mesReferencia: now.getMonth() + 1,
      anoReferencia: now.getFullYear()
    });
    setShowModal(true);
  };

  const handleEdit = async (folha) => {
    try {
      const folhaCompleta = await ApiService.getFolhaPagamento(folha.folhaId || folha.id);
      setModalMode('edit');
      setSelectedFolha(folhaCompleta);
      setShowModal(true);
    } catch (err) {
      setError('Erro ao carregar dados da folha de pagamento: ' + err.message);
    }
  };

  const handleView = (folha) => {
    setModalMode('view');
    setSelectedFolha(folha);
    setShowModal(true);
  };

  const handleDelete = async (item) => {
    const identificacao = item.tecnico?.nome || 'este registro';
    const referencia = item.referencia || '';
    if (window.confirm(`Tem certeza que deseja excluir a folha de pagamento de ${identificacao} (${referencia})?`)) {
      try {
        // Deletar a folha inteira, não apenas o item
        await ApiService.deleteFolhaPagamento(item.folhaId);
        setSuccess('Folha de pagamento excluída com sucesso!');
        fetchData();
      } catch (err) {
        setError('Erro ao excluir folha de pagamento: ' + err.message);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      
      // Validar técnico
      if (!formData.tecnicoId) {
        setError('Selecione um técnico');
        setSubmitting(false);
        return;
      }
      
      // Calcular totais do item
      const salarioBase = parseFloat(formData.salarioBase || 0);
      const horasExtras = parseFloat(formData.horasExtras || 0);
      const adicionalNoturno = parseFloat(formData.adicionalNoturno || 0);
      const bonificacoes = parseFloat(formData.bonificacoes || 0);
      
      const inss = parseFloat(formData.inss || 0);
      const fgts = parseFloat(formData.fgts || 0);
      const descontos = parseFloat(formData.outrosDescontos || 0);
      
      const valorLiquido = salarioBase + horasExtras + adicionalNoturno + bonificacoes - descontos - inss;
      
      // Preparar item da folha
      const item = {
        tecnicoId: parseInt(formData.tecnicoId),
        salarioBase,
        horasExtras,
        adicionalNoturno,
        bonificacoes,
        descontos,
        inss,
        fgts,
        valorLiquido: Math.max(0, valorLiquido),
        observacoes: formData.observacoes || null
      };
      
      // Preparar dados da folha no formato esperado pelo backend
      const mes = String(formData.mesReferencia).padStart(2, '0');
      const ano = formData.anoReferencia;
      const referencia = `${mes}/${ano}`;
      
      const dataFolha = {
        referencia,
        dataFechamento: formData.dataPagamento ? new Date(formData.dataPagamento).toISOString() : new Date().toISOString(),
        observacoes: formData.observacoes || null,
        itens: [item]  // Array com um único item
      };
      
      if (modalMode === 'create') {
        await ApiService.createFolhaPagamento(dataFolha);
        setSuccess('Folha de pagamento criada com sucesso!');
      } else if (modalMode === 'edit') {
        // Para edição, usamos a estrutura original se existir endpoint específico
        await ApiService.updateFolhaPagamento(selectedFolha.id, dataFolha);
        setSuccess('Folha de pagamento atualizada com sucesso!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error('Erro detalhado:', err);
      setError('Erro ao salvar folha de pagamento: ' + (err.response?.data?.error || err.message));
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
            title="Folha de Pagamento"
            data={folhas}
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
          modalMode === 'create' ? 'Nova Folha de Pagamento' :
          modalMode === 'edit' ? 'Editar Folha de Pagamento' :
          'Visualizar Folha de Pagamento'
        }
        onHide={() => setShowModal(false)}
        onSubmit={handleSubmit}
        fields={fields}
        data={selectedFolha}
        loading={submitting}
        mode={modalMode}
      />
    </Container>
  );
};

export default FolhaPagamento;

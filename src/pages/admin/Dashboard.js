import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, ProgressBar } from '@themesberg/react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserTie, faUserFriends, faTools, faTruck, faClipboardList, faCalendarCheck, faMoneyBillWave, faFileInvoice, faExclamationTriangle, faDollarSign, faChartLine } from '@fortawesome/free-solid-svg-icons';
import { Line, Doughnut, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import ApiService from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    usuarios: 0,
    tecnicos: 0,
    tecnicosAtivos: 0,
    clientes: 0,
    clientesAtivos: 0,
    equipamentos: 0,
    equipamentosDisponiveis: 0,
    equipamentosLocados: 0,
    equipamentosManutencao: 0,
    frota: 0,
    frotaDisponivel: 0,
    ordensServico: 0,
    osConfirmadas: 0,
    osAndamento: 0,
    osConcluidas: 0,
    agendamentos: 0,
    orcamentos: 0,
    faturas: 0,
    faturasVencidas: 0,
    contasPagar: 0,
    contasVencidas: 0,
    fornecedores: 0,
    totalReceitas: 0,
    totalDespesas: 0
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [
          usuarios, tecnicos, clientes, equipamentos, frota, 
          ordensServico, agenda, orcamentos, faturas, contasPagar, fornecedores
        ] = await Promise.all([
          ApiService.getUsuarios().catch(() => []),
          ApiService.getTecnicos().catch(() => []),
          ApiService.getClientes().catch(() => []),
          ApiService.getEquipamentos().catch(() => []),
          ApiService.getFrota().catch(() => []),
          ApiService.getOrdensServico().catch(() => []),
          ApiService.getAgenda().catch(() => []),
          ApiService.getOrcamentos().catch(() => []),
          ApiService.getFaturas().catch(() => []),
          ApiService.getContasPagar().catch(() => []),
          ApiService.getFornecedores().catch(() => [])
        ]);

        // Calcular estatísticas
        const tecnicosAtivos = tecnicos.filter(t => t.ativo !== false).length;
        const clientesAtivos = clientes.filter(c => c.ativo !== false).length;
        
        const equipamentosDisponiveis = equipamentos.filter(e => e.status === 'disponivel').length;
        const equipamentosLocados = equipamentos.filter(e => e.status === 'locado').length;
        const equipamentosManutencao = equipamentos.filter(e => e.status === 'manutencao').length;
        
        const frotaDisponivel = frota.filter(f => f.status === 'disponivel').length;
        
        const osConfirmadas = ordensServico.filter(os => os.status === 'confirmada').length;
        const osAndamento = ordensServico.filter(os => os.status === 'em_andamento').length;
        const osConcluidas = ordensServico.filter(os => os.status === 'concluida').length;

        const faturasVencidas = faturas.filter(f => {
          const vencimento = new Date(f.dataVencimento);
          return vencimento < new Date() && f.status !== 'paga';
        }).length;

        const contasVencidas = contasPagar.filter(c => {
          const vencimento = new Date(c.dataVencimento);
          return vencimento < new Date() && c.status !== 'paga';
        }).length;

        const totalReceitas = faturas
          .filter(f => f.status === 'paga')
          .reduce((acc, f) => acc + parseFloat(f.valorPago || f.valor || 0), 0);

        const totalDespesas = contasPagar
          .filter(c => c.status === 'paga')
          .reduce((acc, c) => acc + parseFloat(c.valorPago || c.valor || 0), 0);

        setStats({
          usuarios: usuarios.length,
          tecnicos: tecnicos.length,
          tecnicosAtivos,
          clientes: clientes.length,
          clientesAtivos,
          equipamentos: equipamentos.length,
          equipamentosDisponiveis,
          equipamentosLocados,
          equipamentosManutencao,
          frota: frota.length,
          frotaDisponivel,
          ordensServico: ordensServico.length,
          osConfirmadas,
          osAndamento,
          osConcluidas,
          agendamentos: agenda.length,
          orcamentos: orcamentos.length,
          faturas: faturas.length,
          faturasVencidas,
          contasPagar: contasPagar.length,
          contasVencidas,
          fornecedores: fornecedores.length,
          totalReceitas,
          totalDespesas
        });

        // Preparar dados dos gráficos
        prepareChartData(equipamentos, ordensServico, faturas, contasPagar);
      } catch (err) {
        console.error('Erro ao carregar estatísticas:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const prepareChartData = (equipamentos, ordensServico, faturas, contasPagar) => {
    // Gráfico de status de equipamentos
    const equipamentosStatus = {
      labels: ['Disponível', 'Locado', 'Manutenção', 'Inativo'],
      datasets: [{
        data: [
          equipamentos.filter(e => e.status === 'disponivel').length,
          equipamentos.filter(e => e.status === 'locado').length,
          equipamentos.filter(e => e.status === 'manutencao').length,
          equipamentos.filter(e => e.status === 'inativo').length
        ],
        backgroundColor: ['#28a745', '#ffc107', '#dc3545', '#6c757d']
      }]
    };

    // Gráfico de status de OS
    const osStatus = {
      labels: ['Confirmadas', 'Em Andamento', 'Concluídas', 'Canceladas'],
      datasets: [{
        data: [
          ordensServico.filter(os => os.status === 'confirmada').length,
          ordensServico.filter(os => os.status === 'em_andamento').length,
          ordensServico.filter(os => os.status === 'concluida').length,
          ordensServico.filter(os => os.status === 'cancelada').length
        ],
        backgroundColor: ['#007bff', '#ffc107', '#28a745', '#dc3545']
      }]
    };

    // Gráfico de receitas vs despesas (últimos 6 meses)
    const hoje = new Date();
    const meses = [];
    const receitasPorMes = [];
    const despesasPorMes = [];

    for (let i = 5; i >= 0; i--) {
      const mes = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      meses.push(mes.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }));
      
      const receitasMes = faturas
        .filter(f => {
          if (!f.dataPagamento) return false;
          const data = new Date(f.dataPagamento);
          return data.getMonth() === mes.getMonth() && data.getFullYear() === mes.getFullYear();
        })
        .reduce((acc, f) => acc + parseFloat(f.valorPago || f.valor || 0), 0);
      
      const despesasMes = contasPagar
        .filter(c => {
          if (!c.dataPagamento) return false;
          const data = new Date(c.dataPagamento);
          return data.getMonth() === mes.getMonth() && data.getFullYear() === mes.getFullYear();
        })
        .reduce((acc, c) => acc + parseFloat(c.valorPago || c.valor || 0), 0);
      
      receitasPorMes.push(receitasMes);
      despesasPorMes.push(despesasMes);
    }

    const financeiro = {
      labels: meses,
      datasets: [
        {
          label: 'Receitas',
          data: receitasPorMes,
          borderColor: '#28a745',
          backgroundColor: 'rgba(40, 167, 69, 0.1)',
          tension: 0.4
        },
        {
          label: 'Despesas',
          data: despesasPorMes,
          borderColor: '#dc3545',
          backgroundColor: 'rgba(220, 53, 69, 0.1)',
          tension: 0.4
        }
      ]
    };

    setChartData({ equipamentosStatus, osStatus, financeiro });
  };

  const StatCard = ({ title, value, icon, color, subtitle, percentage }) => (
    <Col xs={12} sm={6} xl={3} className="mb-4">
      <Card border="light" className="shadow-sm">
        <Card.Body>
          <Row className="d-block d-xl-flex align-items-center">
            <Col xl={5} className="text-xl-center d-flex align-items-center justify-content-xl-center mb-3 mb-xl-0">
              <div className={`icon icon-shape icon-md icon-${color} rounded me-4 me-sm-0`}>
                <FontAwesomeIcon icon={icon} />
              </div>
            </Col>
            <Col xs={12} xl={7} className="px-xl-0">
              <div className="d-none d-sm-block">
                <h6 className="text-gray mb-0">{title}</h6>
                <h3 className="mb-1">{loading ? '...' : value}</h3>
                {subtitle && <small className="text-gray">{subtitle}</small>}
              </div>
              <div className="d-flex d-sm-none align-items-center">
                <h6 className="mb-1 me-2">{title}:</h6>
                <h4 className="mb-0">{loading ? '...' : value}</h4>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Col>
  );

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center py-4">
        <div className="d-block mb-4 mb-md-0">
          <h4>Dashboard SIGRE</h4>
          <p className="mb-0 text-gray">Visão geral do sistema</p>
        </div>
      </div>

      {/* Cards de Resumo Financeiro */}
      <Row className="mb-4">
        <Col xs={12} md={4} className="mb-4">
          <Card border="light" className="shadow-sm bg-success text-white">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white mb-1">RECEITAS</h6>
                  <h3 className="text-white mb-0">
                    {loading ? '...' : `R$ ${stats.totalReceitas.toFixed(2)}`}
                  </h3>
                  <small>{stats.faturas} faturas</small>
                </div>
                <div className="icon icon-shape icon-lg bg-white text-success rounded">
                  <FontAwesomeIcon icon={faChartLine} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4} className="mb-4">
          <Card border="light" className="shadow-sm bg-danger text-white">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white mb-1">DESPESAS</h6>
                  <h3 className="text-white mb-0">
                    {loading ? '...' : `R$ ${stats.totalDespesas.toFixed(2)}`}
                  </h3>
                  <small>{stats.contasPagar} contas</small>
                </div>
                <div className="icon icon-shape icon-lg bg-white text-danger rounded">
                  <FontAwesomeIcon icon={faMoneyBillWave} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4} className="mb-4">
          <Card border="light" className="shadow-sm bg-primary text-white">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="text-white mb-1">SALDO</h6>
                  <h3 className="text-white mb-0">
                    {loading ? '...' : `R$ ${(stats.totalReceitas - stats.totalDespesas).toFixed(2)}`}
                  </h3>
                  <small>Lucro líquido</small>
                </div>
                <div className="icon icon-shape icon-lg bg-white text-primary rounded">
                  <FontAwesomeIcon icon={faDollarSign} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Cards de Estatísticas */}
      <Row>
        <StatCard
          title="Ordens de Serviço"
          value={stats.ordensServico}
          subtitle={`${stats.osAndamento} em andamento`}
          icon={faClipboardList}
          color="primary"
        />
        <StatCard
          title="Equipamentos"
          value={stats.equipamentos}
          subtitle={`${stats.equipamentosDisponiveis} disponíveis`}
          icon={faTools}
          color="success"
        />
        <StatCard
          title="Clientes"
          value={stats.clientes}
          subtitle={`${stats.clientesAtivos} ativos`}
          icon={faUserFriends}
          color="info"
        />
        <StatCard
          title="Técnicos"
          value={stats.tecnicos}
          subtitle={`${stats.tecnicosAtivos} ativos`}
          icon={faUserTie}
          color="secondary"
        />
        <StatCard
          title="Frota"
          value={stats.frota}
          subtitle={`${stats.frotaDisponivel} disponíveis`}
          icon={faTruck}
          color="warning"
        />
        <StatCard
          title="Agendamentos"
          value={stats.agendamentos}
          icon={faCalendarCheck}
          color="tertiary"
        />
        <StatCard
          title="Orçamentos"
          value={stats.orcamentos}
          icon={faFileInvoice}
          color="info"
        />
        <StatCard
          title="Fornecedores"
          value={stats.fornecedores}
          icon={faUserFriends}
          color="secondary"
        />
      </Row>

      {/* Alertas */}
      {(stats.faturasVencidas > 0 || stats.contasVencidas > 0 || stats.equipamentosManutencao > 0) && (
        <Row className="mt-4 mb-4">
          <Col xs={12}>
            <Card border="light" className="shadow-sm border-warning">
              <Card.Header className="bg-warning text-dark">
                <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                Alertas Importantes
              </Card.Header>
              <Card.Body>
                <Row>
                  {stats.faturasVencidas > 0 && (
                    <Col md={4} className="mb-3 mb-md-0">
                      <div className="d-flex align-items-center">
                        <FontAwesomeIcon icon={faFileInvoice} className="text-danger me-2" size="2x" />
                        <div>
                          <h5 className="mb-0">{stats.faturasVencidas}</h5>
                          <small className="text-danger">Faturas vencidas</small>
                        </div>
                      </div>
                    </Col>
                  )}
                  {stats.contasVencidas > 0 && (
                    <Col md={4} className="mb-3 mb-md-0">
                      <div className="d-flex align-items-center">
                        <FontAwesomeIcon icon={faMoneyBillWave} className="text-danger me-2" size="2x" />
                        <div>
                          <h5 className="mb-0">{stats.contasVencidas}</h5>
                          <small className="text-danger">Contas vencidas</small>
                        </div>
                      </div>
                    </Col>
                  )}
                  {stats.equipamentosManutencao > 0 && (
                    <Col md={4}>
                      <div className="d-flex align-items-center">
                        <FontAwesomeIcon icon={faTools} className="text-warning me-2" size="2x" />
                        <div>
                          <h5 className="mb-0">{stats.equipamentosManutencao}</h5>
                          <small className="text-warning">Equipamentos em manutenção</small>
                        </div>
                      </div>
                    </Col>
                  )}
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Gráficos */}
      {chartData && (
        <>
          <Row className="mt-4">
            <Col xs={12} lg={6} className="mb-4">
              <Card border="light" className="shadow-sm">
                <Card.Header>
                  <h5 className="mb-0">Receitas vs Despesas (Últimos 6 Meses)</h5>
                </Card.Header>
                <Card.Body>
                  <Line 
                    data={chartData.financeiro} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: true,
                      plugins: {
                        legend: { position: 'top' }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: (value) => `R$ ${value.toFixed(0)}`
                          }
                        }
                      }
                    }}
                  />
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={6} className="mb-4">
              <Card border="light" className="shadow-sm">
                <Card.Header>
                  <h5 className="mb-0">Status das Ordens de Serviço</h5>
                </Card.Header>
                <Card.Body>
                  <Doughnut 
                    data={chartData.osStatus}
                    options={{
                      responsive: true,
                      maintainAspectRatio: true,
                      plugins: {
                        legend: { position: 'right' }
                      }
                    }}
                  />
                </Card.Body>
              </Card>
            </Col>
          </Row>
          <Row>
            <Col xs={12} lg={6} className="mb-4">
              <Card border="light" className="shadow-sm">
                <Card.Header>
                  <h5 className="mb-0">Status dos Equipamentos</h5>
                </Card.Header>
                <Card.Body>
                  <Pie 
                    data={chartData.equipamentosStatus}
                    options={{
                      responsive: true,
                      maintainAspectRatio: true,
                      plugins: {
                        legend: { position: 'right' }
                      }
                    }}
                  />
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={6} className="mb-4">
              <Card border="light" className="shadow-sm">
                <Card.Header>
                  <h5 className="mb-0">Resumo Operacional</h5>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Equipamentos Disponíveis</span>
                      <span className="fw-bold">{stats.equipamentosDisponiveis} / {stats.equipamentos}</span>
                    </div>
                    <ProgressBar 
                      now={(stats.equipamentosDisponiveis / stats.equipamentos) * 100} 
                      variant="success"
                    />
                  </div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Equipamentos Locados</span>
                      <span className="fw-bold">{stats.equipamentosLocados} / {stats.equipamentos}</span>
                    </div>
                    <ProgressBar 
                      now={(stats.equipamentosLocados / stats.equipamentos) * 100} 
                      variant="warning"
                    />
                  </div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Técnicos Ativos</span>
                      <span className="fw-bold">{stats.tecnicosAtivos} / {stats.tecnicos}</span>
                    </div>
                    <ProgressBar 
                      now={(stats.tecnicosAtivos / stats.tecnicos) * 100} 
                      variant="info"
                    />
                  </div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Frota Disponível</span>
                      <span className="fw-bold">{stats.frotaDisponivel} / {stats.frota}</span>
                    </div>
                    <ProgressBar 
                      now={(stats.frotaDisponivel / stats.frota) * 100} 
                      variant="primary"
                    />
                  </div>
                  <div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>OS Concluídas</span>
                      <span className="fw-bold">{stats.osConcluidas} / {stats.ordensServico}</span>
                    </div>
                    <ProgressBar 
                      now={(stats.osConcluidas / stats.ordensServico) * 100} 
                      variant="success"
                    />
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
};

export default AdminDashboard;

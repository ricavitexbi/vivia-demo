import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ScatterChart, Scatter } from 'recharts';
import { Search, Send, MessageSquare, Brain, TrendingUp, Users, Mail, Phone, MapPin, Building, Calendar, DollarSign, Package, ShoppingCart, AlertCircle, CheckCircle, Clock, Target, Zap, Award, Star, ChevronRight, Bot, User, ArrowRight, RefreshCw, Download, Filter, Settings, Activity, Database, Info, Globe, FileText, CreditCard } from 'lucide-react';

// Base de dados mock - Clientes existentes
const clientesExistentes = {
  "12.345.678/0001-90": {
    nome: "Móveis Silva Ltda",
    cidade: "Novo Hamburgo",
    estado: "RS",
    porte: "Médio",
    segmento: "Móveis e Decoração",
    funcionarios: 150,
    faturamentoAnual: 8500000,
    ticketMedio: 15420,
    totalCompras: 189650,
    frequencia: 12,
    ultimaCompra: "2025-07-15",
    cluster: "VIP",
    score: 95,
    produtos: ["Cadeiras Executive", "Mesas Reunião", "Armários"],
    tempoCliente: "3 anos",
    status: "Ativo",
    inadimplencia: false
  },
  "23.456.789/0001-80": {
    nome: "Design Corporativo S/A",
    cidade: "Porto Alegre",
    estado: "RS",
    porte: "Pequeno",
    segmento: "Arquitetura e Design",
    funcionarios: 45,
    faturamentoAnual: 2200000,
    ticketMedio: 8750,
    totalCompras: 52500,
    frequencia: 6,
    ultimaCompra: "2025-07-28",
    cluster: "Premium",
    score: 78,
    produtos: ["Estações de Trabalho", "Divisórias"],
    tempoCliente: "1 ano e 6 meses",
    status: "Ativo",
    inadimplencia: false
  }
};

// Mock de API da Receita Federal + Serasa + Bureau de Crédito
const mockBuscarDadosCNPJ = (cnpj) => {
  // CNPJs conhecidos no sistema
  if (clientesExistentes[cnpj]) {
    return {
      existe: true,
      dados: clientesExistentes[cnpj]
    };
  }

  // CNPJs novos - simular busca na Receita Federal
  const novosCNPJs = {
    "98.765.432/0001-10": {
      nome: "Tech Innovations Brasil Ltda",
      cidade: "São Paulo",
      estado: "SP",
      porte: "Grande",
      segmento: "Tecnologia",
      funcionarios: 450,
      faturamentoAnual: 25000000,
      abertura: "2018-03-15",
      situacao: "Ativa",
      capitalSocial: 5000000,
      atividadePrincipal: "Desenvolvimento de Software",
      scoreSerasa: 850,
      restricoes: false,
      potencialCompra: "Alto"
    },
    "87.654.321/0001-20": {
      nome: "Startup Digital Solutions ME",
      cidade: "Florianópolis",
      estado: "SC",
      porte: "Micro",
      segmento: "Startup",
      funcionarios: 12,
      faturamentoAnual: 480000,
      abertura: "2023-08-10",
      situacao: "Ativa",
      capitalSocial: 50000,
      atividadePrincipal: "Consultoria em TI",
      scoreSerasa: 620,
      restricoes: false,
      potencialCompra: "Médio"
    }
  };

  if (novosCNPJs[cnpj]) {
    return {
      existe: false,
      dados: novosCNPJs[cnpj]
    };
  }

  // CNPJ não encontrado
  return null;
};

const produtosSugestoes = {
  "VIP": ["Linha Premium Executive", "Coleção Exclusive Design", "Móveis Sob Medida", "Consultoria de Ambientes"],
  "Premium": ["Linha Comfort Plus", "Coleção Smart Office", "Pacotes Corporativos", "Garantia Estendida"],
  "Regular": ["Linha Essencial", "Promoções do Mês", "Kits Econômicos", "Financiamento Facilitado"],
  "Novo": ["Kit Primeira Compra", "Tour Virtual", "Catálogo Digital", "Desconto Novo Cliente"]
};

const templatesMensagens = {
  reativacao: "Olá {nome}! 👋 Sentimos sua falta! Preparamos condições especiais para você voltar a comprar conosco. Que tal conhecer nossa nova linha {produto}? 🎯",
  vip: "Prezado(a) {nome}, como cliente VIP, você tem acesso exclusivo à nossa nova coleção {produto}. Agende uma visita personalizada! ⭐",
  promocao: "Oi {nome}! 🎉 Baseado no seu histórico de compras em {categoria}, selecionamos ofertas imperdíveis para você! Confira: {link}",
  aniversario: "Parabéns {nome}! 🎂 No mês do seu aniversário, preparamos um presente especial: 20% OFF em toda a loja! Use o código: NIVER20",
  abandonoCarrinho: "Oi {nome}, você esqueceu alguns itens incríveis no seu carrinho! Complete sua compra agora e ganhe frete grátis! 🚚",
  novidade: "Novidade quentinha para você, {nome}! 🔥 Acabou de chegar: {produto}. Seja um dos primeiros a conhecer!"
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('segmentation');
  const [cnpjInput, setCnpjInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [sentimentResult, setSentimentResult] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('vip');
  const [customMessage, setCustomMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, type: 'bot', text: 'Olá! 💜 Eu sou a Viv.IA, sua assistente virtual inteligente da Vitex. Posso ajudar você com análises de clientes, insights de mercado e estratégias personalizadas. Como posso ser útil hoje?' }
  ]);
  const [currentChatInput, setCurrentChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Tab Navigation Component
  const TabButton = ({ id, label, icon, active, onClick, badge }) => (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all relative ${
        active 
          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
          : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span>{label}</span>
      {badge && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );

  // Segmentation Tab - Reformulada
  const SegmentationTab = () => {
    const handleCNPJSearch = () => {
      if (!cnpjInput) {
        alert('Por favor, insira um CNPJ');
        return;
      }

      setIsSearching(true);
      setSearchResult(null);

      // Simular busca
      setTimeout(() => {
        const resultado = mockBuscarDadosCNPJ(cnpjInput);

        if (!resultado) {
          setSearchResult({
            encontrado: false,
            erro: true,
            mensagem: "CNPJ não encontrado em nenhuma base de dados"
          });
        } else if (resultado.existe) {
          // Cliente existente - mostrar dados completos
          setSearchResult({
            encontrado: true,
            clienteExistente: true,
            dados: resultado.dados,
            analise: {
              cluster: resultado.dados.cluster,
              score: resultado.dados.score,
              recomendacoes: [
                `Cliente ${resultado.dados.cluster} há ${resultado.dados.tempoCliente}`,
                `Ticket médio de R$ ${resultado.dados.ticketMedio.toLocaleString()}`,
                `Compra com frequência de ${resultado.dados.frequencia}x ao ano`,
                `Última compra: ${resultado.dados.ultimaCompra}`
              ]
            }
          });
        } else {
          // Cliente novo - classificar
          const dados = resultado.dados;
          
          // Algoritmo de classificação baseado em múltiplos fatores
          let cluster = 'Novo';
          let score = 50;
          let potencial = 'Médio';
          
          if (dados.funcionarios > 200 && dados.faturamentoAnual > 10000000 && dados.scoreSerasa > 700) {
            cluster = 'VIP';
            score = 85 + Math.random() * 15;
            potencial = 'Alto';
          } else if (dados.funcionarios > 50 && dados.faturamentoAnual > 2000000 && dados.scoreSerasa > 600) {
            cluster = 'Premium';
            score = 70 + Math.random() * 15;
            potencial = 'Médio-Alto';
          } else if (dados.funcionarios > 20 && dados.scoreSerasa > 500) {
            cluster = 'Regular';
            score = 55 + Math.random() * 15;
            potencial = 'Médio';
          } else {
            cluster = 'Novo';
            score = 40 + Math.random() * 15;
            potencial = 'Baixo-Médio';
          }

          setSearchResult({
            encontrado: true,
            clienteExistente: false,
            dados: dados,
            analise: {
              cluster: cluster,
              score: Math.round(score),
              potencial: potencial,
              recomendacoes: [
                `Empresa ${potencial === 'Alto' ? 'com grande' : 'com'} potencial de compra`,
                `Score Serasa: ${dados.scoreSerasa}/1000`,
                `Porte ${dados.porte} com ${dados.funcionarios} funcionários`,
                `Faturamento anual: R$ ${dados.faturamentoAnual.toLocaleString()}`,
                `Recomendação: ${cluster === 'VIP' ? 'Abordagem consultiva personalizada' : cluster === 'Premium' ? 'Apresentar portfólio completo' : 'Oferecer condições de entrada'}`
              ],
              predicoes: {
                ticketMedio: cluster === 'VIP' ? 15000 : cluster === 'Premium' ? 8000 : cluster === 'Regular' ? 4000 : 2000,
                frequenciaAnual: cluster === 'VIP' ? 12 : cluster === 'Premium' ? 6 : cluster === 'Regular' ? 3 : 2,
                ltv: cluster === 'VIP' ? 180000 : cluster === 'Premium' ? 48000 : cluster === 'Regular' ? 12000 : 4000
              }
            }
          });
        }

        setIsSearching(false);
      }, 2500);
    };

    const radarData = searchResult && !searchResult.erro ? [
      { subject: 'Potencial', A: searchResult.analise.score || 0, fullMark: 100 },
      { subject: 'Porte', A: searchResult.dados.funcionarios > 100 ? 90 : searchResult.dados.funcionarios > 50 ? 60 : 30, fullMark: 100 },
      { subject: 'Localização', A: ['SP', 'RJ', 'RS', 'SC'].includes(searchResult.dados.estado) ? 85 : 60, fullMark: 100 },
      { subject: 'Score Crédito', A: searchResult.dados.scoreSerasa ? (searchResult.dados.scoreSerasa / 10) : 70, fullMark: 100 },
      { subject: 'Timing', A: 85, fullMark: 100 },
      { subject: 'Fit Produto', A: searchResult.analise.score - 10, fullMark: 100 },
    ] : [];

    return (
      <div className="space-y-6">
        {/* Card de Busca */}
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">🔍 Central de Inteligência de Clientes</h3>
              <p className="text-slate-400">Busque por CNPJ para consultar clientes existentes ou classificar novos automaticamente</p>
            </div>
            <Database className="w-8 h-8 text-purple-400" />
          </div>

          {/* CNPJs de Teste */}
          <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <Info className="w-5 h-5 text-blue-400 mt-0.5" />
              <div className="flex-1">
                <div className="text-sm font-medium text-blue-300 mb-2">CNPJs de Teste para Demonstração:</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-700/50 rounded p-2">
                    <div className="font-mono text-blue-400 mb-1">12.345.678/0001-90</div>
                    <div className="text-slate-400">Cliente VIP existente (Móveis Silva)</div>
                  </div>
                  <div className="bg-slate-700/50 rounded p-2">
                    <div className="font-mono text-blue-400 mb-1">23.456.789/0001-80</div>
                    <div className="text-slate-400">Cliente Premium existente (Design Corp)</div>
                  </div>
                  <div className="bg-slate-700/50 rounded p-2">
                    <div className="font-mono text-green-400 mb-1">98.765.432/0001-10</div>
                    <div className="text-slate-400">Empresa nova - Grande porte (Tech Innovations)</div>
                  </div>
                  <div className="bg-slate-700/50 rounded p-2">
                    <div className="font-mono text-green-400 mb-1">87.654.321/0001-20</div>
                    <div className="text-slate-400">Empresa nova - Startup (Digital Solutions)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Campo de Busca */}
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={cnpjInput}
                onChange={(e) => setCnpjInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCNPJSearch()}
                className="w-full px-4 py-3 pl-12 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-mono"
                placeholder="Digite o CNPJ (ex: 12.345.678/0001-90)"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
            </div>
            <button
              onClick={handleCNPJSearch}
              disabled={isSearching}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Buscando...</span>
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  <span>Buscar e Analisar</span>
                </>
              )}
            </button>
          </div>

          {/* Indicadores de Busca */}
          {isSearching && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center">
                <div className="flex flex-col items-center space-y-3">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <Database className="w-10 h-10 text-blue-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-slate-100 font-medium">Consultando bases de dados...</div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 max-w-2xl mx-auto">
                <div className="bg-green-900/30 border border-green-700 rounded px-3 py-1 text-center">
                  <div className="text-xs text-green-400">✓ Receita Federal</div>
                </div>
                <div className="bg-green-900/30 border border-green-700 rounded px-3 py-1 text-center">
                  <div className="text-xs text-green-400">✓ Serasa Experian</div>
                </div>
                <div className="bg-yellow-900/30 border border-yellow-700 rounded px-3 py-1 text-center animate-pulse">
                  <div className="text-xs text-yellow-400">⟳ Bureau Crédito</div>
                </div>
                <div className="bg-slate-700 rounded px-3 py-1 text-center">
                  <div className="text-xs text-slate-400">⟳ Base Interna</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resultados da Busca */}
        {searchResult && !isSearching && (
          <>
            {searchResult.erro ? (
              <div className="bg-red-900/20 border border-red-700 rounded-lg p-6">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <div className="font-medium text-red-300">CNPJ não encontrado</div>
                    <div className="text-sm text-red-400 mt-1">{searchResult.mensagem}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Coluna Principal - Dados */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Card de Status */}
                  <div className={`rounded-xl shadow-lg border ${
                    searchResult.clienteExistente 
                      ? 'bg-green-900/20 border-green-700' 
                      : 'bg-blue-900/20 border-blue-700'
                  } p-6`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {searchResult.clienteExistente ? (
                          <>
                            <CheckCircle className="w-6 h-6 text-green-400" />
                            <span className="text-lg font-bold text-green-300">Cliente Existente</span>
                          </>
                        ) : (
                          <>
                            <Star className="w-6 h-6 text-blue-400" />
                            <span className="text-lg font-bold text-blue-300">Novo Prospect Identificado</span>
                          </>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        searchResult.analise.cluster === 'VIP' ? 'bg-purple-900 text-purple-300' :
                        searchResult.analise.cluster === 'Premium' ? 'bg-blue-900 text-blue-300' :
                        searchResult.analise.cluster === 'Regular' ? 'bg-yellow-900 text-yellow-300' :
                        'bg-slate-700 text-slate-300'
                      }`}>
                        Cluster {searchResult.analise.cluster}
                      </span>
                    </div>

                    {/* Informações da Empresa */}
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <h4 className="text-xl font-bold text-slate-100 mb-3">{searchResult.dados.nome}</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-300">{searchResult.dados.cidade}, {searchResult.dados.estado}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <Building className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-300">Porte {searchResult.dados.porte}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <Users className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-300">{searchResult.dados.funcionarios} funcionários</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm">
                            <DollarSign className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-300">R$ {(searchResult.dados.faturamentoAnual || 0).toLocaleString()}/ano</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <FileText className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-300">{searchResult.dados.segmento}</span>
                          </div>
                          {searchResult.dados.scoreSerasa && (
                            <div className="flex items-center space-x-2 text-sm">
                              <CreditCard className="w-4 h-4 text-slate-400" />
                              <span className="text-slate-300">Score: {searchResult.dados.scoreSerasa}/1000</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Dados adicionais para clientes existentes */}
                      {searchResult.clienteExistente && (
                        <div className="mt-4 pt-4 border-t border-slate-700">
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                              <div className="text-2xl font-bold text-green-400">
                                R$ {searchResult.dados.ticketMedio.toLocaleString()}
                              </div>
                              <div className="text-xs text-slate-400">Ticket Médio</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-blue-400">
                                {searchResult.dados.frequencia}x
                              </div>
                              <div className="text-xs text-slate-400">Frequência/Ano</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-purple-400">
                                R$ {searchResult.dados.totalCompras.toLocaleString()}
                              </div>
                              <div className="text-xs text-slate-400">Total Histórico</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Análise e Recomendações */}
                  <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
                    <h4 className="text-lg font-bold text-slate-100 mb-4">📊 Análise e Recomendações</h4>
                    
                    <div className="space-y-3">
                      {searchResult.analise.recomendacoes.map((rec, idx) => (
                        <div key={idx} className="flex items-start space-x-3">
                          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                          <span className="text-sm text-slate-300">{rec}</span>
                        </div>
                      ))}
                    </div>

                    {!searchResult.clienteExistente && searchResult.analise.predicoes && (
                      <div className="mt-6 p-4 bg-slate-700/50 rounded-lg">
                        <div className="text-sm font-medium text-slate-300 mb-3">💰 Predições de Valor (ML):</div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <div className="text-lg font-bold text-green-400">
                              R$ {searchResult.analise.predicoes.ticketMedio.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-400">Ticket Médio Esperado</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-blue-400">
                              {searchResult.analise.predicoes.frequenciaAnual}x
                            </div>
                            <div className="text-xs text-slate-400">Frequência Anual</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-purple-400">
                              R$ {searchResult.analise.predicoes.ltv.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-400">LTV Estimado</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Coluna Lateral - Score e Radar */}
                <div className="space-y-6">
                  {/* Score Card */}
                  <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
                    <div className="text-center">
                      <div className="text-sm font-medium text-slate-400 mb-2">Score de Potencial</div>
                      <div className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        {searchResult.analise.score}%
                      </div>
                      <div className="mt-2">
                        <div className="w-full bg-slate-700 rounded-full h-3">
                          <div 
                            className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                            style={{width: `${searchResult.analise.score}%`}}
                          ></div>
                        </div>
                      </div>
                      <div className="mt-3 text-sm text-slate-400">
                        {searchResult.analise.potencial || 'Potencial Médio'}
                      </div>
                    </div>
                  </div>

                  {/* Radar Chart */}
                  <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Análise Multidimensional</h4>
                    <ResponsiveContainer width="100%" height={250}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#475569" />
                        <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#475569" />
                        <Radar name="Score" dataKey="A" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Ações Rápidas */}
                  <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
                    <h4 className="text-sm font-medium text-slate-300 mb-3">⚡ Ações Rápidas</h4>
                    <div className="space-y-2">
                      <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                        {searchResult.clienteExistente ? 'Ver Histórico Completo' : 'Adicionar ao CRM'}
                      </button>
                      <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium">
                        Gerar Proposta
                      </button>
                      <button className="w-full px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors text-sm font-medium">
                        Exportar Relatório
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  // Sentiment Analysis Tab
  const SentimentAnalysisTab = () => {
    const [analysisInProgress, setAnalysisInProgress] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState('');

    const handleSentimentAnalysis = (cnpj, nome) => {
      setSelectedCompany(nome);
      setAnalysisInProgress(true);

      setTimeout(() => {
        setSentimentResult({
          company: nome,
          cnpj: cnpj,
          sentimentScore: 0.72,
          timingScore: 88,
          recommendation: 'ABORDAR IMEDIATAMENTE',
          insights: [
            { icon: '🚀', text: 'Expansão confirmada para 3 novas unidades', type: 'positive', fonte: 'LinkedIn', confianca: 95 },
            { icon: '💰', text: 'Aumento de 45% no orçamento de mobiliário', type: 'positive', fonte: 'Portal de Compras', confianca: 88 },
            { icon: '🏆', text: 'Certificação Great Place to Work obtida', type: 'positive', fonte: 'Site Oficial', confianca: 100 },
            { icon: '📈', text: 'Crescimento de 30% no quadro de funcionários', type: 'positive', fonte: 'Glassdoor', confianca: 82 },
            { icon: '🔄', text: 'Renovação completa do escritório principal', type: 'positive', fonte: 'Instagram', confianca: 90 }
          ],
          marketTrends: [
            { month: 'Mai', sentiment: 0.4 },
            { month: 'Jun', sentiment: 0.5 },
            { month: 'Jul', sentiment: 0.65 },
            { month: 'Ago', sentiment: 0.72 }
          ],
          competitorAnalysis: {
            nossoScore: 88,
            concorrenteA: 65,
            concorrenteB: 72,
            concorrenteC: 58
          }
        });
        setAnalysisInProgress(false);
      }, 3000);
    };

    const empresasParaAnalise = [
      { cnpj: "12.345.678/0001-90", nome: "Móveis Silva Ltda", cidade: "Novo Hamburgo", score: 95 },
      { cnpj: "23.456.789/0001-80", nome: "Design Corporativo S/A", cidade: "Porto Alegre", score: 78 },
      { cnpj: "98.765.432/0001-10", nome: "Tech Innovations Brasil", cidade: "São Paulo", score: 92 }
    ];

    return (
      <div className="space-y-6">
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">🧠 VADER Sentiment Analysis</h3>
              <p className="text-slate-400">Análise de sentimento e timing com IA para identificar oportunidades</p>
            </div>
            <Activity className="w-8 h-8 text-green-400" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {empresasParaAnalise.map(empresa => (
              <button
                key={empresa.cnpj}
                onClick={() => handleSentimentAnalysis(empresa.cnpj, empresa.nome)}
                className="p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Building className="w-5 h-5 text-blue-400" />
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div className="font-medium text-slate-100 mb-1">{empresa.nome}</div>
                <div className="text-xs text-slate-400 font-mono">{empresa.cnpj}</div>
                <div className="text-xs text-slate-500 mt-2">{empresa.cidade} • Score: {empresa.score}%</div>
              </button>
            ))}
          </div>

          {analysisInProgress && (
            <div className="bg-slate-700 rounded-lg p-8 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <Brain className="w-8 h-8 text-blue-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="text-slate-100 font-medium">Analisando {selectedCompany}...</div>
                <div className="text-sm text-slate-400">Coletando dados de múltiplas fontes</div>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded">Google News</span>
                  <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded">LinkedIn</span>
                  <span className="px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded animate-pulse">Redes Sociais</span>
                  <span className="px-2 py-1 bg-slate-600 text-slate-400 rounded">Portais B2B</span>
                </div>
              </div>
            </div>
          )}

          {sentimentResult && !analysisInProgress && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-green-900/30 to-green-800/30 rounded-lg p-4 border border-green-700">
                  <div className="text-3xl font-bold text-green-400">+{sentimentResult.sentimentScore}</div>
                  <div className="text-xs text-green-300 mt-1">Sentiment Score</div>
                </div>
                <div className="bg-gradient-to-br from-red-900/30 to-red-800/30 rounded-lg p-4 border border-red-700">
                  <div className="text-3xl font-bold text-red-400">{sentimentResult.timingScore}%</div>
                  <div className="text-xs text-red-300 mt-1">Timing Score</div>
                </div>
                <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 rounded-lg p-4 border border-blue-700">
                  <div className="text-2xl font-bold text-blue-400">A+</div>
                  <div className="text-xs text-blue-300 mt-1">Oportunidade</div>
                </div>
                <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/30 rounded-lg p-4 border border-purple-700">
                  <div className="text-2xl font-bold text-purple-400">98%</div>
                  <div className="text-xs text-purple-300 mt-1">Confiabilidade</div>
                </div>
              </div>

              <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <Zap className="w-6 h-6 text-red-400" />
                  <div>
                    <div className="font-bold text-red-300">{sentimentResult.recommendation}</div>
                    <div className="text-sm text-red-400">Alta probabilidade de conversão detectada</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-slate-200 mb-3">📍 Insights em Tempo Real</h4>
                  {sentimentResult.insights.map((insight, idx) => (
                    <div key={idx} className="flex items-start space-x-3 p-3 bg-slate-700 rounded-lg">
                      <span className="text-xl">{insight.icon}</span>
                      <div className="flex-1">
                        <div className="text-sm text-slate-200">{insight.text}</div>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className="text-xs text-slate-400">Fonte: {insight.fonte}</span>
                          <div className="flex items-center space-x-1">
                            <div className="w-16 bg-slate-600 rounded-full h-1.5">
                              <div 
                                className="h-1.5 rounded-full bg-gradient-to-r from-green-500 to-green-400"
                                style={{width: `${insight.confianca}%`}}
                              ></div>
                            </div>
                            <span className="text-xs text-green-400">{insight.confianca}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className="font-medium text-slate-200 mb-3">📈 Evolução do Sentimento</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={sentimentResult.marketTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                      <XAxis dataKey="month" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          border: '1px solid #475569',
                          borderRadius: '8px'
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sentiment" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ fill: '#10B981', r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Automated Messages Tab
  const AutomatedMessagesTab = () => {
    const [selectedClient, setSelectedClient] = useState(clientesExistentes["12.345.678/0001-90"]);
    const [messageType, setMessageType] = useState('vip');
    const [generatedMessage, setGeneratedMessage] = useState('');
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');

    const generateMessage = () => {
      const template = templatesMensagens[messageType];
      const produto = produtosSugestoes[selectedClient.cluster][0];
      
      let message = template
        .replace('{nome}', selectedClient.nome.split(' ')[0])
        .replace('{produto}', produto)
        .replace('{categoria}', selectedClient.produtos[0])
        .replace('{link}', 'officeshop.com.br/ofertas');
        
      setGeneratedMessage(message);
    };

    const scheduleMessage = () => {
      if (!scheduledDate || !scheduledTime) {
        alert('Por favor, selecione data e hora para o envio');
        return;
      }
      
      alert(`Mensagem agendada para ${scheduledDate} às ${scheduledTime}`);
    };

    return (
      <div className="space-y-6">
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">📧 Central de Mensagens Automatizadas</h3>
              <p className="text-slate-400">Mensagens personalizadas baseadas no perfil e histórico de compras</p>
            </div>
            <Mail className="w-8 h-8 text-blue-400" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Cliente</label>
                <select
                  onChange={(e) => setSelectedClient(clientesExistentes[e.target.value])}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100"
                >
                  {Object.entries(clientesExistentes).map(([cnpj, cliente]) => (
                    <option key={cnpj} value={cnpj}>
                      {cliente.nome} - {cliente.cluster} ({cnpj})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-slate-700 rounded-lg space-y-2">
                <div className="text-sm text-slate-400">Informações do Cliente:</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-500">Cluster:</span>
                    <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                      selectedClient.cluster === 'VIP' ? 'bg-green-900 text-green-300' : 'bg-blue-900 text-blue-300'
                    }`}>
                      {selectedClient.cluster}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Score:</span>
                    <span className="ml-2 text-slate-200 font-medium">{selectedClient.score}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Ticket:</span>
                    <span className="ml-2 text-green-400 font-medium">R$ {selectedClient.ticketMedio.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Frequência:</span>
                    <span className="ml-2 text-blue-400 font-medium">{selectedClient.frequencia}x/ano</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-600">
                  <div className="text-sm text-slate-500 mb-1">Últimas compras:</div>
                  <div className="flex flex-wrap gap-1">
                    {selectedClient.produtos.map((prod, idx) => (
                      <span key={idx} className="text-xs bg-slate-600 text-slate-300 px-2 py-1 rounded">
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Mensagem</label>
                <select
                  value={messageType}
                  onChange={(e) => setMessageType(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100"
                >
                  <option value="vip">Cliente VIP</option>
                  <option value="reativacao">Reativação</option>
                  <option value="promocao">Promoção</option>
                  <option value="aniversario">Aniversário</option>
                  <option value="abandonoCarrinho">Carrinho Abandonado</option>
                  <option value="novidade">Lançamento</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Data de Envio</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Horário</label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <button
                onClick={generateMessage}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center space-x-2"
              >
                <Zap className="w-5 h-5" />
                <span>Gerar Mensagem com IA</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Mensagem Gerada</label>
                <textarea
                  value={generatedMessage}
                  onChange={(e) => setGeneratedMessage(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100"
                  placeholder="Clique em 'Gerar Mensagem' para criar uma mensagem personalizada..."
                />
              </div>

              <div className="bg-slate-700 rounded-lg p-4">
                <div className="text-sm font-medium text-slate-300 mb-3">🎯 Produtos Sugeridos para Oferta:</div>
                <div className="space-y-2">
                  {produtosSugestoes[selectedClient.cluster].map((produto, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-600 rounded">
                      <span className="text-sm text-slate-200">{produto}</span>
                      <button className="text-xs text-blue-400 hover:text-blue-300">
                        Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-green-900/20 border border-green-700 rounded-lg p-4">
                <div className="text-sm font-medium text-green-300 mb-2">📊 Métricas de Performance:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400">Taxa de Abertura:</span>
                    <span className="ml-2 text-green-400 font-bold">68%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Taxa de Clique:</span>
                    <span className="ml-2 text-green-400 font-bold">24%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Conversão:</span>
                    <span className="ml-2 text-green-400 font-bold">12%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">ROI Médio:</span>
                    <span className="ml-2 text-green-400 font-bold">380%</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={scheduleMessage}
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-all flex items-center justify-center space-x-2"
                >
                  <Clock className="w-5 h-5" />
                  <span>Agendar Envio</span>
                </button>
                <button className="flex-1 bg-slate-700 text-slate-300 py-3 px-4 rounded-lg font-medium hover:bg-slate-600 transition-all flex items-center justify-center space-x-2">
                  <Send className="w-5 h-5" />
                  <span>Enviar Agora</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // AI Assistant Tab
  const AIAssistantTab = () => {
    const handleSendMessage = () => {
      if (!currentChatInput.trim()) return;

      const userMessage = {
        id: chatMessages.length + 1,
        type: 'user',
        text: currentChatInput
      };

      setChatMessages([...chatMessages, userMessage]);
      setCurrentChatInput('');
      setIsTyping(true);

      setTimeout(() => {
        const responses = {
          'perfil': `Analisando o perfil do cliente selecionado...

📊 **Análise Completa:**
• Cluster: VIP (Top 5% da base)
• Score de Valor: 95/100
• Frequência de Compra: 12x ao ano
• Ticket Médio: R$ 15.420

🛍️ **Histórico de Compras:**
• Últimos 12 meses: R$ 189.650
• Produtos favoritos: Cadeiras Executive (45%), Mesas de Reunião (30%)
• Sazonalidade: Picos em Janeiro e Julho

💡 **Recomendações:**
1. Oferecer programa de fidelidade exclusivo
2. Apresentar linha Premium com desconto progressivo
3. Agendar visita do consultor especializado`,
          
          'compras': `📦 **Histórico Detalhado de Compras:**

**Últimas 5 compras:**
1. 15/07/2025 - R$ 28.500 (10 Cadeiras Executive Plus)
2. 10/06/2025 - R$ 15.200 (2 Mesas de Reunião Premium)
3. 22/05/2025 - R$ 8.900 (Armários Modulares)
4. 03/04/2025 - R$ 12.300 (5 Estações de Trabalho)
5. 18/03/2025 - R$ 19.800 (Conjunto Sala de Diretoria)

**Padrões Identificados:**
• Preferência por produtos premium (78% das compras)
• Compras em lote (média de 8 itens por pedido)
• Pagamento à vista em 85% das transações`,

          'default': `Entendi sua pergunta! Vou analisar os dados disponíveis...

Com base no meu processamento, posso informar que:

✅ O cliente em questão apresenta alto potencial de crescimento
📈 Histórico consistente de compras nos últimos 24 meses
🎯 Perfil compatível com estratégia de upsell

Gostaria de mais detalhes sobre algum aspecto específico? Posso analisar:
• Produtos mais adequados para o perfil
• Melhor momento para abordagem
• Estratégias de fidelização
• Análise competitiva`
        };

        let response = responses.default;
        
        if (currentChatInput.toLowerCase().includes('perfil')) {
          response = responses.perfil;
        } else if (currentChatInput.toLowerCase().includes('compra') || currentChatInput.toLowerCase().includes('comprou')) {
          response = responses.compras;
        }

        const botMessage = {
          id: chatMessages.length + 2,
          type: 'bot',
          text: response
        };

        setChatMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }, 2000);
    };

    const quickQuestions = [
      "Qual o perfil deste cliente?",
      "O que ele mais comprou?",
      "Qual a melhor estratégia de abordagem?",
      "Quais produtos recomendar?",
      "Análise de risco de churn"
    ];

    return (
      <div className="space-y-6">
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">💜 Viv.IA - Sua Assistente Virtual Inteligente</h3>
              <p className="text-slate-400">Converse comigo sobre clientes, produtos e estratégias em tempo real</p>
            </div>
            <Bot className="w-8 h-8 text-purple-400" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-slate-700 rounded-lg h-[500px] flex flex-col">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatMessages.map(message => (
                    <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                        <div className={`flex items-start space-x-2 ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.type === 'user' ? 'bg-blue-600' : 'bg-purple-600'
                          }`}>
                            {message.type === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                          </div>
                          <div className={`px-4 py-3 rounded-lg ${
                            message.type === 'user' 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-slate-600 text-slate-100'
                          }`}>
                            <div className="text-sm whitespace-pre-wrap">{message.text}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-start space-x-2">
                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div className="px-4 py-3 rounded-lg bg-slate-600">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-600 p-4">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={currentChatInput}
                      onChange={(e) => setCurrentChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1 px-4 py-2 bg-slate-600 border border-slate-500 rounded-lg text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Digite sua pergunta..."
                    />
                    <button
                      onClick={handleSendMessage}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-700 rounded-lg p-4">
                <div className="text-sm font-medium text-slate-300 mb-3">⚡ Perguntas Rápidas</div>
                <div className="space-y-2">
                  {quickQuestions.map((question, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentChatInput(question)}
                      className="w-full text-left px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded text-sm text-slate-200 transition-colors"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-700 rounded-lg p-4">
                <div className="text-sm font-medium text-slate-300 mb-3">📊 Contexto Atual</div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Cliente Selecionado:</span>
                    <span className="text-slate-200 font-medium">Móveis Silva</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">CNPJ:</span>
                    <span className="text-slate-200 font-mono text-xs">12.345.678/0001-90</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Cluster:</span>
                    <span className="px-2 py-0.5 bg-green-900 text-green-300 rounded text-xs">VIP</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Score:</span>
                    <span className="text-green-400 font-medium">95%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Última Interação:</span>
                    <span className="text-blue-400">Há 2 dias</span>
                  </div>
                </div>
              </div>

              <div className="bg-purple-900/20 border border-purple-700 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Star className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium text-purple-300">Capacidades da Viv.IA</span>
                </div>
                <ul className="text-xs text-purple-200 space-y-1">
                  <li>• Análise preditiva de comportamento</li>
                  <li>• Recomendações personalizadas</li>
                  <li>• Insights de cross-sell e upsell</li>
                  <li>• Estratégias de retenção</li>
                  <li>• Inteligência competitiva</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/80 backdrop-blur-sm shadow-2xl border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <span className="text-white font-bold text-sm">V.IA</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold">
                    <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Viv</span>
                    <span className="text-purple-400 animate-pulse">.</span>
                    <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">IA</span>
                  </h1>
                  <div className="text-xs text-slate-400">Vitex AI • Virtual Intelligence Assistant</div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-900/30 border border-green-700 rounded-lg">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-400">AI System Online</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-slate-200">Demo Executiva</div>
                <div className="text-xs text-slate-400">Vitex Artificial Intelligence</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex flex-wrap gap-3 mb-8">
          <TabButton
            id="segmentation"
            label="Inteligência CNPJ"
            icon="🔍"
            active={activeTab === 'segmentation'}
            onClick={setActiveTab}
          />
          <TabButton
            id="sentiment"
            label="Análise VADER"
            icon="🧠"
            active={activeTab === 'sentiment'}
            onClick={setActiveTab}
            badge="3"
          />
          <TabButton
            id="messages"
            label="Mensagens Auto"
            icon="📧"
            active={activeTab === 'messages'}
            onClick={setActiveTab}
          />
          <TabButton
            id="assistant"
            label="Viv.IA Chat"
            icon="💜"
            active={activeTab === 'assistant'}
            onClick={setActiveTab}
          />
        </div>

        {/* Content */}
        <div className="animate-fade-in">
          {activeTab === 'segmentation' && <SegmentationTab />}
          {activeTab === 'sentiment' && <SentimentAnalysisTab />}
          {activeTab === 'messages' && <AutomatedMessagesTab />}
          {activeTab === 'assistant' && <AIAssistantTab />}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-t border-slate-700 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-400">
              © 2025 Vitex Artificial Intelligence | Powered by Viv.IA™
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-xs text-slate-500">Performance:</span>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-green-400" />
                <span className="text-xs text-green-400">98.5% Uptime</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-yellow-400">~200ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
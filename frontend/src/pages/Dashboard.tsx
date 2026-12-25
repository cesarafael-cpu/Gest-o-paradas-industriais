import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { api } from '../services/api';

interface Linha {
  id: number;
  nome: string;
}

interface Maquina {
  id: number;
  codigo: string;
  nome: string;
  linha: Linha;
}

interface Parada {
  id: number;
  inicio: string;
  fim: string | null
  duracaoMinutos: number | null;
  maquina: Maquina;
  motivo: { categoria: string; descricao: string };
}

export function Dashboard() {
  const [paradas, setParadas] = useState<Parada[]>([]);
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [maquinas, setMaquinas] = useState<Maquina[]>([]);

  const [filtroLinha, setFiltroLinha] = useState('');
  const [filtroMaquina, setFiltroMaquina] = useState('');
  const [periodoDias, setPeriodoDias] = useState(7);

  useEffect(() => {
    Promise.all([
      api.get('/paradas'),
      api.get('/linhas'),
      api.get('/maquinas'),
    ]).then(([resPar, resLin, resMaq]) => {
      setParadas(resPar.data);
      setLinhas(resLin.data);
      setMaquinas(resMaq.data);
    });
  }, []);

  // 1. Filtra paradas por período, linha e máquina
  const dataLimite = new Date();
  dataLimite.setDate(dataLimite.getDate() - periodoDias);

  const paradasFiltradas = paradas.filter((p) => {
    const dentroPeriodo = new Date(p.inicio) >= dataLimite;
    const mesmaLinha = !filtroLinha || p.maquina.linha.id === Number(filtroLinha);
    const mesmaMaquina = !filtroMaquina || p.maquina.id === Number(filtroMaquina);
    return dentroPeriodo && mesmaLinha && mesmaMaquina;
  });

  // 2. Calcula os KPIs
  const totalParadas = paradasFiltradas.length;
  const finalizadas = paradasFiltradas.filter((p) => p.duracaoMinutos !== null);
  const tempoTotalMin = finalizadas.reduce((acc, p) => acc + (p.duracaoMinutos || 0), 0);

  const mttr = finalizadas.length > 0
    ? Math.round(tempoTotalMin / finalizadas.length)
    : 0;

  const tempoDisponivel = periodoDias * 24 * 60;
  const mtbf = finalizadas.length > 0
    ? Math.max(0, Math.round((tempoDisponivel - tempoTotalMin) / finalizadas.length))
    : 0;

  // 3. Dados para o gráfico de Categorias
  const porCategoriaObj = finalizadas.reduce<Record<string, number>>((acc, p) => {
    const cat = p.motivo.categoria;
    acc[cat] = (acc[cat] || 0) + (p.duracaoMinutos || 0);
    return acc;
  }, {});
  const dadosCategoria = Object.entries(porCategoriaObj)
    .map(([nome, minutos]) => ({ nome, minutos }))
    .sort((a, b) => b.minutos - a.minutos);

  // 4. Dados para o ranking de Máquinas que mais param
  const porMaquinaObj = finalizadas.reduce<Record<string, number>>((acc, p) => {
    const label = p.maquina.codigo;
    acc[label] = (acc[label] || 0) + (p.duracaoMinutos || 0);
    return acc;
  }, {});
  const dadosMaquina = Object.entries(porMaquinaObj)
    .map(([nome, minutos]) => ({ nome, minutos }))
    .sort((a, b) => b.minutos - a.minutos);

  const cardStyle = {
    border: '1px solid #334155',
    padding: 16,
    borderRadius: 8,
    minWidth: 150,
    flex: 1,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h3 style={{ color: '#0f7ee6'}}>Indicadores de Produção</h3>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <select value={periodoDias} 
          onChange={(e) => setPeriodoDias(Number(e.target.value))}
          //npm run devstyle={selecStyle}
          >
          <option value={1}>Últimas 24h</option>
          <option value={7}>Últimos 7 dias</option>
          <option value={30}>Últimos 30 dias</option>
        </select>

        <select
          value={filtroLinha}
          onChange={(e) => {
            setFiltroLinha(e.target.value);
            setFiltroMaquina('');
          }}
        >
          <option value="">Todas as linhas</option>
          {linhas.map((l) => (
            <option key={l.id} value={l.id}>{l.nome}</option>
          ))}
        </select>

        <select value={filtroMaquina} onChange={(e) => setFiltroMaquina(e.target.value)}>
          <option value="">Todas as máquinas</option>
          {maquinas
            .filter((m) => !filtroLinha || m.linha.id === Number(filtroLinha))
            .map((m) => (
              <option key={m.id} value={m.id}>{m.codigo} - {m.nome}</option>
            ))}
        </select>

        {/* Status das Máquinas ao Vivo (estilo MES moderno) */}
        <section>
         <h4 style={{ marginBottom: 10 }}>Status das Máquinas</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12 }}>
           {maquinas
            .filter((m) => !filtroLinha || m.linha.id === Number(filtroLinha))
            .map((m) => {
            const paradaAberta = paradas.find((p) => p.maquina.id === m.id && !p.fim);
            const emParada = Boolean(paradaAberta);

            return (
              <div
                key={m.id}
                style={{
                  background: emParada ? '#fef2f2' : '#ecfdf5',
                  border: `1px solid ${emParada ? '#ef4444' : '#10b981'}`,
                  borderLeft: `5px solid ${emParada ? '#ef4444' : '#10b981'}`,
                  borderRadius: 10,
                  padding: 14,
                }}
              >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 15 }}>{m.codigo}</strong>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: emParada ? '#b91c1c' : '#047857',
                  }}
                >
                  {emParada ? '● PARADA' : '● RODANDO'}
                </span>
              </div>

              <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{m.nome}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                 {emParada ? paradaAberta?.motivo.descricao : m.linha.nome}
                </div>
              </div>
            );
  })}
      </div>
    </section>

      </div>

      {/* Cards de KPIs */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', color: '#ffffff', textAlign: 'center' }}>
        <div style={{ ...cardStyle, backgroundColor: '#6cade9', borderColor: '#0481f7' }}>
          <small>Total de Paradas</small>
          <h2 style={{ margin: '8px 0 0' }}>{totalParadas}</h2>
        </div>

        <div style={{ ...cardStyle, backgroundColor: '#6cade9', borderColor: '#0481f7' }}>
          <small>Tempo Total Parado</small>
          <h2 style={{ margin: '8px 0 0' }}>{tempoTotalMin} min</h2>
        </div>

        <div style={{ ...cardStyle, backgroundColor: '#6cade9' }}>
          <small>MTTR (Média Reparo)</small>
          <h2 style={{ margin: '8px 0 0'}}>{mttr} min</h2>
        </div>

        <div style={{ ...cardStyle, backgroundColor: '#6cade9' }}>
          <small>MTBF (Entre Falhas)</small>
          <h2 style={{ margin: '8px 0 0' }}>{mtbf} min</h2>
        </div>
      </div>

      {/* Gráfico 1: Categorias */}
      <section>
        <h4>Tempo Parado por Categoria (min)</h4>
        {dadosCategoria.length === 0 ? (
          <p>Sem paradas finalizadas neste período.</p>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={dadosCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="minutos" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Gráfico 2: Ranking de Máquinas */}
      <section>
        <h4>Ranking das Máquinas que Mais Param (min)</h4>
        {dadosMaquina.length === 0 ? (
          <p>Sem paradas finalizadas neste período.</p>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={dadosMaquina}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="minutos" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
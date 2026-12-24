import { useEffect, useState, type SyntheticEvent } from 'react';
import { api } from '../services/api';

interface Relatorio {
  id: number;
  turma: string;
  tipoTurno: string;
  inicio: string;
  fim: string;
  totalParadas: number;
  tempoTotalMin: number;
}

export function Relatorios() {
  const [relatorios, setRelatorios] = useState<Relatorio[]>([]);
  const [turma, setTurma] = useState('A');
  const [tipoTurno, setTipoTurno] = useState('diurno');
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');

  async function carregar() {
    const res = await api.get('/relatorios/turno');
    setRelatorios(res.data);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function gerarRelatorio(e: SyntheticEvent) {
    e.preventDefault();
    await api.post('/relatorios/turno', {
      turma,
      tipoTurno,
      inicio: new Date(inicio).toISOString(),
      fim: new Date(fim).toISOString(),
    });
    carregar();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section>
        <h3>Gerar Relatório de Turno (Escala 2x2)</h3>
        <form onSubmit={gerarRelatorio} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 400 }}>
          <label>
            Turma:
            <select value={turma} onChange={(e) => setTurma(e.target.value)}>
              <option value="A">Escala A(Diurno)</option>
              <option value="B">Escala A(Noturno)</option>
              <option value="C">Escala B(Diurno)</option>
              <option value="D">Escala B(Noturno)</option>
            </select>
          </label>
          <label>
            Turno:
            <select value={tipoTurno} onChange={(e) => setTipoTurno(e.target.value)}>
              <option value="diurno">Diurno (05:00 às 17:00)</option>
              <option value="noturno">Noturno (17:00 às 05:00)</option>
            </select>
          </label>
          <label>
            Início:
            <input type="datetime-local" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
          </label>
          <label>
            Fim:
            <input type="datetime-local" value={fim} onChange={(e) => setFim(e.target.value)} required />
          </label>
          <button type="submit">Gerar Relatório</button>
        </form>
      </section>

      <section>
        <h3>Relatórios Gerados ({relatorios.length})</h3>
        {relatorios.length === 0 ? (
          <p>Nenhum relatório gerado ainda.</p>
        ) : (
          <ul>
            {relatorios.map((r) => (
              <li key={r.id}>
                <strong>Turma {r.turma}</strong> ({r.tipoTurno}) — {r.totalParadas} parada(s) | {r.tempoTotalMin} min parados
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
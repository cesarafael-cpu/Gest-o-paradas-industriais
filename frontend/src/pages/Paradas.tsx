import { useEffect, useState, type SyntheticEvent } from "react"
import { api } from '../services/api'

interface Maquina { id: number; codigo: string; nome: string;}
interface Motivo { id: number; codigo: string; descricao: string; categoria: string;}
interface Parada {
  id: number
  inicio: string
  fim: string | null
  duracaoMinutos: number | null
  observacao: string | null
  acaoCorretiva: string | null
  maquina: { codigo: string; nome: string }
  motivo: { descricao: string; categoria: string }
  operador: { nome: string }
}

export function Paradas() {
  const [maquinas, setMaquinas] = useState<Maquina[]>([])
  const [motivos, setMotivos] = useState<Motivo[]>([])
  const [paradas, setParadas] = useState<Parada[]>([])

  const [codMotivo, setCodMotivo] = useState('')
  const [descMotivo, setDescMotivo] = useState('')
  const [catMotivo, setCatMotivo] = useState('')

  const [maquinaId, setMaquinaId] = useState('')
  const [motivoId, setMotivoId] = useState('')
  const [duracaoMinutos, setDuracaoMinutos] = useState('')
  const [observacao, setObservacao] = useState('')
  const [acaoCorretiva, setAcaoCorretiva] = useState('')

  const [encerrandoId, setEncerrandoId] = useState<number | null>(null)
  const [acaoEncerrar, setAcaoEncerrar] = useState('')
  const [duracaoEncerrar, setDuracaoEncerrar] = useState('')
  const [filtroTempo, setFiltroTempo] = useState<'todas' | 'abertas' | 'curtas' | 'medias' | 'grandes'>('todas')

  async function carregar() {
    const [resMaq, resMot, resPar] = await Promise.all([
      api.get('/maquinas'),
      api.get('/motivos'),
      api.get('/paradas'),
    ])
    setMaquinas(resMaq.data)
    setMotivos(resMot.data)
    setParadas(resPar.data)
  }

  useEffect(() => {
    carregar()
  }, [])

  async function handleCriarMotivo(e: SyntheticEvent) {
    e.preventDefault()
    await api.post('/motivos', { codigo: codMotivo, descricao: descMotivo, categoria: catMotivo })
    setCodMotivo('')
    setDescMotivo('')
    setCatMotivo('')
    carregar()
  }

  async function handleRegistrarParada(e: SyntheticEvent) {
    e.preventDefault()
    await api.post('/paradas', { 
      maquinaId: Number(maquinaId),
      motivoId: Number(motivoId),
      duracaoMinutos: duracaoMinutos ? Number(duracaoMinutos) : undefined,
      observacao: observacao || undefined,
      acaoCorretiva: acaoCorretiva || undefined
    })
    setMaquinaId('')
    setMotivoId('')
    setDuracaoMinutos('')
    setObservacao('')
    setAcaoCorretiva('')
    carregar()
  }

  async function handleEncerrarParada(e: SyntheticEvent, id: number) {
    e.preventDefault()
    await api.patch(`/paradas/${id}/encerrar`, {
    acaoCorretiva: acaoEncerrar,
    duracaoMinutos: duracaoEncerrar ? Number(duracaoEncerrar) : undefined
  })
    setEncerrandoId(null)
    setAcaoEncerrar('')
    setDuracaoEncerrar('')
    carregar()
  }

  const paradasFiltradas = paradas.filter((p) => {
  if (filtroTempo === 'abertas') return !p.fim
  if (filtroTempo === 'curtas') return p.duracaoMinutos !== null && p.duracaoMinutos <= 5
  if (filtroTempo === 'medias') return p.duracaoMinutos !== null && p.duracaoMinutos > 5 && p.duracaoMinutos < 15
  if (filtroTempo === 'grandes') return p.duracaoMinutos !== null && p.duracaoMinutos >= 15
  return true
})

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section>
        <h3>Cadastrar Motivo de parada</h3>
        <form onSubmit={handleCriarMotivo} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input placeholder="Código (ex: CM, OP ou QA)" value={codMotivo} onChange={(e) => setCodMotivo(e.target.value)} required />
          <input placeholder="Descrição (ex: Rolamento)" value={descMotivo} onChange={(e) => setDescMotivo(e.target.value)} required />
          <input placeholder="Categoria (ex: Mecânica)" value={catMotivo} onChange={(e) => setCatMotivo(e.target.value)} required />
          <button type="submit">Adicionar Motivo</button>
        </form>
      </section>

      <section>
        <h3>Registrar Parada</h3>
        <form onSubmit={handleRegistrarParada} style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth:420 }}>
          <select value={maquinaId} onChange={(e) => setMaquinaId(e.target.value)} required>
            <option value="">Selecione a máquina...</option>
            {maquinas.map((m) => (
              <option key={m.id} value={m.id}>{m.codigo} - {m.nome}</option>
            ))}
          </select>

          <select value={motivoId} onChange={(e) => setMotivoId(e.target.value)} required>
            <option value="">Selecione o Motivo...</option>
            {motivos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.codigo} - {m.descricao} ({m.categoria})
              </option>
            ))}
          </select>

          <input 
          type="number"
          placeholder="Tempo parado em minutos (opcional se em andamento)"
          value={duracaoMinutos}
          onChange={(e) => setDuracaoMinutos(e.target.value)}
          />

          <input placeholder="Observação (opcional)" value={observacao} onChange={(e) => setObservacao(e.target.value)} />
          <input placeholder="O que foi feito para voltar a rodar (opcional)" value={acaoCorretiva} onChange={(e) => setAcaoCorretiva(e.target.value)} />

          <button type="submit">Registrar Parada</button>
        </form>
      </section>

            <section className="mes-card">
        <h3>Histórico de Paradas ({paradasFiltradas.length})</h3>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0 16px' }}>
          <button className={filtroTempo === 'todas' ? 'mes-btn' : 'mes-btn-outline'} onClick={() => setFiltroTempo('todas')}>Todas</button>
          <button className={filtroTempo === 'abertas' ? 'mes-btn' : 'mes-btn-outline'} onClick={() => setFiltroTempo('abertas')}>Em andamento</button>
          <button className={filtroTempo === 'curtas' ? 'mes-btn' : 'mes-btn-outline'} onClick={() => setFiltroTempo('curtas')}>≤ 5 min</button>
          <button className={filtroTempo === 'medias' ? 'mes-btn' : 'mes-btn-outline'} onClick={() => setFiltroTempo('medias')}>6 a 14 min</button>
          <button className={filtroTempo === 'grandes' ? 'mes-btn' : 'mes-btn-outline'} onClick={() => setFiltroTempo('grandes')}>≥ 15 min (WhatsApp)</button>
        </div>

        <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {paradasFiltradas.map((p) => (
            <li key={p.id}>
              <strong>{p.maquina.codigo}</strong> | {p.motivo.descricao} ({p.motivo.categoria}) -{' '}
              {p.duracaoMinutos !== null ? `${p.duracaoMinutos} min` : 'Em andamento'} | Operador: {p.operador.nome}
              {p.acaoCorretiva && <div>Ação corretiva: {p.acaoCorretiva}</div>}

              {!p.fim && encerrandoId !== p.id && (
                <button type="button" onClick={() => setEncerrandoId(p.id)}>
                  Encerrar parada
                </button>
              )}

              {encerrandoId === p.id && (
                <form
                  onSubmit={(e) => handleEncerrarParada(e, p.id)}
                  style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}
                >
                  <input
                    placeholder="O que foi feito para voltar a rodar?"
                    value={acaoEncerrar}
                    onChange={(e) => setAcaoEncerrar(e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Duração em min (opcional)"
                    value={duracaoEncerrar}
                    onChange={(e) => setDuracaoEncerrar(e.target.value)}
                  />
                  <button type="submit">Confirmar</button>
                  <button type="button" onClick={() => setEncerrandoId(null)}>Cancelar</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
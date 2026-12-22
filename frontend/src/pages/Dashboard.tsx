import { useEffect, useState } from 'react'
import { api } from '../services/api'

interface Parada {
  id: number
  duracaoMinutos: number | null
  maquina: { categoria: string; descricao: string }
  motivo: { categoria: string; descricao: string }
}

export function Dashboard() {
  const [paradas, setParadas] = useState<Parada[]>([])

  useEffect(() => {
    api.get('/paradas').then((res) => setParadas(res.data))
  }, [])

  const totalParadas = paradas.length
  const paradasFinalizadas = paradas.filter((p) => p.duracaoMinutos !== null)
  const tempoTotalMin = paradasFinalizadas.reduce((acc, p) => acc + (p.duracaoMinutos || 0), 0)
  const mttr = paradasFinalizadas.length > 0
    ? Math.round(tempoTotalMin / paradasFinalizadas.length) : 0

  // Agrupa tempo parado por categoria usando reduce
  const porCategoria = paradasFinalizadas.reduce<Record<string, number>>((acc, p) => {
    const cat = p.motivo.categoria
    acc[cat] = (acc[cat] || 0) + (p.duracaoMinutos || 0)
    return acc
  }, {})

return (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
    <h2>Indicadores de Produção</h2>

    <div style={{ display: 'flex', gap: 15, flexWrap: 'wrap' }}>
      <div style={{ border: '1px solid #b6a404', padding: 45, borderRadius: 8, minWidth: 150 }}>
        <small>Total de Paradas</small>
        <h2 style={{ margin: '8px 0 0' }}>{totalParadas}</h2>
      </div>

      <div style={{ border: '1px solid #b6a404', padding: 45, borderRadius: 8, minWidth: 150 }}>
        <small>Tempo Total Parado</small>
        <h2 style={{ margin: '8px 0 0' }}>{tempoTotalMin}</h2>
      </div>

      <div style={{ border: '1px solid #b6a404', padding: 45, borderRadius: 8, minWidth: 150 }}>
        <small>MTTR (Média de Reparo)</small>
        <h2 style={{ margin: '8px 0 0' }}>{mttr} min</h2>
      </div>
    </div>

    <section>
      <h4>Tempo Parado por Categoria</h4>
      {Object.entries(porCategoria).map(([categoria, minutos]) => {
        const porcentagem = tempoTotalMin > 0 ? Math.round((minutos / tempoTotalMin) * 100) : 0;
        return (
          <div key={categoria} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{categoria}</span>
              <span>{minutos} min ({porcentagem}%)</span>
            </div>
            <div style={{ background: '#eee', height: 10, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ width: `${porcentagem}%`, background: '#2563eb', height: '100%' }}>
              </div>
            </div>
          </div>
        )
      })}
    </section>
  </div>
)
}
import { useEffect, useState, type SyntheticEvent } from "react"
import { api } from '../services/api'

interface Linha {
  id: number
  nome: string
  setor: string
}

interface Maquina {
  id: number
  codigo: string
  nome: string
  tipo: string
  linha: Linha
}

export function Maquinas() {
  const [Linhas, setLinhas] = useState<Linha[]>([])
  const [maquinas, setMaquinas] = useState<Maquina[]>([])

  const [nomeLinha, setNomeLinha] = useState('')
  const [setorLinha, setSetorLinha] = useState('')

  const [linhaId, setLinhaId] = useState('')
  const [codigo, setCodigo] = useState('')
  const [nomeMaquina, setNomeMaquina] = useState('')
  const [ tipo, setTipo ] = useState('')

  async function carregarDados() {
    const [resLinhas, resMaquinas ] = await Promise.all([
      api.get('/linhas'),
      api.get('/maquinas')
    ])
    setLinhas(resLinhas.data)
    setMaquinas(resMaquinas.data)
  }

  useEffect(() => {
    carregarDados()
  }, [])

  async function handleCriarLinha(e: SyntheticEvent) {
    e.preventDefault()
    await api.post('/linhas', { nome: nomeLinha, setor: setorLinha })
    setNomeLinha('')
    setSetorLinha('')
    carregarDados()
  }

  async function handleCriarMaquina(e: SyntheticEvent) {
    e.preventDefault()
    await api.post('/maquinas', { 
      linhaId: Number(linhaId),
      codigo,
      nome: nomeMaquina,
      tipo
    })
    setLinhaId('')
    setCodigo('')
    setNomeMaquina('')
    setTipo('')
    carregarDados()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section>
        <h3>Cadastrar linha de produção</h3>
        <form onSubmit={handleCriarLinha} style={{ display: 'flex', gap: 8}}>
          <input placeholder="Nome (ex: Linha 1" value={nomeLinha} onChange={(e) => setNomeLinha(e.target.value)} required />

          <input placeholder="Setor (ex: Sopro" value={setorLinha} onChange={(e) => setSetorLinha(e.target.value)} required />

          <button type="submit">Adicionar Linha</button>
        </form>
      </section>

      <section>
        <h3>Máquinas Cadastradas ({maquinas.length})</h3>
        <ul>
          {maquinas.map((m) => (
            <li key={m.id}>
              <strong>{m.codigo}</strong> - {m.nome} ({m.tipo}) | Linha: {m.linha.nome}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}



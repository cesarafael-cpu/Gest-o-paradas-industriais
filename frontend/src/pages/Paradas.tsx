import { useEffect, useState, type SyntheticEvent } from "react"
import { api } from '../services/api'

interface Maquina { id: number; codigo: string; nome: string;}
interface Motivo { id: number; codigo: string; descricao: string; categoria: string;}
interface Parada {
  id: number
  inicio: string
  fim: string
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
    await api.post('/motivos', { codigo: codMotivo, descricao: descMotivo; categoria: catMotivo })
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
    </div>
  )
}
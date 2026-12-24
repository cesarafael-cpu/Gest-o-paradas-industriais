import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { autenticar, type AuthRequest } from '../routes/middlewares/auth.middleware.js'
import { notificarParada } from '../services/notificacao.service.js'

const router = Router()

// --- Motivos de Paradas ---

router.post('/motivos', autenticar, async (req, res) => {
  try {
    const {codigo, descricao, categoria, parentId } = req.body
    const motivo = await prisma.motivoParada.create({
      data: { codigo, descricao, categoria, parentId: parentId || null}
    })
    res.status(201).json(motivo)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao cadastrar motivo da parada.' })
  }
})

router.get('/motivos', autenticar, async (req, res) => {
  const motivos = await prisma.motivoParada.findMany({
    where: { ativo: true},
    include: { parent: true }
  })
  res.json(motivos)
})

// --- Paradas ---

// Registrar  uma nova parada (em andamento ou já finalizada)
router.post('/paradas', autenticar, async (req: AuthRequest, res) => {
  try {
    const { maquinaId, motivoId, inicio, fim, duracaoMinutos, observacao, acaoCorretiva } = req.body
    const operadorId = req.usuario!.id // Vem do token JWT, nunca do body!

    const dataInicio = inicio ? new Date(inicio) : new Date()
    let dataFim: Date | null = fim ? new Date(fim) : null
    let duracao: number | null = duracaoMinutos ?? null
    
    // Se informou inicio e fim, mas não a duração -> calcula a duração
    if (dataFim && duracao === null) {
      duracao = Math.round((dataFim.getTime() - dataInicio.getTime()) / 60000)
    } else if (!dataFim && duracao !== null) {
      // <-- AQUI (1): calcula o fim quando o operador informa a duração
      dataFim = new Date(dataInicio.getTime() + duracao * 60000)
    }

    const parada = await prisma.parada.create({
      data: {
        maquinaId,
        motivoId,
        operadorId,
        inicio: dataInicio,
        fim: dataFim,
        duracaoMinutos: duracao,
        observacao,
        acaoCorretiva
      },
      include: { maquina: true, motivo: true, operador: { select: { id: true, nome: true }}}
    })

    // <-- Chama regra de notificação / WhatsApp (>= 15 min)
    await notificarParada(parada)

    res.status(201).json(parada)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao registrar parada.'})
  }
})

// Encerrar uma parada em andamento (infromando o que foi feito para voltar a rodar)
router.patch('/paradas/:id/encerrar', autenticar, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { fim, duracaoMinutos, acaoCorretiva } = req.body

    const paradaAtual = await prisma.parada.findUnique({ where: { id }})
    if (!paradaAtual) {
      return res.status(404).json({ error: 'Parada não encontrada' })
    }

    const dataFim = fim ? new Date(fim) : new Date()
    const duracao = duracaoMinutos ?? Math.round((dataFim.getTime() - paradaAtual.inicio.getTime()) / 60000)

    const parada = await prisma.parada.update({
      where: { id },
      data: { fim: dataFim, duracaoMinutos: duracao, acaoCorretiva }
    })

    res.json(parada)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao encerrar parada.' })
  }
})

// Histórico de paradas (mais recentes primeiro)
router.get('/paradas', autenticar, async (req, res) => {
  const paradas = await prisma.parada.findMany({
    orderBy: { inicio: 'desc'},
    include: {
      maquina: { include: { linha: true }},
      motivo: true,
      operador: { select: { id: true, nome: true }}
    }
  })
  res.json(paradas)
})

export default router
import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { autenticar } from './middlewares/auth.middleware.js'

const router = Router()

// Gerar relatório de um turno (diurno: 05:00-17:00 | noturno: 17:00-05:00)
router.post('/relatorios/turno', autenticar, async (req, res) => {
  try {
    const { turma, tipoTurno, inicio, fim } = req.body
    const dataInicio = new Date(inicio)
    const dataFim = new Date(fim)

    const paradas = await prisma.parada.findMany({
      where: {
        inicio: { gte: dataInicio, lte: dataFim },
        include: {
          maquina: { include: { linha: true }},
          motivo: true,
          operador: { select: { id: true, nome: true, turma: true }}
        },
      orderBy: { inicio: 'asc'}
      }
    })

    const totalParadas = paradas.length
    const tempoTotalMin = paradas.reduce((soma, p) => soma + (p.duracaoMinutos || 0), 0)

    const relatorio = await (prisma as any).relatorioTurno.create({
      data: {
        turma,
        tipoTurno,
        inicio: dataInicio,
        fim: dataFim,
        totalParadas,
        tempoTotalMin,
        resumoJson: JSON.stringify(paradas)
      }
    })

    res.status(201).json(relatorio)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao gerar relatório do turno.'})
  }
})

// Listar relatórios de turno á gerados
router.get('/relatorios/turno', autenticar, async (req, res) => {
  const relatorios = await (prisma as any).relatorioTurno.findMany({
    orderBy: { inicio: 'desc'}
  })
  res.json(relatorios)
})

export default router
import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { autenticar, type AuthRequest } from '../routes/middlewares/auth.middleware.js'

const router = Router()

// 1. Listar as notificações do usuário logado (mais recentes primeiro)
router.get('/notificacoes', autenticar, async (req: AuthRequest, res) => {
  const notificacoes = await prisma.notificacao.findMany({
    where: { usuarioDestinoId: req.usuario!.id },
    orderBy: { enviadaEm: 'desc'},
    include: { 
      parada: { include: { maquina: true, motivo: true }}
    }
  })
  res.json(notificacoes)
})

// 2. Marcar uma notificação como lida
router.patch('/notificacoes/:id/ler', autenticar, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id)
    const notificacao = await prisma.notificacao.update({
      where: { id },
      data: { lidaEm: new Date()}
    })
    res.json(notificacao)
  } catch (error) {
    console.error(error)
    res.status(404).json({ error: 'Notificação não encontrada.'})
  }
})

// 3. Ver preferência de horário/dias do usuário logado
router.get('/notificacoes/preferencias', autenticar, async (req: AuthRequest, res) => {
  const pref = await prisma.preferenciaNotificacao.findUnique({
    where: { usuarioId: req.usuario!.id }
  })
  res.json(pref)
})

// 4. Salvar ou atualizar preferência de horário/dias do usuário logado
router.put('/notificacoes/preferencias', autenticar, async (req: AuthRequest, res) => {
  try {
    const { diasSemana, horaInicio, horaFim, notificarWhatsapp, telefoneWhatsapp, ativo } = req.body
    const usuarioId = req.usuario!.id

    const pref = await prisma.preferenciaNotificacao.upsert({
      where: { usuarioId },
      update: { diasSemana, horaInicio, horaFim, notificarWhatsapp, telefoneWhatsapp, ativo },
      create: { 
        usuarioId, 
        diasSemana, 
        horaInicio, 
        horaFim, 
        notificarWhatsapp: notificarWhatsapp ?? false,
        telefoneWhatsapp: telefoneWhatsapp ?? null,
        ativo: ativo ?? true}
    })

    res.json(pref)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao salvar preferências de notificação.'})
  }
})

export default router

import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { autenticar } from '../routes/middlewares/auth.middleware.js'

const router = Router()

// Criar uma linha de produção
router.post('/linhas', autenticar, async (req, res) => {
  try {
    const { nome, setor } = req.body
    const linha = await prisma.linhaProducao.create({
      data: { nome, setor }
    })
    res.status(201).json(linha)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao criar alinha de produção.'})
  }
})

// Listar as linhas de produção ativas (já trazendo as máquinas de cada linha)
router.get('/linhas', autenticar, async (req, res) => {
  const linhas = await prisma.linhaProducao.findMany({
    where: { ativa: true},
    include: { maquinas: true}
  })
  res.json(linhas)
})

// Criar uma máquina vinculada a uma Linha de Produção
router.post('/maquinas', autenticar, async (req, res) => {
  try {
    const { linhaId, codigo, nome, tipo } = req.body
    const maquina = await prisma.maquina.create({
      data: { linhaId, codigo, nome, tipo }
    })
    res.status(201).json(maquina)
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: 'Erro ao cadastrar máquina' })
  }
})

// Listar máquinas ativas (já trazendo ods dados da linha)
router.get('/maquinas', autenticar, async (req, res) => {
  const maquinas = await prisma.maquina.findMany({
    where: { ativa: true },
    include: { linha: true}
  })
  res.json(maquinas)
})

export default router

import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma.js'

const router = Router()

// Cadastro de usuário
router.post('/register', async(req, res) => {
  try {
    const { nome, matricula, email, senha, perfil } = req.body

    const senhaHash = await bcrypt.hash(senha, 10)

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        matricula,
        email,
        senhaHash,
        perfil: perfil || 'especializado'
      },
      select: { id: true, nome: true, matricula: true, email: true, perfil: true}
    })

    res.status(201).json(usuario)
  } catch (error) {
    res.status(400).json({ error: 'Erro ao cadastrar usuário. Email ou matrícula já cadastrados?'})
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body

    const usuario = await prisma.usuario.findUnique({ where: { email }})
    if (!usuario || !usuario.ativo) {
      return res.status(401).json({ error: 'Credenciais inválidas.'})
    }

    const token = jwt.sign({
      id: usuario.id, perfil: usuario.perfil, nome: usuario.nome
    },
     process.env.JWT_SECRET as string,
    { expiresIn: '8h' }
  );

  res.json({
    token,
    usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil }
  });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno no login'})
  }
})

export default router
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  usuario?: {
    id: number;
    perfil: string;
    nome: string;
  }
}

export function autenticar(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido.'})
  }

  const token = authHeader.split(' ')[1]
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido.'})
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as unknown as {
      id: number;
      perfil: string;
      nome: string;
    }

    req.usuario = decoded
    next() // Pode passar para a rota!
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado' })
  }
}
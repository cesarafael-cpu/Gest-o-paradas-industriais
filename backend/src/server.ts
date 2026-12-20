import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/routes.js'
import maquinasRoutes from './routes/maquinas.routes.js'
import paradasRoutes from './routes/paradas.routes.js'

dotenv.config();

const app = express()
app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)
app.use(maquinasRoutes)
app.use(paradasRoutes)

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API de paradas industriais rodando!'})
})

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em https://localhost:${PORT}`);
})
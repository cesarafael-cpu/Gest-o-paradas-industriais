import { useState, type SyntheticEvent } from 'react'
import { api } from '../services/api'

interface LoginProps {
  onLogin: (usuario: { id: number; nome: string; perfil: string; }) => void
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  
  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault(), // Evita que o navegador recarregue a página
    setErro('')

    try {
      const response = await api.post('/auth/login', { email, senha })
      const { token, usuario } = response.data

      localStorage.setItem('token', token)
      localStorage.setItem('usuario', JSON.stringify(usuario))

      onLogin(usuario)
    } catch {
      setErro('Email ou senha inválidos.')
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '80px auto', fontFamily: 'sans-serif' }}>
      <h2>🏭 Gestão de paradas </h2>
      <p>Entre com sua conta para continuar.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection:      'column', gap: 12}}>

        <input
          type="email"
          placeholder='Email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 10, fontSize: 15}}
        />
        <input
          type='password'
          placeholder='Senha'
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          style={{ padding: 10, fontSize: 15 }}
        />

        {erro && <p style={{ color: 'red', margin: 0 }}>{erro}</p>}

        <button type='submit' style={{ padding: 10, fontSize: 16, cursor: 'pointer'}}>
          Entrar
        </button>
      </form>
    </div>
  )
}
import { useState } from 'react'
import './App.css'
import { Login } from './pages/Login'

interface Usuario {
  id: number
  nome: string
  perfil: string
}

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = localStorage.getItem('usuario')
    return salvo ? JSON.parse(salvo) : null
  })

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  if (!usuario) {
    return <Login onLogin={setUsuario} />
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', fontFamily: 'sans-serif'}}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h2>Olá, {usuario.nome} ({usuario.perfil})</h2>
        <button onClick={handleLogout}>Sair</button>
      </header>
      <p>Login realizado com sucesso! Aqui vamos colocar o Dashboard e as Paradas.</p>
    </div>
  )
}




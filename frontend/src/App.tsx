import { useState } from 'react'
import './App.css'
import { Login } from './pages/Login'
import { Maquinas } from './pages/Maquinas'
import { Paradas } from './pages/Paradas'
import { Dashboard } from './pages/Dashboard'
import { Notificacoes } from './pages/Notificacoes'
import { Relatorios } from './pages/Relatorios' 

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
  const [aba, setAba] = useState<'dashboard' | 'maquinas' | 'paradas' | 'notificacoes' | 'relatorios'>('dashboard')
  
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
    
     <nav style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button onClick={() => setAba('dashboard')}>Dashboard</button>
        <button onClick={() => setAba('notificacoes')}>Notificacoes</button>
        <button onClick={() => setAba('paradas')}>Paradas</button>
        <button onClick={() => setAba('maquinas')}>Máquinas</button>
        <button onClick={() => setAba('relatorios')}>Relatórios</button>

      </nav>

      {aba === 'dashboard' && <Dashboard />}
      {aba === 'paradas' && <Paradas />}
      {aba === 'maquinas' && <Maquinas />}
      {aba === 'notificacoes' && <Notificacoes />}
      {aba === 'relatorios' && <Relatorios />}
    </div>
  )
}




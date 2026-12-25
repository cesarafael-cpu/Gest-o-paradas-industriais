import { useEffect, useState } from 'react';
import './index.css';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Paradas } from './pages/Paradas';
import { Maquinas } from './pages/Maquinas';
import { Notificacoes } from './pages/Notificacoes';
import { Relatorios } from './pages/Relatorios';

interface Usuario {
  id: number;
  nome: string;
  perfil: string;
}

type Aba = 'dashboard' | 'paradas' | 'maquinas' | 'notificacoes' | 'relatorios';

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });
  const [aba, setAba] = useState<Aba>('dashboard');
  const [agora, setAgora] = useState(new Date());

  // Atualiza o relógio a cada 1 segundo
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  if (!usuario) {
    return <Login onLogin={setUsuario} />;
  }

  const hora = agora.getHours();
  const turnoAtual = hora >= 5 && hora < 17
    ? 'Turno Diurno (05:00–17:00)'
    : 'Turno Noturno (17:00–05:00)';

  const itensMenu: { id: Aba; label: string }[] = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'paradas', label: '⏱️ Paradas' },
    { id: 'maquinas', label: '🏭 Máquinas' },
    { id: 'notificacoes', label: '🔔 Notificações' },
    { id: 'relatorios', label: '📋 Relatórios' },
  ];

  return (
    <div className="mes-layout">
      <aside className="mes-sidebar">
        <div className="mes-brand">
          SGPI 
          <span>Sistema de  Gestão de Paradas Industriais</span>
        </div>

        {itensMenu.map((item) => (
          <button
            key={item.id}
            className={`mes-nav-btn ${aba === item.id ? 'active' : ''}`}
            onClick={() => setAba(item.id)}
          >
            {item.label}
          </button>
        ))}
      </aside>

      <div className="mes-main">
        <header className="mes-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="mes-shift-badge">{turnoAtual}</span>
            <span style={{ color: '#64748b', fontSize: 13 }}>
              {agora.toLocaleDateString('pt-BR')} — {agora.toLocaleTimeString('pt-BR')}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 14 }}>
              <strong>{usuario.nome}</strong> ({usuario.perfil})
            </span>
            <button className="mes-btn-outline" onClick={handleLogout}>Sair</button>
          </div>
        </header>

        <main className="mes-content">
          {aba === 'dashboard' && <Dashboard />}
          {aba === 'paradas' && <Paradas />}
          {aba === 'maquinas' && <Maquinas />}
          {aba === 'notificacoes' && <Notificacoes />}
          {aba === 'relatorios' && <Relatorios />}
        </main>
      </div>
    </div>
  );
}
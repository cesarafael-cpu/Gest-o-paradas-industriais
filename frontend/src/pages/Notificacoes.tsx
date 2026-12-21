import { useEffect, useState, type SyntheticEvent } from 'react';
import { api } from '../services/api';

interface Notificacao {
  id: number;
  mensagem: string;
  enviadaEm: string;
  lidaEm: string | null;
}

export function Notificacoes() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [diasSemana, setDiasSemana] = useState('1,2,3,4,5');
  const [horaInicio, setHoraInicio] = useState('05:00');
  const [horaFim, setHoraFim] = useState('17:00');
  const [notificarWhatsapp, setNotificarWhatsapp] = useState(false);
  const [telefoneWhatsapp, setTelefoneWhatsapp] = useState('');
  const [salvo, setSalvo] = useState(false);

  async function carregar() {
    const [resNotif, resPref] = await Promise.all([
      api.get('/notificacoes'),
      api.get('/notificacoes/preferencias'),
    ]);
    setNotificacoes(resNotif.data);

    if (resPref.data) {
      setDiasSemana(resPref.data.diasSemana);
      setHoraInicio(resPref.data.horaInicio);
      setHoraFim(resPref.data.horaFim);
      setNotificarWhatsapp(resPref.data.notificarWhatsapp);
      setTelefoneWhatsapp(resPref.data.telefoneWhatsapp || '');
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function marcarComoLida(id: number) {
    await api.patch(`/notificacoes/${id}/ler`);
    carregar();
  }

  async function salvarPreferencias(e: SyntheticEvent) {
    e.preventDefault();
    setSalvo(false);
    await api.put('/notificacoes/preferencias', {
      diasSemana,
      horaInicio,
      horaFim,
      notificarWhatsapp,
      telefoneWhatsapp: telefoneWhatsapp || null,
      ativo: true,
    });
    setSalvo(true);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section>
        <h3>Minhas Preferências de Notificação</h3>
        <form onSubmit={salvarPreferencias} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 400 }}>
          <label>
            Dias da semana (0=Dom ... 6=Sáb):
            <input value={diasSemana} onChange={(e) => setDiasSemana(e.target.value)} style={{ width: '100%' }} />
          </label>
          <label>
            Horário inicial:
            <input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} />
          </label>
          <label>
            Horário final:
            <input type="time" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={notificarWhatsapp}
              onChange={(e) => setNotificarWhatsapp(e.target.checked)}
            />
            Receber notificações no WhatsApp
          </label>
          {notificarWhatsapp && (
            <input
              placeholder="WhatsApp (ex: 5511999999999)"
              value={telefoneWhatsapp}
              onChange={(e) => setTelefoneWhatsapp(e.target.value)}
            />
          )}
          <button type="submit">Salvar Preferências</button>
          {salvo && <p style={{ color: 'green', margin: 0 }}>Preferências salvas!</p>}
        </form>
      </section>

      <section>
        <h3>Notificações ({notificacoes.length})</h3>
        {notificacoes.length === 0 ? (
          <p>Nenhuma notificação ainda.</p>
        ) : (
          <ul>
            {notificacoes.map((n) => (
              <li key={n.id} style={{ marginBottom: 8 }}>
                <span>{n.mensagem}</span>{' '}
                {n.lidaEm ? (
                  <small style={{ color: 'green' }}>(Lida)</small>
                ) : (
                  <button onClick={() => marcarComoLida(n.id)}>Marcar como lida</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
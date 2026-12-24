import { prisma } from '../lib/prisma.js'

interface ParadaInfo {
  id: number
  duracaoMinutos: number | null
  maquina: { codigo: string; nome: string }
  motivo: { descricao: string; categoria: string }
}

function dentroDoHorario(horaInicio: string, horaFim: string, agora: Date): boolean {
  const hh = String(agora.getHours()).padStart(2, '0')
  const mm = String(agora.getMinutes()).padStart(2, '0')
  const horaAtual = `${hh}:${mm}`; // ex "14:35"

  // Caso normal: ex 05:00 às 17:00
  if (horaInicio <= horaFim) {
    return horaAtual >= horaInicio && horaAtual <= horaFim
  }
  // Caso que vira a noite: ex 17:00 às 05:00
  return horaAtual >= horaInicio || horaAtual <= horaFim
}

export async function notificarParada(parada: ParadaInfo) {
  const agora = new Date()
  const diaAtual = String(agora.getDay()) // '0'=Dom ... '6'=Sáb

  const gestores = await prisma.usuario.findMany({
    where: {
      ativo: true,
      perfil: { in: ['supervisor', 'coordenador', 'gerente'] }
    },
    include: { preferencia: true}
  })

  if (gestores.length === 0) return

  const ehParadaGrande = parada.duracaoMinutos !== null && parada.duracaoMinutos >= 15
  const mensagem = ehParadaGrande
    ? `🚨 PARADA GRANDE (${parada.duracaoMinutos} min) - ${parada.maquina.codigo} (${parada.maquina.nome}): ${parada.motivo.descricao} [${parada.motivo.categoria}]`
    : `Nova parada - ${parada.maquina.codigo} (${parada.maquina.nome}): ${parada.motivo.descricao}`

    //1. Notificação interna no sistema (para todos os gestores)
    await prisma.notificacao.createMany({
      data: gestores.map((g) => ({
        paradaId: parada.id,
        usuarioDestinoId: g.id,
        mensagem
      }))
    })

    // 2. WhatsApp apenas se for parada >= 15 min
    if (!ehParadaGrande) return

    for (const gestor of gestores) {
      const pref = gestor.preferencia
      if (!pref || !pref.ativo || !pref.notificarWhatsapp || !pref.telefoneWhatsapp) {
        continue
      }

      const diasPermitidos = pref.diasSemana.split(',').map((d) => d.trim())
      if (!diasPermitidos.includes(diaAtual)) continue
      if (!dentroDoHorario(pref.horaInicio, pref.horaFim, agora)) continue

      // Aqui entra a chamda HTTP para a API de WhatsApp (Z-API, Twilio ou Evolution API)
      console.log(`📢 [WHATSAPP -> ${pref.telefoneWhatsapp}] ( ${gestor.nome}): ${mensagem}`)
    }
}
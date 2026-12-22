# 🏭 Sistema de Gestão de Paradas Industriais

## 📋 Sobre o projeto

O **Sistema de Gestão de Paradas Industriais** é uma aplicação desenvolvida para registrar, acompanhar e gerenciar ocorrências de paradas em máquinas e equipamentos industriais.

A proposta é permitir que o operador registre uma ocorrência diretamente pelo celular, informando qual máquina apresentou o problema, o motivo da parada e qual ação corretiva foi realizada para restabelecer o funcionamento do equipamento.

A partir do registro, as informações são disponibilizadas em tempo real para os responsáveis pela gestão da produção, incluindo Supervisão, Coordenação e Gerência.

O objetivo é proporcionar maior visibilidade sobre as ocorrências no ambiente produtivo, facilitar a comunicação entre operação e gestão e construir uma base histórica de dados que permita identificar problemas recorrentes e oportunidades de melhoria.

## 🎯 Objetivos do sistema

- Digitalizar o processo de registro de paradas industriais.
- Facilitar o lançamento de ocorrências diretamente pelo operador.
- Notificar Supervisão, Coordenação e Gerência em tempo real.
- Melhorar a comunicação entre operação e gestão.
- Manter um histórico de paradas, motivos e ações corretivas.
- Identificar máquinas com maior frequência de ocorrências.
- Identificar os principais motivos de paradas.
- Gerar informações para análise e tomada de decisão.
- Contribuir para a melhoria contínua dos processos produtivos.

## ⚙️ Funcionamento

O fluxo principal do sistema funciona da seguinte maneira:

1. **Identificação da parada:** o operador identifica que uma máquina interrompeu sua operação.
2. **Registro da ocorrência:** utilizando o sistema pelo celular, o operador seleciona a máquina e registra a parada.
3. **Informação do motivo:** o operador informa o motivo da ocorrência.
4. **Ação corretiva:** após a intervenção, o operador registra qual ação foi realizada para solucionar o problema.
5. **Notificação automática:** Supervisão, Coordenação e Gerência recebem as informações da ocorrência.
6. **Acompanhamento:** os responsáveis podem acompanhar as ocorrências e verificar a situação das máquinas.
7. **Histórico:** os registros ficam armazenados para consultas e análises futuras.

## 📊 Informações gerenciadas

O sistema deverá permitir o registro e acompanhamento de informações como:

- Máquina e linha de produção.
- Data e horário da ocorrência.
- Operador responsável pelo registro.
- Motivo da parada.
- Descrição do problema identificado.
- Ação corretiva realizada.
- Horário de retorno da máquina à operação.
- Tempo total de parada.
- Status da ocorrência.

## 👥 Público-alvo

- **Operadores:** responsáveis pelo registro das ocorrências.
- **Supervisores:** responsáveis pelo acompanhamento das paradas e das ações realizadas.
- **Coordenadores:** responsáveis pela análise das ocorrências e acompanhamento dos indicadores.
- **Gerentes:** responsáveis pela visão geral do desempenho produtivo e tomada de decisões.

## 💡 Benefícios esperados

- Maior agilidade na comunicação de problemas.
- Redução da dependência de registros manuais e comunicação informal.
- Maior transparência sobre o que acontece no ambiente produtivo.
- Facilidade na identificação de problemas recorrentes.
- Melhor acompanhamento das ações corretivas.
- Disponibilidade de dados históricos para análise.
- Apoio à gestão da manutenção e da produção.
- Fortalecimento da cultura de melhoria contínua.

## 🚀 Visão futura

A evolução do sistema poderá incluir recursos como:

- Dashboard com indicadores de paradas.
- Cálculo automático do tempo de parada.
- Ranking de máquinas com maior número de ocorrências.
- Análise dos principais motivos de paradas.
- Indicadores de MTTR(Tempo Médio para Reparo) e MTBF(Tempo Médio entre Falhas).
- Relatórios por máquina, linha e período.
- Identificação de reincidências.
- Análise de dados para apoiar a tomada de decisão.
- Aplicação de inteligência artificial para identificar padrões e antecipar possíveis problemas.

## 🛠️ Tecnologias

*As tecnologias utilizadas foram React, TypeScript, Node.js, Prisma, PostgreSQL

---

## Como Rodar o projeto localmente
Como rodar o projeto localmente (npm install, configurar .env, npx prisma migrate dev, npm run dev no backend e no frontend).

**Status do projeto:** Em desenvolvimento.

**Objetivo principal:** Transformar ocorrências industriais em informações acessíveis, organizadas e úteis para a gestão da produção.

# Mapeamento de Eventos — Onboarding Emergencial
**Squad 1 · Onboarding & Ativação · Protótipo v0.2 · Mai/2026**

Convenções seguidas: [Guia de Eventos ArenaCash v1.0](../Guia_de_Eventos_ArenaCash.pdf)

---

## Contexto

Protótipo cobre o trecho crítico do funil de ativação: verificação facial (KYC) → espera de análise → conta aprovada → primeiro investimento. Problema estrutural que motiva a iniciativa: 31% de drop na etapa de liveness (bug SDK Unico, mar/26) + 880 tickets de suporte sobre status de KYC + ativação caída de 38% → 24% no Q1 2026.

Perguntas centrais que este mapeamento precisa responder:
- Em qual etapa do KYC ocorre o maior drop?
- Qual % de usuários aprovados toca em "Investir agora" na mesma sessão?
- O valor sugerido (R$ 260) influencia a escolha do ticket da primeira aplicação?

---

## Funil de ativação coberto

```
facial_verification_screen
  └─ camera_open_click
       └─ kyc_analysis_screen
            └─ account_approved_screen
                 └─ invest_now_click
                      └─ invest_modal_screen
                           └─ investment_confirmed  ← evento de ativação
```

---

## Tela 1 — Verificação Facial

> Passo 3 de 4 do onboarding. Câmera ativa para liveness check via SDK Unico. Drop crítico de 31% em mar/26.

| # | Nome do Evento | Propriedades | Gatilho | Pergunta que responde | Status |
|---|----------------|--------------|---------|----------------------|--------|
| 1 | `facial_verification_screen` | `user_id`, `entry_point`, `kyc_step`, `onboarding_progress` | Usuário visualiza a tela de verificação facial (step 3/4) | Qual % de usuários chega até esta etapa do KYC? | Pendente |
| 2 | `onboarding_back_click` | `user_id`, `current_step`, `screen_name` | Usuário toca no botão "Voltar" no header | Qual % abandona o fluxo ao voltar da verificação facial? | Pendente |
| 3 | `camera_open_click` | `user_id`, `attempt_number`, `screen_name` | Usuário toca no botão "Abrir câmera" | Qual % de usuários que chegam à tela efetivamente inicia a captura? | Pendente |
| 4 | `kyc_help_click` | `user_id`, `screen_name`, `kyc_step` | Usuário toca no link "Preciso de ajuda" | Quantos usuários pedem ajuda nesta etapa (proxy de fricção)? | Pendente |

---

## Tela 2 — KYC em Análise

> Tela de espera pós-biometria. Exibe timeline de progresso, SLA de 24h e CTA para explorar investimentos.

| # | Nome do Evento | Propriedades | Gatilho | Pergunta que responde | Status |
|---|----------------|--------------|---------|----------------------|--------|
| 5 | `kyc_analysis_screen` | `user_id`, `biometry_captured`, `kyc_provider` | Usuário visualiza a tela após envio da biometria | Qual % de usuários que abrem a câmera chegam até esta tela (biometria OK)? | Pendente |
| 6 | `explore_investments_click` | `user_id`, `screen_name`, `entry_point`, `kyc_status` | Usuário toca em "Explorar investimentos" | Qual % de usuários em análise explora o catálogo enquanto aguarda? | Pendente |
| 7 | `kyc_status_click` | `user_id`, `screen_name`, `time_since_submission_min` | Usuário toca em "Acompanhar status" | Quantos usuários consultam o status ativamente (indicador de ansiedade pós-KYC)? | Pendente |
| 8 | `nav_tab_click` | `user_id`, `tab_name`, `source_screen`, `kyc_status` | Usuário toca em qualquer aba do menu inferior | Quais abas são mais acessadas por usuários com KYC pendente? | Pendente |

---

## Tela 3 — Conta Aprovada → Primeira Aplicação

> Momento de ativação. KYC aprovado → sugestão imediata de CDB Banco Inter 13,5% a.a. + modal de confirmação de aporte.

### Tela principal

| # | Nome do Evento | Propriedades | Gatilho | Pergunta que responde | Status |
|---|----------------|--------------|---------|----------------------|--------|
| 9 | `account_approved_screen` | `user_id`, `kyc_approval_time_hours`, `days_since_signup`, `entry_point` | Usuário visualiza a tela após aprovação do KYC | Em quanto tempo (horas) usuários são aprovados? Qual % chega até esta tela? | Pendente |
| 10 | `notifications_click` | `user_id`, `screen_name`, `notification_badge_count` | Usuário toca no ícone de sino no header | Qual % de usuários recém-aprovados acessa notificações antes de investir? | Pendente |
| 11 | `suggested_asset_click` | `user_id`, `asset_id`, `asset_name`, `asset_type`, `asset_rate`, `entry_point` | Usuário toca no card de ativo sugerido (CDB Banco Inter) | O card de sugestão influencia a escolha do primeiro ativo? | Pendente |
| 12 | `invest_now_click` | `user_id`, `asset_id`, `asset_name`, `entry_point`, `suggested_amount_brl` | Usuário toca no CTA principal "Investir agora" | Qual % de usuários recém-aprovados toca em "Investir agora" na mesma sessão? | Pendente |
| 13 | `see_all_investments_click` | `user_id`, `screen_name`, `entry_point` | Usuário toca em "Ver todos os investimentos" | Qual % prefere explorar o catálogo ao invés de aceitar a sugestão direta? | Pendente |

### Modal — Confirmar investimento

> Acionado por `invest_now_click`. Exibe atalhos de valor (R$50 / R$100 / R$260 / R$500) + campo livre + projeção de 12 meses.

| # | Nome do Evento | Propriedades | Gatilho | Pergunta que responde | Status |
|---|----------------|--------------|---------|----------------------|--------|
| 14 | `invest_modal_screen` | `user_id`, `asset_id`, `asset_name`, `suggested_amount_brl`, `entry_point` | Modal "Quanto investir?" é exibido após toque em "Investir agora" | Qual % de usuários que tocam em "Investir agora" abrem o modal com sucesso? | Pendente |
| 15 | `quick_amount_selected` | `user_id`, `amount_brl`, `previous_amount_brl`, `is_suggested_amount` | Usuário toca em um dos botões de valor rápido (R$50, R$100, R$260, R$500) | Qual valor rápido é mais selecionado? O valor sugerido (R$260) é o mais escolhido? | Pendente |
| 16 | `investment_amount_changed` | `user_id`, `amount_brl`, `is_above_suggestion` | Usuário digita um valor customizado no campo "Outro valor" | Qual % de usuários altera o valor sugerido? Para mais ou para menos? | Pendente |
| 17 | `invest_modal_closed` | `user_id`, `amount_entered_brl`, `closed_without_confirming` | Usuário toca no botão X para fechar o modal sem confirmar | Qual % abandona o modal sem confirmar (drop final do funil)? | Pendente |
| 18 | `investment_confirmed` | `user_id`, `asset_id`, `asset_name`, `asset_type`, `amount_brl`, `is_first_investment`, `entry_point`, `used_quick_amount` | Usuário toca em "Confirmar R$ X,XX" | Qual % de usuários aprovados realiza o primeiro investimento na mesma sessão? (Métrica de ativação Q2) | Pendente |

### Modal — Lista de investimentos

> Acionado por `see_all_investments_click`. Exibe filtros por categoria (Todos / Renda Fixa / Renda Var. / Cripto) e 5 ativos.

| # | Nome do Evento | Propriedades | Gatilho | Pergunta que responde | Status |
|---|----------------|--------------|---------|----------------------|--------|
| 19 | `investment_list_modal_screen` | `user_id`, `entry_point`, `default_filter`, `assets_count` | Modal de lista de investimentos é exibido | Qual % de usuários explora o catálogo completo antes de investir? | Pendente |
| 20 | `investment_filter_applied` | `user_id`, `filter_value`, `previous_filter` | Usuário toca em filtro de categoria (Todos / rf / rv / cripto) | Qual categoria gera mais interesse em novos usuários recém-aprovados? | Pendente |
| 21 | `investment_list_asset_click` | `user_id`, `asset_id`, `asset_name`, `asset_type`, `asset_rate`, `position_in_list`, `active_filter` | Usuário toca em um card de ativo na lista | Qual ativo do catálogo gera mais cliques em novos usuários? | Pendente |
| 22 | `investment_list_modal_closed` | `user_id`, `filter_used`, `assets_viewed_count`, `navigated_to_invest` | Usuário fecha o modal da lista | Qual % de usuários que exploram a lista convertem para um investimento? | Pendente |

---

## Resumo do funil instrumentado

| Evento | Etapa no funil |
|--------|----------------|
| `facial_verification_screen` | 100% — chegaram na etapa de biometria |
| `camera_open_click` | X% — iniciaram a captura |
| `kyc_analysis_screen` | X% — biometria enviada com sucesso |
| `account_approved_screen` | X% — KYC aprovado |
| `invest_now_click` | X% — intenção de investir |
| `invest_modal_screen` | X% — modal aberto |
| `investment_confirmed` | **X% — ativados** ← métrica primária Q2 |

> A propriedade `is_first_investment: true` em `investment_confirmed` permite isolar a coorte de novos usuários em qualquer dashboard sem filtros adicionais.

---

## Propriedades globais (disparar em todos os eventos)

Estas propriedades devem ser enviadas automaticamente pela camada de tracking — não precisam ser declaradas evento a evento:

| Propriedade | Tipo | Descrição |
|-------------|------|-----------|
| `user_id` | string | ID único do usuário |
| `session_id` | string | ID da sessão corrente |
| `platform` | string | `ios` \| `android` |
| `app_version` | string | Versão do app (ex: `2.4.1`) |
| `timestamp_utc` | datetime | Momento exato do evento |

---

*Gerado em 16/05/2026 · Squad 1 — Onboarding & Ativação*

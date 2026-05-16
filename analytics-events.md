# Mapeamento de Eventos — Onboarding Emergencial: Bugs + KYC 24h

**Iniciativa:** Onboarding Emergencial · Squad 1 — Onboarding & Ativação  
**Versão:** 1.0 · Mai/2026  
**Fonte:** `07-prototipo/index.html` + `07-prototipo/script.js`  
**Convenções aplicadas:** Guia de Eventos ArenaCash v1.0

---

## Contexto

Este mapeamento cobre as 3 telas do protótipo interativo do fluxo de cadastro emergencial: Verificação Facial → KYC em Análise → Conta Aprovada/Primeira Aplicação. A iniciativa visa corrigir bugs críticos que derrubaram a ativação de 35% para 22% no Q1/26. O evento de ativação central é `investment_confirmed` — o primeiro investimento realizado.

---

## Funil de ativação

```
verification_screen
  └─ camera_open_click
       └─ camera_capture_started
            └─ camera_verified
                 └─ kyc_status_screen
                      └─ account_approved_screen
                           └─ invest_now_click  /  investment_list_open_click
                                └─ invest_modal_opened
                                     └─ investment_confirmed  ← EVENTO DE ATIVAÇÃO
```

---

## Tela 1 — Verificação Facial

### `verification_screen`

| Campo | Valor |
|---|---|
| **Tipo** | Visualização de tela |
| **Propriedades** | `user_id`, `plan_type`, `entry_point`, `kyc_step` (sempre `"facial"`) |
| **Gatilho** | Usuário chega na etapa de verificação facial do fluxo de cadastro |
| **Pergunta que responde** | Qual % dos usuários que iniciam o cadastro chegam à etapa de verificação facial? |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `camera_open_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `attempt_number` (1 na primeira vez) |
| **Gatilho** | Usuário toca no botão "Abrir câmera" |
| **Pergunta que responde** | Qual % dos usuários que visualizam a tela inicia efetivamente a captura? Queda aqui indica problema de instrução ou permissão de câmera. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `camera_capture_started`

| Campo | Valor |
|---|---|
| **Tipo** | Estado do sistema |
| **Propriedades** | `user_id`, `attempt_number`, `sdk_version` |
| **Gatilho** | SDK de liveness é inicializado e a animação de scanning começa |
| **Pergunta que responde** | Há diferença entre clicar no botão e o SDK efetivamente inicializar? A lacuna entre `camera_open_click` e este evento é onde o bug atual ocorre. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

> **Nota crítica para engenharia:** este evento deve ser disparado pelo SDK, não pela UI. É o principal instrumento para detectar regressões no SDK Unico. Adicionar `sdk_error_code` como propriedade opcional para capturar falhas silenciosas.

---

### `camera_verified`

| Campo | Valor |
|---|---|
| **Tipo** | Estado do sistema |
| **Propriedades** | `user_id`, `attempt_number`, `duration_s`, `success` (bool) |
| **Gatilho** | SDK retorna resultado da liveness check — sucesso ou falha |
| **Pergunta que responde** | Qual a taxa de sucesso na primeira tentativa de biometria? Com `attempt_number` é possível medir quantos usuários precisam de mais de uma tentativa. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `verification_back_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `kyc_step` (sempre `"facial"`), `camera_already_opened` (bool) |
| **Gatilho** | Usuário toca no botão "Voltar" na tela de verificação facial |
| **Pergunta que responde** | Quantos usuários tentam abandonar o fluxo nessa etapa? `camera_already_opened` diferencia quem desiste antes de tentar de quem desiste após uma falha. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `help_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `screen_name` (sempre `"verification"`), `camera_already_opened` (bool) |
| **Gatilho** | Usuário toca em "Preciso de ajuda" |
| **Pergunta que responde** | Em qual etapa do cadastro mais usuários buscam ajuda? `camera_already_opened` identifica se a busca de ajuda vem de dificuldade com a câmera (corroborando o bug) ou de dúvida prévia. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

## Tela 2 — KYC em Análise

### `kyc_status_screen`

| Campo | Valor |
|---|---|
| **Tipo** | Visualização de tela |
| **Propriedades** | `user_id`, `plan_type`, `entry_point` (`"biometria_success"` ou `"deep_link"`) |
| **Gatilho** | Usuário conclui a biometria e chega na tela de análise |
| **Pergunta que responde** | Qual % dos usuários que passam pela biometria chegam a esta tela sem erro? Queda aqui indica problema no handoff entre SDK e backend. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `kyc_status_check_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `time_since_submission_min` |
| **Gatilho** | Usuário toca em "Acompanhar status" |
| **Pergunta que responde** | Com que frequência usuários retornam para checar o status? Alta frequência indica que o SLA de 24h não está sendo comunicado com clareza suficiente. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `explore_investments_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `time_since_submission_min`, `kyc_status` (sempre `"pending"` aqui) |
| **Gatilho** | Usuário toca em "Explorar investimentos" enquanto aguarda aprovação do KYC |
| **Pergunta que responde** | Qual % dos usuários em espera do KYC explora o produto antes da aprovação? Alta taxa indica intenção forte de investir — esses usuários devem receber notificação push prioritária. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `nav_tab_click` *(telas 2 e 3)*

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `tab_name` (`"home"` / `"investir"` / `"carteira"` / `"cripto"` / `"perfil"`), `screen_name`, `is_locked` (bool) |
| **Gatilho** | Usuário toca em qualquer aba do menu de navegação inferior |
| **Pergunta que responde** | Quais seções do app os novos usuários tentam acessar durante o onboarding? `is_locked: true` revela frustração com áreas bloqueadas pré-KYC. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

## Tela 3 — Conta Aprovada / Primeira Aplicação

### `account_approved_screen`

| Campo | Valor |
|---|---|
| **Tipo** | Visualização de tela |
| **Propriedades** | `user_id`, `plan_type`, `kyc_duration_h`, `entry_point` (`"push_notification"` / `"app_open"` / `"deep_link"`) |
| **Gatilho** | KYC aprovado; usuário é redirecionado ou acessa a tela de conta ativa |
| **Pergunta que responde** | Qual o tempo médio entre envio da biometria e chegada nesta tela (`kyc_duration_h`)? Com o novo SLA de 24h, a meta é que `kyc_duration_h < 24` para ≥ 95% dos casos. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `notification_bell_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `unread_count` |
| **Gatilho** | Usuário toca no ícone de sino no header |
| **Pergunta que responde** | Qual % dos usuários recém-aprovados checam notificações imediatamente? |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `invest_now_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `plan_type`, `entry_point`, `days_since_approval` |
| **Gatilho** | Usuário toca no CTA primário "Investir agora" |
| **Pergunta que responde** | Qual % dos usuários com conta aprovada toca no CTA principal? Este é o indicador de intenção de ativação — a lacuna entre este evento e `investment_confirmed` revela fricção no modal. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `investment_list_open_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `entry_point` (`"see_all_button"` / `"nav_tab_investir"`) |
| **Gatilho** | Usuário toca em "Ver todos os investimentos" ou na aba "Investir" do nav |
| **Pergunta que responde** | Usuários que exploram a lista antes de confirmar têm ticket médio diferente dos que vão direto pelo CTA? |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `invest_modal_opened`

| Campo | Valor |
|---|---|
| **Tipo** | Estado do sistema |
| **Propriedades** | `user_id`, `triggered_by` (`"invest_now_click"` / `"list_card_click"`), `asset_id`, `asset_name`, `default_amount_brl` |
| **Gatilho** | Modal de confirmação de investimento é exibido ao usuário |
| **Pergunta que responde** | Qual % dos usuários que abrem o modal completam o investimento? A taxa de conversão modal → `investment_confirmed` revela eficácia do UX da tela de confirmação. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `invest_quick_amount_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `amount_brl`, `position` (1–4) |
| **Gatilho** | Usuário toca em um dos valores rápidos no modal (R$ 50, R$ 100, R$ 260, R$ 500) |
| **Pergunta que responde** | Qual o valor de aporte mais escolhido pelos novos usuários? Guia decisões sobre o valor pré-selecionado (atualmente R$ 260, baseado no ticket médio do Q1/26). |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `invest_amount_changed`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `amount_brl`, `is_valid` (bool) |
| **Gatilho** | Usuário altera o campo de valor personalizado no modal |
| **Pergunta que responde** | Usuários que digitam valor customizado têm ticket médio diferente dos que usam valores rápidos? `is_valid: false` sinaliza tentativas com valores fora do range, indicando expectativas não atendidas. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `investment_confirmed` ⭐ *evento de ativação*

| Campo | Valor |
|---|---|
| **Tipo** | Estado do sistema |
| **Propriedades** | `user_id`, `asset_id`, `asset_name`, `asset_type`, `amount_brl`, `is_first_investment` (sempre `true` aqui), `entry_point` |
| **Gatilho** | Usuário toca em "Confirmar R$ X" com valor válido no modal |
| **Pergunta que responde** | **Este é o evento de ativação da iniciativa.** Qual % dos usuários aprovados no KYC realiza o primeiro investimento? Meta Q2: 40% de ativação (era 22% em mar/26). `entry_point` permite comparar conversão via CTA direto vs. lista de investimentos. |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `investment_filter_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `filter_selected` (`"todos"` / `"rf"` / `"rv"` / `"cripto"`), `previous_filter` |
| **Gatilho** | Usuário toca em um botão de filtro de categoria na lista de investimentos |
| **Pergunta que responde** | Qual categoria de investimento atrai mais os novos usuários no momento de ativação? |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

### `investment_list_card_click`

| Campo | Valor |
|---|---|
| **Tipo** | Interação |
| **Propriedades** | `user_id`, `asset_id`, `asset_name`, `asset_type`, `rate_shown`, `position_in_list`, `active_filter` |
| **Gatilho** | Usuário toca em um card de produto na lista de investimentos |
| **Pergunta que responde** | Qual produto da lista mais converte para o modal de confirmação? `position_in_list` identifica viés de ordenação — produtos no topo convertem mais por posição ou por relevância? |
| **Status** | Pendente |
| **Responsável** | |
| **Sprint** | |

---

## Resumo

| # | Evento | Tela | Tipo |
|---|--------|------|------|
| 1 | `verification_screen` | Tela 1 | Visualização |
| 2 | `camera_open_click` | Tela 1 | Interação |
| 3 | `camera_capture_started` | Tela 1 | Estado do sistema |
| 4 | `camera_verified` | Tela 1 | Estado do sistema |
| 5 | `verification_back_click` | Tela 1 | Interação |
| 6 | `help_click` | Tela 1 | Interação |
| 7 | `kyc_status_screen` | Tela 2 | Visualização |
| 8 | `kyc_status_check_click` | Tela 2 | Interação |
| 9 | `explore_investments_click` | Tela 2 | Interação |
| 10 | `nav_tab_click` | Telas 2 e 3 | Interação |
| 11 | `account_approved_screen` | Tela 3 | Visualização |
| 12 | `notification_bell_click` | Tela 3 | Interação |
| 13 | `invest_now_click` | Tela 3 | Interação |
| 14 | `investment_list_open_click` | Tela 3 | Interação |
| 15 | `invest_modal_opened` | Tela 3 (modal) | Estado do sistema |
| 16 | `invest_quick_amount_click` | Tela 3 (modal) | Interação |
| 17 | `invest_amount_changed` | Tela 3 (modal) | Interação |
| 18 ⭐ | `investment_confirmed` | Tela 3 (modal) | **Ativação** |
| 19 | `investment_filter_click` | Tela 3 (modal lista) | Interação |
| 20 | `investment_list_card_click` | Tela 3 (modal lista) | Interação |

**Total:** 20 eventos · 3 telas · 3 visualizações de tela · 11 interações · 4 estados do sistema · 2 modais

---

## Perguntas de negócio respondidas pelo conjunto

1. Em qual etapa exata do funil mais usuários abandonam o cadastro?
2. O novo SDK corrigiu a taxa de falha na liveness? (`camera_verified` com `success: false`)
3. O SLA de 24h está sendo cumprido? (`kyc_duration_h` em `account_approved_screen`)
4. Qual % dos usuários aprovados ativa (faz o primeiro investimento)? → meta Q2: 40%
5. Qual o caminho até a ativação que mais converte — CTA direto ou exploração da lista?
6. Qual valor de aporte é mais natural para os novos usuários?
7. Usuários que procuram ajuda durante a biometria são os mesmos que encontram o bug do SDK?

---

> **Próximo passo sugerido:** revisar `camera_capture_started` e `camera_verified` com Diego Almeida (CTO) para confirmar que o SDK Unico suporta instrumentação nessas camadas. Sem esses dois eventos, é impossível medir o impacto real do bug fix.

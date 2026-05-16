'use strict';

/* ─────────────────────────────────────────────────────────
   ArenaCash — Protótipo interativo v0.2
   Navegação entre telas, simulação de câmera,
   modais, filtros, formulário com validação.
───────────────────────────────────────────────────────── */

// ── Analytics ─────────────────────────────────────────────

const SESSION_ID = 'sess_' + Math.random().toString(36).slice(2, 10);
const NAV_TABS   = ['home', 'investir', 'carteira', 'cripto', 'perfil'];

/**
 * Dispara um evento de analytics no console.
 * Segue convenções do Guia de Eventos ArenaCash v1.0:
 * snake_case, {objeto}_{ação}, propriedades com pergunta de produto vinculada.
 */
function track(eventName, properties = {}) {
  console.log('[analytics]', eventName, {
    event: eventName,
    properties: {
      user_id:       'user_demo_001',
      session_id:    SESSION_ID,
      platform:      'web_prototype',
      app_version:   '0.2',
      timestamp_utc: new Date().toISOString(),
      ...properties,
    },
  });
}

// ── Helpers ───────────────────────────────────────────────

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function fmtBRL(n) {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ── Toast ─────────────────────────────────────────────────

function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.textContent = msg;
  $('#toast-container').appendChild(el);
  requestAnimationFrame(() => el.classList.add('toast--show'));
  setTimeout(() => {
    el.classList.remove('toast--show');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  }, 3200);
}

// ── Navegação ─────────────────────────────────────────────

let current = 0;

function goTo(n) {
  const all = $$('.screen-view');
  if (n < 0 || n >= all.length) return;
  all[current].classList.remove('screen-view--active');
  all[current].classList.add('screen-view--hidden');
  all[n].classList.remove('screen-view--hidden');
  all[n].classList.add('screen-view--active');
  current = n;
}

// ── Modal ─────────────────────────────────────────────────

function openModal(id) {
  $('#' + id).classList.add('modal--open');
}

function closeModal(id) {
  $('#' + id).classList.remove('modal--open');
}

// ── Tela 1 — Verificação Facial ───────────────────────────
// Evento de visualização: facial_verification_screen (disparado no DOMContentLoaded)

function initTela1() {
  let cameraAttempts = 0;

  // Evento #2 — onboarding_back_click
  // Pergunta: qual % abandona o fluxo ao voltar da verificação facial?
  $('#s1-back').addEventListener('click', () => {
    track('onboarding_back_click', {
      current_step: 'facial_verification',
      screen_name:  'facial_verification_screen',
    });
    toast('Esta é a primeira etapa do cadastro.', 'info');
  });

  // Evento #4 — kyc_help_click
  // Pergunta: quantos usuários pedem ajuda nesta etapa (proxy de fricção)?
  $('#s1-help').addEventListener('click', () => {
    track('kyc_help_click', {
      screen_name: 'facial_verification_screen',
      kyc_step:    'facial',
    });
    toast('Suporte: suporte@arenacash.com.br · (11) 4000-1234', 'info');
  });

  // Evento #3 — camera_open_click
  // Pergunta: qual % de usuários que chegam à tela efetivamente inicia a captura?
  let scanning = false;
  $('#s1-camera-btn').addEventListener('click', () => {
    if (scanning) return;
    scanning = true;
    cameraAttempts += 1;

    track('camera_open_click', {
      attempt_number: cameraAttempts,
      screen_name:    'facial_verification_screen',
    });

    const btn     = $('#s1-camera-btn');
    const area    = $('#s1-camera-area');
    const labelEl = $('#s1-camera-label');
    const faceEl  = $('#s1-face-icon');

    btn.disabled = true;
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="spin">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
      Capturando…`;

    area.classList.add('camera--scanning');
    labelEl.innerHTML = '<span class="dot dot--pulse"></span> Capturando…';

    setTimeout(() => {
      // Evento sugerido — kyc_biometry_captured ({objeto}_{estado}, Guia §2)
      // Não está no mapeamento original; preenche gap entre camera_open_click e kyc_analysis_screen.
      // Pergunta: qual % de usuários que abrem a câmera têm biometria capturada com sucesso?
      track('kyc_biometry_captured', {
        kyc_provider:   'unico',
        attempt_number: cameraAttempts,
        screen_name:    'facial_verification_screen',
      });

      area.classList.remove('camera--scanning');
      area.classList.add('camera--ok');

      labelEl.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1FA05B"
             stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Verificado`;

      faceEl.innerHTML = `
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#1FA05B"
             stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4"/>
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
        </svg>`;

      toast('Selfie capturada e verificada!', 'success');

      setTimeout(() => {
        // Evento #5 — kyc_analysis_screen (screen view da tela 2)
        // Pergunta: qual % de usuários que abrem a câmera chegam à tela de análise?
        track('kyc_analysis_screen', {
          biometry_captured: true,
          kyc_provider:      'unico',
        });
        goTo(1);
      }, 1100);
    }, 2600);
  });
}

// ── Tela 2 — KYC em Análise ───────────────────────────────

let kycAnalysisStartTime = null;

function initTela2() {
  // Evento #6 — explore_investments_click
  // Pergunta: qual % de usuários em análise explora o catálogo enquanto aguarda?
  $('#s2-explore').addEventListener('click', () => {
    track('explore_investments_click', {
      screen_name: 'kyc_analysis_screen',
      entry_point: 'kyc_analysis',
      kyc_status:  'pending',
    });

    // Evento #9 — account_approved_screen (screen view da tela 3)
    // Disparado aqui pois é o único caminho de entrada no protótipo.
    // Pergunta: qual % de usuários chega à tela de conta aprovada?
    track('account_approved_screen', {
      kyc_approval_time_hours: 0,
      days_since_signup:       0,
      entry_point:             'explore_investments_click',
    });

    goTo(2);
  });

  // Evento #7 — kyc_status_click
  // Pergunta: quantos usuários consultam o status ativamente (indicador de ansiedade pós-KYC)?
  $('#s2-status').addEventListener('click', () => {
    const minutesSinceSubmission = kycAnalysisStartTime
      ? Math.round((Date.now() - kycAnalysisStartTime) / 60000)
      : 0;

    track('kyc_status_click', {
      screen_name:                 'kyc_analysis_screen',
      time_since_submission_min:   minutesSinceSubmission,
    });

    const tl = $('#s2-timeline');
    tl.classList.add('timeline--pulse');
    tl.addEventListener('animationend', () => tl.classList.remove('timeline--pulse'), { once: true });
    toast('Análise em andamento — previsão: menos de 24h', 'info');
  });

  // Evento #8 — nav_tab_click (conta ainda não aprovada)
  // Pergunta: quais abas são mais acessadas por usuários com KYC pendente?
  $$('#screen-1 .nav-tab').forEach((tab, i) => {
    if (i === 0) return; // aba Home já está ativa, sem interação relevante
    tab.addEventListener('click', () => {
      track('nav_tab_click', {
        tab_name:     NAV_TABS[i],
        source_screen: 'kyc_analysis_screen',
        kyc_status:   'pending',
      });
      toast('Disponível após aprovação da conta', 'info');
    });
  });
}

// ── Tela 3 — Conta Aprovada ────────────────────────────────

function initTela3() {
  // Evento #10 — notifications_click
  // Pergunta: qual % de usuários recém-aprovados acessa notificações antes de investir?
  $('#s3-bell').addEventListener('click', () => {
    track('notifications_click', {
      screen_name:              'account_approved_screen',
      notification_badge_count: 1,
    });
    toast('✓ Conta aprovada — bem-vindo à ArenaCash!', 'success');
  });

  // Evento #11 — suggested_asset_click
  // Pergunta: o card de sugestão influencia a escolha do primeiro ativo?
  $('.investment-card').addEventListener('click', () => {
    track('suggested_asset_click', {
      asset_id:   'cdb_banco_inter_001',
      asset_name: 'CDB Banco Inter',
      asset_type: 'renda_fixa',
      asset_rate: 13.5,
      entry_point: 'account_approved_screen',
    });
  });

  // Evento #12 — invest_now_click  +  Evento #14 — invest_modal_screen
  // Pergunta: qual % de usuários recém-aprovados toca em "Investir agora" na mesma sessão?
  $('#s3-invest').addEventListener('click', () => {
    track('invest_now_click', {
      asset_id:             'cdb_banco_inter_001',
      asset_name:           'CDB Banco Inter',
      entry_point:          'account_approved_screen',
      suggested_amount_brl: 260,
    });
    track('invest_modal_screen', {
      asset_id:             'cdb_banco_inter_001',
      asset_name:           'CDB Banco Inter',
      suggested_amount_brl: 260,
      entry_point:          'invest_now_click',
    });
    openModal('modal-invest');
  });

  // Evento #13 — see_all_investments_click  +  Evento #19 — investment_list_modal_screen
  // Pergunta: qual % prefere explorar o catálogo ao invés de aceitar a sugestão direta?
  $('#s3-see-all').addEventListener('click', () => {
    track('see_all_investments_click', {
      screen_name: 'account_approved_screen',
      entry_point: 'account_approved_screen',
    });
    track('investment_list_modal_screen', {
      entry_point:    'see_all_investments_click',
      default_filter: 'todos',
      assets_count:   5,
    });
    openModal('modal-list');
  });

  // Evento #8 — nav_tab_click (conta aprovada)
  // Pergunta: qual aba é mais acessada logo após a aprovação?
  $$('#screen-2 .nav-tab').forEach((tab, i) => {
    tab.addEventListener('click', () => {
      track('nav_tab_click', {
        tab_name:      NAV_TABS[i],
        source_screen: 'account_approved_screen',
        kyc_status:    'approved',
      });
      if (i === 1) {
        $$('#screen-2 .nav-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        track('investment_list_modal_screen', {
          entry_point:    'nav_tab_investir',
          default_filter: 'todos',
          assets_count:   5,
        });
        openModal('modal-list');
      } else if (i === 0) {
        $$('#screen-2 .nav-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      } else {
        toast('Em breve disponível', 'info');
      }
    });
  });
}

// ── Modal: Investimento ────────────────────────────────────

function initModalInvest() {
  const input   = $('#invest-amount');
  const confirm = $('#invest-confirm');
  const error   = $('#invest-error');
  const proj    = $('#invest-projection');

  function calcProj(v) {
    return `R$ ${fmtBRL(v * 1.135)}`;
  }

  function validate() {
    const v = parseFloat(String(input.value).replace(',', '.'));
    if (!input.value || isNaN(v) || v <= 0) {
      error.textContent = 'Informe um valor.';
      confirm.disabled = true;
      proj.textContent = '—';
      return;
    }
    if (v < 1) {
      error.textContent = 'Valor mínimo: R$ 1,00.';
      confirm.disabled = true;
      proj.textContent = '—';
      return;
    }
    if (v > 10000) {
      error.textContent = 'Para valores acima de R$ 10.000, use a seção completa de investimentos.';
      confirm.disabled = true;
      proj.textContent = '—';
      return;
    }
    error.textContent = '';
    confirm.disabled = false;
    confirm.textContent = `Confirmar R$ ${fmtBRL(v)}`;
    proj.textContent = calcProj(v);
  }

  // Evento #15 — quick_amount_selected
  // Pergunta: qual valor rápido é mais selecionado? O sugerido (R$260) é o mais escolhido?
  $$('.quick-amount').forEach(btn => {
    btn.addEventListener('click', () => {
      const prevAmount = parseFloat(input.value) || 0;
      $$('.quick-amount').forEach(b => b.classList.remove('qa--selected'));
      btn.classList.add('qa--selected');
      input.value = btn.dataset.amount;

      track('quick_amount_selected', {
        amount_brl:          parseFloat(btn.dataset.amount),
        previous_amount_brl: prevAmount,
        is_suggested_amount: btn.dataset.amount === '260',
      });

      validate();
    });
  });

  // Evento #16 — investment_amount_changed (debounced para não poluir o console)
  // Pergunta: qual % de usuários altera o valor sugerido? Para mais ou para menos?
  let amountDebounce;
  input.addEventListener('input', () => {
    $$('.quick-amount').forEach(b => b.classList.remove('qa--selected'));
    validate();
    clearTimeout(amountDebounce);
    amountDebounce = setTimeout(() => {
      const v = parseFloat(String(input.value).replace(',', '.'));
      if (!isNaN(v) && v > 0) {
        track('investment_amount_changed', {
          amount_brl:         v,
          is_above_suggestion: v > 260,
        });
      }
    }, 600);
  });

  // Evento #18 — investment_confirmed
  // Pergunta: qual % de usuários aprovados realiza o primeiro investimento na mesma sessão? (métrica de ativação Q2)
  confirm.addEventListener('click', () => {
    const v         = parseFloat(input.value);
    const usedQuick = !!$('.quick-amount.qa--selected');
    track('investment_confirmed', {
      asset_id:            'cdb_banco_inter_001',
      asset_name:          'CDB Banco Inter',
      asset_type:          'renda_fixa',
      amount_brl:          v,
      is_first_investment: true,
      entry_point:         'invest_now_click',
      used_quick_amount:   usedQuick,
    });
    closeModal('modal-invest');
    toast(`Investimento de R$ ${fmtBRL(v)} realizado! Rendimento de 13,5% a.a.`, 'success');
  });

  // Evento #17 — invest_modal_closed (botão X)
  // Pergunta: qual % abandona o modal sem confirmar (drop final do funil)?
  $('#invest-close').addEventListener('click', () => {
    track('invest_modal_closed', {
      amount_entered_brl:        parseFloat(input.value) || 0,
      closed_without_confirming: true,
    });
    closeModal('modal-invest');
  });

  // Evento #17 — invest_modal_closed (clique no backdrop)
  $('#modal-invest').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      track('invest_modal_closed', {
        amount_entered_brl:        parseFloat(input.value) || 0,
        closed_without_confirming: true,
      });
      closeModal('modal-invest');
    }
  });

  validate();
}

// ── Modal: Lista de investimentos ──────────────────────────

function initModalList() {
  let activeFilter          = 'todos';
  let listNavigatedToInvest = false;

  // Evento #20 — investment_filter_applied
  // Pergunta: qual categoria gera mais interesse em novos usuários recém-aprovados?
  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const prevFilter = activeFilter;
      $$('.filter-btn').forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');
      activeFilter = btn.dataset.cat;

      track('investment_filter_applied', {
        filter_value:    activeFilter,
        previous_filter: prevFilter,
      });

      $$('.list-card').forEach(card => {
        card.style.display =
          (activeFilter === 'todos' || card.dataset.cat === activeFilter) ? 'flex' : 'none';
      });
    });
  });

  // Evento #21 — investment_list_asset_click  +  Evento #14 — invest_modal_screen
  // Pergunta: qual ativo do catálogo gera mais cliques em novos usuários?
  $$('.list-card').forEach((card, i) => {
    card.addEventListener('click', () => {
      const assetName = card.querySelector('.list-card-name')?.textContent.trim() || '';
      const assetType = card.dataset.cat;
      const assetRate = card.querySelector('.list-card-rate')?.textContent.replace(/\s+/g, ' ').trim() || '';

      track('investment_list_asset_click', {
        asset_id:         `${assetType}_${i + 1}`,
        asset_name:       assetName,
        asset_type:       assetType,
        asset_rate:       assetRate,
        position_in_list: i + 1,
        active_filter:    activeFilter,
      });

      listNavigatedToInvest = true;

      track('invest_modal_screen', {
        asset_id:             `${assetType}_${i + 1}`,
        asset_name:           assetName,
        suggested_amount_brl: 260,
        entry_point:          'investment_list_asset_click',
      });

      closeModal('modal-list');
      openModal('modal-invest');
    });
  });

  // Evento #22 — investment_list_modal_closed (botão X e backdrop)
  // Pergunta: qual % de usuários que exploram a lista convertem para um investimento?
  function closeList() {
    const visibleCount = $$('.list-card').filter(c => c.style.display !== 'none').length;
    track('investment_list_modal_closed', {
      filter_used:         activeFilter,
      assets_visible_count: visibleCount,
      navigated_to_invest: listNavigatedToInvest,
    });
    listNavigatedToInvest = false;
    closeModal('modal-list');
  }

  $('#list-close').addEventListener('click', closeList);
  $('#modal-list').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeList();
  });
}

// ── Init ──────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  $$('.screen-view').forEach((v, i) => {
    if (i === 0) v.classList.add('screen-view--active');
    else v.classList.add('screen-view--hidden');
  });

  // Evento #1 — facial_verification_screen (tela inicial, não passa por goTo)
  // Pergunta: qual % de usuários chega até a etapa de biometria do onboarding?
  track('facial_verification_screen', {
    entry_point:          'app_launch',
    kyc_step:             'facial',
    onboarding_progress:  '3_of_4',
  });

  kycAnalysisStartTime = null;

  initTela1();
  initTela2();
  initTela3();
  initModalInvest();
  initModalList();
});

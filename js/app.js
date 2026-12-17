const mapViewport = document.getElementById('mapViewport');
const bairrosLayer = document.getElementById('bairros-layer');
const mapTooltip = document.getElementById('mapTooltip');
const tooltipDot = document.getElementById('tooltipDot');
const tooltipTitle = document.getElementById('tooltipTitle');
const onboardingTooltip = document.getElementById('onboardingTooltip');
const closeOnboardingBtn = document.getElementById('closeOnboardingBtn');
const searchOverlay = document.getElementById('searchOverlay');
const selectedBairroBadge = document.getElementById('selectedBairroBadge');
const selectedBairroDot = document.getElementById('selectedBairroDot');
const selectedBairroTitle = document.getElementById('selectedBairroTitle');
const streetInput = document.getElementById('streetInput');
const cepSearchForm = document.getElementById('cepSearchForm');
const suggestionsBox = document.getElementById('suggestionsBox');
const suggestionsList = document.getElementById('suggestionsList');
const sugBairroName = document.getElementById('sugBairroName');
const resultCard = document.getElementById('resultCard');
const resultCepValue = document.getElementById('resultCepValue');
const resultStreetName = document.getElementById('resultStreetName');
const resultBairroInfo = document.getElementById('resultBairroInfo');
const copyCepBtn = document.getElementById('copyCepBtn');
const copyBtnText = document.getElementById('copyBtnText');
const resetMapBtn = document.getElementById('resetMapBtn');
const helperHint = document.getElementById('helperHint');
const crossBairroCard = document.getElementById('crossBairroCard');
const crossMsg = document.getElementById('crossMsg');
const crossCepValue = document.getElementById('crossCepValue');
const crossStreetName = document.getElementById('crossStreetName');
const crossBairroInfo = document.getElementById('crossBairroInfo');
const copyCrossCepBtn = document.getElementById('copyCrossCepBtn');
const copyCrossBtnText = document.getElementById('copyCrossBtnText');
const notFoundCard = document.getElementById('notFoundCard');
const notFoundTitle = document.getElementById('notFoundTitle');
const notFoundMsg = document.getElementById('notFoundMsg');
const outrosBairrosSection = document.getElementById('outrosBairrosSection');
const helpToggleBtn = document.getElementById('helpToggleBtn');
const topControls = document.getElementById('topControls');
const avisoTransicaoBtn = document.getElementById('avisoTransicaoBtn');
const transicaoCard = document.getElementById('transicaoCard');
const transicaoBody = document.getElementById('transicaoBody');
const closeTransicaoBtn = document.getElementById('closeTransicaoBtn');
const privacidadeBtn = document.getElementById('privacidadeBtn');
const privacidadeCard = document.getElementById('privacidadeCard');
const privacidadeBody = document.getElementById('privacidadeBody');
const closePrivacidadeBtn = document.getElementById('closePrivacidadeBtn');
const sobreBtn = document.getElementById('sobreBtn');
const sobreCard = document.getElementById('sobreCard');
const sobreBody = document.getElementById('sobreBody');
const closeSobreBtn = document.getElementById('closeSobreBtn');
const faqBtn = document.getElementById('faqBtn');
const faqCard = document.getElementById('faqCard');
const faqBody = document.getElementById('faqBody');
const closeFaqBtn = document.getElementById('closeFaqBtn');
const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyEmailText = document.getElementById('copyEmailText');
const liveAnnouncer = document.getElementById('liveAnnouncer');
const voiceSearchBtn = document.getElementById('voiceSearchBtn');
const voiceMuteToggleBtn = document.getElementById('voiceMuteToggleBtn');
const voiceMuteIcon = document.getElementById('voiceMuteIcon');
const voiceMuteText = document.getElementById('voiceMuteText');
const speakCepBtn = document.getElementById('speakCepBtn');
const speakCrossCepBtn = document.getElementById('speakCrossCepBtn');
const seoBairrosDirectory = document.getElementById('seoBairrosDirectory');

let isHelpOpen = false;
let helpInactivityTimer = null;
let transicaoAutoCloseTimer = null;
let lastFocusedBeforeSearch = null;
let pendingVoiceSpeak = false;
let activeRecognition = null;
let isVoiceOutputEnabled = true;

try {
  const savedVoicePref = localStorage.getItem('imbe_cep_voice_enabled');
  if (savedVoicePref === 'false') isVoiceOutputEnabled = false;
} catch (err) { }

function announce(message) {
  if (!liveAnnouncer) return;
  liveAnnouncer.textContent = '';
  setTimeout(() => {
    liveAnnouncer.textContent = message;
  }, 30);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatarCepParaFala(cep) {
  return String(cep || '').replace('-', ', ');
}

function pararFala() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (err) { }
  }
}

function atualizarEstadoBotaoMudo() {
  if (!voiceMuteToggleBtn) return;
  voiceMuteToggleBtn.classList.toggle('is-muted', !isVoiceOutputEnabled);
  voiceMuteToggleBtn.setAttribute('aria-pressed', String(!isVoiceOutputEnabled));
  voiceMuteToggleBtn.setAttribute('aria-label', isVoiceOutputEnabled ? 'Desativar leitura por voz' : 'Ativar leitura por voz');
  if (voiceMuteIcon) voiceMuteIcon.textContent = isVoiceOutputEnabled ? '🔊' : '🔇';
  if (voiceMuteText) voiceMuteText.textContent = isVoiceOutputEnabled ? 'Voz Ativa' : 'Voz Muda';
  if (speakCepBtn) speakCepBtn.classList.toggle('hidden', !isVoiceOutputEnabled);
  if (speakCrossCepBtn) speakCrossCepBtn.classList.toggle('hidden', !isVoiceOutputEnabled);
}

function falarTexto(texto, onEndCallback = null) {
  if (!isVoiceOutputEnabled || !('speechSynthesis' in window) || !texto) {
    if (typeof onEndCallback === 'function') onEndCallback(false);
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (typeof onEndCallback === 'function') onEndCallback(true);
    };
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    if (typeof onEndCallback === 'function') onEndCallback(false);
  }
}

function initVoiceFeatures() {
  if ('speechSynthesis' in window) {
    if (voiceMuteToggleBtn) {
      voiceMuteToggleBtn.classList.remove('hidden');
      voiceMuteToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isVoiceOutputEnabled = !isVoiceOutputEnabled;
        try {
          localStorage.setItem('imbe_cep_voice_enabled', String(isVoiceOutputEnabled));
        } catch (err) { }
        if (!isVoiceOutputEnabled) {
          pararFala();
          announce('Leitura por voz desativada.');
        } else {
          announce('Leitura por voz ativada.');
        }
        atualizarEstadoBotaoMudo();
        iniciarTimerAjuda(5000);
      });
    }
    atualizarEstadoBotaoMudo();
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec && voiceSearchBtn) {
    voiceSearchBtn.classList.remove('hidden');
    voiceSearchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeRecognition) {
        activeRecognition.stop();
        return;
      }

      const recognition = new SpeechRec();
      recognition.lang = 'pt-BR';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      activeRecognition = recognition;

      voiceSearchBtn.classList.add('is-listening');
      voiceSearchBtn.setAttribute('aria-pressed', 'true');
      voiceSearchBtn.setAttribute('aria-label', 'Ouvindo endereço. Clique para parar');
      announce('Ouvindo. Fale o nome da rua ou avenida.');

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          streetInput.value = transcript;
          pendingVoiceSpeak = true;
          showCepResult(transcript);
        }
      };

      recognition.onerror = () => {
        announce('Não foi possível reconhecer a voz. Tente digitar ou falar novamente.');
      };

      recognition.onend = () => {
        activeRecognition = null;
        voiceSearchBtn.classList.remove('is-listening');
        voiceSearchBtn.setAttribute('aria-pressed', 'false');
        voiceSearchBtn.setAttribute('aria-label', 'Buscar endereço por voz');
      };

      try {
        recognition.start();
      } catch (err) {
        activeRecognition = null;
        voiceSearchBtn.classList.remove('is-listening');
        voiceSearchBtn.setAttribute('aria-pressed', 'false');
      }
    });
  }

  if (speakCepBtn) {
    speakCepBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const cep = resultCepValue.textContent;
      const desc = resultStreetName.textContent;
      falarTexto(`CEP ${formatarCepParaFala(cep)}. ${desc}`);
    });
  }

  if (speakCrossCepBtn) {
    speakCrossCepBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const cep = crossCepValue.textContent;
      const desc = crossStreetName.textContent;
      falarTexto(`Atenção, bairro diferente. ${crossMsg.textContent} CEP ${formatarCepParaFala(cep)}. ${desc}`);
    });
  }
}

function abrirPainelAjuda() {
  if (helpInactivityTimer) clearTimeout(helpInactivityTimer);
  if (transicaoAutoCloseTimer) clearTimeout(transicaoAutoCloseTimer);

  isHelpOpen = true;
  helpToggleBtn.setAttribute('aria-expanded', 'true');

  helpToggleBtn.classList.add('hidden');
  helpToggleBtn.classList.remove('help-bounce-in');

  topControls.classList.remove('hidden');
  topControls.classList.remove('bounce-in');
  void topControls.offsetWidth;
  topControls.classList.add('bounce-in');

  iniciarTimerAjuda(5000);
}

function fecharPainelAjuda(comBounce = true) {
  if (helpInactivityTimer) {
    clearTimeout(helpInactivityTimer);
    helpInactivityTimer = null;
  }
  if (transicaoAutoCloseTimer) {
    clearTimeout(transicaoAutoCloseTimer);
    transicaoAutoCloseTimer = null;
  }

  // Se o painel já estava fechado, não executa nenhuma animação ou reflow
  if (!isHelpOpen) return;
  isHelpOpen = false;
  pararFala();
  helpToggleBtn.setAttribute('aria-expanded', 'false');

  getInfoCards().forEach(({ card, triggerBtn }) => {
    if (card && triggerBtn) {
      card.classList.remove('visible');
      card.setAttribute('aria-hidden', 'true');
      triggerBtn.setAttribute('aria-expanded', 'false');
    }
  });
  topControls.classList.add('hidden');
  topControls.classList.remove('bounce-in');

  if (!selectedBairro) {
    helpToggleBtn.classList.remove('hidden');
    helpToggleBtn.classList.remove('help-bounce-in');
    if (comBounce) {
      helpToggleBtn.getBoundingClientRect();
      helpToggleBtn.classList.add('help-bounce-in');
    }
  }
}

function iniciarTimerAjuda(ms = 5000) {
  if (helpInactivityTimer) clearTimeout(helpInactivityTimer);
  helpInactivityTimer = setTimeout(() => {
    fecharPainelAjuda(true);
  }, ms);
}

function fecharCardInformativo(card, triggerBtn, retornarFoco = false) {
  if (!card || !triggerBtn) return;
  if (transicaoAutoCloseTimer) {
    clearTimeout(transicaoAutoCloseTimer);
    transicaoAutoCloseTimer = null;
  }
  pararFala();
  card.classList.remove('visible');
  card.setAttribute('aria-hidden', 'true');
  triggerBtn.setAttribute('aria-expanded', 'false');
  if (retornarFoco) triggerBtn.focus();
  iniciarTimerAjuda(5000);
}

function agendarFechamentoCard(card, triggerBtn, ms = 6000) {
  if (transicaoAutoCloseTimer) clearTimeout(transicaoAutoCloseTimer);
  transicaoAutoCloseTimer = setTimeout(() => {
    fecharCardInformativo(card, triggerBtn, false);
  }, ms);
}

function getInfoCards() {
  return [
    { card: transicaoCard, triggerBtn: avisoTransicaoBtn },
    { card: privacidadeCard, triggerBtn: privacidadeBtn },
    { card: sobreCard, triggerBtn: sobreBtn },
    { card: faqCard, triggerBtn: faqBtn }
  ];
}

function abrirCardInformativo({ card, triggerBtn, closeBtn, bodyEl, titlePrefix, fallbackMs = 10000, maxVoiceMs = 20000, formatText = null }) {
  if (!card || !triggerBtn || !closeBtn) return;
  if (helpInactivityTimer) {
    clearTimeout(helpInactivityTimer);
    helpInactivityTimer = null;
  }
  if (transicaoAutoCloseTimer) {
    clearTimeout(transicaoAutoCloseTimer);
    transicaoAutoCloseTimer = null;
  }

  // Fecha os outros cards informativos caso estejam abertos para evitar sobreposição
  getInfoCards().forEach(({ card: otherCard, triggerBtn: otherBtn }) => {
    if (otherCard && otherBtn && otherCard !== card && otherCard.classList.contains('visible')) {
      otherCard.classList.remove('visible');
      otherCard.setAttribute('aria-hidden', 'true');
      otherBtn.setAttribute('aria-expanded', 'false');
    }
  });

  isHelpOpen = true;
  card.classList.add('visible');
  card.setAttribute('aria-hidden', 'false');
  triggerBtn.setAttribute('aria-expanded', 'true');
  setTimeout(() => closeBtn.focus(), 60);

  let texto = bodyEl ? bodyEl.textContent.replace(/\s+/g, ' ').trim() : '';
  if (typeof formatText === 'function') texto = formatText(texto);

  if (isVoiceOutputEnabled && 'speechSynthesis' in window && texto) {
    falarTexto(`${titlePrefix}. ${texto}`, () => {
      if (card.classList.contains('visible')) {
        agendarFechamentoCard(card, triggerBtn, 3500);
      }
    });
    // Segurança máxima caso o navegador não dispare onend da síntese
    agendarFechamentoCard(card, triggerBtn, maxVoiceMs);
  } else {
    agendarFechamentoCard(card, triggerBtn, fallbackMs);
  }
}

function abrirAvisoTransicao() {
  abrirCardInformativo({
    card: transicaoCard,
    triggerBtn: avisoTransicaoBtn,
    closeBtn: closeTransicaoBtn,
    bodyEl: transicaoBody,
    titlePrefix: 'Aviso de Transição',
    fallbackMs: 10000,
    maxVoiceMs: 20000,
    formatText: (t) => t.replace('95625-000', '95625, 000')
  });
}

function fecharAvisoTransicaoManual() {
  fecharCardInformativo(transicaoCard, avisoTransicaoBtn, true);
}

function abrirPrivacidade() {
  abrirCardInformativo({
    card: privacidadeCard,
    triggerBtn: privacidadeBtn,
    closeBtn: closePrivacidadeBtn,
    bodyEl: privacidadeBody,
    titlePrefix: 'Privacidade e LGPD',
    fallbackMs: 15000,
    maxVoiceMs: 42000
  });
}

function fecharPrivacidadeManual() {
  fecharCardInformativo(privacidadeCard, privacidadeBtn, true);
}

function abrirSobre() {
  abrirCardInformativo({
    card: sobreCard,
    triggerBtn: sobreBtn,
    closeBtn: closeSobreBtn,
    bodyEl: sobreBody,
    titlePrefix: 'Sobre o autor e contato',
    fallbackMs: 25000,
    maxVoiceMs: 45000,
    formatText: (t) => t.replace('danielbemficadev@gmail.com', 'danielbemficadev arroba gmail ponto com')
  });
}

function fecharSobreManual() {
  fecharCardInformativo(sobreCard, sobreBtn, true);
}

function abrirFaq() {
  if (!faqCard || !faqBtn || !closeFaqBtn) return;
  if (helpInactivityTimer) {
    clearTimeout(helpInactivityTimer);
    helpInactivityTimer = null;
  }
  if (transicaoAutoCloseTimer) {
    clearTimeout(transicaoAutoCloseTimer);
    transicaoAutoCloseTimer = null;
  }
  pararFala();

  getInfoCards().forEach(({ card: otherCard, triggerBtn: otherBtn }) => {
    if (otherCard && otherBtn && otherCard !== faqCard && otherCard.classList.contains('visible')) {
      otherCard.classList.remove('visible');
      otherCard.setAttribute('aria-hidden', 'true');
      otherBtn.setAttribute('aria-expanded', 'false');
    }
  });

  isHelpOpen = true;
  faqCard.classList.add('visible');
  faqCard.setAttribute('aria-hidden', 'false');
  faqBtn.setAttribute('aria-expanded', 'true');
  announce('Perguntas frequentes abertas. Selecione uma pergunta para expandir a resposta.');
  setTimeout(() => closeFaqBtn.focus(), 60);
}

function fecharFaqManual() {
  fecharCardInformativo(faqCard, faqBtn, true);
}

function formatarDescricaoTrecho(bairroNome, rua) {
  const nomeBairro = bairroNome === 'Barra Norte' ? 'Imbé Barra Norte' : bairroNome;
  if (!rua) return `Bairro ${nomeBairro}`;

  if (rua.faixaInicio == null && rua.faixaFim == null) {
    return `Bairro ${nomeBairro} · Toda a rua`;
  }
  const ladoTxt = rua.lado === 'par' ? ' - lado par' : (rua.lado === 'impar' ? ' - lado ímpar' : '');

  // Se começa no 1 ou 2 e tem fim definido, expressar como "até X" (conforme padrão oficial dos Correios)
  if ((rua.faixaInicio === 1 || rua.faixaInicio === 2) && rua.faixaFim != null) {
    return `Bairro ${nomeBairro} · até ${rua.faixaFim}${ladoTxt}`;
  }

  if (rua.faixaInicio != null && rua.faixaFim != null) {
    return `Bairro ${nomeBairro} · de ${rua.faixaInicio} a ${rua.faixaFim}${ladoTxt}`;
  }
  if (rua.faixaInicio != null && rua.faixaFim == null) {
    return `Bairro ${nomeBairro} · a partir de ${rua.faixaInicio}${ladoTxt}`;
  }
  if (rua.faixaInicio == null && rua.faixaFim != null) {
    return `Bairro ${nomeBairro} · até ${rua.faixaFim}${ladoTxt}`;
  }
  return `Bairro ${nomeBairro}`;
}

let selectedBairro = null;
const SVG_NS = 'http://www.w3.org/2000/svg';
const groupElementsById = {};

function showTooltip(bairro, event) {
  if (!mapTooltip) return;
  const displayName = bairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : bairro.nome;
  tooltipTitle.textContent = displayName;
  tooltipDot.style.backgroundColor = bairro.corTopo;
  mapTooltip.style.borderColor = bairro.corBorda3D || '#cbd5e1';
  moveTooltip(event);
  mapTooltip.classList.remove('visible');
  void mapTooltip.offsetWidth;
  mapTooltip.classList.add('visible');
}

function moveTooltip(event) {
  if (!mapTooltip) return;
  const rect = mapViewport.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const clampedX = Math.max(90, Math.min(rect.width - 90, x));
  mapTooltip.style.left = `${clampedX}px`;
  mapTooltip.style.top = `${y}px`;
}

function hideTooltip() {
  if (!mapTooltip) return;
  mapTooltip.classList.remove('visible');
}

function initMap() {
  bairrosLayer.innerHTML = '';

  BAIRROS_DATA.forEach((bairro) => {
    const displayName = bairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : bairro.nome;
    // 1. Cria grupo SVG 3D para cada bairro
    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', 'bairro-group');
    group.setAttribute('data-id', bairro.id);
    group.setAttribute('role', 'button');
    group.setAttribute('tabindex', '0');
    group.setAttribute('aria-pressed', 'false');
    group.setAttribute('aria-label', `Bairro ${displayName}, faixa de CEP ${bairro.faixaCep}. Pressione Enter para pesquisar logradouros.`);

    const shadowPath = document.createElementNS(SVG_NS, 'path');
    shadowPath.setAttribute('d', bairro.path);
    shadowPath.setAttribute('fill', 'rgba(15, 23, 42, 0.25)');
    shadowPath.setAttribute('transform', 'translate(0, 8)');

    const depthPath = document.createElementNS(SVG_NS, 'path');
    depthPath.setAttribute('d', bairro.path);
    depthPath.setAttribute('fill', bairro.corBorda3D);
    depthPath.setAttribute('stroke', bairro.corBorda3D);
    depthPath.setAttribute('stroke-width', '2.5');
    depthPath.setAttribute('stroke-linejoin', 'round');
    depthPath.setAttribute('transform', 'translate(0, 5)');

    const topPath = document.createElementNS(SVG_NS, 'path');
    topPath.setAttribute('d', bairro.path);
    topPath.setAttribute('fill', bairro.corTopo);
    topPath.setAttribute('stroke', '#FFFFFF');
    topPath.setAttribute('stroke-width', '2');
    topPath.setAttribute('stroke-linejoin', 'round');

    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', bairro.labelPos.x);
    label.setAttribute('y', bairro.labelPos.y);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'middle');
    label.setAttribute('font-size', bairro.fontSize);
    label.setAttribute('fill', bairro.corTexto);
    label.setAttribute('stroke', bairro.strokeTexto);
    label.setAttribute('stroke-width', '3');
    label.setAttribute('class', 'bairro-label');
    if (bairro.labelLines && Array.isArray(bairro.labelLines)) {
      bairro.labelLines.forEach((line, idx) => {
        const tspan = document.createElementNS(SVG_NS, 'tspan');
        tspan.setAttribute('x', bairro.labelPos.x);
        tspan.setAttribute('dy', idx === 0 ? '-0.5em' : '1.1em');
        tspan.textContent = line;
        label.appendChild(tspan);
      });
    } else {
      label.textContent = bairro.nome;
    }

    group.appendChild(shadowPath);
    group.appendChild(depthPath);
    group.appendChild(topPath);
    group.appendChild(label);

    group.addEventListener('mouseenter', (e) => {
      if (mapViewport.classList.contains('has-selection')) return;
      showTooltip(bairro, e);
    });

    group.addEventListener('mousemove', (e) => {
      if (mapViewport.classList.contains('has-selection')) return;
      moveTooltip(e);
    });

    group.addEventListener('mouseleave', () => {
      hideTooltip();
    });

    group.addEventListener('click', (e) => {
      e.stopPropagation();
      hideTooltip();
      selectBairro(bairro);
    });

    group.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        hideTooltip();
        selectBairro(bairro);
      }
    });

    group.addEventListener('focus', () => {
      if (mapViewport.classList.contains('has-selection')) return;
      const box = group.getBoundingClientRect();
      showTooltip(bairro, {
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2
      });
    });

    group.addEventListener('blur', () => {
      hideTooltip();
    });

    bairrosLayer.appendChild(group);
    groupElementsById[bairro.id] = group;
  });

  if (seoBairrosDirectory) {
    const heading = document.createElement('h2');
    heading.textContent = 'Bairros e Faixas de CEP de Imbé - RS';
    const ul = document.createElement('ul');
    BAIRROS_DATA.forEach((b) => {
      const li = document.createElement('li');
      const nome = b.nome === 'Barra Norte' ? 'Imbé Barra Norte' : b.nome;
      li.textContent = `${nome}: CEP ${b.faixaCep} (${b.ruas.length} logradouros cadastrados)`;
      ul.appendChild(li);
    });
    seoBairrosDirectory.innerHTML = '';
    seoBairrosDirectory.appendChild(heading);
    seoBairrosDirectory.appendChild(ul);
  }
}

function selectBairro(bairro) {
  hideTooltip();
  fecharPainelAjuda(false);
  lastFocusedBeforeSearch = document.activeElement;
  fecharTooltipBoasVindas();
  helpToggleBtn.classList.add('hidden');
  helpToggleBtn.classList.remove('bounce-in');
  selectedBairro = bairro;

  Object.values(groupElementsById).forEach((el) => {
    el.classList.remove('is-selected');
    el.setAttribute('aria-pressed', 'false');
  });
  const activeGroup = groupElementsById[bairro.id];
  if (activeGroup) {
    activeGroup.classList.add('is-selected');
    activeGroup.setAttribute('aria-pressed', 'true');
    bairrosLayer.appendChild(activeGroup);
  }

  mapViewport.classList.add('has-selection');
  resetMapBtn.classList.remove('hidden');
  resetMapBtn.classList.remove('bounce-in');
  void resetMapBtn.offsetWidth;
  resetMapBtn.classList.add('bounce-in');

  const displayName = bairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : bairro.nome;
  selectedBairroTitle.textContent = displayName;
  selectedBairroDot.style.backgroundColor = bairro.corTopo;
  selectedBairroBadge.style.borderColor = bairro.corTopo;

  searchOverlay.classList.add('active');
  searchOverlay.setAttribute('aria-hidden', 'false');
  streetInput.value = '';
  resultCard.classList.remove('visible');
  crossBairroCard.classList.remove('visible');
  notFoundCard.classList.remove('visible');
  renderSuggestions('');
  announce(`Bairro ${displayName} selecionado. Digite ou fale o nome da rua.`);

  setTimeout(() => streetInput.focus(), 140);
}

function resetToInitialState() {
  hideTooltip();
  fecharPainelAjuda(false);
  if (!selectedBairro) return;

  if (activeRecognition) {
    try { activeRecognition.stop(); } catch (err) { }
  }
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (err) { }
  }

  selectedBairro = null;
  mapViewport.classList.remove('has-selection');
  Object.values(groupElementsById).forEach((el) => {
    el.classList.remove('is-selected');
    el.setAttribute('aria-pressed', 'false');
  });

  searchOverlay.classList.remove('active');
  searchOverlay.setAttribute('aria-hidden', 'true');
  suggestionsBox.classList.remove('visible');
  streetInput.setAttribute('aria-expanded', 'false');
  resultCard.classList.remove('visible');
  crossBairroCard.classList.remove('visible');
  notFoundCard.classList.remove('visible');
  streetInput.blur();

  resetMapBtn.classList.add('hidden');
  resetMapBtn.classList.remove('bounce-in');

  helpToggleBtn.classList.remove('hidden');
  helpToggleBtn.classList.remove('help-bounce-in');
  helpToggleBtn.getBoundingClientRect();
  helpToggleBtn.classList.add('help-bounce-in');
  announce('Retornou ao mapa geral de Imbé.');

  if (lastFocusedBeforeSearch && typeof lastFocusedBeforeSearch.focus === 'function') {
    lastFocusedBeforeSearch.focus();
  }
  lastFocusedBeforeSearch = null;
}

// ─── Utilitários de normalização e busca ──────────────────────────────────
function normalizar(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')  // remove acentos
    .replace(/\b(n|no|num|numero)[º°]?\s*(\d+)/gi, ' $2 ') // separa nº1051 -> 1051
    .replace(/[º°#]/g, ' ')
    .replace(/\bav\b\.?/g, 'avenida')
    .replace(/\br\b\.?/g, 'rua')
    .replace(/\btrav\b\.?/g, 'travessa')
    .replace(/\brod\b\.?/g, 'rodovia')
    .replace(/\b(n|no|num|numero)\b\.?/g, ' ')
    // Remove complementos comuns no final do endereço (bloco, apto, casa...)
    .replace(/\b(bloco|bl|apto|apt|ap|casa|fundos|sobrado|lote|quadra|qd)\b.*$/gi, ' ')
    .replace(/[,;.\-\/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extrairNumero(str) {
  const norm = normalizar(str);
  const m = norm.match(/\b(\d{1,6})\b/);
  return m ? parseInt(m[1], 10) : null;
}

function extrairNomeRua(query) {
  const limpo = normalizar(query);
  return limpo.replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim();
}

function removerTipo(str) {
  return str.replace(/^(rua|avenida|travessa|rodovia|beco|parque|alameda|largo|passarela)\s+/i, '').trim();
}

function numeroBate(rua, numero) {
  // Se a rua não tem faixa definida, qualquer número serve
  if (rua.faixaInicio == null) return true;
  if (numero == null) return true;

  const ini = rua.faixaInicio;
  const fim = rua.faixaFim;   // null = ao fim (sem limite superior)

  // Verificar paridade (lado par / ímpar)
  if (rua.lado === 'par' && numero % 2 !== 0) return false;
  if (rua.lado === 'impar' && numero % 2 !== 1) return false;

  // Verificar intervalo da faixa
  if (numero < ini) return false;
  if (fim !== null && numero > fim) return false;

  return true;
}

function buscarRuas(bairro, query) {
  const qNome = extrairNomeRua(query);
  const qSemTipo = removerTipo(qNome);
  const numero = extrairNumero(query);

  if (!qNome && !qSemTipo) return [];

  const scored = [];

  for (const rua of bairro.ruas) {
    const rNome = normalizar(rua.logradouro);
    const rSemTipo = removerTipo(rNome);

    // Se informou número, só considera se bater na faixa/lado
    if (!numeroBate(rua, numero)) continue;

    let score = 0;

    // 1. Exato com tipo ("rua washington luiz" === "rua washington luiz")
    if (rNome === qNome) {
      score = 100;
    }
    // 2. Exato sem tipo ("washington luiz" === "washington luiz")
    else if (rSemTipo === qSemTipo) {
      score = 90;
    }
    // 3. Palavras inteiras (ex: "\bwashington luiz\b")
    else if (new RegExp('\\b' + qSemTipo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(rSemTipo)) {
      score = 80;
    }
    // 4. Início de palavra (ex: "washington" inicia "washington luiz")
    else if (rSemTipo.startsWith(qSemTipo)) {
      score = 70;
    }
    // 5. Inverso com limite de palavra: se o logradouro está contido na busca
    else if (new RegExp('\\b' + rSemTipo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(qSemTipo)) {
      score = 65;
    }
    // 6. Substring se tiver mais de 2 letras
    else if (qSemTipo.length > 2 && rSemTipo.includes(qSemTipo)) {
      score = 50;
    }

    if (score > 0) {
      scored.push({ rua, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length === 0) return [];
  const maxScore = scored[0].score;
  return scored.filter(s => s.score === maxScore).map(s => s.rua);
}

// ─── Busca Global Cross-Bairro (varre todos os 25 bairros) ────────────────
function buscarGlobal(query) {
  const qNome = extrairNomeRua(query);
  const qSemTipo = removerTipo(qNome);
  const numero = extrairNumero(query);

  if (!qSemTipo || numero == null) return [];

  const resultados = [];

  for (const bairro of BAIRROS_DATA) {
    // Pula o bairro que já foi buscado localmente
    if (selectedBairro && bairro.id === selectedBairro.id) continue;

    for (const rua of bairro.ruas) {
      const rNome = normalizar(rua.logradouro);
      const rSemTipo = removerTipo(rNome);

      // Verifica correspondência de nome do logradouro
      let nomeMatch = false;
      if (rNome === qNome || rSemTipo === qSemTipo) {
        nomeMatch = true;
      } else if (qSemTipo.length > 2) {
        const escaped = qSemTipo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp('\\b' + escaped + '\\b').test(rSemTipo)) {
          nomeMatch = true;
        }
      }

      if (!nomeMatch) continue;

      // Verifica se o número bate na faixa/lado
      if (!numeroBate(rua, numero)) continue;

      // Prioridade: ruas COM faixa explícita > ruas genéricas (sem faixa)
      const temFaixa = rua.faixaInicio != null;

      resultados.push({
        bairro,
        rua,
        displayName: bairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : bairro.nome,
        temFaixa
      });
    }
  }

  // Ordenar: faixa explícita primeiro, genéricos depois
  resultados.sort((a, b) => {
    if (a.temFaixa && !b.temFaixa) return -1;
    if (!a.temFaixa && b.temFaixa) return 1;
    return 0;
  });

  // Se há resultados com faixa explícita, retornar APENAS eles (são os precisos)
  const comFaixa = resultados.filter(r => r.temFaixa);
  return comFaixa.length > 0 ? comFaixa : resultados;
}

// ─── Busca de Ocorrências Oficiais em Todos os 25 Bairros ────────────────
function buscarOcorrenciasGlobais(query) {
  const qNome = extrairNomeRua(query);
  const qSemTipo = removerTipo(qNome);
  const numero = extrairNumero(query);

  if (!qSemTipo) return [];

  const resultados = [];
  const escaped = qSemTipo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundaryRegex = new RegExp('\\b' + escaped + '\\b');

  for (const bairro of BAIRROS_DATA) {
    for (const rua of bairro.ruas) {
      const rNome = normalizar(rua.logradouro);
      const rSemTipo = removerTipo(rNome);

      let match = false;
      if (rNome === qNome || rSemTipo === qSemTipo) {
        match = true;
      } else if (qSemTipo.length > 2 && (boundaryRegex.test(rSemTipo) || rSemTipo.includes(qSemTipo))) {
        match = true;
      }

      if (!match) continue;

      // Se informou número, valida se bate na faixa/lado
      if (numero != null && !numeroBate(rua, numero)) continue;

      resultados.push({
        bairro,
        rua,
        displayName: bairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : bairro.nome,
        temFaixa: rua.faixaInicio != null
      });
    }
  }

  // Ordenar: faixas explícitas primeiro se houver
  resultados.sort((a, b) => {
    if (a.temFaixa && !b.temFaixa) return -1;
    if (!a.temFaixa && b.temFaixa) return 1;
    return 0;
  });

  // Se informou número e há resultados com faixa explícita, priorizar os que têm faixa precisa
  if (numero != null) {
    const comFaixa = resultados.filter(r => r.temFaixa);
    if (comFaixa.length > 0) return comFaixa;
  }

  return resultados;
}

function buscarSugestoes(bairro, query) {
  const qNome = extrairNomeRua(query);
  const qSemTipo = removerTipo(qNome);
  if (!qSemTipo) {
    const vistos = new Set();
    return bairro.ruas.filter(r => {
      if (vistos.has(r.logradouro)) return false;
      vistos.add(r.logradouro);
      return true;
    });
  }

  const vistos = new Set();
  const scored = [];

  for (const rua of bairro.ruas) {
    if (vistos.has(rua.logradouro)) continue;

    const rNome = normalizar(rua.logradouro);
    const rSemTipo = removerTipo(rNome);

    let score = 0;
    if (rNome === qNome || rSemTipo === qSemTipo) score = 100;
    else if (rSemTipo.startsWith(qSemTipo)) score = 80;
    else if (rSemTipo.includes(qSemTipo)) score = 60;
    else if (rNome.includes(qNome)) score = 50;

    if (score > 0) {
      vistos.add(rua.logradouro);
      scored.push({ rua, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.rua);
}

function renderSuggestions(query) {
  if (!selectedBairro) return;
  const sugestoes = buscarSugestoes(selectedBairro, query);
  const displayName = selectedBairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : selectedBairro.nome;
  sugBairroName.textContent = displayName;
  suggestionsList.innerHTML = '';

  if (sugestoes.length === 0) {
    suggestionsBox.classList.remove('visible');
    streetInput.setAttribute('aria-expanded', 'false');
    return;
  }

  sugestoes.slice(0, 10).forEach((item) => {
    const li = document.createElement('li');
    li.className = 'suggestion-item';
    li.setAttribute('role', 'none');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-label', `${item.logradouro}, CEP ${item.cep}`);
    btn.innerHTML = `
      <span><span aria-hidden="true">📍</span> ${escapeHtml(item.logradouro)}</span>
      <span class="suggestion-cep">${escapeHtml(item.cep)}</span>
    `;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      streetInput.value = item.logradouro;
      showCepResult(item.logradouro, item.cep, item);
    });
    li.appendChild(btn);
    suggestionsList.appendChild(li);
  });

  suggestionsBox.classList.add('visible');
  streetInput.setAttribute('aria-expanded', 'true');
}

function showCepResult(streetText, explicitCep = null, explicitRua = null) {
  if (!selectedBairro) return;
  const clean = streetText.trim();
  if (!clean) { streetInput.focus(); return; }

  const displayName = selectedBairro.nome === 'Barra Norte' ? 'Imbé Barra Norte' : selectedBairro.nome;

  // Sempre esconder cards auxiliares ao iniciar nova busca
  crossBairroCard.classList.remove('visible');
  notFoundCard.classList.remove('visible');

  // Se veio de clique na sugestão (explicitCep definido), usar direto
  if (explicitCep) {
    const ruaAlvo = explicitRua || selectedBairro.ruas.find(r => r.cep === explicitCep);
    const descTrecho = formatarDescricaoTrecho(displayName, ruaAlvo);
    resultCepValue.textContent = explicitCep;
    resultStreetName.textContent = descTrecho;
    resultBairroInfo.textContent = '';
    resultBairroInfo.style.display = 'none';
    suggestionsBox.classList.remove('visible');
    streetInput.setAttribute('aria-expanded', 'false');
    resultCard.classList.add('visible');
    copyBtnText.textContent = 'Copiar';
    const msg = `CEP encontrado: ${formatarCepParaFala(explicitCep)}. ${descTrecho}.`;
    announce(msg);
    if (pendingVoiceSpeak) {
      pendingVoiceSpeak = false;
      falarTexto(msg);
    }
    return;
  }

  const matches = buscarRuas(selectedBairro, clean);

  if (matches.length === 0) {
    suggestionsBox.classList.remove('visible');
    streetInput.setAttribute('aria-expanded', 'false');
    resultCard.classList.remove('visible');

    // BUSCA GLOBAL DE OCORRÊNCIAS EM TODOS OS 25 BAIRROS
    const ocorrencias = buscarOcorrenciasGlobais(clean);

    // Se houver número e bater em apenas 1 resultado de outro bairro (caso cross-bairro direto com nº):
    const numero = extrairNumero(clean);
    if (numero != null && ocorrencias.length === 1 && ocorrencias[0].bairro.id !== selectedBairro.id) {
      const best = ocorrencias[0];
      const descTrecho = formatarDescricaoTrecho(best.displayName, best.rua);
      crossMsg.textContent = 'O endereço "' + clean + '" pertence ao bairro ' + best.displayName + '.';
      crossCepValue.textContent = best.rua.cep;
      crossStreetName.textContent = descTrecho;
      crossBairroInfo.textContent = '';
      crossBairroInfo.style.display = 'none';

      crossBairroCard.classList.add('visible');
      copyCrossBtnText.textContent = 'Copiar';
      const msg = `Atenção, bairro diferente. ${crossMsg.textContent} CEP ${formatarCepParaFala(best.rua.cep)}. ${descTrecho}.`;
      announce(msg);
      if (pendingVoiceSpeak) {
        pendingVoiceSpeak = false;
        falarTexto(msg);
      }
      return;
    }

    // Se encontrou ocorrências em outro(s) bairro(s) (ex.: Rua Siri em Mariluz Plano C e D):
    const ocorrenciasOutros = ocorrencias.filter(o => o.bairro.id !== selectedBairro.id);
    if (ocorrenciasOutros.length > 0) {
      notFoundTitle.textContent = 'Logradouro Não Pertence a Este Bairro';
      notFoundMsg.innerHTML = 'O logradouro <strong>"' + escapeHtml(clean) + '"</strong> não foi localizado no <strong>Bairro ' + escapeHtml(displayName) + '</strong>.';
      outrosBairrosList.innerHTML = '';

      ocorrenciasOutros.forEach((item) => {
        const itemBtn = document.createElement('button');
        itemBtn.type = 'button';
        itemBtn.className = 'outro-bairro-item';
        itemBtn.title = 'Clique para selecionar este bairro e consultar o CEP';
        const trecho = formatarDescricaoTrecho(item.displayName, item.rua);
        itemBtn.setAttribute('aria-label', `Selecionar bairro ${item.displayName}, ${trecho}, CEP ${item.rua.cep}`);
        itemBtn.innerHTML = `
          <div class="outro-bairro-info">
            <span class="outro-bairro-nome"><span aria-hidden="true">📍</span> ${escapeHtml(item.displayName)}</span>
            <span class="outro-bairro-trecho">${escapeHtml(trecho)}</span>
          </div>
          <div class="outro-bairro-cep-badge">${escapeHtml(item.rua.cep)}</div>
        `;
        itemBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectBairro(item.bairro);
          streetInput.value = item.rua.logradouro;
          showCepResult(item.rua.logradouro, item.rua.cep, item.rua);
        });
        outrosBairrosList.appendChild(itemBtn);
      });

      outrosBairrosSection.style.display = 'block';
      notFoundCard.classList.add('visible');
      const msg = `O logradouro ${clean} não foi localizado no Bairro ${displayName}, mas foi encontrado em ${ocorrenciasOutros.length} outro(s) bairro(s).`;
      if (pendingVoiceSpeak) {
        pendingVoiceSpeak = false;
        falarTexto(msg);
      }
      return;
    }

    // Se NÃO encontrou em nenhum bairro de Imbé:
    notFoundTitle.textContent = 'Logradouro Não Localizado';
    notFoundMsg.innerHTML = 'O endereço <strong>"' + escapeHtml(clean) + '"</strong> não foi localizado na tabela oficial do município de Imbé/RS. Confira a digitação.';
    outrosBairrosSection.style.display = 'none';
    outrosBairrosList.innerHTML = '';
    notFoundCard.classList.add('visible');
    if (pendingVoiceSpeak) {
      pendingVoiceSpeak = false;
      falarTexto(`O endereço ${clean} não foi localizado na tabela oficial de Imbé.`);
    }
    return;
  }

  if (matches.length === 1) {
    // Resultado único: exibir direto com a descrição do trecho oficial
    const descTrecho = formatarDescricaoTrecho(displayName, matches[0]);
    resultCepValue.textContent = matches[0].cep;
    resultStreetName.textContent = descTrecho;
    resultBairroInfo.textContent = '';
    resultBairroInfo.style.display = 'none';
    suggestionsBox.classList.remove('visible');
    streetInput.setAttribute('aria-expanded', 'false');
    resultCard.classList.add('visible');
    copyBtnText.textContent = 'Copiar';
    const msg = `CEP encontrado: ${formatarCepParaFala(matches[0].cep)}. ${descTrecho}.`;
    announce(msg);
    if (pendingVoiceSpeak) {
      pendingVoiceSpeak = false;
      falarTexto(msg);
    }
    return;
  }

  // Múltiplos resultados (rua com trechos/faixas distintas): exibir para seleção
  pendingVoiceSpeak = false;
  sugBairroName.textContent = displayName;
  suggestionsList.innerHTML = '';
  matches.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'suggestion-item';
    li.setAttribute('role', 'none');
    let faixaDesc = '';
    let faixaPlain = '';
    if (item.faixaInicio != null) {
      const ladoTxt = item.lado === 'par' ? ' lado par' : (item.lado === 'impar' ? ' lado ímpar' : '');
      faixaPlain = item.faixaFim
        ? ` (nº ${item.faixaInicio} a ${item.faixaFim}${ladoTxt})`
        : ` (a partir do nº ${item.faixaInicio}${ladoTxt})`;
      faixaDesc = ` <span style="color:#64748b;font-size:10.5px;">${escapeHtml(faixaPlain.trim())}</span>`;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-label', `${item.logradouro}${faixaPlain}, CEP ${item.cep}`);
    btn.innerHTML = `
      <span><span aria-hidden="true">📍</span> ${escapeHtml(item.logradouro)}${faixaDesc}</span>
      <span class="suggestion-cep">${escapeHtml(item.cep)}</span>
    `;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      streetInput.value = item.logradouro;
      showCepResult(item.logradouro, item.cep, item);
    });
    li.appendChild(btn);
    suggestionsList.appendChild(li);
  });
  suggestionsBox.classList.add('visible');
  streetInput.setAttribute('aria-expanded', 'true');
  resultCard.classList.remove('visible');
  announce(`Foram encontrados ${matches.length} trechos para este logradouro. Use as setas ou selecione na lista.`);
}

// Event Listeners
streetInput.addEventListener('input', (e) => {
  pendingVoiceSpeak = false;
  resultCard.classList.remove('visible');
  crossBairroCard.classList.remove('visible');
  notFoundCard.classList.remove('visible');
  renderSuggestions(e.target.value);
});

streetInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' && suggestionsBox.classList.contains('visible')) {
    const firstBtn = suggestionsList.querySelector('.suggestion-btn');
    if (firstBtn) {
      e.preventDefault();
      firstBtn.focus();
    }
  }
});

suggestionsList.addEventListener('keydown', (e) => {
  const buttons = Array.from(suggestionsList.querySelectorAll('.suggestion-btn'));
  const idx = buttons.indexOf(document.activeElement);
  if (idx === -1) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    buttons[(idx + 1) % buttons.length].focus();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (idx === 0) streetInput.focus();
    else buttons[idx - 1].focus();
  }
});

cepSearchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  e.stopPropagation();
  pendingVoiceSpeak = false;
  showCepResult(streetInput.value);
});

searchOverlay.addEventListener('click', (e) => e.stopPropagation());

resetMapBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetToInitialState();
});

function copiarTextoComFeedback(texto, labelEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).catch(() => {
      const temp = document.createElement('input');
      temp.value = texto;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    });
  } else {
    const temp = document.createElement('input');
    temp.value = texto;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
  }
  labelEl.textContent = 'Copiado!';
  announce(`CEP ${formatarCepParaFala(texto)} copiado para a área de transferência.`);
  setTimeout(() => { labelEl.textContent = 'Copiar'; }, 1800);
}

copyCepBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  copiarTextoComFeedback(resultCepValue.textContent, copyBtnText);
});

copyCrossCepBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  copiarTextoComFeedback(crossCepValue.textContent, copyCrossBtnText);
});

helpToggleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  abrirPainelAjuda();
});

helpToggleBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    e.stopPropagation();
    abrirPainelAjuda();
  }
});

topControls.addEventListener('click', (e) => {
  e.stopPropagation();
  iniciarTimerAjuda(5000);
});

avisoTransicaoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  abrirAvisoTransicao();
});

closeTransicaoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fecharAvisoTransicaoManual();
});

transicaoCard.addEventListener('click', (e) => {
  e.stopPropagation();
});

if (privacidadeBtn && privacidadeCard && closePrivacidadeBtn) {
  privacidadeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    abrirPrivacidade();
  });

  closePrivacidadeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fecharPrivacidadeManual();
  });

  privacidadeCard.addEventListener('click', (e) => {
    e.stopPropagation();
  });
}

if (sobreBtn && sobreCard && closeSobreBtn) {
  sobreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    abrirSobre();
  });

  closeSobreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fecharSobreManual();
  });

  sobreCard.addEventListener('click', (e) => {
    e.stopPropagation();
    if (transicaoAutoCloseTimer) agendarFechamentoCard(sobreCard, sobreBtn, 25000);
  });
}

if (faqBtn && faqCard && closeFaqBtn) {
  faqBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    abrirFaq();
  });

  closeFaqBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fecharFaqManual();
  });

  faqCard.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  if (faqBody) {
    const faqItems = faqBody.querySelectorAll('.faq-item');
    faqItems.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) {
          if (!Array.from(faqItems).some((el) => el.open)) {
            pararFala();
          }
          return;
        }
        faqItems.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
        pararFala();
        if (isVoiceOutputEnabled && 'speechSynthesis' in window) {
          const qText = item.querySelector('.faq-question')?.textContent?.replace(/\s+/g, ' ').trim() || '';
          const aText = item.querySelector('.faq-answer')?.textContent?.replace(/\s+/g, ' ').trim() || '';
          const textoFala = `${qText} ${aText}`.replace(/\(\?\)/g, 'de interrogação').trim();
          if (textoFala) falarTexto(textoFala);
        }
      });
    });
  }
}

if (copyEmailBtn && copyEmailText) {
  copyEmailBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    const email = 'danielbemficadev@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tempInput = document.createElement('input');
      tempInput.value = email;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
    }
    copyEmailBtn.classList.add('copied');
    copyEmailText.textContent = 'E-mail copiado!';
    announce('E-mail danielbemficadev@gmail.com copiado para a área de transferência.');
    setTimeout(() => {
      copyEmailBtn.classList.remove('copied');
      copyEmailText.textContent = email;
    }, 2000);
  });
}

const pdfOficialBtn = document.getElementById('pdfOficialBtn');
if (pdfOficialBtn) {
  pdfOficialBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    iniciarTimerAjuda(5000);
  });
}

document.addEventListener('click', () => {
  fecharPainelAjuda(true);
  resetToInitialState();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    fecharPainelAjuda(true);
    resetToInitialState();
  }
});

let onboardingTimer = null;

function fecharTooltipBoasVindas() {
  if (!onboardingTooltip) return;
  if (onboardingTimer) {
    clearTimeout(onboardingTimer);
    onboardingTimer = null;
  }
  if (onboardingTooltip.classList.contains('hidden')) return;

  onboardingTooltip.classList.remove('is-visible');
  onboardingTooltip.classList.add('is-hiding');
  onboardingTooltip.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    onboardingTooltip.classList.add('hidden');
    onboardingTooltip.classList.remove('is-hiding');
  }, 300);
}

function iniciarTooltipBoasVindas() {
  if (!onboardingTooltip) return;
  onboardingTooltip.classList.remove('hidden', 'is-hiding');
  onboardingTooltip.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    onboardingTooltip.classList.add('is-visible');
  });
  announce('Pesquise seu CEP clicando sobre seu bairro!');
  onboardingTimer = setTimeout(fecharTooltipBoasVindas, 8000);
}

if (closeOnboardingBtn) {
  closeOnboardingBtn.addEventListener('click', fecharTooltipBoasVindas);
}

function ajustarViewBoxMobile() {
  const svg = document.getElementById('imbe-svg');
  const vp = document.getElementById('mapViewport');
  const rosa = document.getElementById('rosaDosVentos');
  const helpBtn = document.getElementById('helpToggleBtn');
  const officialBadge = document.getElementById('imbeOfficialBadge');
  const areaRural = document.querySelector('#bairros-layer .bairro-group[data-id="area-rural"]');
  const placaImbe = document.getElementById('placaImbeTurismo');
  const placaPonte = document.getElementById('placaPonteGaribaldi');
  const setaPontePath = document.getElementById('setaPonteGaribaldiPath');
  const setaPonteTip = document.getElementById('setaPonteGaribaldiTip');
  if (!svg || !vp) return;

  if (window.innerWidth < 768) {
    const rect = vp.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const mobileXMin = 102;
      const mobileViewW = 470;
      const viewH = Math.max(980, mobileViewW * (rect.height / rect.width));
      const yMin = -(viewH - 980) / 2;
      svg.setAttribute('viewBox', `${mobileXMin} ${yMin.toFixed(2)} ${mobileViewW} ${viewH.toFixed(2)}`);
      if (areaRural) areaRural.setAttribute('transform', 'translate(92, 0)');
      if (placaImbe) placaImbe.setAttribute('transform', 'translate(160, 412) rotate(-5) scale(0.94)');
      if (rosa) rosa.setAttribute('transform', `translate(538, ${(46 + yMin).toFixed(2)})`);
      if (helpBtn) helpBtn.setAttribute('transform', `translate(538, ${(106 + yMin).toFixed(2)})`);
      if (placaPonte) placaPonte.setAttribute('transform', 'translate(108, 924) scale(0.72)');
      if (setaPontePath) setaPontePath.setAttribute('d', 'M 176 -1 Q 176 -52, 200 -58');
      if (setaPonteTip) setaPonteTip.setAttribute('points', '208,-58 197,-64 198,-52');
      if (officialBadge) officialBadge.setAttribute('transform', `translate(402, ${(908 - yMin).toFixed(2)}) scale(0.85)`);
      return;
    }
  }
  svg.setAttribute('viewBox', '0 0 640 980');
  if (areaRural) areaRural.removeAttribute('transform');
  if (placaImbe) placaImbe.setAttribute('transform', 'translate(88, 412) rotate(-5)');
  if (rosa) rosa.setAttribute('transform', 'translate(592, 46)');
  if (helpBtn) helpBtn.setAttribute('transform', 'translate(592, 106)');
  if (placaPonte) placaPonte.setAttribute('transform', 'translate(14, 924)');
  if (setaPontePath) setaPontePath.setAttribute('d', 'M 220 16 Q 242 12, 254 -14');
  if (setaPonteTip) setaPonteTip.setAttribute('points', '256,-20 247,-12 257,-9');
  if (officialBadge) officialBadge.setAttribute('transform', 'translate(440, 900)');
}

window.addEventListener('resize', ajustarViewBoxMobile);
window.addEventListener('orientationchange', ajustarViewBoxMobile);
initMap();
ajustarViewBoxMobile();
initVoiceFeatures();
iniciarTooltipBoasVindas();

function iniciarAtualizacaoServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  const banner = document.getElementById('swUpdateBanner');
  const updateBtn = document.getElementById('swUpdateBtn');
  const closeBtn = document.getElementById('swUpdateCloseBtn');
  let waitingWorker = null;
  let refreshing = false;

  function exibirBannerAtualizacao(worker) {
    if (!worker || !banner) return;
    waitingWorker = worker;
    banner.classList.remove('hidden');
    banner.setAttribute('aria-hidden', 'false');
  }

  function ocultarBannerAtualizacao() {
    if (!banner) return;
    banner.classList.add('hidden');
    banner.setAttribute('aria-hidden', 'true');
  }

  if (updateBtn) {
    updateBtn.addEventListener('click', () => {
      if (waitingWorker) {
        updateBtn.disabled = true;
        updateBtn.textContent = 'Atualizando...';
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', ocultarBannerAtualizacao);
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((registration) => {
      if (registration.waiting && navigator.serviceWorker.controller) {
        exibirBannerAtualizacao(registration.waiting);
      }

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            exibirBannerAtualizacao(newWorker);
          }
        });
      });
    }).catch(() => { });
  });
}

iniciarAtualizacaoServiceWorker();

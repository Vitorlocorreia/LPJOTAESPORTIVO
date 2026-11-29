(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const content = window.JOTA_CONTENT;

  // Direct WhatsApp links
  document.querySelectorAll('[data-direct-whatsapp]').forEach(link => {
    link.href = 'https://wa.me/' + content.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Olá! Gostaria de conversar com a diretoria da JOTA Esportivo sobre oportunidades e soluções estratégicas.');
  });

  const header = $('.header');
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 15);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Cases Rendering
  const track = $('#case-track');
  if (track && content.cases) {
    const caseMarkup = item => `
      <article class="case-card">
        <div class="case-visual">
          <span class="case-index">${String(content.cases.indexOf(item) + 1).padStart(2, '0')} / CASE</span>
          <img src="${escape(item.image)}" width="640" height="800" loading="lazy" alt="${escape(item.name)} — comprovação de resultado">
          <span class="case-client">${escape(item.name)}</span>
        </div>
        <div class="case-info">
          <div>
            <span class="eyebrow">${escape(item.category)}</span>
            <h3>${escape(item.title)}</h3>
          </div>
          <div>
            <div class="case-metric">
              <strong>${escape(item.metric)}</strong>
              <p>${escape(item.metricLabel)}</p>
            </div>
            <button data-case="${escape(item.id)}" aria-label="Ver detalhes do case ${escape(item.name)}">Ver detalhes do case <span>↗</span></button>
          </div>
        </div>
      </article>`;
    track.innerHTML = content.cases.map(caseMarkup).join('');
  }

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Dialog System
  let dialogOpener;
  function showDialog(dialog, opener) {
    if (!dialog) return;
    dialogOpener = opener || document.activeElement;
    dialog.showModal();
  }

  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
      }
    });
    dialog.addEventListener('close', () => dialogOpener?.focus());
  });

  // Mobile Menu
  const menu = $('#mobile-menu'), menuButton = $('.menu-toggle');
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      showDialog(menu, menuButton);
      menuButton.setAttribute('aria-expanded', 'true');
    });
    $('.close-menu', menu)?.addEventListener('click', () => menu.close());
    menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
    matchMedia('(min-width: 769px)').addEventListener('change', e => {
      if (e.matches && menu.open) menu.close();
    });
    $$('a', menu).forEach(link => link.addEventListener('click', () => menu.close()));
  }

  // Privacy Dialog
  $('#privacy-open')?.addEventListener('click', e => showDialog($('#privacy-dialog'), e.currentTarget));

  // Case Details Dialog Modal
  if (track) {
    track.addEventListener('click', e => {
      const button = e.target.closest('[data-case]');
      if (!button) return;
      const item = content.cases.find(item => item.id === button.dataset.case);
      if (!item) return;
      $('#case-dialog-content').innerHTML = `
        <span class="eyebrow">${escape(item.category)}</span>
        <h2 id="case-dialog-title" style="margin: 14px 0 20px;">${escape(item.name)}</h2>
        <div class="dialog-case-grid">
          <img src="${escape(item.image)}" alt="${escape(item.name)}">
          <div>
            <h3>O desafio</h3>
            <p>${escape(item.objective)}</p>
            <h3>A atuação estratégica</h3>
            <p>${escape(item.work)}</p>
            <h3>O resultado obtido</h3>
            <p>${escape(item.result)}</p>
            <p class="case-note">${escape(item.note)}</p>
            <a class="text-link" target="_blank" rel="noopener noreferrer" href="${escape(item.source)}">Acessar perfil / publicação oficial ↗</a>
          </div>
        </div>`;
      showDialog($('#case-dialog'), button);
    });
  }

  // Case Slider Navigation
  const windowEl = $('.case-window'), prev = $('#case-prev'), next = $('#case-next');
  let caseIndex = 0, horizontalTrigger = null;

  function updateCaseControls(index) {
    if (!content.cases || !content.cases.length) return;
    caseIndex = Math.max(0, Math.min(content.cases.length - 1, index));
    if (prev) prev.disabled = caseIndex === 0;
    if (next) next.disabled = caseIndex === content.cases.length - 1;
    
    const countLabel = $('.cases .section-label>span:last-child');
    if (countLabel) {
      countLabel.textContent = `SELEÇÃO DE CASES — ${String(caseIndex + 1).padStart(2, '0')} / ${String(content.cases.length).padStart(2, '0')}`;
    }
    
    const progressI = $('.case-progress i');
    if (progressI) {
      progressI.style.width = `${100 / content.cases.length}%`;
      progressI.style.transform = `translateX(${caseIndex * 100}%)`;
    }
  }

  function goCase(index) {
    if (!content.cases || !content.cases.length) return;
    index = Math.max(0, Math.min(content.cases.length - 1, index));
    const cards = $$('.case-card');
    if (!cards[index]) return;
    const card = cards[index];
    const offset = card.offsetLeft - track.offsetLeft;
    if (windowEl) {
      windowEl.scrollTo({ left: offset, behavior: 'smooth' });
    }
    updateCaseControls(index);
  }

  if (prev) prev.addEventListener('click', () => goCase(caseIndex - 1));
  if (next) next.addEventListener('click', () => goCase(caseIndex + 1));

  if (windowEl) {
    windowEl.addEventListener('keydown', e => {
      if (e.target !== windowEl) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goCase(caseIndex + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });

    windowEl.addEventListener('scroll', () => {
      const card = $('.case-card');
      if (!card) return;
      const step = card.offsetWidth + 28;
      updateCaseControls(Math.round(windowEl.scrollLeft / step));
    }, { passive: true });
  }

  updateCaseControls(0);

  // Contact Form Multi-step
  const form = $('#contact-form');
  if (form) {
    const steps = $$('fieldset', form), error = $('#form-error'), back = $('#back-step'), nextStep = $('#next-step');
    let step = 0;
    const labels = ['01 / QUEM ENTRA EM CAMPO', '02 / SEU UNIVERSO', '03 / O PRÓXIMO DESAFIO'];

    function syncProfile() {
      const p = form.elements['perfil']?.value;
      const docLabel = $('#document-label');
      const docInput = $('#document');
      if (docLabel) docLabel.textContent = (p === 'Atleta' || p === 'Profissional do Esporte') ? 'CPF (opcional)' : 'CNPJ (opcional)';
      if (docInput) docInput.placeholder = (p === 'Atleta' || p === 'Profissional do Esporte') ? '000.000.000-00' : '00.000.000/0000-00';
    }

    form.elements['perfil']?.addEventListener('change', syncProfile);

    function setStep(next) {
      step = next;
      steps.forEach((fs, i) => {
        fs.hidden = i !== step;
        fs.disabled = i !== step;
      });
      if (back) back.hidden = step === 0;
      if (nextStep) nextStep.innerHTML = step === 2 ? 'Revisar e Enviar <span>→</span>' : 'Próximo passo <span>→</span>';
      $('#step-caption').textContent = labels[step];
      $$('.step-dots i').forEach((dot, i) => dot.classList.toggle('active', i === step));
      if (error) error.textContent = '';
      const firstInput = $('input:not([disabled]), select:not([disabled]), textarea:not([disabled])', steps[step]);
      firstInput?.focus();
    }

    function validateStep() {
      const current = steps[step];
      const invalid = $(':invalid', current);
      if (invalid) {
        invalid.focus();
        if (error) error.textContent = invalid.validationMessage || 'Por favor, preencha os campos obrigatórios para continuar.';
        return false;
      }
      return true;
    }

    back?.addEventListener('click', () => setStep(Math.max(0, step - 1)));

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!validateStep()) return;
      if (step < 2) {
        setStep(step + 1);
        return;
      }

      const v = name => form.elements[name]?.value.trim() || '';
      const parts = [
        'Olá, diretoria da JOTA Esportivo!',
        'Gostaria de apresentar um projeto para análise estratégica.',
        '',
        `*Nome:* ${v('nome')}`,
        `*WhatsApp:* ${v('whatsapp')}`,
        `*E-mail:* ${v('email')}`,
        `*Perfil:* ${v('perfil')}`,
        `*Projeto / Organização:* ${v('projeto')}`,
        `*Localização:* ${v('cidade')}/${v('estado')}`
      ];
      if (v('documento')) parts.push(`*Documento:* ${v('documento')}`);
      if (v('instagram')) parts.push(`*Instagram:* ${v('instagram')}`);
      parts.push(
        `*Unidade / Interesse:* ${v('servico')}`,
        `*Contexto / Desafio:* ${v('descricao')}`,
        `*Previsão de Investimento:* ${v('investimento') || 'Conversar com a diretoria'}`
      );

      const message = parts.join('\n');
      $('#review-text').textContent = message;
      $('#whatsapp-send').href = `https://wa.me/${content.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      showDialog($('#review-dialog'), nextStep);
    });
  }

  // Smooth scroll for anchor links
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Load subtle experience animations
  import('./experience.js').then(({ setupExperience }) => {
    setupExperience({ updateCaseControls, count: content.cases.length });
  }).catch(() => {});
})();

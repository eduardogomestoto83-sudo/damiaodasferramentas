/* ============================================================
   DAMIÃO DAS FERRAMENTAS — script.js
   Funcionalidades: Navbar, Scroll Suave, Animações,
                    Validação de Formulário, WhatsApp
   ============================================================ */

'use strict';

/* ---------- NAVBAR: scroll state ---------- */
(function initNavbar() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  function updateNav() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // check on load
})();

/* ---------- NAVBAR: fechar menu ao clicar em link (mobile) ---------- */
(function initNavCollapse() {
  const links = document.querySelectorAll('#navMenu .nav-link');
  const menuEl = document.getElementById('navMenu');
  if (!menuEl) return;

  const bsMenu = bootstrap.Collapse.getOrCreateInstance(menuEl, { toggle: false });

  links.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 992) {
        bsMenu.hide();
      }
    });
  });
})();

/* ---------- SCROLL SUAVE (complementar ao CSS) ---------- */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // altura do navbar
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ---------- ANIMAÇÕES NA TELA (Intersection Observer) ---------- */
(function initScrollAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();

/* ---------- MÁSCARA DE TELEFONE ---------- */
(function initPhoneMask() {
  const telInput = document.getElementById('telefone');
  if (!telInput) return;

  telInput.addEventListener('input', function () {
    let v = this.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 10) {
      v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (v.length > 6) {
      v = v.replace(/^(\d{2})(\d{4,5})(\d{0,4})$/, '($1) $2-$3');
    } else if (v.length > 2) {
      v = v.replace(/^(\d{2})(\d+)/, '($1) $2');
    } else if (v.length > 0) {
      v = v.replace(/^(\d+)/, '($1');
    }
    this.value = v;
  });
})();

/* ---------- DATA MÍNIMA: hoje ---------- */
(function setMinDate() {
  const dateInput = document.getElementById('data');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
})();

/* ---------- FORMULÁRIO: validação + WhatsApp ---------- */
(function initForm() {
  const form    = document.getElementById('agendamentoForm');
  const btnAgendar = document.getElementById('btnAgendar');
  if (!form) return;

  const WHATSAPP_NUMBER = '5583999999999'; // ← ALTERE para o número real

  /* Validação em tempo real */
  ['nome', 'telefone', 'servico'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => {
      if (el.classList.contains('is-invalid')) validateField(el);
    });
  });

  function validateField(el) {
    const empty = el.value.trim() === '' || (el.tagName === 'SELECT' && el.value === '');
    el.classList.toggle('is-invalid', empty);
    el.classList.toggle('is-valid',   !empty);
    return !empty;
  }

  function validateAll() {
    const nome    = validateField(document.getElementById('nome'));
    const tel     = validateField(document.getElementById('telefone'));
    const servico = validateField(document.getElementById('servico'));
    return nome && tel && servico;
  }

  /* Submissão do formulário */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateAll()) {
      // Scroll para o primeiro campo inválido
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
      }
      return;
    }

    // Coleta de dados
    const nome    = document.getElementById('nome').value.trim();
    const tel     = document.getElementById('telefone').value.trim();
    const email   = document.getElementById('email').value.trim() || 'Não informado';
    const servico = document.getElementById('servico').value;
    const data    = document.getElementById('data').value
                      ? formatDate(document.getElementById('data').value)
                      : 'A combinar';
    const obs     = document.getElementById('obs').value.trim() || 'Nenhuma observação';
    const urgente = document.getElementById('urgente').checked ? '⚠️ SIM' : 'Não';

    // Mensagem formatada
    const mensagem = [
      '🔧 *Damião das Ferramentas*',
      '',
      'Olá! Gostaria de agendar um atendimento:',
      '',
      `👤 *Nome:* ${nome}`,
      `📱 *Telefone:* ${tel}`,
      `📧 *E-mail:* ${email}`,
      `🛠️ *Serviço/Produto:* ${servico}`,
      `📅 *Data desejada:* ${data}`,
      `⚡ *Urgente:* ${urgente}`,
      `📝 *Observações:* ${obs}`,
      '',
      'Aguardo retorno!'
    ].join('\n');

    // Feedback visual no botão
    btnAgendar.innerHTML = '<i class="bi bi-check-circle me-2"></i> Abrindo WhatsApp...';
    btnAgendar.disabled = true;

    setTimeout(() => {
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
      window.open(url, '_blank');

      // Resetar botão após 3s
      setTimeout(() => {
        btnAgendar.innerHTML = '<i class="bi bi-whatsapp me-2"></i> Agendar via WhatsApp';
        btnAgendar.disabled = false;
        form.reset();
        form.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
          el.classList.remove('is-valid', 'is-invalid');
        });
        showToast('Mensagem enviada! Aguarde nosso contato 😊');
      }, 3000);
    }, 400);
  });

  /* Formata YYYY-MM-DD → DD/MM/YYYY */
  function formatDate(dateStr) {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }
})();

/* ---------- TOAST DE CONFIRMAÇÃO ---------- */
function showToast(message) {
  // Remover toast existente, se houver
  const existingToast = document.getElementById('customToast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.id = 'customToast';
  toast.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i>${message}`;
  toast.style.cssText = `
    position: fixed;
    bottom: 100px;
    right: 28px;
    background: #1a1a2e;
    color: #fff;
    padding: .85rem 1.4rem;
    border-radius: 12px;
    font-size: .9rem;
    font-weight: 600;
    box-shadow: 0 8px 32px rgba(0,0,0,.25);
    z-index: 9999;
    display: flex;
    align-items: center;
    gap: .25rem;
    opacity: 0;
    transform: translateY(10px);
    transition: all .35s cubic-bezier(.4,0,.2,1);
    max-width: 320px;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* ---------- BOTÃO FLUTUANTE: ocultar no topo ---------- */
(function initFloatButton() {
  const floatBtn = document.getElementById('floatWhatsapp');
  if (!floatBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY < 300) {
      floatBtn.style.opacity = '0';
      floatBtn.style.pointerEvents = 'none';
      floatBtn.style.transform = 'scale(0.8)';
    } else {
      floatBtn.style.opacity = '1';
      floatBtn.style.pointerEvents = 'auto';
      floatBtn.style.transform = 'scale(1)';
    }
  }, { passive: true });

  // Estado inicial
  floatBtn.style.transition = 'opacity .3s ease, transform .3s ease';
  floatBtn.style.opacity = '0';
  floatBtn.style.pointerEvents = 'none';
})();

/* ---------- ACTIVE NAV LINK por seção ---------- */
(function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${entry.target.id}`
          );
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });

  sections.forEach(s => observer.observe(s));
})();

/* ---------- COUNTER ANIMADO (estatísticas do hero) ---------- */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const parseValue = str => {
    const num = parseFloat(str.replace(/[^0-9.]/g, ''));
    const prefix = str.match(/^[^0-9]*/)?.[0] || '';
    const suffix = str.replace(/^[^0-9]*[0-9.,]+/, '');
    return { num, prefix, suffix };
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const original = el.textContent;
      const { num, prefix, suffix } = parseValue(original);
      const duration = 1400;
      const steps = 50;
      const increment = num / steps;
      let current = 0;
      let count = 0;

      const interval = setInterval(() => {
        current = Math.min(current + increment, num);
        count++;
        el.textContent = prefix + (Number.isInteger(num) ? Math.round(current) : current.toFixed(1)) + suffix;
        if (count >= steps) {
          el.textContent = original;
          clearInterval(interval);
        }
      }, duration / steps);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

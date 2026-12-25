(() => {
  const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/4NDMHHMPUC';

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const form = document.getElementById('leadForm');
  if (form) {
    const phone = form.querySelector('input[type="tel"]');
    const button = form.querySelector('button[type="submit"]');
    const status = document.getElementById('form-status');
    const buttonText = button.textContent;
    button.disabled = false;

    phone.addEventListener('input', () => {
      phone.setCustomValidity('');
      status.textContent = '';
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fields = new FormData(form);
      if (button.disabled || fields.get('_gotcha')) return;

      const digits = phone.value.replace(/\D/g, '');
      const national = digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits;
      if (!/^[1-9]\d{9}$/.test(national) || (phone.value.trim().startsWith('+') && !digits.startsWith('7'))) {
        phone.setCustomValidity('Введите российский номер телефона целиком, вместе с кодом.');
        phone.reportValidity();
        return;
      }
      if (fields.get('consent') !== 'on') return;

      const payload = {name: String(fields.get('name') ?? '').trim(), phone: '+7' + national, consent: 'on'};
      button.disabled = true;
      button.textContent = 'Отправляем…';
      status.textContent = '';
      try {
        const response = await fetch(LEAD_ENDPOINT, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        status.textContent = 'Заявка отправлена. Юрист свяжется с вами по указанному номеру.';
        form.reset();
      } catch (error) {
        console.error(error);
        status.textContent = 'Сейчас форма не отправила заявку. Попробуйте ещё раз или напишите в Telegram.';
      } finally {
        button.textContent = buttonText;
        button.disabled = false;
      }
    });
  }

  const targets = document.querySelectorAll('.rise');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el, n) => { el.style.transitionDelay = (n % 3) * 70 + 'ms'; io.observe(el); });
})();

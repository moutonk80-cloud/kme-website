(function () {
  'use strict';
  // Same Bubble workflow the home page form uses.
  var API = 'https://app.kareemmoutonenterprises.com/api/1.1/wf';

  // Keep ad/social tracking tags (utm_*) so you can see which post sent each lead.
  var params = new URLSearchParams(window.location.search);
  var tags = [];
  params.forEach(function (v, k) { if (k.indexOf('utm_') === 0) tags.push(k + '=' + v); });
  try { if (tags.length) sessionStorage.setItem('kme_utm', tags.join('&')); } catch (e) {}
  var utm = tags.join('&');
  try { utm = utm || sessionStorage.getItem('kme_utm') || ''; } catch (e) {}

  // Pass package choice from the packages page (?package=grow) into the form.
  var pkg = params.get('package');

  var form = document.getElementById('plan');
  if (!form) return;
  var msg = document.getElementById('plan-msg');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.name.value.trim() || !form.business.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim())) {
      msg.textContent = 'Please fill in your name, business name and a valid email.';
      return;
    }
    if (!form.consent.checked) {
      msg.textContent = 'Please tick the box so we can contact you about your plan.';
      return;
    }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    msg.textContent = 'Sending...';
    fetch(API + '/website_plan_request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        business: form.business.value.trim(),
        city_state: '',
        phone: form.phone.value.trim(),
        message: (pkg ? 'Interested in ' + pkg + ' package. ' : '') + (utm ? 'Tracking: ' + utm : ''),
        source: 'funnel /start',
        consent: true
      })
    }).then(function (r) {
      if (!r.ok) throw 0;
      window.location.href = '/start/thanks.html';
    }).catch(function () {
      btn.disabled = false;
      msg.innerHTML = 'Something went wrong. Please call <a href="tel:+13077850121">(307) 785-0121</a> or email admin@kareemmoutonenterprises.com.';
    });
  });
})();

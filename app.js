(function () {
  'use strict';

  var SUPABASE_URL = 'https://aqgdmjmjwxjjxkjespgw.supabase.co/rest/v1/funnel_leads';
  var SUPABASE_KEY = 'sb_publishable_X2I-tkP_g-w03Kl2aNUfAQ_cd6tUyUL';

  // $5 trial checkout links for the software plans.
  // Leave a plan empty and its button keeps going to the sign-up form.
  var TRIAL_CHECKOUT = {
    'starter': 'https://app.kareemmoutonenterprises.com/pricing',
    'business': 'https://app.kareemmoutonenterprises.com/pricing',
    'agency': 'https://app.kareemmoutonenterprises.com/pricing',
    'saas-pro': 'https://app.kareemmoutonenterprises.com/pricing'
  };
  var PLAN_NAMES = { 'starter': 'Starter', 'business': 'Business', 'agency': 'Agency', 'saas-pro': 'SaaS Pro' };
  document.querySelectorAll('.plan a[data-package]').forEach(function (btn) {
    var plan = btn.getAttribute('data-package');
    var url = TRIAL_CHECKOUT[plan];
    if (!url) return;
    btn.setAttribute('href', url);
    btn.removeAttribute('data-package');
    btn.removeAttribute('data-need');
    btn.textContent = 'Start ' + PLAN_NAMES[plan] + ' trial for $5';
  });

  var form = document.getElementById('plan-form');
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll('.fstep'));
  var labels = ['Your business', 'What you need', 'How to reach you'];
  var current = 0;
  var bar = document.getElementById('progress-bar');
  var stepLabel = document.getElementById('step-label');
  var backBtn = document.getElementById('back-btn');
  var nextBtn = document.getElementById('next-btn');
  var submitBtn = document.getElementById('submit-btn');
  var errorEl = document.getElementById('form-error');
  var successEl = document.getElementById('form-success');

  function show(i) {
    current = i;
    steps.forEach(function (s, idx) { s.classList.toggle('is-active', idx === i); });
    bar.style.width = ((i + 1) / steps.length * 100) + '%';
    stepLabel.textContent = 'Step ' + (i + 1) + ' of ' + steps.length + ': ' + labels[i];
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    errorEl.textContent = '';
  }

  function validate(step) {
    var ok = true;
    var firstBad = null;
    var fields = step.querySelectorAll('input[required], select[required]');
    var radiosChecked = {};
    Array.prototype.forEach.call(fields, function (f) {
      var valid;
      if (f.type === 'radio') {
        if (radiosChecked[f.name] !== undefined) return;
        valid = !!step.querySelector('input[name="' + f.name + '"]:checked');
        radiosChecked[f.name] = valid;
      } else if (f.type === 'checkbox') {
        valid = f.checked;
      } else if (f.type === 'email') {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim());
      } else {
        valid = f.value.trim().length > 0;
      }
      f.setAttribute('aria-invalid', valid ? 'false' : 'true');
      if (!valid) { ok = false; if (!firstBad) firstBad = f; }
    });
    if (!ok) {
      var msg = 'Please fill in the highlighted fields.';
      if (firstBad && firstBad.type === 'checkbox') msg = 'Please check the consent box so we can reply to you.';
      if (firstBad && firstBad.type === 'radio') msg = 'Please choose what you need.';
      if (firstBad && firstBad.type === 'email' && firstBad.value) msg = 'Please enter a valid email address.';
      errorEl.textContent = msg;
      firstBad.focus();
    }
    return ok;
  }

  nextBtn.addEventListener('click', function () {
    if (validate(steps[current])) show(current + 1);
  });
  backBtn.addEventListener('click', function () { show(current - 1); });

  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < steps.length - 1) {
      e.preventDefault();
      nextBtn.click();
    }
  });

  // Prefill from package or add-on buttons
  document.querySelectorAll('[data-package], [data-need]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pkg = btn.getAttribute('data-package');
      var need = btn.getAttribute('data-need');
      if (pkg) form.package.value = pkg;
      if (need) {
        var r = form.querySelector('input[name="need"][value="' + need + '"]');
        if (r) r.checked = true;
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(steps[current])) return;
    if (form.website_hp.value) { finish(); return; }

    var need = (form.querySelector('input[name="need"]:checked') || {}).value || 'not-sure';
    var payload = {
      form: 'strategy-call',
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim() || null,
      business: form.business.value.trim(),
      consent: form.consent.checked,
      status: 'new',
      source_page: window.location.href.slice(0, 500),
      details: {
        kind: ({ 'front-desk': 'front-desk-demo', 'growth-suite': 'growth-suite-trial', 'white-label': 'agency-waitlist', 'affiliate': 'affiliate-application' })[need] || 'website-request',
        need: need,
        industry: form.industry.value,
        city: form.city.value.trim(),
        current_site: form.current_site.value.trim(),
        package: form.package.value,
        timeline: form.timeline.value
      }
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    errorEl.textContent = '';

    fetch(SUPABASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      finish();
    }).catch(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send my request';
      errorEl.innerHTML = 'Something went wrong sending your request. Please try again, or call <a href="tel:+13077850121">(307) 785-0121</a>.';
    });
  });

  function finish() {
    form.classList.add('is-done');
    successEl.hidden = false;
    successEl.focus();
  }

  show(0);
})();

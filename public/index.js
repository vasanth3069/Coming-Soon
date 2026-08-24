 document.getElementById('year').textContent = new Date().getFullYear();

  const stages = [
    { name:"boxed",    headline:"Site's still in the warehouse.",          sub:"Give it a sec. We're unpacking the good stuff.",              cta:"Fine, I'll wait.",      icon:"hourglass_top" },
    { name:"tags on",  headline:"Okay, tags are coming off.",              sub:"Deadstock doesn't sit around for long.",                      cta:"Keep unboxing.",        icon:"sell" },
    { name:"checking", headline:"Now we're verifying it.",                 sub:"Every piece gets checked before it ships.",                   cta:"Verify me too.",        icon:"fact_check" },
    { name:"dropping", headline:"This is basically a drop alert.",         sub:"Export surplus, zero landfill, all heat.",                    cta:"I want first pick.",    icon:"bolt" },
    { name:"runway",   headline:"Off the floor. Onto the runway.",         sub:"Re-Runway launches soon — and we're building it with people, not just stock.", cta:"Wanna work with us? →", icon:"handshake" }
  ];

  const dial = document.getElementById('dial');
  const dialTag = document.getElementById('dialTag');
  const headline = document.getElementById('headline');
  const subhead = document.getElementById('subhead');
  const cta = document.getElementById('cta');
  const ctaLabel = document.getElementById('ctaLabel');
  const ctaIcon = document.getElementById('ctaIcon');
  const contacts = document.getElementById('contacts');
  const stamp = document.getElementById('stamp');
  const dialEnd = document.getElementById('dialEnd');

  function stageIndex(v){ return Math.min(stages.length - 1, Math.floor(v / 20)); }

  function update(){
    const v = Number(dial.value);
    const idx = stageIndex(v);
    const stage = stages[idx];
    const isFinal = idx === stages.length - 1;

    dial.style.background = `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${v}%, var(--color-surface-container) ${v}%, var(--color-surface-container) 100%)`;

    dialTag.style.left = v + '%';
    dialTag.textContent = stage.name;
    dial.setAttribute('aria-valuetext', stage.name);

    headline.style.opacity = 0;
    subhead.style.opacity = 0;
    setTimeout(() => {
      headline.textContent = stage.headline;
      subhead.textContent = stage.sub;
      headline.style.opacity = 1;
      subhead.style.opacity = 1;
    }, 120);

    ctaLabel.textContent = stage.cta;
    ctaIcon.textContent = stage.icon;
    cta.classList.toggle('at-runway', isFinal);
    dialEnd.style.color = isFinal ? 'var(--color-primary)' : '';

    if (isFinal){
      cta.href = "#collab";
      contacts.classList.add('unlocked');
      stamp.classList.add('show');
    } else {
      cta.href = "#";
      contacts.classList.remove('unlocked');
      stamp.classList.remove('show');
    }
  }

  dial.addEventListener('input', update);

  cta.addEventListener('click', (e) => {
    const v = Number(dial.value);
    if (stageIndex(v) < stages.length - 1){
      e.preventDefault();
      dial.value = Math.min(100, v + 22);
      update();
      cta.classList.remove('nudge');
      void cta.offsetWidth;
      cta.classList.add('nudge');
    }
  });

  update();

  document.querySelectorAll('.role-pill').forEach(p => {
    p.addEventListener('click', () => {
      p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });

  const form = document.getElementById('newsletterForm');
  const msg = document.getElementById('newsletterMsg');
  const emailInput = document.getElementById('newsletterEmail');
  const portfolioInput = document.getElementById('portfolioLink');
  const submitBtn = form.querySelector('button[type="submit"]');

  function showMessage(text, isError){
    msg.textContent = text;
    msg.classList.toggle('error', !!isError);
    msg.classList.toggle('success', !isError);
    msg.style.display = 'block';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const selectedRoles = Array.from(document.querySelectorAll('.role-pill[aria-pressed="true"]'))
      .map(p => p.dataset.role);

    const payload = {
      email: emailInput.value.trim(),
      portfolio: portfolioInput.value.trim(),
      roles: selectedRoles
    };

    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok && data.ok){
        form.style.display = 'none';
        document.querySelector('.collab-roles').style.display = 'none';
        showMessage("Got it — we'll be in touch. Keep an eye on your inbox.", false);
      } else {
        showMessage(data.error || 'Something went wrong. Please try again.', true);
        submitBtn.disabled = false;
      }
    } catch (err) {
      showMessage('Network error — please check your connection and try again.', true);
      submitBtn.disabled = false;
    }
  });
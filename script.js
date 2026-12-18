(() => {
  'use strict';

  // ---- Dynamic Years & Copyright Year (Founded 2020) ----
  const FOUNDED_YEAR = 2020;
  const currentYear = new Date().getFullYear();
  const yearsActive = Math.max(1, currentYear - FOUNDED_YEAR);
  const yearsImpactEl = document.getElementById('yearsImpact');
  const yearsAboutEl = document.getElementById('yearsAboutText');
  const copyrightYearEl = document.getElementById('copyrightYear');
  if (yearsImpactEl) yearsImpactEl.textContent = `${yearsActive}+ Years`;
  if (yearsAboutEl) yearsAboutEl.textContent = String(yearsActive);
  if (copyrightYearEl) copyrightYearEl.textContent = String(currentYear);

  const announcer = document.getElementById('a11yAnnouncer');
  function announce(msg) {
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = msg; }, 30);
  }

  // ---- Accessibility Controls (Text Size & High Contrast) ----
  const htmlEl = document.documentElement;
  const fontClasses = ['font-sm', 'font-md', 'font-lg', 'font-xl'];
  const fontLabels = {
    'font-sm': 'Small text size selected',
    'font-md': 'Default text size selected',
    'font-lg': 'Large text size selected',
    'font-xl': 'Extra large text size selected'
  };

  function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeStorageSet(key, val) {
    try { localStorage.setItem(key, val); } catch { /* ignore */ }
  }

  let currentFontIdx = 1; // font-md
  const savedFont = safeStorageGet('ss_font_size');
  if (savedFont && fontClasses.includes(savedFont)) {
    currentFontIdx = fontClasses.indexOf(savedFont);
  }

  function applyFontSize(idx, shouldAnnounce = true) {
    currentFontIdx = Math.max(0, Math.min(fontClasses.length - 1, idx));
    fontClasses.forEach(cls => htmlEl.classList.remove(cls));
    const cls = fontClasses[currentFontIdx];
    htmlEl.classList.add(cls);
    safeStorageSet('ss_font_size', cls);
    if (shouldAnnounce) announce(fontLabels[cls]);
  }
  applyFontSize(currentFontIdx, false);

  document.getElementById('fontDecrease')?.addEventListener('click', () => applyFontSize(currentFontIdx - 1));
  document.getElementById('fontReset')?.addEventListener('click', () => applyFontSize(1));
  document.getElementById('fontIncrease')?.addEventListener('click', () => applyFontSize(currentFontIdx + 1));

  const contrastToggle = document.getElementById('contrastToggle');
  function applyContrast(enabled, shouldAnnounce = true) {
    htmlEl.classList.toggle('high-contrast', enabled);
    contrastToggle?.setAttribute('aria-pressed', String(enabled));
    safeStorageSet('ss_high_contrast', enabled ? '1' : '0');
    if (shouldAnnounce) {
      announce(enabled ? 'High contrast mode enabled' : 'Standard contrast mode enabled');
    }
  }
  if (safeStorageGet('ss_high_contrast') === '1') {
    applyContrast(true, false);
  }
  contrastToggle?.addEventListener('click', () => {
    applyContrast(!htmlEl.classList.contains('high-contrast'));
  });

  // ---- Mobile Navigation Toggle ----
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileNav = document.getElementById('mobileNav');

  function setMobileNav(isOpen) {
    if (!hamburgerBtn || !mobileNav) return;
    mobileNav.hidden = !isOpen;
    mobileNav.classList.toggle('open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  hamburgerBtn?.addEventListener('click', () => {
    setMobileNav(!mobileNav.classList.contains('open'));
  });

  mobileNav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMobileNav(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav?.classList.contains('open')) {
      setMobileNav(false);
      hamburgerBtn?.focus();
    }
  });

  // ---- Gallery Category Filters (Grouped Sections) ----
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const galleryGroups = Array.from(document.querySelectorAll('#galleryContainer .gallery-group'));

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      let visibleGroups = 0;
      let visiblePhotos = 0;
      galleryGroups.forEach(group => {
        const show = filter === 'all' || group.dataset.group === filter;
        group.hidden = !show;
        if (show) {
          visibleGroups++;
          visiblePhotos += group.querySelectorAll('.gallery-card').length;
        }
      });

      announce(`Showing ${visiblePhotos} photo${visiblePhotos === 1 ? '' : 's'} across ${visibleGroups} categor${visibleGroups === 1 ? 'y' : 'ies'}.`);
    });
  });

  // ---- Accessible Donate / Sponsorship Tabs (Arrow Key Support) ----
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  function activateTab(tabBtn, moveFocus = false) {
    const targetId = tabBtn.getAttribute('aria-controls');
    tabBtns.forEach(b => {
      const active = b === tabBtn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
      b.setAttribute('tabindex', active ? '0' : '-1');
    });
    tabPanels.forEach(p => {
      const active = p.id === targetId;
      p.classList.toggle('active', active);
      p.hidden = !active;
    });
    if (moveFocus) tabBtn.focus();
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabBtns.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        activateTab(tabBtns[nextIdx], true);
      }
    });
  });

  // ---- Donation Amount Selector & UPI Deep Link ----
  let selectedAmount = 1000;
  const UPI_ID = 'sph2609@slc';
  const UPI_NAME = 'MR PRABIJITH PREMADASAN';
  const amountBtns = Array.from(document.querySelectorAll('.amount-btn'));
  const customAmountInput = document.getElementById('customAmount');
  const customAmountError = document.getElementById('customAmountError');
  const donateSubmitBtn = document.getElementById('donateSubmitBtn');

  function updateDonateLabel() {
    if (!donateSubmitBtn) return;
    const amt = Math.round(Number(selectedAmount));
    donateSubmitBtn.textContent = `Pay ₹${amt.toLocaleString('en-IN')} via UPI App`;
    donateSubmitBtn.setAttribute(
      'href',
      `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${amt}&cu=INR&tn=${encodeURIComponent('Donation to STREET SOULS')}`
    );
  }

  amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      amountBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      selectedAmount = Number(btn.dataset.amount);
      if (customAmountInput) {
        customAmountInput.value = '';
        customAmountInput.removeAttribute('aria-invalid');
      }
      if (customAmountError) {
        customAmountError.hidden = true;
        customAmountError.textContent = '';
      }
      updateDonateLabel();
    });
  });

  customAmountInput?.addEventListener('input', () => {
    const raw = customAmountInput.value.trim();
    if (raw === '') {
      customAmountError.hidden = true;
      customAmountInput.removeAttribute('aria-invalid');
      return;
    }
    const val = Number(raw);
    if (!Number.isFinite(val) || val < 100) {
      customAmountError.textContent = 'Please enter a minimum amount of ₹100.';
      customAmountError.hidden = false;
      customAmountInput.setAttribute('aria-invalid', 'true');
      return;
    }
    customAmountError.hidden = true;
    customAmountInput.removeAttribute('aria-invalid');
    amountBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    selectedAmount = Math.round(val);
    updateDonateLabel();
  });

  // ---- Focus Trap Helper ----
  function getFocusable(container) {
    return Array.from(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(el => !el.hidden && el.offsetParent !== null);
  }

  function trapFocus(e, container) {
    if (e.key !== 'Tab') return;
    const focusable = getFocusable(container);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // ---- Accessible Modal (Confirmation & Policy Documents) ----
  const modalOverlay = document.getElementById('modalOverlay');
  const modalTitle = document.getElementById('modalTitle');
  const modalMessage = document.getElementById('modalMessage');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  let lastModalTrigger = null;

  function openModal(title, htmlContent) {
    lastModalTrigger = document.activeElement;
    modalTitle.textContent = title;
    modalMessage.innerHTML = htmlContent;
    modalOverlay.hidden = false;
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (modalOverlay.hidden) return;
    modalOverlay.hidden = true;
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
    }
    lastModalTrigger = null;
  }

  modalCloseBtn?.addEventListener('click', closeModal);
  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  modalOverlay?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    trapFocus(e, modalOverlay);
  });

  // Policy & GIGW 3.0 Modal Contents
  const policyContent = {
    'screen-reader': {
      title: 'Screen Reader Access',
      body: `<p>This website is structured to comply with WCAG 2.1 Level AA and Guidelines for Indian Government Websites (GIGW 3.0) best practices for assistive technologies.</p>
      <ul>
        <li>Use the <strong>Skip to Main Content</strong> link at the top of the page (press Tab once on load).</li>
        <li>Navigate landmarks using your screen reader&rsquo;s landmark shortcuts (header, navigation, main, footer).</li>
        <li>In the image lightbox, press <strong>Arrow Left / Arrow Right</strong> to switch photos and <strong>Escape</strong> to close.</li>
        <li>Supported screen readers include NVDA, JAWS, TalkBack (Android), and VoiceOver (iOS / macOS).</li>
        <li>Text size (A&minus;, A, A+) and High Contrast mode are available in the top accessibility bar.</li>
      </ul>`
    },
    'accessibility': {
      title: 'Accessibility Statement',
      body: `<p>STREET SOULS (STREET SOULS FOUNDATION) is committed to ensuring digital accessibility for persons with disabilities in alignment with the <strong>Rights of Persons with Disabilities Act, 2016</strong>, <strong>WCAG 2.1 Level AA</strong>, and <strong>GIGW 3.0</strong> guidelines.</p>
      <ul>
        <li>All meaningful images include descriptive alternative text; Gujarati newspaper clippings include English summaries.</li>
        <li>Interactive controls support full keyboard navigation with visible focus indicators.</li>
        <li>Color contrast meets or exceeds WCAG 2.1 AA thresholds, with an optional High Contrast mode.</li>
      </ul>
      <p style="margin-top:0.75rem;">If you experience any accessibility barrier, please call us at <strong>+91 81605 18689</strong> or <strong>+91 94291 32609</strong>.</p>`
    },
    'privacy': {
      title: 'Privacy Policy',
      body: `<p>STREET SOULS respects your privacy. Personal details (such as your name, email address, or phone number) submitted via inquiry forms are used solely to respond to your volunteering, rescue, donation, or partnership request.</p>
      <p style="margin-top:0.65rem;">We do not sell or share personal contact details with third parties except as required by law. This preview page stores only your display preferences (text size and contrast mode) locally in your browser.</p>`
    },
    'terms': {
      title: 'Terms & Conditions',
      body: `<p>All text, organizational information, and field photographs presented on this website belong to STREET SOULS (STREET SOULS FOUNDATION) unless credited to partner organizations or news publications (such as Sandesh News).</p>
      <p style="margin-top:0.65rem;">Content may not be reproduced for commercial purposes without prior written permission. External links (such as Instagram) are provided for convenience and open in a new tab.</p>`
    },
    'disclaimer': {
      title: 'NGO Disclosures & Disclaimer',
      body: `<p><strong>Organization:</strong> STREET SOULS (STREET SOULS FOUNDATION)<br />
      <strong>Registered Office:</strong> 25, Rutansh Duplex, Opposite Vraj Venu Complex, Near Kunal Char Rasta, Gotri Road, Vadodara, Gujarat - 390021<br />
      <strong>Contact:</strong> +91 81605 18689 / +91 94291 32609<br />
      <strong>Email:</strong> <a href="mailto:streetsoulsvadodara@gmail.com">streetsoulsvadodara@gmail.com</a></p>
      <p style="margin-top:0.65rem;"><em>Before publishing live:</em> Please add official Trust/Section 8 Registration Number, NGO Darpan ID (if applicable), 12A / 80G tax-exemption status (if applicable), and Web Information Manager details for full public transparency.</p>`
    }
  };

  document.querySelectorAll('[data-policy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const entry = policyContent[btn.dataset.policy];
      if (entry) openModal(entry.title, entry.body);
    });
  });

  // Donate UPI Copy, QR Enlarge & Pay Link Validation
  const copyUpiBtn = document.getElementById('copyUpiBtn');
  copyUpiBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      copyUpiBtn.textContent = 'Copied!';
      announce(`UPI ID ${UPI_ID} copied to clipboard.`);
      setTimeout(() => { copyUpiBtn.textContent = 'Copy'; }, 2200);
    } catch {
      const temp = document.createElement('input');
      temp.value = UPI_ID;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
      copyUpiBtn.textContent = 'Copied!';
      announce(`UPI ID ${UPI_ID} copied.`);
      setTimeout(() => { copyUpiBtn.textContent = 'Copy'; }, 2200);
    }
  });

  document.getElementById('qrEnlargeBtn')?.addEventListener('click', () => {
    openModal(
      'Scan UPI QR to Donate',
      `<img src="images/web/upi-qr.jpg" alt="UPI QR code for STREET SOULS. Account holder: MR PRABIJITH PREMADASAN. UPI ID: sph2609@slc" class="qr-modal-img" width="400" height="496" />
      <p style="text-align:center;"><strong>Account Holder:</strong> MR PRABIJITH PREMADASAN<br />
      <strong>UPI ID:</strong> <code>${UPI_ID}</code><br />
      <span style="font-size:0.86rem;">Open any UPI app (GPay, PhonePe, Paytm, BHIM, slice) and scan to donate.</span></p>`
    );
  });

  donateSubmitBtn?.addEventListener('click', (e) => {
    const raw = customAmountInput?.value.trim() || '';
    if (raw !== '' && (!Number.isFinite(Number(raw)) || Number(raw) < 100)) {
      e.preventDefault();
      customAmountError.textContent = 'Please enter a minimum amount of ₹100.';
      customAmountError.hidden = false;
      customAmountInput.setAttribute('aria-invalid', 'true');
      customAmountInput.focus();
      return;
    }
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      e.preventDefault();
      const amt = Number(selectedAmount).toLocaleString('en-IN');
      openModal(
        `Donate ₹${amt} via UPI`,
        `<img src="images/web/upi-qr.jpg" alt="UPI QR code for STREET SOULS. Account holder: MR PRABIJITH PREMADASAN. UPI ID: sph2609@slc" class="qr-modal-img" width="400" height="496" />
        <p style="text-align:center;">Scan this QR code with your phone&rsquo;s UPI app and enter <strong>₹${amt}</strong>.<br />
        <strong>Account Holder:</strong> MR PRABIJITH PREMADASAN<br />
        <strong>UPI ID:</strong> <code>${UPI_ID}</code></p>
        <p style="text-align:center; margin-top:0.6rem; font-size:0.86rem;">For acknowledgment, share the screenshot at <strong>+91 81605 18689</strong> or <strong>+91 94291 32609</strong>.</p>`
      );
    }
  });

  document.querySelectorAll('.sponsor-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tier = btn.dataset.tier || 'Sponsorship Drive';
      const safeTier = tier.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      openModal(
        'Sponsorship Inquiry Noted',
        `<p>Thank you for choosing <strong>${safeTier}</strong>.</p>
        <p style="margin-top:0.65rem;">Please call <strong>+91 81605 18689</strong> / <strong>+91 94291 32609</strong>, email <a href="mailto:streetsoulsvadodara@gmail.com">streetsoulsvadodara@gmail.com</a>, or DM us on Instagram at <a href="https://www.instagram.com/streetsouls_vadodara?lqvp=c3ZwdmtsMmtob3Ay" target="_blank" rel="noopener noreferrer">@streetsouls_vadodara</a>.</p>`
      );
    });
  });

  // ---- Copy Email Button ----
  const OFFICIAL_EMAIL = 'streetsoulsvadodara@gmail.com';
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_EMAIL);
    } catch {
      const temp = document.createElement('input');
      temp.value = OFFICIAL_EMAIL;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    copyEmailBtn.textContent = 'Copied!';
    announce(`Email address ${OFFICIAL_EMAIL} copied to clipboard.`);
    setTimeout(() => { copyEmailBtn.textContent = 'Copy'; }, 2200);
  });

  // ---- Accessible Image Lightbox ----
  const lightboxOverlay = document.getElementById('lightboxOverlay');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');

  let lightboxTriggers = [];
  let activeLightboxIdx = 0;
  let lastLightboxOpener = null;

  function getVisibleTriggers() {
    return Array.from(document.querySelectorAll('.img-lightbox-trigger')).filter(btn => {
      const group = btn.closest('.gallery-group');
      return !group || !group.hidden;
    });
  }

  function showLightboxItem(idx) {
    if (!lightboxTriggers.length) return;
    activeLightboxIdx = (idx + lightboxTriggers.length) % lightboxTriggers.length;
    const btn = lightboxTriggers[activeLightboxIdx];
    const img = btn.querySelector('img');
    lightboxImg.src = btn.dataset.full || img?.src || '';
    lightboxImg.alt = img?.alt || btn.dataset.title || '';
    lightboxTitle.textContent = btn.dataset.title || 'Photo Preview';
    lightboxCaption.textContent = btn.dataset.caption || '';
    lightboxCounter.textContent = `${activeLightboxIdx + 1} / ${lightboxTriggers.length}`;
  }

  function openLightbox(triggerBtn) {
    lastLightboxOpener = triggerBtn;
    lightboxTriggers = getVisibleTriggers();
    const idx = lightboxTriggers.indexOf(triggerBtn);
    showLightboxItem(idx >= 0 ? idx : 0);
    lightboxOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (lightboxOverlay.hidden) return;
    lightboxOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastLightboxOpener && typeof lastLightboxOpener.focus === 'function') {
      lastLightboxOpener.focus();
    }
    lastLightboxOpener = null;
  }

  document.querySelectorAll('.img-lightbox-trigger').forEach(btn => {
    btn.addEventListener('click', () => openLightbox(btn));
  });

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxPrevBtn?.addEventListener('click', () => showLightboxItem(activeLightboxIdx - 1));
  lightboxNextBtn?.addEventListener('click', () => showLightboxItem(activeLightboxIdx + 1));
  lightboxOverlay?.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });
  lightboxOverlay?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') showLightboxItem(activeLightboxIdx - 1);
    else if (e.key === 'ArrowRight') showLightboxItem(activeLightboxIdx + 1);
    trapFocus(e, lightboxOverlay);
  });
})();

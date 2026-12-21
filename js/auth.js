/* ============================================================
   LinguaAI — Auth Module (auth.js)
   Login, Register (3-step wizard), Placement Test
   ============================================================ */

/* ---- LOGIN PAGE ------------------------------------------- */
function renderLogin() {
  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:var(--space-8);
    background:radial-gradient(ellipse at 30% 50%, rgba(27,54,93,0.10) 0%, transparent 60%)">
    <div style="width:100%;max-width:440px;animation:scaleIn 0.3s ease">
      <!-- Logo -->
      <div style="text-align:center;margin-bottom:var(--space-8)">
        <h1 style="font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900">
          <span class="gradient-text">LinguaAI</span>
        </h1>
        <p style="color:var(--text-muted);font-size:var(--text-sm);margin-top:var(--space-2)">${t('auth.login')} pour continuer votre apprentissage</p>
      </div>

      <!-- Form Card -->
      <div class="card" style="padding:var(--space-8)">
        <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:800;margin-bottom:var(--space-6)">${t('auth.login')}</h2>

        <form id="login-form" novalidate>
          <div class="form-group">
            <label class="form-label">${t('auth.email')}</label>
            <div class="input-with-icon">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,12 2,6"></polyline></svg>
              <input type="email" id="login-email" class="input" placeholder="votre@email.com" autocomplete="email" />
            </div>
            <div class="form-error" id="login-email-error" style="display:none"></div>
          </div>

          <div class="form-group">
            <label class="form-label">${t('auth.password')}</label>
            <div class="input-with-icon">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              <input type="password" id="login-password" class="input" placeholder="••••••••" autocomplete="current-password" />
            </div>
            <div class="form-error" id="login-password-error" style="display:none"></div>
          </div>

          <div id="login-error" class="form-error" style="display:none;margin-bottom:var(--space-4);font-size:var(--text-sm)"></div>

          <button type="submit" class="btn btn-primary w-full" style="width:100%;justify-content:center;margin-top:var(--space-2)">
            ${t('auth.login')}
          </button>
        </form>

        <div style="text-align:center;margin-top:var(--space-6);padding-top:var(--space-6);border-top:1px solid var(--border)">
          <span style="color:var(--text-muted);font-size:var(--text-sm)">${t('auth.noAccount')} </span>
          <a href="#register" style="color:var(--color-primary);font-weight:600;font-size:var(--text-sm)">${t('auth.register')}</a>
        </div>

        <!-- Demo account hint -->
        <div style="margin-top:var(--space-4);padding:var(--space-3) var(--space-4);background:rgba(var(--color-secondary-rgb),0.08);
          border:1px solid rgba(var(--color-secondary-rgb),0.2);border-radius:var(--radius-lg);text-align:center">
          <p style="font-size:var(--text-xs);color:var(--text-secondary)">
            Pas encore de compte ? <a href="#register" style="color:var(--color-secondary-dark);font-weight:600">Inscrivez-vous gratuitement</a> en 2 minutes.
          </p>
        </div>
      </div>
    </div>
  </div>
  `;

  document.getElementById('login-form').addEventListener('submit', handleLogin);
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl  = document.getElementById('login-error');

  // Clear errors
  errorEl.style.display = 'none';

  // Validate
  let valid = true;
  if (!email) { showFieldError('login-email-error', t('errors.email_required')); valid = false; }
  if (!password) { showFieldError('login-password-error', t('errors.password_required')); valid = false; }
  if (!valid) return;

  // Submit button loading state
  const btn = e.target.querySelector('button[type="submit"]');
  btn.classList.add('btn-loading');
  btn.disabled = true;

  setTimeout(() => {
    const user = LinguaEngine.login(email, password);
    btn.classList.remove('btn-loading');
    btn.disabled = false;

    if (user) {
      // ✅ Applique ET sauvegarde la langue dans le profil
      const applyLang = window.changeInterfaceLang || window.setLang;
      if (user.interfaceLang && typeof applyLang === 'function') {
        applyLang(user.interfaceLang);
      }
      showToast(`Bon retour, ${user.name.split(' ')[0]} !`, 'success');
      LinguaEngine.checkAndAwardBadges();
      AppRouter.navigate('dashboard');
    } else {
      errorEl.textContent = t('errors.login_failed');
      errorEl.style.display = 'flex';
    }
  }, 500);
}

/* ---- REGISTER PAGE (3-step wizard) ----------------------- */
let registerState = { step: 1, name: '', email: '', password: '', interfaceLang: 'fr', languages: [] };

function renderRegister() {
  registerState = { step: 1, name: '', email: '', password: '', interfaceLang: window.currentLang || 'fr', languages: [] };
  renderRegisterStep();
}

function renderRegisterStep() {
  const content = document.getElementById('app-content');
  const { step } = registerState;

  content.innerHTML = `
  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:var(--space-8);
    background:radial-gradient(ellipse at 70% 30%, rgba(232,150,123,0.18) 0%, transparent 60%)">
    <div style="width:100%;max-width:560px;animation:scaleIn 0.3s ease">
      <!-- Logo -->
      <div style="text-align:center;margin-bottom:var(--space-6)">
        <div style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:900">
          <span class="gradient-text">LinguaAI</span>
        </div>
      </div>

      <!-- Step Indicator -->
      <div class="step-indicator" style="margin-bottom:var(--space-6)">
        <div class="step-dot ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}">
          ${step > 1 ? '✓' : '1'}
        </div>
        <div class="step-line ${step > 1 ? 'completed' : ''}"></div>
        <div class="step-dot ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}">
          ${step > 2 ? '✓' : '2'}
        </div>
        <div class="step-line ${step > 2 ? 'completed' : ''}"></div>
        <div class="step-dot ${step >= 3 ? 'active' : ''}">3</div>
      </div>

      <div class="card" style="padding:var(--space-8)">
        ${step === 1 ? renderStep1() : step === 2 ? renderStep2() : renderStep3()}
      </div>

      <div style="text-align:center;margin-top:var(--space-4)">
        <span style="color:var(--text-muted);font-size:var(--text-sm)">${t('auth.alreadyAccount')} </span>
        <a href="#login" style="color:var(--color-primary);font-weight:600;font-size:var(--text-sm)">${t('auth.login')}</a>
      </div>
    </div>
  </div>
  `;

  // Attach event handlers
  if (step === 1) attachStep1Events();
  else if (step === 2) attachStep2Events();
  else attachStep3Events();
}

function renderStep1() {
  return `
    <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:800;margin-bottom:var(--space-2)">Créer votre compte</h2>
    <p style="color:var(--text-secondary);font-size:var(--text-sm);margin-bottom:var(--space-6)">Étape 1/3 — Informations personnelles</p>

    <form id="register-form-1" novalidate>
      <div class="form-group">
        <label class="form-label">${t('auth.name')}</label>
        <div class="input-with-icon">
          <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          <input type="text" id="reg-name" class="input" placeholder="Marie Dupont" value="${registerState.name}" autocomplete="name" />
        </div>
        <div class="form-error" id="reg-name-error" style="display:none"></div>
      </div>

      <div class="form-group">
        <label class="form-label">${t('auth.email')}</label>
        <div class="input-with-icon">
          <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,12 2,6"></polyline></svg>
          <input type="email" id="reg-email" class="input" placeholder="votre@email.com" value="${registerState.email}" autocomplete="email" />
        </div>
        <div class="form-error" id="reg-email-error" style="display:none"></div>
      </div>

      <div class="form-group">
        <label class="form-label">${t('auth.password')}</label>
        <div class="input-with-icon">
          <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          <input type="password" id="reg-password" class="input" placeholder="Minimum 6 caractères" autocomplete="new-password" />
        </div>
        <div class="form-error" id="reg-password-error" style="display:none"></div>
      </div>

      <div class="form-group">
        <label class="form-label">${t('auth.confirmPassword')}</label>
        <div class="input-with-icon">
          <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          <input type="password" id="reg-confirm" class="input" placeholder="Répétez votre mot de passe" autocomplete="new-password" />
        </div>
        <div class="form-error" id="reg-confirm-error" style="display:none"></div>
      </div>

      <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">
        Continuer →
      </button>
    </form>
  `;
}

function renderStep2() {
  const langs = [
    { id: 'fr', flag: '🇫🇷', name: 'Français' },
    { id: 'en', flag: '🇬🇧', name: 'English' },
    { id: 'es', flag: '🇪🇸', name: 'Español' }
  ];
  return `
    <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:800;margin-bottom:var(--space-2)">${t('profile.interface_lang')}</h2>
    <p style="color:var(--text-secondary);font-size:var(--text-sm);margin-bottom:var(--space-6)">Étape 2/3 — Dans quelle langue voulez-vous utiliser LinguaAI ?</p>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4);margin-bottom:var(--space-8)">
      ${langs.map(l => `
        <div class="lang-card ${registerState.interfaceLang === l.id ? 'selected' : ''}" data-lang="${l.id}" style="cursor:pointer"
          onclick="registerState.interfaceLang='${l.id}';document.querySelectorAll('.step2-lang').forEach(c=>c.classList.remove('selected'));this.classList.add('selected')">
          <div class="lang-flag">${l.flag}</div>
          <div class="lang-name">${l.name}</div>
        </div>
      `).join('')}
    </div>

    <div style="display:flex;gap:var(--space-3)">
      <button onclick="registerState.step=1;renderRegisterStep()" class="btn btn-ghost" style="flex:1;justify-content:center">← Retour</button>
      <button id="step2-next" class="btn btn-primary" style="flex:2;justify-content:center">Continuer →</button>
    </div>
  `;
}

function renderStep3() {
  const languages = LinguaData.languages || [];
  return `
    <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:800;margin-bottom:var(--space-2)">Quelle(s) langue(s) voulez-vous apprendre ?</h2>
    <p style="color:var(--text-secondary);font-size:var(--text-sm);margin-bottom:var(--space-6)">Étape 3/3 — Sélectionnez une ou plusieurs langues</p>

    <div class="grid-lang" style="margin-bottom:var(--space-6)">
      ${languages.map(l => `
        <div class="lang-card ${registerState.languages.includes(l.id) ? 'selected' : ''}"
          data-lang="${l.id}"
          onclick="toggleLangSelection('${l.id}', this)"
          style="cursor:pointer">
          <div class="lang-flag">${l.flag}</div>
          <div class="lang-name">${l.name}</div>
          <div class="lang-native">${l.nativeName}</div>
        </div>
      `).join('')}
    </div>

    <div id="step3-error" class="form-error" style="display:none;margin-bottom:var(--space-4)">Veuillez sélectionner au moins une langue.</div>

    <div style="display:flex;gap:var(--space-3)">
      <button onclick="registerState.step=2;renderRegisterStep()" class="btn btn-ghost" style="flex:1;justify-content:center">← Retour</button>
      <button id="step3-submit" class="btn btn-primary" style="flex:2;justify-content:center">Créer mon compte</button>
    </div>
  `;
}

function toggleLangSelection(langId, el) {
  const idx = registerState.languages.indexOf(langId);
  if (idx === -1) {
    registerState.languages.push(langId);
    el.classList.add('selected');
  } else {
    registerState.languages.splice(idx, 1);
    el.classList.remove('selected');
  }
}

function attachStep1Events() {
  document.getElementById('register-form-1')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = document.getElementById('reg-name').value.trim();
    const email   = document.getElementById('reg-email').value.trim();
    const pwd     = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    clearFieldErrors(['reg-name-error', 'reg-email-error', 'reg-password-error', 'reg-confirm-error']);

    let valid = true;
    if (!name)             { showFieldError('reg-name-error', t('errors.name_required')); valid = false; }
    if (!email)            { showFieldError('reg-email-error', t('errors.email_required')); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('reg-email-error', t('errors.email_invalid')); valid = false; }
    if (!pwd || pwd.length < 6) { showFieldError('reg-password-error', 'Minimum 6 caractères requis'); valid = false; }
    if (pwd !== confirm)   { showFieldError('reg-confirm-error', t('errors.password_mismatch')); valid = false; }

    if (valid) {
      registerState.name     = name;
      registerState.email    = email;
      registerState.password = pwd;
      registerState.step     = 2;
      renderRegisterStep();
    }
  });
}

function attachStep2Events() {
  document.getElementById('step2-next')?.addEventListener('click', () => {
    registerState.step = 3;
    renderRegisterStep();
  });
}

function attachStep3Events() {
  document.getElementById('step3-submit')?.addEventListener('click', () => {
    if (registerState.languages.length === 0) {
      document.getElementById('step3-error').style.display = 'flex';
      return;
    }
    document.getElementById('step3-error').style.display = 'none';

    const btn = document.getElementById('step3-submit');
    btn.classList.add('btn-loading');
    btn.disabled = true;

    setTimeout(() => {
      const result = LinguaEngine.register(
        registerState.name,
        registerState.email,
        registerState.password,
        registerState.interfaceLang
      );

      btn.classList.remove('btn-loading');
      btn.disabled = false;

      if (result.error) {
        showToast(result.error, 'error');
        return;
      }

      // Sauvegarder studying languages
      result.studyingLanguages = registerState.languages;
      result.currentLanguage   = registerState.languages[0];
      LinguaEngine.saveCurrentUser(result);

      showToast(`Bienvenue, ${result.name.split(' ')[0]} ! 🎉`, 'success', 4000);
      // Appliquer la langue choisie (setLang sera disponible car app.js est chargé en dernier)
      if (typeof setLang === 'function') setLang(registerState.interfaceLang);

      // Redirect to placement test for first language
      AppRouter.navigate('placement', { lang: registerState.languages[0] });
    }, 600);
  });
}

/* ---- PLACEMENT TEST --------------------------------------- */
let placementState = { lang: null, questions: [], currentQ: 0, answers: [], difficulty: 2.5 };

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function selectPlacementQuestions(pool, lang, count = 10) {
  if (!pool || pool.length === 0) return [];
  const targetCount = Math.min(count, pool.length);

  // Load recently shown question IDs so each new user gets fresh questions
  const storageKey = `lingua_recent_placement_${lang}`;
  let recentIds = [];
  try {
    recentIds = JSON.parse(localStorage.getItem(storageKey) || '[]');
  } catch (e) { recentIds = []; }

  const pickFromTier = (items, needed) => {
    const unseen = shuffleArray(items.filter(q => !recentIds.includes(q.id)));
    const seen   = shuffleArray(items.filter(q => recentIds.includes(q.id)));
    return [...unseen, ...seen].slice(0, needed);
  };

  // Balanced selection across CEFR levels
  const tiers = [
    { items: pool.filter(q => q.level === 'A1'), quota: 3 },
    { items: pool.filter(q => q.level === 'A2'), quota: 3 },
    { items: pool.filter(q => q.level === 'B1'), quota: 2 },
    { items: pool.filter(q => q.level === 'B2' || q.level === 'C1' || q.level === 'C2'), quota: 2 }
  ];

  let selected = [];
  const selectedIds = new Set();

  tiers.forEach(({ items, quota }) => {
    pickFromTier(items, quota).forEach(q => {
      if (!selectedIds.has(q.id) && selected.length < targetCount) {
        selected.push(q);
        selectedIds.add(q.id);
      }
    });
  });

  // Fill any remaining slots if a tier had fewer questions than its quota
  if (selected.length < targetCount) {
    const remaining = pool.filter(q => !selectedIds.has(q.id));
    pickFromTier(remaining, targetCount - selected.length).forEach(q => {
      selected.push(q);
      selectedIds.add(q.id);
    });
  }

  // Remember these IDs (keep history smaller than pool so it cycles cleanly)
  try {
    const maxHistory = Math.max(0, pool.length - targetCount);
    const updatedRecent = [...recentIds.filter(id => !selectedIds.has(id)), ...selectedIds].slice(-maxHistory);
    localStorage.setItem(storageKey, JSON.stringify(updatedRecent));
  } catch (e) {}

  // Sort by difficulty ascending (with random order within same difficulty) & shuffle options
  return selected
    .sort((a, b) => (a.difficulty - b.difficulty) || (Math.random() - 0.5))
    .map(q => ({ ...q, options: shuffleArray(q.options) }));
}

function renderPlacement(lang) {
  lang = lang || LinguaEngine.getCurrentUser()?.currentLanguage || 'en';
  const pool = LinguaData.placementTests?.[lang] || LinguaData.placementTests?.en || [];
  const selectedQuestions = selectPlacementQuestions(pool, lang, 10);

  placementState = {
    lang,
    questions: selectedQuestions,
    currentQ: 0,
    answers: [],
    difficulty: 2.5
  };

  if (placementState.questions.length === 0) {
    // No placement test available, default to A1
    LinguaEngine.setLanguagePlacement(lang, 'A1');
    AppRouter.navigate('dashboard');
    return;
  }

  renderPlacementQuestion();
}

function renderPlacementQuestion() {
  const content = document.getElementById('app-content');
  const { questions, currentQ, lang } = placementState;
  const total = questions.length;

  if (currentQ >= total) {
    renderPlacementResult();
    return;
  }

  const q = questions[currentQ];
  const progress = Math.round((currentQ / total) * 100);
  const langInfo = LinguaData.languages?.find(l => l.id === lang);

  content.innerHTML = `
  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:var(--space-8);
    background:radial-gradient(ellipse at 50% 20%, rgba(27,54,93,0.10) 0%, transparent 60%)">
    <div style="width:100%;max-width:680px;animation:fadeInUp 0.4s ease">
      <!-- Header -->
      <div style="text-align:center;margin-bottom:var(--space-8)">
        <div style="font-size:2rem;margin-bottom:var(--space-3)">${langInfo?.flag || '🌍'}</div>
        <h1 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;margin-bottom:var(--space-2)">
          ${t('placement.title')}
        </h1>
        <p style="color:var(--text-secondary);font-size:var(--text-sm)">${t('placement.subtitle')}</p>
      </div>

      <!-- Progress -->
      <div style="margin-bottom:var(--space-6)">
        <div class="progress-label-row">
          <span class="progress-label-text">${t('placement.question')} ${currentQ + 1} ${t('placement.of')} ${total}</span>
          <span class="progress-label-value">${progress}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
      </div>

      <!-- Question Card -->
      <div class="card" style="padding:var(--space-8);margin-bottom:var(--space-6)">
        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-6)">
          <span class="badge badge-primary">${q.level}</span>
          <span style="font-size:var(--text-xs);color:var(--text-muted)">Difficulté : ${'⭐'.repeat(q.difficulty)}</span>
        </div>
        <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:700;line-height:1.5;margin-bottom:var(--space-6)">
          ${q.question}
        </h2>

        <div style="display:flex;flex-direction:column;gap:var(--space-3)">
          ${q.options.map((opt, i) => `
            <div class="quiz-option" data-index="${i}" onclick="selectPlacementAnswer(${i}, this)">
              <div class="quiz-option-letter">${String.fromCharCode(65 + i)}</div>
              <span>${opt}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="text-align:center;color:var(--text-muted);font-size:var(--text-sm)">
        💡 Répondez honnêtement pour obtenir le niveau qui vous correspond.
      </div>
    </div>
  </div>
  `;
}

function selectPlacementAnswer(index, el) {
  const { questions, currentQ } = placementState;
  const q = questions[currentQ];

  // Disable all options
  document.querySelectorAll('.quiz-option').forEach(o => {
    o.classList.add('answered');
    o.style.pointerEvents = 'none';
  });

  const isCorrect = q.options[index] === q.correct;
  el.classList.add(isCorrect ? 'correct' : 'wrong');

  // Show correct answer if wrong
  if (!isCorrect) {
    document.querySelectorAll('.quiz-option').forEach(o => {
      if (o.querySelector('span')?.textContent === q.correct) {
        o.classList.add('correct');
      }
    });
  }

  placementState.answers.push(q.options[index]);
  placementState.difficulty = LinguaEngine.updateDifficulty(placementState.difficulty, isCorrect);

  setTimeout(() => {
    placementState.currentQ++;
    renderPlacementQuestion();
  }, 900);
}

function renderPlacementResult() {
  const { lang, questions, answers } = placementState;
  const result = LinguaEngine.runPlacementTest(lang, answers, questions);
  const langInfo = LinguaData.languages?.find(l => l.id === lang);

  // Save level
  LinguaEngine.setLanguagePlacement(lang, result.level);
  LinguaEngine.addXP(100, 'Test de positionnement complété');

  const levelColors = { A1:'var(--color-secondary)', A2:'var(--color-success)', B1:'var(--color-warning)', B2:'var(--color-accent)', C1:'var(--color-primary)', C2:'var(--color-primary)' };
  const levelDescs  = { A1:'Débutant — Vous apprendrez les bases essentielles.', A2:'Élémentaire — Vous maîtrisez les fondamentaux.', B1:'Intermédiaire — Vous pouvez communiquer sur des sujets courants.', B2:'Intermédiaire supérieur — Vous avez une bonne maîtrise de la langue.', C1:'Avancé — Vous pouvez vous exprimer avec fluidité.', C2:'Maîtrise — Vous avez une maîtrise quasi-native.' };

  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:var(--space-8)">
    <div style="max-width:560px;width:100%;text-align:center;animation:bounceIn 0.6s ease">
      <h1 style="font-size:var(--text-3xl);font-weight:900;margin-bottom:var(--space-4);color:var(--color-secondary-dark)">
        ${t('placement.result_title')}
      </h1>

      <!-- Level Display -->
      <div style="
        display:inline-flex;align-items:center;justify-content:center;
        width:120px;height:120px;border-radius:50%;
        background:conic-gradient(${levelColors[result.level]} ${result.percentage}%, var(--bg-surface-3) 0);
        margin:var(--space-6) auto;
        position:relative;
      ">
        <div style="
          width:96px;height:96px;border-radius:50%;
          background:var(--bg-surface);
          display:flex;align-items:center;justify-content:center;
          font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;
          color:${levelColors[result.level]};
        ">${result.level}</div>
      </div>

      <div style="font-size:1.5rem;margin-bottom:var(--space-2)">${langInfo?.flag || ''} ${(langInfo?.names && langInfo?.names[window.currentLang]) || langInfo?.name || lang}</div>
      <p style="color:var(--text-secondary);margin-bottom:var(--space-6);font-size:var(--text-base);line-height:1.6">
        ${levelDescs[result.level] || ''}
      </p>

      <!-- Score -->
      <div class="card" style="display:inline-flex;gap:var(--space-6);padding:var(--space-5) var(--space-8);margin-bottom:var(--space-8)">
        <div style="text-align:center">
          <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-primary)">${result.percentage}%</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">Score</div>
        </div>
        <div style="width:1px;background:var(--border)"></div>
        <div style="text-align:center">
          <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-accent)">+100</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">XP gagnés</div>
        </div>
        <div style="width:1px;background:var(--border)"></div>
        <div style="text-align:center">
          <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-success)">${result.level}</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">Niveau</div>
        </div>
      </div>

      <div>
        <button onclick="confetti();AppRouter.navigate('dashboard')" class="btn btn-primary btn-xl" style="margin-bottom:var(--space-3)">
          ${t('placement.start_learning')}
        </button>
      </div>
    </div>
  </div>
  `;

  confetti();
}

/* ---- PROFILE PAGE ---------------------------------------- */
function renderProfile() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div class="page-wrapper">
    <div class="page-header">
      <h1 class="section-title gradient-text">${t('profile.title')}</h1>
      <p class="section-subtitle">Gérez votre compte et vos préférences</p>
    </div>

    <div class="grid-2">
      <!-- Profile Card -->
      <div class="card">
        <div style="display:flex;flex-direction:column;align-items:center;gap:var(--space-4);margin-bottom:var(--space-6)">
          <div class="avatar avatar-xl">${user.avatar}</div>
          <div style="text-align:center">
            <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:800">${user.name}</h2>
            <p style="color:var(--text-muted);font-size:var(--text-sm)">${user.email}</p>
            <div style="margin-top:var(--space-3)"><span class="badge-level">${user.level}</span></div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4);text-align:center;
          padding:var(--space-5);background:var(--bg-surface-2);border-radius:var(--radius-lg)">
          <div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-primary)">${user.xp || 0}</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">XP Total</div>
          </div>
          <div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-accent)">${user.streak || 0}🔥</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Jours</div>
          </div>
          <div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:var(--color-success)">${(user.completedLessons || []).length}</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Leçons</div>
          </div>
        </div>

        <!-- Languages studied -->
        <div style="margin-top:var(--space-6)">
          <h3 style="font-weight:600;font-size:var(--text-sm);margin-bottom:var(--space-3)">${t('profile.studying')}</h3>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2)">
            ${(user.studyingLanguages || []).map(l => {
              const lang = LinguaData.languages?.find(x => x.id === l);
              const level = user.languageLevels?.[l] || '?';
              return `<div style="display:flex;align-items:center;gap:var(--space-2);
                padding:var(--space-2) var(--space-3);background:var(--bg-surface-2);
                border-radius:var(--radius-full);border:1px solid var(--border)">
                <span>${lang?.flag || '🌍'}</span>
                <span style="font-size:var(--text-sm);font-weight:600">${lang?.name || l}</span>
                <span class="badge badge-primary">${level}</span>
              </div>`;
            }).join('') || '<span style="color:var(--text-muted);font-size:var(--text-sm)">Aucune langue sélectionnée</span>'}
          </div>
        </div>

        <!-- Badges preview -->
        <div style="margin-top:var(--space-6)">
          <div style="display:flex;justify-content:space-between;margin-bottom:var(--space-3)">
            <h3 style="font-weight:600;font-size:var(--text-sm)">Badges (${(user.badges || []).length})</h3>
            <a href="#gamification" style="font-size:var(--text-xs);color:var(--color-primary)">Voir tout →</a>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2)">
            ${(user.badges || []).slice(0, 8).map(id => {
              const badge = LinguaData.badges?.find(b => b.id === id);
              return badge ? `<div title="${badge.name}" style="font-size:1.5rem">${badge.icon}</div>` : '';
            }).join('') || '<span style="color:var(--text-muted);font-size:var(--text-sm)">Pas encore de badges. Commencez à apprendre !</span>'}
          </div>
        </div>
      </div>

      <!-- Settings Card -->
      <div class="card">
        <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:800;margin-bottom:var(--space-6)">${t('profile.settings')}</h2>

        <div class="form-group">
          <label class="form-label">${t('auth.name')}</label>
          <input type="text" id="pf-name" class="input" value="${user.name}" />
        </div>

        <div class="form-group">
          <label class="form-label">${t('profile.interface_lang')}</label>
          <select id="pf-lang" class="select input">
            <option value="fr" ${user.interfaceLang === 'fr' ? 'selected' : ''}>🇫🇷 Français</option>
            <option value="en" ${user.interfaceLang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
            <option value="es" ${user.interfaceLang === 'es' ? 'selected' : ''}>🇪🇸 Español</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">${t('profile.daily_goal_minutes')}</label>
          <input type="range" id="pf-goal" min="5" max="60" step="5" value="${user.settings?.dailyGoalMinutes || 15}"
            style="width:100%;accent-color:var(--color-primary)" oninput="document.getElementById('pf-goal-val').textContent=this.value" />
          <div style="display:flex;justify-content:space-between;margin-top:var(--space-2)">
            <span style="font-size:var(--text-xs);color:var(--text-muted)">5 min</span>
            <span style="font-size:var(--text-sm);font-weight:700;color:var(--color-primary)">
              <span id="pf-goal-val">${user.settings?.dailyGoalMinutes || 15}</span> min/jour
            </span>
            <span style="font-size:var(--text-xs);color:var(--text-muted)">60 min</span>
          </div>
        </div>

        <div class="form-group" style="display:flex;align-items:center;justify-content:space-between">
          <label class="form-label" style="margin-bottom:0">${t('profile.sound')}</label>
          <label style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer">
            <input type="checkbox" id="pf-sound" ${user.settings?.sound !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary)" />
            <span style="font-size:var(--text-sm)">${user.settings?.sound !== false ? 'Activé' : 'Désactivé'}</span>
          </label>
        </div>

        <button onclick="saveProfile()" class="btn btn-primary" style="width:100%;justify-content:center;margin-top:var(--space-4)">
          💾 ${t('profile.save')}
        </button>

        <div style="margin-top:var(--space-8);padding-top:var(--space-6);border-top:1px solid var(--border)">
          <h3 style="font-weight:600;font-size:var(--text-sm);margin-bottom:var(--space-4);color:var(--color-danger)">Zone dangereuse</h3>
          <button onclick="if(confirm('Êtes-vous sûr ? Toutes vos données seront perdues.')) { LinguaEngine.logout(); AppRouter.navigate(\'landing\'); }"
            class="btn btn-ghost" style="width:100%;justify-content:center;border-color:var(--color-danger);color:var(--color-danger)">
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  </div>
  `;
}

function saveProfile() {
  const name  = document.getElementById('pf-name')?.value.trim();
  const lang  = document.getElementById('pf-lang')?.value;
  const goal  = parseInt(document.getElementById('pf-goal')?.value) || 15;
  const sound = document.getElementById('pf-sound')?.checked;

  const user = LinguaEngine.getCurrentUser();
  if (!user) return;

  if (name) user.name = name;
  user.interfaceLang = lang || user.interfaceLang;
  user.avatar = (name || user.name).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  user.settings = { ...user.settings, dailyGoalMinutes: goal, sound };

  LinguaEngine.saveCurrentUser(user);
  if (lang) setLang(lang);

  showToast(t('profile.saved'), 'success');
  updateNavbar();
}

/* ---- Helper Functions ------------------------------------ */
function showFieldError(id, message) {
  const el = document.getElementById(id);
  if (el) { el.textContent = '⚠ ' + message; el.style.display = 'flex'; }
}

function clearFieldErrors(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.style.display = 'none'; }
  });
}

// Make profile function globally accessible
window.saveProfile = saveProfile;
window.toggleLangSelection = toggleLangSelection;
window.renderRegisterStep = renderRegisterStep;
window.registerState = registerState;
window.selectPlacementAnswer = selectPlacementAnswer;
window.renderLogin = renderLogin;
window.renderRegister = renderRegister;
window.renderPlacement = renderPlacement;
window.renderProfile = renderProfile;


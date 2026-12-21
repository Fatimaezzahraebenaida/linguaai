/* ============================================================
   LinguaAI — Advanced AI Language Tutor (chat.js)
   Multilingual (fr, en, en/ar/it/pt/es) adaptive teacher with:
   - Auto-initiated Conversations & 12+ Topics + Custom Topic
   - Separate Learning & Explanation Languages + Moroccan Darija
   - Roleplay Simulations + End-of-Session Performance Report
   - Personalized Exercise Generator & Adaptive Evaluation
   - Interactive Reading Comprehension
   - Writing Assistant
   - Personal Vocabulary Collection
   - Voice Input (STT) & Speech Output (TTS) + RTL Support
   ============================================================ */

const STARTER_SUGGESTIONS = [
  { text: 'Corrige ma phrase : Yesterday I go to university.', icon: '' },
  { text: 'Conjugue le verbe « aller » au passé composé.', icon: '' },
  { text: 'Explique-moi la différence entre le passé simple et l\'imparfait.', icon: '' },
  { text: 'Translate this sentence into Spanish: I am learning a new language.', icon: '' },
  { text: '¿Cómo puedo mejorar mi vocabulario?', icon: '' }
];

const TUTOR_TOPICS = [
  { id: 'daily_life', label: 'Vie quotidienne', icon: '' },
  { id: 'travel', label: 'Voyage', icon: '' },
  { id: 'food', label: 'Gastronomie & Restaurants', icon: '' },
  { id: 'culture', label: 'Culture', icon: '' },
  { id: 'technology', label: 'Technologie', icon: '' },
  { id: 'education', label: 'Éducation', icon: '' },
  { id: 'business', label: 'Business', icon: '' },
  { id: 'work', label: 'Vie professionnelle', icon: '' },
  { id: 'sports', label: 'Sport', icon: '' },
  { id: 'environment', label: 'Environnement', icon: '' },
  { id: 'interests', label: 'Intérêts personnels', icon: '' },
  { id: 'current_events', label: 'Actualités', icon: '' }
];

const CORE_TUTOR_LANGS = [
  { id: 'fr', name: 'Français', flag: '' },
  { id: 'en', name: 'English', flag: '' },
  { id: 'es', name: 'Español', flag: '' },
  { id: 'it', name: 'Italiano', flag: '' },
  { id: 'pt', name: 'Português', flag: '' },
  { id: 'ar', name: 'العربية', flag: '' }
];

const TUTOR_ROLEPLAYS = [
  { id: 'restaurant', title: 'Restaurant', role: 'Serveur', icon: '' },
  { id: 'airport', title: 'Aéroport', role: 'Agent d\'accueil', icon: '' },
  { id: 'hotel', title: 'Hôtel', role: 'Réceptionniste', icon: '' },
  { id: 'job_interview', title: 'Entretien d\'embauche', role: 'Recruteur', icon: '' },
  { id: 'shopping', title: 'Shopping', role: 'Vendeur', icon: '' },
  { id: 'university', title: 'Université', role: 'Professeur', icon: '' },
  { id: 'professional_meeting', title: 'Réunion pro', role: 'Collègue', icon: '' }
];

let chatContext = {
  mode: 'conversation', // conversation | roleplay | exercise | reading | writing | vocabulary
  scenario: 'free',
  lang: null,
  explanationLang: null,
  darijaMode: false,
  correctionMode: 'immediate', // immediate | after_response | end_of_session
  topic: 'daily_life',
  customTopic: '',
  isSending: false,
  currentExercise: null,
  exerciseResult: null,
  currentReading: null,
  readingAnswers: {},
  readingScore: null,
  writingResult: null,
  roleplayReport: null
};

function ensureChatSessions(user) {
  if (!user) return [];
  if (!Array.isArray(user.chatSessions)) {
    user.chatSessions = [];
    if (Array.isArray(user.chatHistory) && user.chatHistory.length > 0) {
      const firstUserMsg = user.chatHistory.find(m => m.role === 'user');
      user.chatSessions.push({
        id: 'chat_' + Date.now(),
        title: firstUserMsg ? firstUserMsg.content.slice(0, 38) : 'Conversation 1',
        scenario: 'free',
        lang: user.currentLanguage || 'en',
        createdAt: user.chatHistory[0]?.timestamp || Date.now(),
        updatedAt: user.chatHistory[user.chatHistory.length - 1]?.timestamp || Date.now(),
        messages: user.chatHistory.slice(-100)
      });
    }
  }

  if (user.chatSessions.length === 0) {
    const id = 'chat_' + Date.now();
    user.chatSessions.push({
      id,
      title: 'Nouvelle conversation',
      scenario: 'free',
      lang: user.currentLanguage || 'en',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: []
    });
    user.activeChatSessionId = id;
  }

  if (!user.activeChatSessionId || !user.chatSessions.some(s => s.id === user.activeChatSessionId)) {
    user.activeChatSessionId = user.chatSessions[0].id;
  }

  const active = getActiveChatSession(user);
  user.chatHistory = active ? active.messages : [];
  LinguaEngine.saveCurrentUser(user);
  return user.chatSessions;
}

function getActiveChatSession(user) {
  if (!user || !Array.isArray(user.chatSessions)) return null;
  return user.chatSessions.find(s => s.id === user.activeChatSessionId) || user.chatSessions[0] || null;
}

function getEffectiveTopic() {
  return chatContext.topic === 'custom' && chatContext.customTopic.trim()
    ? chatContext.customTopic.trim()
    : chatContext.topic;
}

function renderChat() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const sessions = ensureChatSessions(user);
  const activeSession = getActiveChatSession(user);
  const lang = activeSession?.lang || user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  chatContext.lang = lang;
  chatContext.scenario = activeSession?.scenario || 'free';
  if (!chatContext.explanationLang) {
    chatContext.explanationLang = user.interfaceLang || (lang === 'fr' ? 'fr' : 'fr');
  }

  const isRTL = lang === 'ar';
  const langInfo = CORE_TUTOR_LANGS.find(l => l.id === lang) || LinguaData.languages?.find(l => l.id === lang);
  const history = (activeSession?.messages || []).slice(-40);
  const profile = LinguaEngine.getLearningProfile(lang);
  const locale = window.currentLang === 'fr' ? 'fr-FR' : window.currentLang === 'es' ? 'es-ES' : 'en-GB';

  // Auto-initiate conversation when opening a fresh session in conversation/roleplay mode
  if ((chatContext.mode === 'conversation' || chatContext.mode === 'roleplay') && history.length === 0 && window.LinguaTutor?.initiateConversation) {
    setTimeout(() => autoInitiateConversation(), 120);
  }

  document.getElementById('app-content').innerHTML = `
  <style>
    .chat-layout { display: grid; grid-template-columns: 300px 1fr; gap: var(--space-5); align-items: start; }
    .chat-left-panel { display: flex; flex-direction: column; gap: var(--space-4); height: calc(100vh - 108px); overflow-y: auto; overscroll-behavior: contain; padding-right: 4px; }
    .chat-window-card { padding: 0; overflow: hidden; display: flex; flex-direction: column; height: calc(100vh - 108px); min-height: 520px; align-self: start; }
    .tutor-mode-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: var(--space-2) var(--space-4); background: var(--bg-surface-2); border-bottom: 1px solid var(--border); flex-shrink: 0; }
    .tutor-tab-btn { padding: 6px 12px; border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary); background: transparent; border: 1px solid transparent; cursor: pointer; white-space: nowrap; transition: all var(--transition-fast); }
    .tutor-tab-btn.active { background: rgba(var(--color-primary-rgb),0.18); color: var(--color-primary-light); border-color: var(--color-primary); }
    .tutor-tab-btn:hover { color: var(--text-primary); }
    .chat-session-item { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); cursor: pointer; border: 1px solid var(--border); transition: all var(--transition-fast); font-size: var(--text-xs); }
    .chat-session-item.active { border-color: var(--color-primary); background: rgba(var(--color-primary-rgb),0.12); }
    .chat-session-item:hover { border-color: var(--color-primary); }
    .chat-bubble h3, .chat-bubble h4 { font-family: 'Outfit', sans-serif; margin: 8px 0 4px; font-size: 1em; font-weight: 800; }
    .chat-bubble ul, .chat-bubble ol { margin: 6px 0 6px 18px; padding: 0; }
    .chat-bubble li { margin: 3px 0; }
    .chat-bubble pre { background: rgba(0,0,0,0.28); padding: 10px 12px; border-radius: 8px; overflow-x: auto; margin: 8px 0; font-size: 0.88em; }
    .chat-bubble table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 0.9em; }
    .chat-bubble th, .chat-bubble td { border: 1px solid rgba(255,255,255,0.14); padding: 6px 10px; text-align: left; }
    .chat-bubble th { background: rgba(var(--color-primary-rgb),0.18); font-weight: 700; }
    .tutor-panel-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: var(--space-5); }
    @media (max-width: 900px) {
      .chat-layout { grid-template-columns: 1fr; }
      .chat-left-panel { height: auto; overflow-y: visible; padding-right: 0; }
      .chat-window-card { height: 78vh; min-height: 500px; }
    }
  </style>

  <div class="page-wrapper" style="max-width:1200px;margin:0 auto;padding-top:var(--space-4);padding-bottom:var(--space-4)">
    <div class="chat-layout">

      <!-- Left Panel -->
      <div class="chat-left-panel">
        <!-- Teacher & Settings -->
        <div class="card" style="padding:var(--space-4)">
          <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-3)">
            <div style="width:46px;height:46px;border-radius:50%;background:var(--gradient-secondary);display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0">IA</div>
            <div>
              <h2 style="font-family:'Outfit',sans-serif;font-weight:800;font-size:var(--text-base)">LinguaAI Teacher</h2>
              <span class="badge badge-success" style="font-size:10px" id="ai-status-badge">● En ligne</span>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:var(--space-2);font-size:var(--text-xs)">
            <div>
              <label style="color:var(--text-muted);display:block;margin-bottom:3px">Langue apprise</label>
              <select id="chat-lang-select" onchange="setChatLang(this.value)" class="select" style="width:100%;padding:6px 10px;font-size:var(--text-xs)">
                ${CORE_TUTOR_LANGS.map(l => `<option value="${l.id}" ${l.id === lang ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="color:var(--text-muted);display:block;margin-bottom:3px">Langue d'explication</label>
              <select id="chat-exp-lang-select" onchange="setExplanationLang(this.value)" class="select" style="width:100%;padding:6px 10px;font-size:var(--text-xs)">
                ${CORE_TUTOR_LANGS.map(l => `<option value="${l.id}" ${l.id === chatContext.explanationLang ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-2)">
              <div>
                <label style="color:var(--text-muted);display:block;margin-bottom:3px">Niveau CECRL</label>
                <select id="chat-level-select" onchange="setChatLevel(this.value)" class="select" style="width:100%;padding:6px 8px;font-size:var(--text-xs)">
                  ${['A1','A2','B1','B2','C1','C2'].map(lvl => `<option value="${lvl}" ${(user.languageLevels?.[lang] || 'A1') === lvl ? 'selected' : ''}>${lvl}</option>`).join('')}
                </select>
              </div>
              <div>
                <label style="color:var(--text-muted);display:block;margin-bottom:3px">Correction</label>
                <select onchange="setCorrectionMode(this.value)" class="select" style="width:100%;padding:6px 8px;font-size:var(--text-xs)">
                  <option value="immediate" ${chatContext.correctionMode==='immediate'?'selected':''}>Immédiate</option>
                  <option value="after_response" ${chatContext.correctionMode==='after_response'?'selected':''}>Après réponse</option>
                  <option value="end_of_session" ${chatContext.correctionMode==='end_of_session'?'selected':''}>Fin de session</option>
                </select>
              </div>
            </div>
            ${lang === 'ar' ? `
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;padding:6px 8px;background:var(--bg-surface-2);border-radius:var(--radius-md);margin-top:2px">
                <input type="checkbox" ${chatContext.darijaMode ? 'checked' : ''} onchange="toggleDarijaMode(this.checked)" />
                <span>Explications en Darija marocaine</span>
              </label>
            ` : ''}
          </div>

          <button onclick="startNewConversation()" class="btn btn-primary btn-sm" style="width:100%;margin-top:var(--space-3)">
            + Nouvelle session
          </button>
        </div>

        <!-- Adaptive Student Profile Summary -->
        <div class="card" style="padding:var(--space-4)">
          <h3 style="font-family:'Outfit',sans-serif;font-weight:800;font-size:var(--text-sm);margin-bottom:var(--space-2)">Profil Adaptatif</h3>
          <div style="font-size:11px;color:var(--text-secondary);display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between">
              <span>Score moyen exercices</span>
              <strong style="color:var(--color-primary)">${profile?.avgScore || 0}%</strong>
            </div>
            <div style="display:flex;justify-content:space-between">
              <span>Recommandation</span>
              <strong style="color:var(--color-accent);text-align:right">${escapeHtml(profile?.recommendedNext || 'Pratiquer')}</strong>
            </div>
            ${profile?.weakConcepts?.length ? `
              <div style="margin-top:4px">
                <span style="color:var(--text-muted)">À renforcer :</span>
                <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">
                  ${profile.weakConcepts.slice(0, 3).map(w => `<span class="badge badge-warning" style="font-size:10px">${escapeHtml(w)}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            ${profile?.levelReassessmentRecommended ? `
              <div style="margin-top:6px;padding:8px;background:rgba(var(--color-success-rgb),0.12);border:1px solid var(--color-success);border-radius:var(--radius-md)">
                <div style="font-weight:700;color:var(--color-success);margin-bottom:4px">Niveau ${profile.suggestedLevel} recommandé !</div>
                <button onclick="confirmLevelUpgrade('${profile.suggestedLevel}')" class="btn btn-primary btn-sm" style="width:100%;font-size:10px">Confirmer le passage à ${profile.suggestedLevel}</button>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Topics -->
        <div class="card" style="padding:var(--space-4)">
          <h3 style="font-family:'Outfit',sans-serif;font-weight:800;font-size:var(--text-sm);margin-bottom:var(--space-2)">Sujet de pratique</h3>
          <select onchange="setChatTopic(this.value)" class="select" style="width:100%;padding:6px 10px;font-size:var(--text-xs)">
            ${TUTOR_TOPICS.map(tp => `<option value="${tp.id}" ${chatContext.topic === tp.id ? 'selected' : ''}>${tp.icon} ${tp.label}</option>`).join('')}
            <option value="custom" ${chatContext.topic === 'custom' ? 'selected' : ''}>Sujet personnalisé...</option>
          </select>
          ${chatContext.topic === 'custom' ? `
            <input type="text" value="${escapeHtml(chatContext.customTopic)}" oninput="chatContext.customTopic=this.value"
              placeholder="Entrez votre sujet..." class="input" style="margin-top:6px;padding:6px 10px;font-size:var(--text-xs)" />
          ` : ''}
        </div>

        <!-- Conversation History -->
        <div class="card" style="padding:var(--space-4)">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
            <h3 style="font-family:'Outfit',sans-serif;font-weight:800;font-size:var(--text-sm)">Historique</h3>
            <span style="font-size:11px;color:var(--text-muted)">${sessions.length}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:var(--space-2);max-height:150px;overflow-y:auto">
            ${sessions.map(s => {
              const isActive = s.id === activeSession.id;
              return `
                <div class="chat-session-item ${isActive ? 'active' : ''}" onclick="switchChatSession('${s.id}')">
                  <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">
                    <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(s.title || 'Conversation')}</div>
                    <div style="font-size:10px;color:var(--text-muted)">${(s.messages || []).length} msg</div>
                  </div>
                  ${sessions.length > 1 ? `<button onclick="event.stopPropagation();deleteChatSession('${s.id}')" title="Supprimer" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:12px;padding:2px 4px"></button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Main Tutor Card -->
      <div class="card chat-window-card" dir="${isRTL ? 'rtl' : 'ltr'}">
        <!-- Header -->
        <div style="padding:var(--space-3) var(--space-5);border-bottom:1px solid var(--border);background:var(--bg-surface-2);display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:var(--space-3)">
            <div style="font-size:1.4rem">IA</div>
            <div>
              <div style="font-weight:700;font-size:var(--text-sm)">${t('chat.title')} • ${langInfo?.flag || ''} ${langInfo?.name || lang} (${user.languageLevels?.[lang] || 'A1'})</div>
              <div style="font-size:11px;color:var(--text-muted)" id="chat-context-label">
                ${chatContext.scenario !== 'free' ? `Roleplay : ${chatContext.scenario}` : `${TUTOR_TOPICS.find(x => x.id === chatContext.topic)?.label || getEffectiveTopic()}`}
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-2)">
            ${chatContext.mode === 'roleplay' && chatContext.scenario !== 'free' ? `
              <button onclick="finishRoleplayReport()" class="btn btn-primary btn-sm" style="font-size:var(--text-xs)">Terminer & Rapport</button>
            ` : ''}
            ${chatContext.mode === 'conversation' && chatContext.correctionMode === 'end_of_session' && history.length > 0 ? `
              <button onclick="requestEndSessionCorrections()" class="btn btn-outline-primary btn-sm" style="font-size:var(--text-xs)">Bilan corrections</button>
            ` : ''}
            <button onclick="clearChatHistory()" title="Effacer cette conversation"
              style="background:none;border:1px solid var(--border);border-radius:var(--radius-lg);padding:6px 10px;cursor:pointer;color:var(--text-muted);font-size:var(--text-xs)">×</button>
          </div>
        </div>

        <!-- Mode Tabs -->
        <div class="tutor-mode-tabs">
          <button class="tutor-tab-btn ${chatContext.mode==='conversation'?'active':''}" onclick="setTutorMode('conversation')">Conversation</button>
          <button class="tutor-tab-btn ${chatContext.mode==='roleplay'?'active':''}" onclick="setTutorMode('roleplay')">Roleplay</button>
          <button class="tutor-tab-btn ${chatContext.mode==='exercise'?'active':''}" onclick="setTutorMode('exercise')">Exercices</button>
          <button class="tutor-tab-btn ${chatContext.mode==='reading'?'active':''}" onclick="setTutorMode('reading')">Lecture</button>
          <button class="tutor-tab-btn ${chatContext.mode==='writing'?'active':''}" onclick="setTutorMode('writing')">Rédaction</button>
          <button class="tutor-tab-btn ${chatContext.mode==='vocabulary'?'active':''}" onclick="setTutorMode('vocabulary')">Vocabulaire</button>
        </div>

        <!-- Dynamic Mode Body -->
        ${renderTutorModeBody(user, lang, history, locale, isRTL)}
      </div>
    </div>
  </div>
  `;

  if (chatContext.mode === 'conversation' || chatContext.mode === 'roleplay') {
    setTimeout(() => {
      const msgs = document.getElementById('chat-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 80);
  }

  if (window.LinguaTutor?.checkHealth) {
    window.LinguaTutor.checkHealth().then(health => {
      const badge = document.getElementById('ai-status-badge');
      if (!badge) return;
      if (health && health.ok) {
        badge.textContent = `● IA active (${health.provider})`;
        badge.className = 'badge badge-success';
      } else {
        badge.textContent = '● Hors ligne';
        badge.className = 'badge badge-warning';
      }
    });
  }
}

function renderTutorModeBody(user, lang, history, locale, isRTL) {
  if (chatContext.mode === 'exercise') return renderExerciseMode(lang);
  if (chatContext.mode === 'reading') return renderReadingMode(lang);
  if (chatContext.mode === 'writing') return renderWritingMode(lang);
  if (chatContext.mode === 'vocabulary') return renderVocabularyMode(lang);

  // Conversation & Roleplay UI
  const roleplayBar = chatContext.mode === 'roleplay' ? `
    <div style="padding:var(--space-2) var(--space-4);border-bottom:1px solid var(--border);display:flex;gap:6px;overflow-x:auto;background:rgba(var(--color-primary-rgb),0.05);flex-shrink:0">
      ${TUTOR_ROLEPLAYS.map(rp => `
        <button onclick="setChatScenario('${rp.id}')" class="btn btn-sm ${chatContext.scenario === rp.id ? 'btn-primary' : 'btn-ghost'}" style="white-space:nowrap;font-size:11px">
          ${rp.icon} ${rp.title}
        </button>
      `).join('')}
    </div>
  ` : '';

  const reportHtml = (chatContext.mode === 'roleplay' && chatContext.roleplayReport) ? renderRoleplayReportCard(chatContext.roleplayReport) : '';

  return `
    ${roleplayBar}
    <div id="chat-messages" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:var(--space-5);display:flex;flex-direction:column;gap:var(--space-4)">
      ${reportHtml}
      ${history.map(msg => `
        <div class="chat-message-wrap ${msg.role === 'user' ? 'user' : 'ai'}">
          ${msg.role !== 'user' ? `<div style="width:36px;height:36px;border-radius:50%;background:var(--gradient-secondary);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0">IA</div>` : ''}
          <div>
            <div class="chat-bubble ${msg.role === 'user' ? 'chat-user' : 'chat-ai'}" dir="auto">
              ${msg.role === 'user' ? escapeHtml(msg.content).replace(/\n/g, '<br>') : formatChatMessage(msg.content)}
            </div>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px;display:flex;align-items:center;gap:8px;${msg.role === 'user' ? 'justify-content:flex-end' : ''}">
              <span>${new Date(msg.timestamp || Date.now()).toLocaleTimeString(locale, {hour:'2-digit',minute:'2-digit'})}</span>
              ${msg.role !== 'user' ? `<button onclick="speakTutorMessage(this)" title="Écouter" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:12px;padding:0">Écouter</button>` : ''}
            </div>
          </div>
          ${msg.role === 'user' ? `<div style="width:36px;height:36px;border-radius:50%;background:var(--gradient-primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--text-sm);flex-shrink:0;color:white">${escapeHtml(user.avatar || 'U')}</div>` : ''}
        </div>
      `).join('')}
    </div>

    <div id="typing-indicator" style="display:none;padding:0 var(--space-5) var(--space-3)">
      <div class="chat-message-wrap ai">
        <div style="width:36px;height:36px;border-radius:50%;background:var(--gradient-secondary);display:flex;align-items:center;justify-content:center;font-size:1.1rem">IA</div>
        <div class="chat-bubble chat-ai" style="padding:var(--space-3) var(--space-4)">
          <div style="display:flex;gap:6px;align-items:center">
            <div style="width:8px;height:8px;border-radius:50%;background:var(--text-muted);animation:pulse 1s infinite"></div>
            <div style="width:8px;height:8px;border-radius:50%;background:var(--text-muted);animation:pulse 1s 0.2s infinite"></div>
            <div style="width:8px;height:8px;border-radius:50%;background:var(--text-muted);animation:pulse 1s 0.4s infinite"></div>
          </div>
        </div>
      </div>
    </div>

    <div id="suggestion-chips" style="display:${history.length <= 1 ? 'flex' : 'none'};padding:0 var(--space-5) var(--space-2);flex-wrap:wrap;gap:6px">
      ${STARTER_SUGGESTIONS.slice(0, 4).map(s => `
        <button onclick="quickChat('${s.text.replace(/'/g, "\\'")}')"
          style="padding:5px 10px;background:rgba(var(--color-primary-rgb),0.1);border:1px solid rgba(var(--color-primary-rgb),0.3);border-radius:var(--radius-full);cursor:pointer;color:var(--color-primary-light);font-size:11px;font-weight:600">
          ${s.icon} ${escapeHtml(s.text)}
        </button>
      `).join('')}
    </div>

    <div style="padding:var(--space-3) var(--space-5);border-top:1px solid var(--border);display:flex;gap:var(--space-2);align-items:end">
      <button onclick="startVoiceChatInput()" id="mic-chat-btn" title="Parler au professeur"
        style="width:42px;height:42px;border-radius:50%;background:var(--bg-surface-2);border:1px solid var(--border);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.1rem">
        </button>
      <textarea id="chat-input" placeholder="${t('chat.placeholder')}" rows="1" dir="${isRTL ? 'rtl' : 'auto'}"
        style="flex:1;resize:none;background:var(--bg-surface-2);border:1px solid var(--border);border-radius:var(--radius-xl);padding:var(--space-3) var(--space-4);color:var(--text-primary);font-size:var(--text-sm);max-height:120px;outline:none"
        onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendMessage();}"
        oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,120)+'px'"></textarea>
      <button onclick="sendMessage()" id="send-btn"
        style="width:44px;height:44px;border-radius:50%;background:var(--gradient-primary);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:var(--shadow-glow-primary)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
      </button>
    </div>
  `;
}

/* ---- Exercise Generator Mode ------------------------------ */
function renderExerciseMode(lang) {
  const ex = chatContext.currentExercise;
  const res = chatContext.exerciseResult;
  return `
    <div class="tutor-panel-scroll">
      <div style="display:flex;gap:var(--space-2);flex-wrap:wrap;align-items:center;margin-bottom:var(--space-5)">
        <select id="ex-type-select" class="select" style="max-width:220px;font-size:var(--text-xs)">
          <option value="auto">Adapté à mes faiblesses</option>
          <option value="mcq">Choix multiple (QCM)</option>
          <option value="fill_blank">Texte à trous</option>
          <option value="conjugation">Conjugaison</option>
          <option value="correction">Correction de phrase</option>
          <option value="reconstruction">Reconstruction de phrase</option>
          <option value="translation">Traduction</option>
        </select>
        <button onclick="loadPersonalizedExercise()" class="btn btn-primary btn-sm">Générer un exercice</button>
      </div>

      ${!ex ? `
        <div class="empty-state" style="padding:var(--space-8)">
          <div class="empty-state-icon"></div>
          <p class="empty-state-title">Générateur d'exercices personnalisé</p>
          <p class="empty-state-desc">Les exercices s'adaptent automatiquement à votre niveau CECRL et à vos erreurs récentes.</p>
        </div>
      ` : `
        <div class="card" style="padding:var(--space-5);background:var(--bg-surface-2)">
          <div style="display:flex;justify-content:space-between;margin-bottom:var(--space-3)">
            <span class="badge badge-primary">${escapeHtml(ex.type)} • ${escapeHtml(ex.concept || 'general')}</span>
            <span class="badge badge-secondary">${escapeHtml(ex.level || 'A1')}</span>
          </div>
          <h3 style="font-size:var(--text-lg);margin-bottom:var(--space-4)">${escapeHtml(ex.question)}</h3>
          ${ex.hint ? `<p style="font-size:var(--text-xs);color:var(--text-muted);margin-bottom:var(--space-3)">Indice : ${escapeHtml(ex.hint)}</p>` : ''}

          ${Array.isArray(ex.options) && ex.options.length > 0 ? `
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:var(--space-4)">
              ${ex.options.map(opt => `
                <button onclick="submitTutorExercise('${escapeHtml(opt).replace(/'/g, "\\'")}')" class="btn btn-ghost" style="justify-content:flex-start;border:1px solid var(--border)">
                  ${escapeHtml(opt)}
                </button>
              `).join('')}
            </div>
          ` : `
            <div style="display:flex;gap:8px;margin-bottom:var(--space-4)">
              <input id="ex-user-answer" type="text" class="input" placeholder="Votre réponse..." style="flex:1"
                onkeydown="if(event.key==='Enter'){submitTutorExercise();}" />
              <button onclick="submitTutorExercise()" class="btn btn-primary btn-sm">Valider</button>
            </div>
          `}

          ${res ? `
            <div style="padding:var(--space-4);border-radius:var(--radius-lg);border:1px solid ${res.correct ? 'var(--color-success)' : 'var(--color-danger)'};background:${res.correct ? 'rgba(var(--color-success-rgb),0.1)' : 'rgba(var(--color-danger-rgb),0.1)'}">
              <div style="font-weight:800;margin-bottom:6px">${res.correct ? 'Bravo !' : 'Pas tout à fait'} — Score : ${res.score}%</div>
              <div style="font-size:var(--text-sm);margin-bottom:4px"><strong>Réponse attendue :</strong> ${escapeHtml(res.expectedAnswer)}</div>
              <div style="font-size:var(--text-sm);color:var(--text-secondary)">${escapeHtml(res.explanation)}</div>
              ${res.example ? `<div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:6px">Exemple : ${escapeHtml(res.example)}</div>` : ''}
            </div>
          ` : ''}
        </div>
      `}
    </div>
  `;
}

/* ---- Reading Comprehension Mode --------------------------- */
function renderReadingMode(lang) {
  const r = chatContext.currentReading;
  return `
    <div class="tutor-panel-scroll">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-4)">
        <h3 style="font-family:'Outfit',sans-serif;font-weight:800">Compréhension écrite</h3>
        <button onclick="loadReadingPassage()" class="btn btn-primary btn-sm">Nouveau texte</button>
      </div>

      ${!r ? `
        <div class="empty-state" style="padding:var(--space-8)">
          <div class="empty-state-icon"></div>
          <p class="empty-state-title">Lecture adaptée à votre niveau</p>
          <p class="empty-state-desc">Générez un texte avec vocabulaire clé, questions QCM et questions ouvertes.</p>
        </div>
      ` : `
        <div class="card" style="padding:var(--space-5);margin-bottom:var(--space-4);background:var(--bg-surface-2)">
          <h4 style="font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-3)">${escapeHtml(r.title)}</h4>
          <p style="line-height:1.8;font-size:var(--text-base)">${escapeHtml(r.passage)}</p>
        </div>

        ${Array.isArray(r.vocabulary) && r.vocabulary.length ? `
          <div class="card" style="padding:var(--space-4);margin-bottom:var(--space-4)">
            <h4 style="font-weight:700;margin-bottom:var(--space-2)">Vocabulaire clé</h4>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${r.vocabulary.map((v, idx) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;background:var(--bg-surface-2);border-radius:var(--radius-md);font-size:var(--text-xs)">
                  <div><strong>${escapeHtml(v.word)}</strong> — ${escapeHtml(v.definition)} ${v.translation ? `<em>(${escapeHtml(v.translation)})</em>` : ''}</div>
                  <button onclick="saveVocabFromReading(${idx})" class="btn btn-outline-primary btn-sm" style="font-size:10px;white-space:nowrap">+ Sauvegarder</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${Array.isArray(r.mcqQuestions) ? r.mcqQuestions.map((q, qi) => `
          <div class="card" style="padding:var(--space-4);margin-bottom:var(--space-3)">
            <div style="font-weight:700;margin-bottom:var(--space-2)">${qi + 1}. ${escapeHtml(q.question)}</div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${(q.options || []).map(opt => {
                const picked = chatContext.readingAnswers[qi];
                const isPicked = picked === opt;
                return `<button onclick="answerReadingMcq(${qi}, '${escapeHtml(opt).replace(/'/g, "\\'")}')" class="btn btn-sm ${isPicked ? 'btn-primary' : 'btn-ghost'}" style="justify-content:flex-start;border:1px solid var(--border)">${escapeHtml(opt)}</button>`;
              }).join('')}
            </div>
            ${chatContext.readingScore !== null ? `
              <div style="margin-top:8px;font-size:var(--text-xs);color:${chatContext.readingAnswers[qi] === q.answer ? 'var(--color-success)' : 'var(--color-danger)'}">
                ${chatContext.readingAnswers[qi] === q.answer ? 'Correct !' : `Réponse : ${escapeHtml(q.answer)}`} — ${escapeHtml(q.explanation || '')}
              </div>
            ` : ''}
          </div>
        `).join('') : ''}

        <button onclick="gradeReadingQuiz()" class="btn btn-primary btn-sm">Corriger la lecture</button>
        ${chatContext.readingScore !== null ? `<span class="badge badge-success" style="margin-left:10px">Score : ${chatContext.readingScore}%</span>` : ''}
      `}
    </div>
  `;
}

/* ---- Writing Assistant Mode ------------------------------- */
function renderWritingMode(lang) {
  const wr = chatContext.writingResult;
  return `
    <div class="tutor-panel-scroll">
      <h3 style="font-family:'Outfit',sans-serif;font-weight:800;margin-bottom:var(--space-3)">Assistant d'écriture</h3>
      <div style="display:flex;gap:8px;margin-bottom:var(--space-3)">
        <select id="writing-type-select" class="select" style="max-width:220px;font-size:var(--text-xs)">
          <option value="sentence">Phrase</option>
          <option value="paragraph" selected>Paragraphe</option>
          <option value="essay">Essai</option>
          <option value="email">Email</option>
          <option value="professional">Message professionnel</option>
          <option value="story">Courte histoire</option>
        </select>
        <button onclick="submitWritingEvaluation()" class="btn btn-primary btn-sm">Évaluer mon texte</button>
      </div>
      <textarea id="writing-input" rows="5" class="input" placeholder="Écrivez votre texte dans la langue apprise..." style="width:100%;margin-bottom:var(--space-4)"></textarea>

      ${wr ? `
        <div class="card" style="padding:var(--space-4);background:var(--bg-surface-2);display:flex;flex-direction:column;gap:var(--space-3)">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge badge-primary">Global : ${wr.scores?.overall || 0}%</span>
            <span class="badge badge-secondary">Grammaire : ${wr.scores?.grammar || 0}%</span>
            <span class="badge badge-success">Vocabulaire : ${wr.scores?.vocabulary || 0}%</span>
          </div>
          <div><strong>Texte corrigé :</strong><p style="margin-top:4px;color:var(--color-success)">${escapeHtml(wr.correctedText)}</p></div>
          ${wr.improvedVersion && wr.improvedVersion !== wr.correctedText ? `<div><strong>Version améliorée :</strong><p style="margin-top:4px">${escapeHtml(wr.improvedVersion)}</p></div>` : ''}
          ${Array.isArray(wr.errors) && wr.errors.length ? `
            <div><strong>Détails :</strong>
              <ul style="margin-left:18px;font-size:var(--text-xs)">
                ${wr.errors.map(e => `<li><strong>${escapeHtml(e.issue)}</strong> : ${escapeHtml(e.explanation || '')}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${Array.isArray(wr.suggestions) && wr.suggestions.length ? `
            <div><strong>Suggestions :</strong>
              <ul style="margin-left:18px;font-size:var(--text-xs);color:var(--text-secondary)">
                ${wr.suggestions.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      ` : ''}
    </div>
  `;
}

/* ---- Personal Vocabulary Collection Mode ------------------ */
function renderVocabularyMode(lang) {
  const saved = LinguaEngine.getSavedVocabulary(lang);
  return `
    <div class="tutor-panel-scroll">
      <h3 style="font-family:'Outfit',sans-serif;font-weight:800;margin-bottom:var(--space-3)">Ma collection de vocabulaire</h3>
      <div class="card" style="padding:var(--space-4);margin-bottom:var(--space-4);background:var(--bg-surface-2)">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
          <input id="pv-word" class="input" placeholder="Mot ou expression" style="font-size:var(--text-xs)" />
          <input id="pv-trans" class="input" placeholder="Traduction" style="font-size:var(--text-xs)" />
        </div>
        <input id="pv-def" class="input" placeholder="Définition" style="font-size:var(--text-xs);margin-bottom:8px" />
        <div style="display:flex;gap:8px">
          <input id="pv-ex" class="input" placeholder="Phrase d'exemple" style="font-size:var(--text-xs);flex:1" />
          <button onclick="addPersonalVocabManual()" class="btn btn-primary btn-sm">+ Ajouter</button>
        </div>
      </div>

      ${!saved.length ? `<p style="color:var(--text-muted);font-size:var(--text-sm)">Aucun mot sauvegardé pour cette langue pour le moment.</p>` : `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${saved.map(v => `
            <div class="card" style="padding:var(--space-3);display:flex;justify-content:space-between;align-items:start;gap:8px">
              <div>
                <div style="font-weight:700">${escapeHtml(v.word)} ${v.translation ? `<span style="color:var(--color-primary)">— ${escapeHtml(v.translation)}</span>` : ''}</div>
                ${v.definition ? `<div style="font-size:var(--text-xs);color:var(--text-secondary)">${escapeHtml(v.definition)}</div>` : ''}
                ${v.example ? `<div style="font-size:var(--text-xs);color:var(--text-muted);font-style:italic">« ${escapeHtml(v.example)} »</div>` : ''}
              </div>
              <button onclick="deletePersonalVocab('${v.id}')" class="btn btn-ghost btn-sm" style="color:var(--color-danger)"></button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderRoleplayReportCard(rep) {
  return `
    <div class="card" style="padding:var(--space-4);border:1px solid var(--color-primary);background:rgba(var(--color-primary-rgb),0.08)">
      <h4 style="font-family:'Outfit',sans-serif;font-weight:800;margin-bottom:8px">Rapport de performance Roleplay (${escapeHtml(rep.scenario)})</h4>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <span class="badge badge-primary">Global : ${rep.overallScore}%</span>
        <span class="badge badge-secondary">Grammaire : ${rep.grammarScore}%</span>
        <span class="badge badge-success">Vocabulaire : ${rep.vocabScore}%</span>
        <span class="badge badge-accent">Communication : ${rep.communicationScore}%</span>
      </div>
      <p style="font-size:var(--text-xs);margin-bottom:4px"><strong>Grammaire :</strong> ${escapeHtml(rep.grammarEvaluation)}</p>
      <p style="font-size:var(--text-xs);margin-bottom:4px"><strong>Vocabulaire :</strong> ${escapeHtml(rep.vocabEvaluation)}</p>
      <p style="font-size:var(--text-xs);margin-bottom:6px"><strong>Communication :</strong> ${escapeHtml(rep.communicationEvaluation)}</p>
      ${Array.isArray(rep.recommendations) ? `<ul style="margin-left:18px;font-size:var(--text-xs);color:var(--text-secondary)">${rep.recommendations.map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ul>` : ''}
    </div>
  `;
}

/* ---- Actions & Handlers ----------------------------------- */
async function autoInitiateConversation() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  const active = getActiveChatSession(user);
  if (!active || active.messages.length > 0 || chatContext.isSending) return;
  chatContext.isSending = true;
  try {
    const res = await window.LinguaTutor.initiateConversation({
      targetLang: chatContext.lang || user.currentLanguage || 'en',
      userLevel: user.languageLevels?.[chatContext.lang] || 'A1',
      topic: getEffectiveTopic(),
      scenario: chatContext.scenario || 'free',
      explanationLang: chatContext.explanationLang,
      darijaMode: chatContext.darijaMode
    });
    if (res?.reply) {
      active.messages.push({ role: 'assistant', content: res.reply, timestamp: Date.now() });
      active.updatedAt = Date.now();
      user.chatHistory = active.messages;
      LinguaEngine.saveCurrentUser(user);
      appendAIMessage(res.reply);
    }
  } catch (e) {
    console.warn('Init conversation error:', e);
  } finally {
    chatContext.isSending = false;
  }
}

function setTutorMode(mode) {
  chatContext.mode = mode;
  if (mode === 'roleplay' && chatContext.scenario === 'free') {
    chatContext.scenario = 'restaurant';
  } else if (mode === 'conversation') {
    chatContext.scenario = 'free';
  }
  renderChat();
}

function setExplanationLang(lang) {
  chatContext.explanationLang = lang;
}

function toggleDarijaMode(enabled) {
  chatContext.darijaMode = !!enabled;
}

function setCorrectionMode(mode) {
  chatContext.correctionMode = mode;
}

function setChatTopic(topic) {
  chatContext.topic = topic;
  renderChat();
}

function confirmLevelUpgrade(newLevel) {
  const user = LinguaEngine.getCurrentUser();
  if (!user || !newLevel) return;
  const lang = chatContext.lang || user.currentLanguage || 'en';
  user.languageLevels = user.languageLevels || {};
  user.languageLevels[lang] = newLevel;
  LinguaEngine.saveCurrentUser(user);
  if (typeof showToast === 'function') showToast(`Félicitations ! Niveau ${newLevel} confirmé.`, 'success');
  renderChat();
}

async function loadPersonalizedExercise() {
  const user = LinguaEngine.getCurrentUser();
  const lang = chatContext.lang || user?.currentLanguage || 'en';
  const profile = LinguaEngine.getLearningProfile(lang);
  const typeEl = document.getElementById('ex-type-select');
  chatContext.exerciseResult = null;
  try {
    const data = await window.LinguaTutor.generateExercise({
      targetLang: lang,
      userLevel: user?.languageLevels?.[lang] || 'A1',
      exerciseType: typeEl ? typeEl.value : 'auto',
      weakConcepts: profile?.weakConcepts || [],
      topic: getEffectiveTopic(),
      explanationLang: chatContext.explanationLang
    });
    chatContext.currentExercise = data.exercise;
    renderChat();
  } catch (e) {
    if (typeof showToast === 'function') showToast('Erreur lors de la génération de l\'exercice.', 'error');
  }
}

async function submitTutorExercise(chosenOption) {
  if (!chatContext.currentExercise) return;
  const input = document.getElementById('ex-user-answer');
  const answer = chosenOption !== undefined ? chosenOption : (input ? input.value.trim() : '');
  if (!answer) return;
  try {
    const res = await window.LinguaTutor.evaluateExercise({
      exercise: chatContext.currentExercise,
      userAnswer: answer,
      explanationLang: chatContext.explanationLang
    });
    chatContext.exerciseResult = res;
    LinguaEngine.recordTutorExercise(chatContext.lang, res.concept, res.score, res.correct);
    if (res.correct) {
      LinguaEngine.addXP(15, 'Exercice IA réussi');
      if (typeof showXPGain === 'function') showXPGain(15);
    }
    renderChat();
  } catch (e) {
    if (typeof showToast === 'function') showToast('Erreur lors de l\'évaluation.', 'error');
  }
}

async function loadReadingPassage() {
  const user = LinguaEngine.getCurrentUser();
  const lang = chatContext.lang || user?.currentLanguage || 'en';
  chatContext.readingAnswers = {};
  chatContext.readingScore = null;
  try {
    const data = await window.LinguaTutor.generateReading({
      targetLang: lang,
      userLevel: user?.languageLevels?.[lang] || 'A1',
      topic: getEffectiveTopic(),
      explanationLang: chatContext.explanationLang
    });
    chatContext.currentReading = data.reading;
    renderChat();
  } catch (e) {
    if (typeof showToast === 'function') showToast('Erreur lors du chargement de la lecture.', 'error');
  }
}

function answerReadingMcq(qIdx, opt) {
  chatContext.readingAnswers[qIdx] = opt;
  renderChat();
}

function gradeReadingQuiz() {
  const mcqs = chatContext.currentReading?.mcqQuestions || [];
  if (!mcqs.length) return;
  let right = 0;
  mcqs.forEach((q, idx) => {
    if (chatContext.readingAnswers[idx] === q.answer) right++;
  });
  chatContext.readingScore = Math.round((right / mcqs.length) * 100);
  LinguaEngine.addXP(20, 'Compréhension écrite');
  renderChat();
}

function saveVocabFromReading(idx) {
  const v = chatContext.currentReading?.vocabulary?.[idx];
  if (!v) return;
  LinguaEngine.savePersonalVocabulary({ ...v, lang: chatContext.lang });
  if (typeof showToast === 'function') showToast(`"${v.word}" sauvegardé !`, 'success');
}

async function submitWritingEvaluation() {
  const textEl = document.getElementById('writing-input');
  const typeEl = document.getElementById('writing-type-select');
  const text = textEl ? textEl.value.trim() : '';
  if (!text) return;
  const user = LinguaEngine.getCurrentUser();
  try {
    const data = await window.LinguaTutor.evaluateWriting({
      text,
      writingType: typeEl ? typeEl.value : 'paragraph',
      targetLang: chatContext.lang || 'en',
      userLevel: user?.languageLevels?.[chatContext.lang] || 'A1',
      explanationLang: chatContext.explanationLang
    });
    chatContext.writingResult = data.evaluation;
    LinguaEngine.addXP(15, 'Rédaction évaluée');
    renderChat();
  } catch (e) {
    if (typeof showToast === 'function') showToast('Erreur lors de l\'évaluation du texte.', 'error');
  }
}

function addPersonalVocabManual() {
  const word = document.getElementById('pv-word')?.value.trim();
  if (!word) return;
  LinguaEngine.savePersonalVocabulary({
    word,
    translation: document.getElementById('pv-trans')?.value.trim() || '',
    definition: document.getElementById('pv-def')?.value.trim() || '',
    example: document.getElementById('pv-ex')?.value.trim() || '',
    lang: chatContext.lang
  });
  renderChat();
}

function deletePersonalVocab(id) {
  LinguaEngine.removePersonalVocabulary(id);
  renderChat();
}

async function finishRoleplayReport() {
  const user = LinguaEngine.getCurrentUser();
  const active = getActiveChatSession(user);
  try {
    const data = await window.LinguaTutor.generateRoleplayReport({
      scenario: chatContext.scenario,
      history: active?.messages || [],
      targetLang: chatContext.lang || 'en',
      userLevel: user?.languageLevels?.[chatContext.lang] || 'A1'
    });
    chatContext.roleplayReport = data.report;
    LinguaEngine.recordRoleplayReport(chatContext.lang, data.report);
    renderChat();
  } catch (e) {
    if (typeof showToast === 'function') showToast('Impossible de générer le rapport.', 'error');
  }
}

function requestEndSessionCorrections() {
  quickChat('Fais-moi la correction complète de toutes mes erreurs dans cette conversation.');
}

function startVoiceChatInput() {
  if (!window.VoiceEngine?.supported) {
    if (typeof showToast === 'function') showToast('Reconnaissance vocale non supportée sur ce navigateur.', 'warning');
    return;
  }
  const btn = document.getElementById('mic-chat-btn');
  if (btn) btn.style.borderColor = 'var(--color-danger)';
  window.VoiceEngine.startListening(
    chatContext.lang || 'en',
    (transcript) => {
      if (btn) btn.style.borderColor = 'var(--border)';
      const input = document.getElementById('chat-input');
      if (input) {
        input.value = transcript;
        sendMessage();
      }
    },
    () => {
      if (btn) btn.style.borderColor = 'var(--border)';
      if (typeof showToast === 'function') showToast('Audio non capturé. Réessayez.', 'warning');
    }
  );
}

function startNewConversation() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  ensureChatSessions(user);
  const id = 'chat_' + Date.now();
  const lang = chatContext.lang || user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  user.chatSessions.unshift({
    id,
    title: 'Nouvelle conversation',
    scenario: chatContext.mode === 'roleplay' ? chatContext.scenario : 'free',
    lang,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: []
  });
  user.activeChatSessionId = id;
  user.chatHistory = [];
  chatContext.roleplayReport = null;
  LinguaEngine.saveCurrentUser(user);
  renderChat();
}

function switchChatSession(sessionId) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  ensureChatSessions(user);
  const found = user.chatSessions.find(s => s.id === sessionId);
  if (!found) return;
  user.activeChatSessionId = found.id;
  user.chatHistory = found.messages || [];
  LinguaEngine.saveCurrentUser(user);
  renderChat();
}

function deleteChatSession(sessionId) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  ensureChatSessions(user);
  if (user.chatSessions.length <= 1) return;
  user.chatSessions = user.chatSessions.filter(s => s.id !== sessionId);
  if (user.activeChatSessionId === sessionId) {
    user.activeChatSessionId = user.chatSessions[0].id;
    user.chatHistory = user.chatSessions[0].messages || [];
  }
  LinguaEngine.saveCurrentUser(user);
  renderChat();
}

function setChatLang(lang) {
  chatContext.lang = lang;
  const user = LinguaEngine.getCurrentUser();
  if (user) {
    user.currentLanguage = lang;
    const active = getActiveChatSession(user);
    if (active) active.lang = lang;
    LinguaEngine.saveCurrentUser(user);
  }
  renderChat();
}

function setChatScenario(scenarioId) {
  chatContext.scenario = scenarioId;
  chatContext.roleplayReport = null;
  const user = LinguaEngine.getCurrentUser();
  if (user) {
    const active = getActiveChatSession(user);
    if (active) {
      active.scenario = scenarioId;
      active.messages = [];
      LinguaEngine.saveCurrentUser(user);
    }
  }
  renderChat();
}

function quickChat(text) {
  const input = document.getElementById('chat-input');
  if (input) {
    input.value = text;
    sendMessage();
  }
}

async function sendMessage() {
  if (chatContext.isSending) return;
  const input = document.getElementById('chat-input');
  const user = LinguaEngine.getCurrentUser();
  if (!input || !user) return;

  const msg = input.value.trim();
  if (!msg) {
    if (typeof showToast === 'function') showToast('Veuillez écrire un message avant d\'envoyer.', 'warning');
    return;
  }

  ensureChatSessions(user);
  const activeSession = getActiveChatSession(user);
  const priorHistory = (activeSession?.messages || []).slice(-20);
  const lang = chatContext.lang || user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  chatContext.lang = lang;

  appendUserMessage(msg, user);
  input.value = '';
  input.style.height = 'auto';
  chatContext.isSending = true;
  const sendBtn = document.getElementById('send-btn');
  if (sendBtn) { sendBtn.disabled = true; sendBtn.style.opacity = '0.6'; }

  const userEntry = { role: 'user', content: msg, timestamp: Date.now() };
  if (activeSession) {
    if (activeSession.messages.length === 0) {
      activeSession.title = msg.length > 38 ? msg.slice(0, 38) + '…' : msg;
    }
    activeSession.messages.push(userEntry);
    activeSession.updatedAt = Date.now();
    user.chatHistory = activeSession.messages.slice(-100);
    LinguaEngine.saveCurrentUser(user);
  } else {
    LinguaEngine.saveChatMessage('user', msg);
  }

  showTyping(true);
  const chips = document.getElementById('suggestion-chips');
  if (chips) chips.style.display = 'none';

  let response;
  try {
    response = await LinguaEngine.generateAIResponseAsync(msg, lang, {
      ...chatContext,
      topic: getEffectiveTopic(),
      history: priorHistory
    });
  } catch (e) {
    response = {
      type: 'error',
      isError: true,
      text: 'Une erreur inattendue s\'est produite. Veuillez réessayer.',
      suggestions: []
    };
  } finally {
    showTyping(false);
    chatContext.isSending = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.style.opacity = '1'; }
  }

  appendAIMessage(response.text);

  if (!response.isError) {
    const freshUser = LinguaEngine.getCurrentUser();
    const freshSession = getActiveChatSession(freshUser);
    const aiEntry = { role: 'assistant', content: response.text, timestamp: Date.now() };
    if (freshSession) {
      freshSession.messages.push(aiEntry);
      freshSession.updatedAt = Date.now();
      freshUser.chatHistory = freshSession.messages.slice(-100);
      freshUser.conversationCount = (freshUser.conversationCount || 0) + 1;
      LinguaEngine.saveCurrentUser(freshUser);
    } else {
      LinguaEngine.saveChatMessage('assistant', response.text);
    }
    if (response.suggestions && response.suggestions.length > 0) {
      showSuggestionChips(response.suggestions);
    }
    LinguaEngine.addXP(5, 'Conversation IA');
    if (typeof showXPGain === 'function') showXPGain(5);
  }
}

function appendUserMessage(text, user) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const locale = window.currentLang === 'fr' ? 'fr-FR' : window.currentLang === 'es' ? 'es-ES' : 'en-GB';
  const div = document.createElement('div');
  div.className = 'chat-message-wrap user animate-fade-in-up';
  div.innerHTML = `
    <div>
      <div class="chat-bubble chat-user" dir="auto">${escapeHtml(text).replace(/\n/g, '<br>')}</div>
      <div style="font-size:10px;color:var(--text-muted);margin-top:4px;text-align:right">
        ${new Date().toLocaleTimeString(locale, {hour:'2-digit',minute:'2-digit'})}
      </div>
    </div>
    <div style="width:36px;height:36px;border-radius:50%;background:var(--gradient-primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--text-sm);flex-shrink:0;color:white">${escapeHtml(user.avatar || 'U')}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendAIMessage(text) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const locale = window.currentLang === 'fr' ? 'fr-FR' : window.currentLang === 'es' ? 'es-ES' : 'en-GB';
  const div = document.createElement('div');
  div.className = 'chat-message-wrap ai animate-fade-in-up';
  div.innerHTML = `
    <div style="width:36px;height:36px;border-radius:50%;background:var(--gradient-secondary);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0">IA</div>
    <div>
      <div class="chat-bubble chat-ai" dir="auto">${formatChatMessage(text)}</div>
      <div style="font-size:10px;color:var(--text-muted);margin-top:4px;display:flex;align-items:center;gap:8px">
        <span>${new Date().toLocaleTimeString(locale, {hour:'2-digit',minute:'2-digit'})}</span>
        <button onclick="speakTutorMessage(this)" title="Écouter" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:12px;padding:0">Écouter</button>
      </div>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function showTyping(show) {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.style.display = show ? 'block' : 'none';
  if (show) {
    const container = document.getElementById('chat-messages');
    if (container) container.scrollTop = container.scrollHeight;
  }
}

function showSuggestionChips(suggestions) {
  const chips = document.getElementById('suggestion-chips');
  if (!chips) return;
  chips.style.display = 'flex';
  chips.innerHTML = suggestions.map(s => `
    <button onclick="quickChat('${s.replace(/'/g, "\\'")}');this.parentElement.style.display='none'"
      style="padding:5px 10px;background:rgba(var(--color-primary-rgb),0.1);border:1px solid rgba(var(--color-primary-rgb),0.3);border-radius:var(--radius-full);cursor:pointer;color:var(--color-primary-light);font-size:11px;font-weight:600">${escapeHtml(s)}</button>
  `).join('');
}

function formatChatMessage(text) {
  let html = escapeHtml(String(text || ''));
  html = html.replace(/```(?:\w+)?\n?([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/((?:^\|.+\|\s*$\n?)+)/gm, (block) => {
    const rows = block.trim().split('\n').map(r => r.trim()).filter(Boolean);
    if (rows.length < 2 || !/^\|[\s\-:|]+\|$/.test(rows[1])) return block;
    const parseCells = (row) => row.slice(1, -1).split('|').map(c => c.trim());
    const headers = parseCells(rows[0]).map(c => `<th>${c}</th>`).join('');
    const body = rows.slice(2).map(r => `<tr>${parseCells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<table><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>`;
  });
  html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^(?:[-•*] )(.+)$/gm, '<li>$1</li>');
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  html = html
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:0.9em">$1</code>')
    .replace(/\n/g, '<br>');
  return html;
}

function setChatLevel(level) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  const lang = chatContext.lang || user.currentLanguage || 'en';
  user.languageLevels = user.languageLevels || {};
  user.languageLevels[lang] = level;
  LinguaEngine.saveCurrentUser(user);
  if (typeof showToast === 'function') showToast(`Niveau ${level} activé`, 'success');
  renderChat();
}

function speakTutorMessage(btn) {
  if (!('speechSynthesis' in window)) return;
  const bubble = btn?.closest('.chat-message-wrap')?.querySelector('.chat-bubble');
  if (!bubble) return;
  const text = bubble.innerText.trim();
  if (!text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const detected = window.LinguaTutor?.detectLanguage?.(text, chatContext.lang || 'fr') || 'fr';
  const localeMap = { fr: 'fr-FR', en: 'en-US', ar: 'ar-SA', it: 'it-IT', pt: 'pt-PT', es: 'es-ES' };
  utter.lang = localeMap[detected] || 'fr-FR';
  window.speechSynthesis.speak(utter);
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function clearChatHistory() {
  if (!confirm('Effacer les messages de cette conversation ?')) return;
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  const active = getActiveChatSession(user);
  if (active) {
    active.messages = [];
    active.title = 'Nouvelle conversation';
    active.updatedAt = Date.now();
  }
  user.chatHistory = [];
  LinguaEngine.saveCurrentUser(user);
  renderChat();
}

// Global exports
window.renderChat = renderChat;
window.sendMessage = sendMessage;
window.quickChat = quickChat;
window.setChatScenario = setChatScenario;
window.setChatLang = setChatLang;
window.setChatLevel = setChatLevel;
window.speakTutorMessage = speakTutorMessage;
window.clearChatHistory = clearChatHistory;
window.startNewConversation = startNewConversation;
window.switchChatSession = switchChatSession;
window.deleteChatSession = deleteChatSession;
window.setTutorMode = setTutorMode;
window.setExplanationLang = setExplanationLang;
window.toggleDarijaMode = toggleDarijaMode;
window.setCorrectionMode = setCorrectionMode;
window.setChatTopic = setChatTopic;
window.confirmLevelUpgrade = confirmLevelUpgrade;
window.loadPersonalizedExercise = loadPersonalizedExercise;
window.submitTutorExercise = submitTutorExercise;
window.loadReadingPassage = loadReadingPassage;
window.answerReadingMcq = answerReadingMcq;
window.gradeReadingQuiz = gradeReadingQuiz;
window.saveVocabFromReading = saveVocabFromReading;
window.submitWritingEvaluation = submitWritingEvaluation;
window.addPersonalVocabManual = addPersonalVocabManual;
window.deletePersonalVocab = deletePersonalVocab;
window.finishRoleplayReport = finishRoleplayReport;
window.requestEndSessionCorrections = requestEndSessionCorrections;
window.startVoiceChatInput = startVoiceChatInput;

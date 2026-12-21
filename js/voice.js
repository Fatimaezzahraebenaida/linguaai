/* ============================================================
   LinguaAI — Voice Module (voice.js)
   Speech Recognition & Text-to-Speech exercises
   ============================================================ */

window.VoiceEngine = {
  recognition: null,
  synthesis: window.speechSynthesis,
  isListening: false,
  supported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),

  init(lang) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return false;
    this.recognition = new SpeechRec();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = LinguaEngine.getVoiceSettings(lang).lang;
    return true;
  },

  speak(text, lang, rate = 0.9) {
    if (!this.synthesis) return Promise.resolve();
    return new Promise((resolve) => {
      this.synthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = LinguaEngine.getVoiceSettings(lang).lang;
      utter.rate = rate;
      utter.pitch = 1;
      utter.onend = resolve;
      this.synthesis.speak(utter);
    });
  },

  startListening(lang, onResult, onError) {
    if (!this.init(lang)) {
      if (onError) onError('speech_not_supported');
      return false;
    }
    this.isListening = true;
    this.recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      this.isListening = false;
      if (onResult) onResult(transcript);
    };
    this.recognition.onerror = (e) => {
      this.isListening = false;
      if (onError) onError(e.error);
    };
    this.recognition.onend = () => { this.isListening = false; };
    this.recognition.start();
    return true;
  },

  stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
    if (this.synthesis) this.synthesis.cancel();
  }
};

/* ---- Voice Exercise Page ---------------------------------- */
function renderVoiceExercise(lang) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  lang = lang || user.currentLanguage || 'en';
  const langInfo = LinguaData.languages?.find(l => l.id === lang);

  // Pick random phrases from examples in curriculum
  const curriculum = LinguaData.curriculum?.[lang] || [];
  const allExamples = curriculum.flatMap(l => l.examples || []).slice(0, 30);
  const phrases = allExamples.sort(() => Math.random() - 0.5).slice(0, 10);

  if (!phrases.length) {
    document.getElementById('app-content').innerHTML = `
    <div class="page-wrapper"><div class="empty-state">
      <div class="empty-state-icon">🎙️</div>
      <p class="empty-state-title">Aucun exercice vocal disponible</p>
      <a href="#courses" class="btn btn-primary">Commencer les cours</a>
    </div></div>`;
    return;
  }

  let currentIdx = 0;
  let sessionResults = [];

  function renderPhrase() {
    if (currentIdx >= phrases.length) {
      renderVoiceResults(sessionResults);
      return;
    }

    const phrase = phrases[currentIdx];
    const content = document.getElementById('app-content');
    const isSupported = VoiceEngine.supported;

    content.innerHTML = `
    <div class="page-wrapper" style="max-width:680px;margin:0 auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-6)">
        <a href="#dashboard" class="btn btn-ghost btn-sm">← Retour</a>
        <div style="font-size:var(--text-sm);color:var(--text-muted)">${currentIdx + 1} / ${phrases.length}</div>
      </div>

      <div style="margin-bottom:var(--space-6)">
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(currentIdx/phrases.length*100)}%"></div></div>
      </div>

      <div class="card" style="text-align:center;padding:var(--space-10)">
        <div style="font-size:1rem;color:var(--text-muted);margin-bottom:var(--space-4)">
          🎙️ Exercice de prononciation ${langInfo?.flag || ''}
        </div>

        <!-- Phrase to pronounce -->
        <div style="font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;margin-bottom:var(--space-4);line-height:1.3">
          ${phrase.source}
        </div>

        ${phrase.pronunciation ? `
          <div style="font-size:var(--text-sm);color:var(--text-muted);font-family:monospace;
            background:var(--bg-surface-2);padding:var(--space-2) var(--space-4);border-radius:var(--radius-lg);
            display:inline-block;margin-bottom:var(--space-3)">/${phrase.pronunciation}/</div>
        ` : ''}

        <div style="color:var(--text-secondary);font-size:var(--text-base);margin-bottom:var(--space-8)">
          ${phrase.translation}
        </div>

        <!-- Listen button -->
        <button onclick="VoiceEngine.speak('${phrase.source.replace(/'/g, "\\'")}','${lang}')"
          class="btn btn-ghost" style="margin-bottom:var(--space-6)">
          🔊 Écouter la prononciation
        </button>

        <!-- Record button -->
        ${isSupported ? `
          <div style="margin-bottom:var(--space-6)">
            <button id="record-btn" onclick="startRecording('${lang}', '${phrase.source.replace(/'/g, "\\'")}')"
              class="btn btn-primary btn-xl" style="border-radius:50%;width:80px;height:80px;padding:0;font-size:2rem">
              🎤
            </button>
            <div style="font-size:var(--text-sm);color:var(--text-muted);margin-top:var(--space-3)">
              Cliquez pour commencer l'enregistrement
            </div>
          </div>
        ` : `
          <div style="margin-bottom:var(--space-6);padding:var(--space-4);background:rgba(239,68,68,0.1);border-radius:var(--radius-lg)">
            <p style="color:var(--color-warning);font-size:var(--text-sm)">
              ⚠️ La reconnaissance vocale n'est pas disponible sur ce navigateur.
              Utilisez Chrome ou Edge pour cette fonctionnalité.
            </p>
          </div>
        `}

        <!-- Result display -->
        <div id="voice-result" style="display:none;margin-bottom:var(--space-6)"></div>

        <!-- Next button -->
        <button id="next-voice-btn" onclick="nextVoiceExercise()" class="btn btn-primary" style="display:none">
          Suivant →
        </button>

        ${!isSupported ? `
          <button onclick="nextVoiceExercise()" class="btn btn-primary">Suivant →</button>
        ` : ''}
      </div>

      <!-- Score row -->
      <div style="display:flex;justify-content:center;gap:var(--space-6);margin-top:var(--space-6)">
        <div style="text-align:center">
          <div style="font-size:var(--text-xl);font-weight:900;color:var(--color-success)">${sessionResults.filter(r=>r.score>=70).length}</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">Réussites</div>
        </div>
        <div style="text-align:center">
          <div style="font-size:var(--text-xl);font-weight:900;color:var(--color-warning)">${sessionResults.filter(r=>r.score>=50&&r.score<70).length}</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">Hésitations</div>
        </div>
        <div style="text-align:center">
          <div style="font-size:var(--text-xl);font-weight:900;color:var(--color-danger)">${sessionResults.filter(r=>r.score<50).length}</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">À améliorer</div>
        </div>
      </div>
    </div>
    `;
  }

  window.startRecording = function(lang, target) {
    const btn = document.getElementById('record-btn');
    const resultDiv = document.getElementById('voice-result');

    if (btn) {
      btn.textContent = '🔴';
      btn.style.background = 'var(--color-danger)';
      btn.disabled = true;
    }

    VoiceEngine.startListening(lang, (transcript) => {
      const scoring = LinguaEngine.scoreVoice(transcript, target);
      sessionResults.push({ phrase: target, spoken: transcript, score: scoring.similarity });

      if (resultDiv) {
        resultDiv.style.display = 'block';
        const color = scoring.perfect ? 'var(--color-success)' : scoring.good ? 'var(--color-warning)' : 'var(--color-danger)';
        resultDiv.innerHTML = `
          <div style="padding:var(--space-5);border-radius:var(--radius-xl);border:1px solid ${color};background:${color}18">
            <div style="font-size:1.5rem;margin-bottom:var(--space-2)">${scoring.feedback}</div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;color:${color};margin-bottom:var(--space-2)">
              ${scoring.similarity}%
            </div>
            <div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:var(--space-3)">
              Vous avez dit : "<em>${transcript}</em>"
            </div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">
              Référence : "${target}"
            </div>
          </div>
        `;
      }

      if (btn) {
        btn.textContent = '🎤';
        btn.style.background = '';
        btn.disabled = false;
      }

      const nextBtn = document.getElementById('next-voice-btn');
      if (nextBtn) nextBtn.style.display = 'inline-flex';

      // Award XP
      const xp = Math.round(scoring.similarity / 10);
      LinguaEngine.addXP(xp, 'Exercice vocal');
      showXPGain(xp);

      // Badge for first voice exercise
      LinguaEngine._awardBadge(LinguaEngine.getCurrentUser(), 'voice_first');

    }, (error) => {
      if (resultDiv) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<div style="color:var(--color-warning);padding:var(--space-4)">
          ⚠️ Microphone non accessible. Vérifiez les autorisations. (${error})
        </div>`;
      }
      if (btn) { btn.textContent = '🎤'; btn.style.background = ''; btn.disabled = false; }
      const nextBtn = document.getElementById('next-voice-btn');
      if (nextBtn) nextBtn.style.display = 'inline-flex';
    });
  };

  window.nextVoiceExercise = function() {
    currentIdx++;
    renderPhrase();
  };

  renderPhrase();
}

function renderVoiceResults(results) {
  const avg = results.length ? Math.round(results.reduce((s,r) => s + r.score, 0) / results.length) : 0;
  const xpGained = Math.round(avg / 2);
  LinguaEngine.addXP(xpGained, 'Session vocale complétée');

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper" style="max-width:600px;margin:0 auto;text-align:center">
    <div style="font-size:4rem;margin-bottom:var(--space-4)">${avg >= 70 ? '🎉' : '💪'}</div>
    <h1 style="font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;margin-bottom:var(--space-2)">
      Session vocale terminée !
    </h1>
    <p style="color:var(--text-secondary);margin-bottom:var(--space-8)">${results.length} phrases pratiquées</p>

    <!-- Average Score Ring -->
    <div style="margin:0 auto var(--space-8);position:relative;width:120px;height:120px">
      <svg viewBox="0 0 36 36" style="transform:rotate(-90deg);width:120px;height:120px">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--bg-surface-3)" stroke-width="3"/>
        <circle cx="18" cy="18" r="15.9" fill="none"
          stroke="${avg >= 70 ? 'var(--color-success)' : avg >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'}"
          stroke-width="3" stroke-dasharray="${avg} ${100 - avg}" stroke-linecap="round"/>
      </svg>
      <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center">
        <div style="font-family:'Outfit',sans-serif;font-size:1.5rem;font-weight:900">${avg}%</div>
      </div>
    </div>

    <div style="display:flex;gap:var(--space-6);justify-content:center;margin-bottom:var(--space-8)">
      ${[
        {label:'Excellents',count:results.filter(r=>r.score>=85).length,color:'var(--color-success)'},
        {label:'Bons',count:results.filter(r=>r.score>=70&&r.score<85).length,color:'var(--color-warning)'},
        {label:'À retravailler',count:results.filter(r=>r.score<70).length,color:'var(--color-danger)'}
      ].map(s=>`
        <div style="text-align:center">
          <div style="font-size:1.5rem;font-weight:900;color:${s.color}">${s.count}</div>
          <div style="font-size:var(--text-xs);color:var(--text-muted)">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <div style="margin-bottom:var(--space-6);padding:var(--space-3) var(--space-5);display:inline-flex;
      background:rgba(var(--color-accent-rgb),0.1);border-radius:var(--radius-full);
      font-weight:700;color:var(--color-accent)">+${xpGained} XP ✨</div>

    <div style="display:flex;gap:var(--space-4);justify-content:center">
      <button onclick="renderVoiceExercise('${LinguaEngine.getCurrentUser()?.currentLanguage||'en'}')" class="btn btn-primary">
        🔄 Recommencer
      </button>
      <a href="#dashboard" class="btn btn-ghost">← Dashboard</a>
    </div>
  </div>
  `;
}

window.renderVoiceExercise = renderVoiceExercise;

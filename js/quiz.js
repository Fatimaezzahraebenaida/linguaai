/* ============================================================
   LinguaAI — Quiz Module (quiz.js)
   Courses, Lessons, Quiz Engine, Vocabulary Flashcards
   ============================================================ */

/* ---- COURSES PAGE ---------------------------------------- */
function renderCourses() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const lang = user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  const langInfo = LinguaData.languages?.find(l => l.id === lang);
  const curriculum = LinguaData.curriculum?.[lang] || [];
  const completedIds = (user.completedLessons||[]).filter(l=>l.lang===lang).map(l=>l.id);

  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div class="page-wrapper">
    <div class="page-header section-header">
      <div>
        <h1 class="section-title gradient-text">${t('courses.title')}</h1>
        <p class="section-subtitle">${langInfo?.flag || ''} ${langInfo?.name || lang} — ${completedIds.length}/${curriculum.length} leçons complétées</p>
      </div>
      <select onchange="changeLang(this.value,'courses')" class="select" style="max-width:160px">
        ${(user.studyingLanguages||[]).map(l=>{const li=LinguaData.languages?.find(x=>x.id===l);return`<option value="${l}" ${l===lang?'selected':''}>${li?.flag||''} ${(li?.names&&li?.names[window.currentLang])||li?.name||l}</option>`;}).join('')}
      </select>
    </div>

    <!-- Level Tabs -->
    <div class="tabs" style="margin-bottom:var(--space-6)">
      <div id="level-tabs" style="display:flex;gap:var(--space-2);flex-wrap:wrap">
        ${['Tous', ...new Set(curriculum.map(l=>l.level))].map((level, i) => `
          <button class="tab-btn ${i===0?'active':''}" data-level="${level === 'Tous' ? 'all' : level}"
            onclick="filterCoursesByLevel(this, '${level === 'Tous' ? 'all' : level}')"
            style="padding:var(--space-2) var(--space-4);border-radius:var(--radius-full);border:1px solid var(--border);
              background:${i===0?'var(--color-primary)':'var(--bg-surface-2)'};
              color:${i===0?'white':'var(--text-secondary)'};cursor:pointer;font-size:var(--text-sm);font-weight:600;transition:all var(--transition-fast)">
            ${level}
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Lessons Grid -->
    <div id="lessons-grid" style="display:flex;flex-direction:column;gap:var(--space-4)">
      ${curriculum.map(lesson => {
        const isCompleted = completedIds.includes(lesson.id);
        const moduleColors = { grammar:'var(--color-primary)', vocabulary:'var(--color-secondary)', conversation:'var(--color-accent)' };
        const moduleLabels = { grammar:'Grammaire', vocabulary:'Vocabulaire', conversation:'Conversation' };
        return `
        <div class="lesson-card ${isCompleted ? 'completed' : ''}" data-level="${lesson.level}"
          onclick="AppRouter.navigate('lesson', {id:'${lesson.id}',lang:'${lang}'})">
          <div class="lesson-info">
            <div class="lesson-header-row">
              <h3 class="lesson-title">${lesson.title}</h3>
              <div style="display:flex;gap:var(--space-2);align-items:center">
                <span class="badge badge-primary">${lesson.level}</span>
                <span class="badge" style="background:${moduleColors[lesson.module]||'var(--color-primary)'}20;color:${moduleColors[lesson.module]||'var(--color-primary)'}">
                  ${moduleLabels[lesson.module] || lesson.module}
                </span>
              </div>
            </div>
            <div class="lesson-meta">
              <span>${lesson.duration} min</span>
              <span>${lesson.xpReward} XP</span>
              <span>${lesson.examples?.length || 0} ${t('courses.tab_examples').replace(/[^a-zA-ZÀ-ÿ]/g,'').toLowerCase()}</span>
              <span>${lesson.exercises?.length || 0} ${t('quiz.exercises')}</span>
            </div>
          </div>
          <div class="lesson-action">
            ${isCompleted
              ? '<span class="badge badge-success">Terminé</span>'
              : `<div class="btn btn-primary btn-sm">${t('quiz.start_lesson')}</div>`
            }
          </div>
        </div>`;
      }).join('') || `<div class="empty-state"><p class="empty-state-title">${t('quiz.no_courses')}</p></div>`}
    </div>
  </div>
  `;
}

function filterCoursesByLevel(btn, level) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.remove('active');
    b.style.background = 'var(--bg-surface-2)';
    b.style.color = 'var(--text-secondary)';
  });
  btn.classList.add('active');
  btn.style.background = 'var(--color-primary)';
  btn.style.color = 'white';

  document.querySelectorAll('.lesson-card').forEach(card => {
    card.style.display = (level === 'all' || card.dataset.level === level) ? '' : 'none';
  });
}

function changeLang(lang, page) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  user.currentLanguage = lang;
  LinguaEngine.saveCurrentUser(user);
  if (page === 'courses')    renderCourses();
  else if (page === 'quiz')  renderQuiz(lang);
  else if (page === 'vocab') renderVocabulary(lang);
}

/* ---- LESSON PAGE ----------------------------------------- */
function renderLesson(id, lang) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  lang = lang || user.currentLanguage || 'en';
  const lesson = LinguaData.curriculum?.[lang]?.find(l => l.id === id);
  if (!lesson) {
    document.getElementById('app-content').innerHTML = `<div class="page-wrapper"><div class="empty-state"><p class="empty-state-title">Leçon introuvable.</p><a href="#courses" class="btn btn-primary">Retour aux cours</a></div></div>`;
    return;
  }

  const completedIds = (user.completedLessons||[]).filter(l=>l.lang===lang).map(l=>l.id);
  const isCompleted = completedIds.includes(lesson.id);

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper">
    <!-- Back + Title -->
    <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-6)">
      <a href="#courses" class="btn btn-ghost btn-sm">← Retour</a>
      <div>
        <div style="display:flex;align-items:center;gap:var(--space-3)">
          <span style="font-size:1.5rem">${lesson.icon || '📖'}</span>
          <h1 style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900">${lesson.title}</h1>
          ${isCompleted ? '<span class="badge badge-success">✅ Complété</span>' : ''}
        </div>
        <div style="display:flex;gap:var(--space-3);margin-top:var(--space-2)">
          <span class="badge badge-primary">${lesson.level}</span>
          <span style="color:var(--text-muted);font-size:var(--text-xs)">⏱ ${lesson.duration} min · ⭐ ${lesson.xpReward} XP</span>
        </div>
      </div>
    </div>

    <!-- Lesson Tabs -->
    <div class="tabs" style="margin-bottom:var(--space-6)">
      <div class="tabs-nav">
        <div class="tab-item active" id="tab-theory" onclick="switchLessonTab('theory')">${t('courses.tab_theory')}</div>
        <div class="tab-item" id="tab-examples" onclick="switchLessonTab('examples')">${t('courses.tab_examples')}</div>
        <div class="tab-item" id="tab-exercises" onclick="switchLessonTab('exercises')">${t('courses.tab_exercises')}</div>
      </div>
    </div>

    <!-- Theory -->
    <div id="lesson-theory" class="card lesson-content">
      ${lesson.theory || `<p style="color:var(--text-muted)">${t('courses.coming_soon')}</p>`}
    </div>

    <!-- Examples -->
    <div id="lesson-examples" class="card lesson-content" style="display:none">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:800;margin-bottom:var(--space-6)">${t('courses.practical_examples')}</h2>
      <div style="display:flex;flex-direction:column;gap:var(--space-4)">
        ${(lesson.examples || []).map((ex, i) => `
          <div style="padding:var(--space-5);background:var(--bg-surface-2);border-radius:var(--radius-lg);border:1px solid var(--border)">
            <div style="display:flex;align-items:start;justify-content:space-between;gap:var(--space-4)">
              <div style="flex:1">
                <div style="font-size:var(--text-lg);font-weight:700;margin-bottom:var(--space-2)">${ex.source}</div>
                <div style="color:var(--text-secondary);font-size:var(--text-sm);margin-bottom:var(--space-2)">${ex.translation}</div>
                ${ex.pronunciation ? `<div style="font-size:var(--text-xs);color:var(--text-muted);font-family:monospace;background:var(--bg-surface-3);padding:2px 8px;border-radius:var(--radius-sm);display:inline-block">${ex.pronunciation}</div>` : ''}
              </div>
              <button onclick="speakText('${escHTML(ex.source)}','${lang}')"
                style="padding:var(--space-2) var(--space-3);background:rgba(232,150,123,0.18);border:1px solid rgba(27,54,93,0.28);border-radius:var(--radius-lg);cursor:pointer;color:var(--color-primary);font-size:var(--text-sm)">
                🔊
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Exercises -->
    <div id="lesson-exercises" class="card lesson-content" style="display:none">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:800;margin-bottom:var(--space-6)">Exercices</h2>
      <div id="exercises-container">
        ${renderLessonExercises(lesson.exercises || [], lang)}
      </div>

      ${!isCompleted ? `
        <div style="margin-top:var(--space-8);text-align:center">
          <button onclick="completeLessonAction('${lesson.id}','${lang}')" class="btn btn-primary btn-lg">
            ✅ Marquer comme complété (+${lesson.xpReward} XP)
          </button>
        </div>
      ` : `
        <div style="margin-top:var(--space-6);text-align:center;padding:var(--space-5);background:rgba(52,211,153,0.1);border-radius:var(--radius-lg)">
          <p style="color:var(--color-success);font-weight:600">🎉 Vous avez complété cette leçon !</p>
          <a href="#quiz/lang=${lang}" class="btn btn-primary btn-sm" style="margin-top:var(--space-3);display:inline-flex">Faire un quiz →</a>
        </div>
      `}
    </div>
  </div>
  `;

  // Start session timer
  window._lessonStartTime = Date.now();
  window._currentLesson = { id: lesson.id, level: lesson.level, lang };
}

function renderLessonExercises(exercises, lang) {
  if (!exercises || exercises.length === 0) return '<p style="color:var(--text-muted)">Exercices à venir...</p>';
  return exercises.map((ex, i) => `
    <div class="exercise-card" id="exercise-${i}">
      <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4)">
        <div class="exercise-num">${i + 1}</div>
        <span class="badge badge-secondary">${ex.type === 'fill-blank' ? '📝 Complétez' : ex.type === 'choose' ? '🎯 Choisissez' : '🔄 Traduisez'}</span>
      </div>
      <p style="font-size:var(--text-base);font-weight:600;margin-bottom:var(--space-4)">${ex.question}</p>

      ${ex.type === 'choose' ? `
        <div style="display:flex;flex-direction:column;gap:var(--space-2)">
          ${ex.options.map((opt, j) => `
            <div class="quiz-option" onclick="checkExerciseAnswer(${i}, '${escHTML(opt)}', '${escHTML(ex.answer)}', '${escHTML(ex.explanation)}', this)">
              <div class="quiz-option-letter">${String.fromCharCode(65+j)}</div>
              <span>${opt}</span>
            </div>
          `).join('')}
        </div>
      ` : ex.type === 'fill-blank' ? `
        <div style="display:flex;gap:var(--space-3)">
          <input type="text" id="ex-input-${i}" class="input" placeholder="${t('vocabulary.your_translation')}" style="flex:1" />
          <button onclick="checkFillBlank(${i}, '${escHTML(ex.answer)}', '${escHTML(ex.explanation)}')" class="btn btn-primary">${t('vocabulary.check')}</button>
        </div>
        <div class="exercise-feedback" id="feedback-${i}" style="display:none;margin-top:var(--space-3)"></div>
      ` : ex.type === 'translate' ? `
        <div>
          <textarea id="ex-input-${i}" class="textarea" placeholder="${t('vocabulary.your_translation')}" rows="2"></textarea>
          <div style="display:flex;gap:var(--space-3);margin-top:var(--space-3)">
            <button onclick="checkTranslation(${i}, '${escHTML(ex.answer)}', '${escHTML(ex.explanation)}')" class="btn btn-primary btn-sm">${t('vocabulary.check')}</button>
            <button onclick="showAnswer(${i}, '${escHTML(ex.answer)}', '${escHTML(ex.explanation)}')" class="btn btn-ghost btn-sm">${t('vocabulary.see_answer')}</button>
          </div>
          <div class="exercise-feedback" id="feedback-${i}" style="display:none;margin-top:var(--space-3)"></div>
        </div>
      ` : ''}
    </div>
  `).join('');
}

function switchLessonTab(tab) {
  ['theory', 'examples', 'exercises'].forEach(t => {
    document.getElementById(`lesson-${t}`)?.style.setProperty('display', t === tab ? 'block' : 'none');
    document.getElementById(`tab-${t}`)?.classList.toggle('active', t === tab);
  });
}

/* Saves the first answer given to an exercise: the correction is shown right after it */
function recordLessonExercise(index, isCorrect) {
  const card = document.getElementById(`exercise-${index}`);
  if (!card || card.dataset.recorded || !window._currentLesson) return;
  card.dataset.recorded = '1';
  LinguaEngine.recordExercise(window._currentLesson, index, isCorrect);
}

function checkExerciseAnswer(index, answer, correct, explanation, el) {
  const container = el.closest('[id^="exercise-"]');
  const isCorrect = answer.toLowerCase().trim() === correct.toLowerCase().trim();
  el.classList.add(isCorrect ? 'correct' : 'wrong');
  recordLessonExercise(index, isCorrect);

  // Disable all options in this exercise
  container?.querySelectorAll('.quiz-option').forEach(o => {
    o.style.pointerEvents = 'none';
    o.classList.add('answered');
    if (o.querySelector('span')?.textContent?.toLowerCase().trim() === correct.toLowerCase().trim()) {
      o.classList.add('correct');
    }
  });

  // Show explanation
  const existing = container?.querySelector('.exercise-feedback');
  if (!existing) {
    const fb = document.createElement('div');
    fb.className = `exercise-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
    fb.innerHTML = `${isCorrect ? '✅' : '❌'} ${explanation}`;
    container?.appendChild(fb);
  }
}

function checkFillBlank(index, correct, explanation) {
  const input = document.getElementById(`ex-input-${index}`);
  const fb    = document.getElementById(`feedback-${index}`);
  if (!input || !fb) return;

  if (!input.value.trim()) return;
  const isCorrect = input.value.toLowerCase().trim() === correct.toLowerCase().trim();
  recordLessonExercise(index, isCorrect);
  input.style.borderColor = isCorrect ? 'var(--color-success)' : 'var(--color-danger)';
  fb.style.display = 'flex';
  fb.className = `exercise-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
  fb.innerHTML = `${isCorrect ? '✅' : '❌'} ${t('quiz.correct_answer')} <strong>${correct}</strong>. ${explanation}`;
}

function checkTranslation(index, answer, explanation) {
  const fb = document.getElementById(`feedback-${index}`);
  if (!fb) return;
  fb.style.display = 'flex';
  fb.className = 'exercise-feedback feedback-info';
  fb.innerHTML = `ℹ️ ${t('quiz.expected_answer')} <strong>${answer}</strong>. ${explanation}`;
}

function showAnswer(index, answer, explanation) {
  checkTranslation(index, answer, explanation);
}

function completeLessonAction(id, lang) {
  const result = LinguaEngine.completeLesson(id, lang);
  if (result) {
    showXPGain(result.xpGained, 'Leçon complétée');
    showToast(`Leçon complétée ! +${result.xpGained} XP`, 'success', 3000);

    // Record session time
    const mins = window._lessonStartTime ? Math.round((Date.now() - window._lessonStartTime) / 60000) : 5;
    LinguaEngine.recordSessionTime(mins);

    const btn = event.target;
    if (btn) {
      btn.textContent = '✅ Complété !';
      btn.disabled = true;
      btn.style.background = 'var(--color-success)';
    }
  } else {
    showToast('Leçon déjà complétée !', 'info');
  }
}

/* ---- QUIZ PAGE ------------------------------------------- */
let quizState = {
  lang: 'en', questions: [], current: 0, answers: [],
  difficulty: 2.5, answered: null, showingExplanation: false,
  startTime: 0, timePerQ: 0, quizType: 'practice'
};

function renderQuiz(lang, level) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  lang = lang || user.currentLanguage || 'en';
  const langInfo = LinguaData.languages?.find(l => l.id === lang);
  const userLevel = user.languageLevels?.[lang] || 'A1';

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper">
    <div class="page-header">
      <h1 class="section-title gradient-text">${t('quiz.start')}</h1>
      <p class="section-subtitle">${langInfo?.flag||''} ${langInfo?.name||lang} — Niveau ${userLevel}</p>
    </div>

    <!-- Quiz Mode Selection -->
    <div class="grid-2" style="max-width:700px;margin:0 auto">
      ${[
        {type:'practice',   num:'01', title:t('quiz.practice_title'), desc:t('quiz.practice_desc'), color:'var(--color-primary)'},
        {type:'timed',      num:'02', title:t('quiz.timed_title'),    desc:t('quiz.timed_desc'),    color:'var(--color-secondary-dark)'},
        {type:'grammar',    num:'03', title:t('quiz.grammar_title'),  desc:t('quiz.grammar_desc'),  color:'var(--color-secondary-dark)'},
        {type:'vocabulary', num:'04', title:t('quiz.vocab_title'),    desc:t('quiz.vocab_desc'),    color:'var(--color-primary)'}
      ].map((mode, idx) => `
        <div class="card card-hover" style="cursor:pointer;border-top:3px solid ${mode.color};text-align:center"
          onclick="startQuiz('${lang}','${mode.type}')">
          <div style="font-size:var(--text-xs);font-weight:800;letter-spacing:0.15em;color:${mode.color};margin-bottom:var(--space-2)">${mode.num}</div>
          <h3 style="font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-2);color:${idx % 2 === 1 ? 'var(--color-secondary-dark)' : 'var(--color-primary)'}">${mode.title}</h3>
          <p style="color:var(--text-secondary);font-size:var(--text-sm)">${mode.desc}</p>
        </div>
      `).join('')}
    </div>

    <!-- Language Selector -->
    <div style="text-align:center;margin-top:var(--space-8)">
      <p style="color:var(--text-muted);font-size:var(--text-sm);margin-bottom:var(--space-3)">Changer de langue :</p>
      <div style="display:flex;justify-content:center;gap:var(--space-3);flex-wrap:wrap">
        ${(user.studyingLanguages||[]).map(l=>{
          const li=LinguaData.languages?.find(x=>x.id===l);
          return `<button onclick="renderQuiz('${l}')" class="btn btn-ghost btn-sm ${l===lang?'active':''}"
            style="${l===lang?'border-color:var(--color-primary);color:var(--color-primary)':''}"> ${li?.flag||''} ${(li?.names&&li?.names[window.currentLang])||li?.name||l}</button>`;
        }).join('')}
      </div>
    </div>
  </div>
  `;
}

function startQuiz(lang, type = 'practice') {
  const allQuestions = LinguaData.quizQuestions?.[lang] || [];
  if (!allQuestions.length) {
    showToast('Aucune question disponible pour cette langue.', 'warning');
    return;
  }

  // Filter by type if applicable
  let pool = [...allQuestions];
  if (type === 'grammar')    pool = pool.filter(q => q.skill === 'grammar' || q.skill === 'reading');
  if (type === 'vocabulary') pool = pool.filter(q => q.skill === 'vocabulary');

  // Shuffle and limit to 10
  pool = pool.sort(() => Math.random() - 0.5).slice(0, 10);
  if (!pool.length) pool = allQuestions.sort(() => Math.random() - 0.5).slice(0, 10);

  quizState = {
    lang, quizType: type, questions: pool, current: 0, answers: [],
    difficulty: 2.5, answered: null, showingExplanation: false,
    startTime: Date.now(), timePerQ: type === 'timed' ? 30 : 0,
    timer: null
  };

  renderQuizQuestion();
}

function renderQuizQuestion() {
  const { questions, current, timePerQ, quizType } = quizState;
  if (current >= questions.length) { renderQuizResults(); return; }

  const q = questions[current];
  const progress = Math.round((current / questions.length) * 100);

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper" style="max-width:720px;margin:0 auto">
    <!-- Progress -->
    <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-6)">
      <div style="flex:1">
        <div class="progress-label-row">
          <span class="progress-label-text">Question ${current + 1} / ${questions.length}</span>
          <span class="progress-label-value">${progress}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
      </div>
      ${timePerQ > 0 ? `<div id="quiz-timer" style="
        min-width:48px;text-align:center;padding:var(--space-2) var(--space-3);
        background:var(--bg-surface-2);border-radius:var(--radius-lg);
        font-family:'Outfit',sans-serif;font-weight:900;font-size:var(--text-lg);color:var(--color-accent)
      ">${timePerQ}</div>` : ''}
    </div>

    <!-- Question Card -->
    <div class="card" style="padding:var(--space-8);margin-bottom:var(--space-6)">
      <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-5)">
        <span class="badge badge-primary">${q.level}</span>
        <span class="badge badge-secondary">${q.skill}</span>
        <span style="margin-left:auto;font-size:var(--text-xs);color:var(--text-muted)">
          ${'⭐'.repeat(current % 3 + 1)}
        </span>
      </div>

      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:700;line-height:1.5;margin-bottom:var(--space-6)">
        ${q.question}
      </h2>

      <div id="options-container" style="display:flex;flex-direction:column;gap:var(--space-3)">
        ${q.options.map((opt, i) => `
          <div id="option-${i}" class="quiz-option" onclick="answerQuizQuestion(${i})">
            <div class="quiz-option-letter">${String.fromCharCode(65 + i)}</div>
            <span>${opt}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Explanation (hidden until answered) -->
    <div id="explanation-box" style="display:none"></div>

    <!-- Next button (hidden until answered) -->
    <div id="next-btn-container" style="display:none;text-align:center;margin-top:var(--space-4)">
      <button onclick="nextQuizQuestion()" class="btn btn-primary btn-lg">
        ${current + 1 < questions.length ? t('quiz.next') : t('quiz.see_results')}
      </button>
    </div>
  </div>
  `;

  // Start timer if timed quiz
  if (timePerQ > 0) {
    let remaining = timePerQ;
    const timerEl = document.getElementById('quiz-timer');
    quizState.timer = setInterval(() => {
      remaining--;
      if (timerEl) {
        timerEl.textContent = remaining;
        if (remaining <= 10) timerEl.style.color = 'var(--color-danger)';
      }
      if (remaining <= 0) {
        clearInterval(quizState.timer);
        autoAnswerTimeout();
      }
    }, 1000);
  }
}

function autoAnswerTimeout() {
  if (quizState.answered !== null) return;
  quizState.answers.push(null); // No answer
  quizState.answered = -1;
  document.querySelectorAll('.quiz-option').forEach((o, i) => {
    o.style.pointerEvents = 'none';
    if (quizState.questions[quizState.current].options[i] === quizState.questions[quizState.current].correct) {
      o.classList.add('correct');
    }
  });
  showExplanation(false);
}

function answerQuizQuestion(optionIndex) {
  if (quizState.answered !== null) return;
  if (quizState.timer) clearInterval(quizState.timer);

  const q = quizState.questions[quizState.current];
  const selected = q.options[optionIndex];
  const isCorrect = selected === q.correct;

  quizState.answered = optionIndex;
  quizState.answers.push(selected);

  // Update difficulty
  quizState.difficulty = LinguaEngine.updateDifficulty(quizState.difficulty, isCorrect);

  // Visual feedback
  document.querySelectorAll('.quiz-option').forEach((el, i) => {
    el.style.pointerEvents = 'none';
    el.classList.add('answered');
    if (q.options[i] === q.correct) el.classList.add('correct');
    else if (i === optionIndex && !isCorrect) el.classList.add('wrong');
  });

  showExplanation(isCorrect, q.explanation);
}

function showExplanation(correct, explanation) {
  const box = document.getElementById('explanation-box');
  const nextContainer = document.getElementById('next-btn-container');

  if (box) {
    box.style.display = 'block';
    box.innerHTML = `
      <div style="padding:var(--space-5);border-radius:var(--radius-lg);
        background:${correct ? 'rgba(52,211,153,0.1)' : 'rgba(239,68,68,0.1)'};
        border:1px solid ${correct ? 'var(--color-success)' : 'var(--color-danger)'}">
        <div style="font-size:1.3rem;margin-bottom:var(--space-2)">${correct ? t('courses.correct_label') : t('courses.wrong_label')}</div>
        ${explanation ? `<p style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:var(--space-2)">${explanation}</p>` : ''}
      </div>
    `;
  }
  if (nextContainer) nextContainer.style.display = 'block';
}

function nextQuizQuestion() {
  quizState.current++;
  quizState.answered = null;
  if (quizState.timer) clearInterval(quizState.timer);
  renderQuizQuestion();
}

function renderQuizResults() {
  const { questions, answers, lang, quizType } = quizState;
  const result = LinguaEngine.scoreQuiz(questions, answers);
  const saved  = LinguaEngine.saveQuizResult(lang, result, quizType);
  const xpGained = saved ? 10 + Math.round(result.percentage * 0.5) : 0;

  if (xpGained) showXPGain(xpGained, t('quiz.quiz_completed'));
  if (result.percentage === 100) confetti();

  const grade = result.percentage >= 90 ? { text: t('quiz.great'), color:'var(--color-secondary-dark)' }
    : result.percentage >= 70 ? { text: t('quiz.good'), color:'var(--color-success)' }
    : { text: t('quiz.keep_practicing'), color:'var(--color-warning)' };

  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div class="page-wrapper" style="max-width:720px;margin:0 auto;text-align:center">
    <!-- Main Score -->
    <div style="margin-bottom:var(--space-10)">
      <h1 style="font-size:var(--text-4xl);font-weight:900;color:${grade.color};margin-bottom:var(--space-2)">
        ${result.percentage}%
      </h1>
      <p style="font-size:var(--text-xl);font-weight:600;margin-bottom:var(--space-2)">${grade.text}</p>
      <p style="color:var(--text-secondary)">${result.score} / ${result.total} ${t('quiz.correct_count')}</p>
      ${xpGained ? `<div style="margin-top:var(--space-4);display:inline-flex;align-items:center;gap:var(--space-2);
        background:rgba(var(--color-accent-rgb),0.15);border:1px solid rgba(var(--color-accent-rgb),0.3);
        border-radius:var(--radius-full);padding:var(--space-2) var(--space-5);
        font-weight:700;color:var(--color-accent)">+${xpGained} XP ⭐</div>` : ''}
    </div>

    <!-- Skill Breakdown -->
    <div class="card" style="text-align:left;margin-bottom:var(--space-8)">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-5)">${t('quiz.skill_results')}</h2>
      ${Object.entries(result.bySkill).map(([skill, data]) => {
        const pct = Math.round(data.correct / data.total * 100);
        const color = pct >= 70 ? 'var(--color-success)' : pct >= 40 ? 'var(--color-warning)' : 'var(--color-danger)';
        return `
          <div style="margin-bottom:var(--space-4)">
            <div class="progress-label-row">
              <span class="progress-label-text">${skill}</span>
              <span class="progress-label-value" style="color:${color}">${data.correct}/${data.total}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${color}"></div></div>
          </div>`;
      }).join('')}
    </div>

    <!-- Mistakes Review -->
    ${result.mistakes.length > 0 ? `
    <div class="card" style="text-align:left;margin-bottom:var(--space-8)">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-5)">${t('quiz.errors_to_review')}</h2>
      ${result.mistakes.map(m => `
        <div style="padding:var(--space-4);background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.15);border-radius:var(--radius-lg);margin-bottom:var(--space-3)">
          <p style="font-size:var(--text-sm);font-weight:600;margin-bottom:var(--space-2)">${m.question}</p>
          <div style="display:flex;gap:var(--space-3);font-size:var(--text-xs)">
            <span style="color:var(--color-danger)">❌ ${m.userAnswer || t('quiz.no_answer')}</span>
            <span style="color:var(--color-success)">✅ ${m.correct}</span>
          </div>
          ${m.explanation ? `<p style="font-size:11px;color:var(--text-muted);margin-top:var(--space-2)">${m.explanation}</p>` : ''}
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Action Buttons -->
    <div style="display:flex;gap:var(--space-4);justify-content:center;flex-wrap:wrap">
      <button onclick="startQuiz('${lang}','${quizType}')" class="btn btn-primary btn-lg">${t('quiz.new_quiz')}</button>
      <a href="#dashboard" class="btn btn-ghost btn-lg">← ${t('nav.dashboard')}</a>
      <a href="#progress" class="btn btn-ghost btn-lg">${t('quiz.see_progress')}</a>
    </div>
  </div>
  `;
}

/* ---- VOCABULARY PAGE ------------------------------------- */
let vocabState = { lang: 'en', words: [], current: 0, flipped: false, session: { knew: 0, hesitated: 0, dontKnow: 0 } };

function renderVocabulary(lang) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  lang = lang || user.currentLanguage || 'en';
  const langInfo = LinguaData.languages?.find(l => l.id === lang);
  const dueWords = LinguaEngine.getDueWords(lang, 30);
  const wordStats = LinguaEngine.getWordStats(lang);

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper">
    <div class="page-header section-header">
      <div>
        <h1 class="section-title gradient-text">${t('vocabulary.title')}</h1>
        <p class="section-subtitle">${langInfo?.flag||''} ${langInfo?.name||lang}</p>
      </div>
      <select onchange="changeLang(this.value,'vocab')" class="select" style="max-width:160px">
        ${(user.studyingLanguages||[]).map(l=>{const li=LinguaData.languages?.find(x=>x.id===l);return`<option value="${l}" ${l===lang?'selected':''}>${li?.flag||''} ${(li?.names&&li?.names[window.currentLang])||li?.name||l}</option>`;}).join('')}
      </select>
    </div>

    <!-- Stats -->
    <div class="grid-4" style="margin-bottom:var(--space-8)">
      ${[
        {icon:'✅',label:'Appris',value:wordStats.learned,color:'var(--color-success)'},
        {icon:'🔄',label:'En révision',value:wordStats.reviewing,color:'var(--color-warning)'},
        {icon:'🆕',label:'Nouveaux',value:wordStats.new,color:'var(--color-secondary)'},
        {icon:'📋',label:'À réviser aujourd\'hui',value:dueWords.length,color:'var(--color-primary)'}
      ].map(s=>`
        <div class="stat-card">
          <div class="stat-icon-box" style="background:rgba(255,255,255,0.05)">${s.icon}</div>
          <div>
            <div class="stat-value" style="color:${s.color}">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Start Session Button -->
    ${dueWords.length > 0 ? `
      <div style="text-align:center;margin-bottom:var(--space-10)">
        <button onclick="startVocabSession('${lang}')" class="btn btn-primary btn-xl" style="gap:var(--space-3)">
          🃏 Commencer la révision (${dueWords.length} mots)
        </button>
      </div>
    ` : `
      <div class="card" style="text-align:center;padding:var(--space-10);margin-bottom:var(--space-8)">
        <div style="font-size:3rem;margin-bottom:var(--space-4)">🎉</div>
        <h2 style="font-family:'Outfit',sans-serif;font-weight:800;margin-bottom:var(--space-3)">Révisions du jour terminées !</h2>
        <p style="color:var(--text-secondary)">Revenez demain pour vos prochaines révisions.</p>
        <button onclick="startVocabSession('${lang}', true)" class="btn btn-ghost" style="margin-top:var(--space-4)">
          Revoir tout le vocabulaire
        </button>
      </div>
    `}

    <!-- Vocabulary List -->
    <div class="card">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-5)">Tout le vocabulaire ${langInfo?.flag||''}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:var(--space-3)">
        ${(LinguaData.vocabulary?.[lang] || []).map(w => {
          const state = LinguaEngine.getVocabState(user.id)[w.id];
          const learned = (state?.repetitions || 0) >= 2;
          return `
          <div style="padding:var(--space-4);background:var(--bg-surface-2);border-radius:var(--radius-lg);border:1px solid var(--border)">
            <div style="display:flex;align-items:start;justify-content:space-between;margin-bottom:var(--space-2)">
              <div>
                <div style="font-weight:700;font-size:var(--text-base)">${w.word}</div>
                <div style="color:var(--text-secondary);font-size:var(--text-sm)">${getWordTranslation(w)}</div>
              </div>
              <div style="display:flex;gap:var(--space-2);align-items:center">
                ${learned ? '<span style="color:var(--color-success);font-size:1rem">✅</span>' : ''}
                <span class="badge badge-primary" style="font-size:10px">${w.level}</span>
              </div>
            </div>
            <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:var(--space-2);font-style:italic">"${w.example}"</div>
          </div>`;
        }).join('') || '<p style="color:var(--text-muted)">Aucun vocabulaire disponible.</p>'}
      </div>
    </div>
  </div>
  `;
}

function startVocabSession(lang, forceAll = false) {
  const words = forceAll ? (LinguaData.vocabulary?.[lang] || []).slice(0, 20) : LinguaEngine.getDueWords(lang, 20);
  if (!words.length) { showToast('Aucun mot à réviser !', 'info'); return; }

  vocabState = {
    lang,
    words: words.sort(() => Math.random() - 0.5),
    current: 0,
    flipped: false,
    session: { knew: 0, hesitated: 0, dontKnow: 0 }
  };

  renderFlashcard();
}

function renderFlashcard() {
  const { words, current, flipped, session } = vocabState;
  if (current >= words.length) { renderVocabSessionResults(); return; }

  const word = words[current];
  const progress = Math.round((current / words.length) * 100);

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper" style="max-width:600px;margin:0 auto">
    <!-- Progress -->
    <div style="margin-bottom:var(--space-6)">
      <div class="progress-label-row">
        <span class="progress-label-text">${current + 1} / ${words.length}</span>
        <div style="display:flex;gap:var(--space-3)">
          <span style="color:var(--color-success);font-size:var(--text-xs)">✅ ${session.knew}</span>
          <span style="color:var(--color-warning);font-size:var(--text-xs)">🤔 ${session.hesitated}</span>
          <span style="color:var(--color-danger);font-size:var(--text-xs)">❌ ${session.dontKnow}</span>
        </div>
      </div>
      <div class="progress-bar"><div class="progress-fill progress-fill-secondary" style="width:${progress}%"></div></div>
    </div>

    <!-- Flashcard -->
    <div id="flashcard-wrap" class="flashcard-container" onclick="flipFlashcard()" style="margin-bottom:var(--space-6)">
      <div class="flashcard ${flipped ? 'flipped' : ''}">
        <div class="flashcard-front">
          <div class="flashcard-label">🌍 ${getLangFlag(vocabState.lang)} Mot</div>
          <div class="flashcard-word">${word.word}</div>
          <div class="flashcard-ipa">${word.pronunciation || ''}</div>
          <div class="flashcard-hint">
            <span class="badge badge-primary">${word.category}</span>
            <span class="badge badge-secondary">${word.level}</span>
          </div>
          <div class="flashcard-flip-hint">${t('vocabulary.flip')}</div>
        </div>
        <div class="flashcard-back">
          <div class="flashcard-label">${getUiLangFlag()} ${t('vocabulary.your_translation').replace('...','')}</div>
          <div class="flashcard-word" style="color:var(--color-secondary)">${getWordTranslation(word)}</div>
          <div class="flashcard-example" style="margin-top:var(--space-4)">
            <div style="font-style:italic;color:var(--text-secondary);font-size:var(--text-sm)">"${word.example}"</div>
            <div style="color:var(--text-muted);font-size:var(--text-xs);margin-top:4px">${getWordExampleTranslation(word)}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Answer Buttons (shown after flip) -->
    <div id="answer-btns" style="display:${flipped ? 'grid' : 'none'};grid-template-columns:repeat(3,1fr);gap:var(--space-4)">
      <button onclick="answerFlashcard(0)" class="btn btn-vocab btn-vocab-didnt">❌<br>${t('vocabulary.didnt_know')}</button>
      <button onclick="answerFlashcard(1)" class="btn btn-vocab btn-vocab-hesitated">🤔<br>${t('vocabulary.hesitated')}</button>
      <button onclick="answerFlashcard(2)" class="btn btn-vocab btn-vocab-knew">✅<br>${t('vocabulary.knew')}</button>
    </div>

    ${!flipped ? `<div style="text-align:center;margin-top:var(--space-4)">
      <button onclick="flipFlashcard()" class="btn btn-primary">${t('vocabulary.flip')}</button>
    </div>` : ''}

    <!-- Skip -->
    <div style="text-align:center;margin-top:var(--space-6)">
      <button onclick="answerFlashcard(1)" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:var(--text-sm)">
        ${t('vocabulary.skip')}
      </button>
    </div>
  </div>
  `;

  // Speak word
  if (window.speechSynthesis) {
    setTimeout(() => speakText(word.word, vocabState.lang), 300);
  }
}

function flipFlashcard() {
  vocabState.flipped = !vocabState.flipped;
  const card = document.querySelector('.flashcard');
  if (card) card.classList.toggle('flipped', vocabState.flipped);
  const btns = document.getElementById('answer-btns');
  if (btns) btns.style.display = vocabState.flipped ? 'grid' : 'none';
}

function answerFlashcard(quality) {
  const word = vocabState.words[vocabState.current];
  LinguaEngine.updateWordReview(word.id, quality);

  if (quality === 2)      vocabState.session.knew++;
  else if (quality === 1) vocabState.session.hesitated++;
  else                    vocabState.session.dontKnow++;

  vocabState.current++;
  vocabState.flipped = false;
  renderFlashcard();
}

function renderVocabSessionResults() {
  const { session, words } = vocabState;
  const total = words.length;
  const pct = Math.round(session.knew / total * 100);

  const xpGained = session.knew * 5 + session.hesitated * 2;
  LinguaEngine.addXP(xpGained, 'Révision vocabulaire');
  showXPGain(xpGained);

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper" style="max-width:500px;margin:0 auto;text-align:center">
    <div style="font-size:4rem;margin-bottom:var(--space-4)">${pct >= 70 ? '🎉' : '💪'}</div>
    <h1 style="font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;margin-bottom:var(--space-2)">
      ${t('vocabulary.session_complete')}
    </h1>
    <p style="color:var(--text-secondary);margin-bottom:var(--space-8)">${total} mots révisés</p>

    <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4);padding:var(--space-6);margin-bottom:var(--space-8)">
      <div>
        <div style="font-size:2rem;font-weight:900;color:var(--color-success)">${session.knew}</div>
        <div style="font-size:var(--text-xs);color:var(--text-muted)">Je savais</div>
      </div>
      <div>
        <div style="font-size:2rem;font-weight:900;color:var(--color-warning)">${session.hesitated}</div>
        <div style="font-size:var(--text-xs);color:var(--text-muted)">J'hésitais</div>
      </div>
      <div>
        <div style="font-size:2rem;font-weight:900;color:var(--color-danger)">${session.dontKnow}</div>
        <div style="font-size:var(--text-xs);color:var(--text-muted)">Je ne savais pas</div>
      </div>
    </div>

    <div style="margin-bottom:var(--space-6);padding:var(--space-4) var(--space-6);
      background:rgba(var(--color-accent-rgb),0.1);border-radius:var(--radius-lg);
      display:inline-block;font-weight:700;color:var(--color-accent)">
      +${xpGained} XP gagnés ✨
    </div>

    <div style="display:flex;gap:var(--space-4);justify-content:center">
      <button onclick="startVocabSession('${vocabState.lang}')" class="btn btn-primary">
        🔄 Nouvelle session
      </button>
      <a href="#dashboard" class="btn btn-ghost">← Dashboard</a>
    </div>
  </div>
  `;
}

/* ---- Text to Speech --------------------------------------- */
function speakText(text, lang) {
  if (!window.speechSynthesis) return;
  const utter = new SpeechSynthesisUtterance(text);
  const langMap = { en:'en-US', es:'es-ES', fr:'fr-FR', de:'de-DE', it:'it-IT', pt:'pt-PT', ja:'ja-JP', ar:'ar-SA', zh:'zh-CN' };
  utter.lang = langMap[lang] || 'en-US';
  utter.rate = 0.9;
  utter.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function escHTML(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Global exports
window.renderCourses = renderCourses;
window.renderLesson  = renderLesson;
window.renderQuiz    = renderQuiz;
window.renderVocabulary = renderVocabulary;
window.startQuiz = startQuiz;
window.startVocabSession = startVocabSession;
window.answerQuizQuestion = answerQuizQuestion;
window.nextQuizQuestion = nextQuizQuestion;
window.answerFlashcard = answerFlashcard;
window.flipFlashcard = flipFlashcard;
window.switchLessonTab = switchLessonTab;
window.checkExerciseAnswer = checkExerciseAnswer;
window.checkFillBlank = checkFillBlank;
window.checkTranslation = checkTranslation;
window.showAnswer = showAnswer;
window.completeLessonAction = completeLessonAction;
window.filterCoursesByLevel = filterCoursesByLevel;
window.changeLang = changeLang;
window.speakText = speakText;
window.escHTML = escHTML;


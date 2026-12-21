/* ============================================================
   LinguaAI — Dashboard (dashboard.js)
   Dashboard + Progress pages
   ============================================================ */

function renderDashboard() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const lang = user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  const langInfo = LinguaData.languages?.find(l => l.id === lang);
  const recommendations = LinguaEngine.getRecommendations(lang);
  const challenges = LinguaEngine.getDailyChallenges();
  const stagnation = LinguaEngine.detectStagnation(lang);
  const dropoutRisk = LinguaEngine.getDropoutRisk();
  const prog = LinguaEngine.getXPProgress(user.xp || 0);
  const wordStats = LinguaEngine.getWordStats(lang);
  const completedLessons = (user.completedLessons || []).filter(l => l.lang === lang).length;
  const totalLessons = LinguaData.curriculum?.[lang]?.length || 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('dashboard.greet_morning') : hour < 18 ? t('dashboard.greet_afternoon') : t('dashboard.greet_evening');

  const content = document.getElementById('app-content');
  content.innerHTML = `
  <div class="page-wrapper">
    <!-- Header -->
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-8);flex-wrap:wrap;gap:var(--space-4)">
      <div>
        <h1 style="font-size:var(--text-3xl);font-weight:900;letter-spacing:-0.02em">
          ${greeting}, <span style="color:var(--color-secondary-dark)">${user.name.split(' ')[0]}</span>
        </h1>
        <p style="color:var(--text-secondary);margin-top:var(--space-2)">
          ${t('profile.studying')} <strong style="color:var(--text-primary)">${(langInfo?.names && langInfo?.names[window.currentLang]) || langInfo?.name || lang}</strong>
          · ${t('dashboard.current_level')} <span class="badge badge-primary">${user.languageLevels?.[lang] || '?'}</span>
        </p>
      </div>
      <div style="display:flex;align-items:center;gap:var(--space-3)">
        <div class="streak-display">
          <span class="streak-count">${user.streak || 0}</span>
          <span class="streak-label">${t('dashboard.streak')}</span>
        </div>
        <select onchange="changeDashboardLang(this.value)" class="select" style="max-width:160px;padding:var(--space-2) var(--space-3)">
          ${(user.studyingLanguages || []).map(l => {
            const li = LinguaData.languages?.find(x => x.id === l);
            return `<option value="${l}" ${l === lang ? 'selected' : ''}>${(li?.names && li?.names[window.currentLang]) || li?.name || l}</option>`;
          }).join('')}
        </select>
      </div>
    </div>

    <!-- Risk Alerts -->
    ${stagnation ? `
      <div style="margin-bottom:var(--space-6);padding:var(--space-4) var(--space-5);
        background:rgba(var(--color-${stagnation.color}-rgb, var(--color-warning-rgb)),0.08);
        border:1px solid var(--color-${stagnation.color},var(--color-warning));
        border-radius:var(--radius-lg);display:flex;align-items:center;gap:var(--space-3)">
        <span style="font-size:1.2rem">⚠️</span>
        <span style="font-size:var(--text-sm);color:var(--text-primary)">${stagnation.message}</span>
        <a href="#quiz/lang=${lang}" class="btn btn-sm btn-outline-primary" style="margin-left:auto">Pratiquer</a>
      </div>
    ` : ''}

    ${dropoutRisk ? `
      <div style="margin-bottom:var(--space-6);padding:var(--space-4) var(--space-5);
        background:rgba(var(--color-danger-rgb),0.08);border:1px solid var(--color-danger);
        border-radius:var(--radius-lg);display:flex;align-items:center;gap:var(--space-3)">
        <span style="font-size:1.2rem">🔔</span>
        <span style="font-size:var(--text-sm);color:var(--text-primary)">${dropoutRisk.message}</span>
        <a href="#courses" class="btn btn-sm btn-primary" style="margin-left:auto">Reprendre</a>
      </div>
    ` : ''}

    <!-- XP Progress -->
    <div class="card" style="margin-bottom:var(--space-6);padding:var(--space-5)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-3)">
        <div style="display:flex;align-items:center;gap:var(--space-3)">
          <span class="level-pill">${window.tLevel ? window.tLevel(user.level || 'Débutant') : (user.level || 'Débutant')}</span>
          <span style="font-size:var(--text-sm);color:var(--text-secondary)">${user.xp || 0} ${t('dashboard.xp_total_lbl')}</span>
        </div>
        <span style="font-size:var(--text-xs);color:var(--text-muted)">${t('dashboard.next_level')} ${window.tLevel ? window.tLevel(prog.nextLevel) : prog.nextLevel} (${prog.nextThreshold} XP)</span>
      </div>
      <div class="progress-bar progress-bar-lg">
        <div class="progress-fill" style="width:${prog.percentage}%"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:var(--space-2)">
        <span style="font-size:var(--text-xs);color:var(--text-muted)">${prog.current} / ${prog.needed} XP</span>
        <span style="font-size:var(--text-xs);color:var(--color-primary);font-weight:600">${prog.percentage}%</span>
      </div>
    </div>

    <!-- KPI Stats Row -->
    <div class="grid-4" style="margin-bottom:var(--space-8)">
      ${[
        { label:t('dashboard.lessons_done'), value:`${completedLessons}/${totalLessons}`, color:'var(--color-primary)' },
        { label:t('dashboard.words_learned'), value:wordStats.learned, color:'var(--color-secondary)' },
        { label:t('dashboard.total_time'), value:`${Math.round((user.totalMinutes||0)/60)}h ${(user.totalMinutes||0)%60}m`, color:'var(--color-accent)' },
        { label:t('dashboard.quizzes_done'), value:(user.quizHistory||[]).length, color:'var(--color-success)' }
      ].map(s => `
        <div class="stat-card animate-fade-in-up">
          <div>
            <div class="stat-value" style="color:${s.color}">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Main Grid -->
    <div style="display:grid;grid-template-columns:1fr 340px;gap:var(--space-6)">
      <!-- Left Column -->
      <div style="display:flex;flex-direction:column;gap:var(--space-6)">

        <!-- Continue Learning -->
        <div class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title" style="font-size:var(--text-xl)">${t('dashboard.continue_learning')}</h2>
            </div>
            <a href="#courses" class="btn btn-ghost btn-sm">${t('dashboard.see_all')}</a>
          </div>

          ${(() => {
            const completedIds = (user.completedLessons||[]).filter(l=>l.lang===lang).map(l=>l.id);
            const curriculum = LinguaData.curriculum?.[lang] || [];
            const nextLessons = curriculum.filter(l => !completedIds.includes(l.id)).slice(0, 3);
            if (!nextLessons.length) return `<div class="empty-state" style="padding:var(--space-8)"><p class="empty-state-title">${t('dashboard.all_lessons_done')}</p></div>`;
            return nextLessons.map(lesson => `
              <div onclick="AppRouter.navigate('lesson', {id:'${lesson.id}',lang:'${lang}'})"
                style="display:flex;align-items:center;gap:var(--space-4);padding:var(--space-4);
                  border-radius:var(--radius-lg);cursor:pointer;transition:background var(--transition-fast);
                  border:1px solid var(--border);margin-bottom:var(--space-3)"
                onmouseenter="this.style.background='var(--bg-surface-2)'" onmouseleave="this.style.background=''">
                <div style="flex:1">
                  <div style="font-weight:600;font-size:var(--text-sm)">${lesson.title}</div>
                  <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:2px">
                    <span class="badge badge-primary" style="font-size:10px">${lesson.level}</span>
                    · ${lesson.module === 'grammar' ? t('dashboard.mod_grammar') : lesson.module === 'vocabulary' ? t('dashboard.mod_vocabulary') : lesson.module} · ${lesson.duration} min · ${lesson.xpReward} XP
                  </div>
                </div>
                <div class="btn btn-primary btn-sm">→</div>
              </div>
            `).join('');
          })()}
        </div>

        <!-- Recommendations -->
        ${recommendations.length ? `
        <div class="card">
          <h2 class="section-title" style="font-size:var(--text-xl);margin-bottom:var(--space-4)">${t('dashboard.recommendations')}</h2>
          <div style="display:flex;flex-direction:column;gap:var(--space-3)">
            ${recommendations.map(rec => `
              <div onclick="AppRouter.navigate('${rec.action?.replace('#','') || 'courses'}')"
                style="display:flex;align-items:center;gap:var(--space-4);padding:var(--space-4);
                  background:var(--bg-surface-2);border-radius:var(--radius-lg);cursor:pointer;
                  transition:all var(--transition-base);border:1px solid var(--border)"
                onmouseenter="this.style.borderColor='var(--color-primary)';this.style.transform='translateX(4px)'"
                onmouseleave="this.style.borderColor='var(--border)';this.style.transform=''">
                <div style="font-size:var(--text-xs);font-weight:800;color:var(--color-secondary-dark);min-width:24px">${rec.priority === 'high' ? '01' : rec.priority === 'medium' ? '02' : '03'}</div>
                <div style="flex:1">
                  <div style="font-weight:600;font-size:var(--text-sm)">${rec.title}</div>
                  <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:2px">${rec.reason}</div>
                </div>
                <span class="badge ${rec.priority === 'high' ? 'badge-danger' : rec.priority === 'medium' ? 'badge-warning' : 'badge-secondary'}">
                  ${rec.priority === 'high' ? t('dashboard.priority') : rec.priority === 'medium' ? t('dashboard.suggested') : t('dashboard.optional')}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Vocabulary Stats -->
        <div class="card">
          <div class="section-header">
            <h2 class="section-title" style="font-size:var(--text-xl)">${t('nav.vocabulary')}</h2>
            <a href="#vocabulary/lang=${lang}" class="btn btn-primary btn-sm">${t('dashboard.review_btn')}</a>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4)">
            ${[
              {label:t('vocabulary.learned'), value:wordStats.learned, color:'var(--color-success)', pct: wordStats.total ? Math.round(wordStats.learned/wordStats.total*100) : 0},
              {label:t('vocabulary.reviewing'), value:wordStats.reviewing, color:'var(--color-warning)', pct: wordStats.total ? Math.round(wordStats.reviewing/wordStats.total*100) : 0},
              {label:t('vocabulary.new'), value:wordStats.new, color:'var(--color-secondary)', pct: wordStats.total ? Math.round(wordStats.new/wordStats.total*100) : 0}
            ].map(s => `
              <div style="text-align:center;padding:var(--space-4);background:var(--bg-surface-2);border-radius:var(--radius-lg)">
                <div style="font-family:'Outfit',sans-serif;font-size:var(--text-2xl);font-weight:900;color:${s.color}">${s.value}</div>
                <div style="font-size:var(--text-xs);color:var(--text-muted)">${s.label}</div>
                <div style="font-size:10px;color:${s.color};margin-top:4px">${s.pct}%</div>
              </div>
            `).join('')}
          </div>
          <div class="progress-wrapper" style="margin-top:var(--space-4)">
            <div class="progress-label-row">
              <span class="progress-label-text">${t('dashboard.vocab_total')}: ${wordStats.total} ${t('dashboard.vocab_words')}</span>
              <span class="progress-label-value">${wordStats.total ? Math.round(wordStats.learned/wordStats.total*100) : 0}% ${t('dashboard.vocab_mastered')}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${wordStats.total ? Math.round(wordStats.learned/wordStats.total*100) : 0}%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div style="display:flex;flex-direction:column;gap:var(--space-6)">

        <!-- Daily Challenges -->
        <div class="card" style="padding:var(--space-5)">
          <h2 class="section-title" style="font-size:var(--text-lg);margin-bottom:var(--space-4)">${t('dashboard.challenges')}</h2>
          <div style="display:flex;flex-direction:column;gap:var(--space-3)">
            ${challenges.map(ch => `
              <div class="challenge-card ${ch.completed ? 'completed' : ''}">
                <div style="flex:1">
                  <div class="challenge-title">${ch.title}</div>
                  <div class="challenge-desc">${ch.description}</div>
                </div>
                <div class="challenge-xp">
                  <div class="challenge-xp-value">+${ch.xpReward}</div>
                  <div class="challenge-xp-label">XP</div>
                </div>
                ${ch.completed ? '<span style="font-size:var(--text-xs);font-weight:700;color:var(--color-success)">OK</span>' : ''}
              </div>
            `).join('')}
          </div>
          <div style="margin-top:var(--space-4);text-align:center">
            <div style="font-size:var(--text-xs);color:var(--text-muted)">
              ${challenges.filter(c => c.completed).length}/${challenges.length} ${t('dashboard.challenges_done')}
            </div>
            <div class="progress-bar" style="margin-top:var(--space-2)">
              <div class="progress-fill progress-fill-accent" style="width:${Math.round(challenges.filter(c=>c.completed).length/challenges.length*100)}%"></div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="card" style="padding:var(--space-5)">
          <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-4)">${t('dashboard.quick_actions')}</h2>
          <div style="display:flex;flex-direction:column;gap:var(--space-3)">
            ${[
              {label:t('dashboard.quick_quiz'), href:`#quiz/lang=${lang}`, color:'var(--color-primary)'},
              {label:t('dashboard.review_vocab'), href:`#vocabulary/lang=${lang}`, color:'var(--color-secondary-dark)'},
              {label:t('dashboard.ai_teacher'), href:'#chat', color:'var(--color-primary)'},
              {label:t('dashboard.view_progress'), href:'#progress', color:'var(--color-success)'},
            ].map(a => `
              <a href="${a.href}" style="display:flex;align-items:center;gap:var(--space-3);
                padding:var(--space-3) var(--space-4);border-radius:var(--radius-lg);
                background:var(--bg-surface-2);border:1px solid var(--border);
                transition:all var(--transition-base);text-decoration:none;"
                onmouseenter="this.style.borderColor='${a.color}';this.style.transform='translateX(4px)'"
                onmouseleave="this.style.borderColor='var(--border)';this.style.transform=''">
                <span style="font-size:var(--text-sm);font-weight:600;color:var(--text-primary)">${a.label}</span>
                <span style="margin-left:auto;color:${a.color}">→</span>
              </a>
            `).join('')}
          </div>
        </div>

        <!-- Language Switcher -->
        ${(user.studyingLanguages || []).length > 1 ? `
        <div class="card" style="padding:var(--space-5)">
          <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-base);font-weight:700;margin-bottom:var(--space-4)">${t('dashboard.my_languages')}</h2>
          ${(user.studyingLanguages || []).map(l => {
            const li = LinguaData.languages?.find(x => x.id === l);
            const level = user.languageLevels?.[l] || 'A1';
            const isActive = l === lang;
            return `
            <div onclick="changeDashboardLang('${l}')" style="display:flex;align-items:center;gap:var(--space-3);
              padding:var(--space-3);border-radius:var(--radius-lg);cursor:pointer;
              background:${isActive ? 'rgba(27,54,93,0.08)' : 'transparent'};
              border:1px solid ${isActive ? 'var(--color-primary)' : 'transparent'};
              transition:all var(--transition-base);margin-bottom:var(--space-2)">
              <span style="font-size:1.3rem">${li?.flag || '🌍'}</span>
              <span style="font-size:var(--text-sm);font-weight:600;flex:1">${(li?.names && li?.names[window.currentLang]) || li?.name || l}</span>
              <span class="badge badge-primary" style="font-size:10px">${level}</span>
              ${isActive ? `<span style="font-size:10px;color:var(--color-primary)">${t('common.success')}</span>` : ''}
            </div>`;
          }).join('')}
        </div>
        ` : ''}
      </div>
    </div>
  </div>
  `;
}

function changeDashboardLang(lang) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  user.currentLanguage = lang;
  LinguaEngine.saveCurrentUser(user);
  renderDashboard();
}

/* ---- PROGRESS PAGE --------------------------------------- */
function renderProgress() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const lang = user.currentLanguage || user.studyingLanguages?.[0] || 'en';
  const analytics = LinguaEngine.getAnalytics(lang);
  const tutorProfile = LinguaEngine.getLearningProfile ? LinguaEngine.getLearningProfile(lang) : null;
  const totalExercisesCompleted = (analytics.totalQuizzes || 0) + (tutorProfile?.totalExercises || 0);
  const avgExerciseScore = tutorProfile?.totalExercises > 0
    ? Math.round(((analytics.avgScore || 0) * (analytics.totalQuizzes || 0) + (tutorProfile.avgScore || 0) * tutorProfile.totalExercises) / Math.max(1, totalExercisesCompleted))
    : (analytics.avgScore || 0);
  const grammarProg = tutorProfile?.grammarProgress || analytics.skills?.grammar || 0;
  const content = document.getElementById('app-content');

  content.innerHTML = `
  <div class="page-wrapper">
    <div class="page-header">
      <div class="section-header">
        <div>
          <h1 class="section-title gradient-text">${t('progress.title')}</h1>
          <p class="section-subtitle">${t('progress.overview')}</p>
        </div>
        <select onchange="changeProgressLang(this.value)" class="select" style="max-width:160px">
          ${(user.studyingLanguages||[]).map(l => {
            const li = LinguaData.languages?.find(x=>x.id===l);
            return `<option value="${l}" ${l===lang?'selected':''}>${li?.flag||''} ${(li?.names && li?.names[window.currentLang]) || li?.name||l}</option>`;
          }).join('')}
        </select>
      </div>
    </div>

    <!-- Overview Stats -->
    <div class="grid-4" style="margin-bottom:var(--space-8)">
      ${[
        {label:t('progress.total_conv'),value:user.conversationCount||0,color:'var(--color-primary)'},
        {label:t('progress.ex_done'),value:totalExercisesCompleted,color:'var(--color-secondary-dark)'},
        {label:t('progress.avg_ex'),value:avgExerciseScore+'%',color:'var(--color-primary)'},
        {label:t('progress.grammar_prog'),value:grammarProg+'%',color:'var(--color-success)'}
      ].map(s=>`
        <div class="stat-card">
          <div>
            <div class="stat-value" style="color:${s.color}">${s.value}</div>
            <div class="stat-label">${s.label}</div>
          </div>
        </div>
      `).join('')}
    </div>

    ${tutorProfile ? `
      <div class="card" style="margin-bottom:var(--space-8);padding:var(--space-5);border-left:4px solid var(--color-secondary)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--space-3)">
          <div>
            <h2 style="font-size:var(--text-lg);font-weight:800;color:var(--color-secondary-dark)">${t('progress.ai_analysis')}</h2>
            <p style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:4px">
              ${t('progress.next_rec')} <strong>${tutorProfile.recommendedNext}</strong>
              ${tutorProfile.weakConcepts?.length ? ` · ${t('progress.weak_points')} <strong>${tutorProfile.weakConcepts.slice(0, 3).join(', ')}</strong>` : ''}
            </p>
          </div>
          <a href="#chat" class="btn btn-primary btn-sm">${t('progress.practice_ai')}</a>
        </div>
      </div>
    ` : ''}

    <!-- Charts Row -->
    <div class="grid-2" style="margin-bottom:var(--space-8)">
      <!-- Score evolution chart -->
      <div class="card">
        <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-4)">${t('progress.history')}</h2>
        <div style="position:relative;height:220px">
          ${analytics.recentScores.length > 0
            ? `<canvas id="score-chart"></canvas>`
            : `<div class="empty-state" style="padding:var(--space-8)"><div class="empty-state-icon">📊</div><p class="empty-state-desc">${t('quiz.no_courses')}</p></div>`
          }
        </div>
      </div>

      <!-- Skills Radar -->
      <div class="card">
        <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-4)">${t('progress.skills')}</h2>
        <div style="position:relative;height:220px">
          <canvas id="radar-chart"></canvas>
        </div>
      </div>
    </div>

    <!-- Skills Breakdown -->
    <div class="card" style="margin-bottom:var(--space-8)">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-6)">Détail des compétences</h2>
      <div style="display:flex;flex-direction:column;gap:var(--space-4)">
        ${Object.entries(analytics.skills).map(([skill, score]) => {
          const labels = { grammar:t('progress.skill_grammar'),vocabulary:t('progress.skill_vocab'),reading:t('progress.skill_reading'),listening:t('progress.skill_listening'),speaking:t('progress.skill_speaking'),writing:t('progress.skill_writing') };
          const color  = score >= 70 ? 'var(--color-success)' : score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';
          return `
          <div>
            <div class="progress-label-row">
              <span class="progress-label-text">${labels[skill]||skill}</span>
              <span class="progress-label-value" style="color:${color}">${score}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${score}%;background:${color}"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Activity Heatmap -->
    <div class="card" style="margin-bottom:var(--space-8)">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-6)">Activité (12 dernières semaines)</h2>
      <div id="heatmap-container" style="overflow-x:auto"></div>
    </div>

    <!-- Course Progress by Level -->
    <div class="card">
      <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-6)">Progression des cours</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-4)">
        ${(() => {
          const prog = LinguaEngine.getLessonProgress(lang);
          return Object.entries(prog).map(([level, data]) => {
            const pct = data.total > 0 ? Math.round(data.completed / data.total * 100) : 0;
            return `
            <div class="card-sm" style="border-top:3px solid var(--color-primary)">
              <div style="display:flex;justify-content:space-between;margin-bottom:var(--space-3)">
                <span style="font-weight:700;font-family:'Outfit',sans-serif">${level}</span>
                <span style="font-size:var(--text-xs);color:var(--text-muted)">${data.completed}/${data.total}</span>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div style="font-size:var(--text-xs);color:var(--color-primary);margin-top:var(--space-2);font-weight:600">${pct}%</div>
            </div>`;
          }).join('') || '<p style="color:var(--text-muted)">Aucune progression disponible</p>';
        })()}
      </div>
    </div>
  </div>
  `;

  // Initialize charts after render
  setTimeout(() => {
    initProgressCharts(analytics);
    renderHeatmap(analytics.heatmap);
  }, 100);
}

function initProgressCharts(analytics) {
  // Score evolution line chart
  const scoreCtx = document.getElementById('score-chart');
  if (scoreCtx && analytics.recentScores.length > 0 && typeof Chart !== 'undefined') {
    new Chart(scoreCtx, {
      type: 'line',
      data: {
        labels: analytics.recentScores.map(s => s.date),
        datasets: [{
          label: 'Score %',
          data: analytics.recentScores.map(s => s.score),
          borderColor: '#1B365D',
          backgroundColor: 'rgba(232,150,123,0.18)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#1B365D',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 100, ticks: { color: '#6A7B94' }, grid: { color: 'rgba(16,29,51,0.06)' } },
          x: { ticks: { color: '#6A7B94' }, grid: { display: false } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }

  // Skills radar chart
  const radarCtx = document.getElementById('radar-chart');
  if (radarCtx && typeof Chart !== 'undefined') {
    const labels = ['Grammaire','Vocabulaire','Lecture','Écoute','Oral','Écriture'];
    const values = [analytics.skills.grammar, analytics.skills.vocabulary, analytics.skills.reading, analytics.skills.listening, analytics.skills.speaking, analytics.skills.writing];
    new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels,
        datasets: [{
          label: 'Compétences',
          data: values,
          borderColor: '#E8967B',
          backgroundColor: 'rgba(232,150,123,0.22)',
          pointBackgroundColor: '#1B365D',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0, max: 100,
            ticks: { color: '#6A7B94', backdropColor: 'transparent', stepSize: 25 },
            grid: { color: 'rgba(16,29,51,0.08)' },
            pointLabels: { color: '#3C4D68', font: { size: 11 } }
          }
        },
        plugins: { legend: { display: false } }
      }
    });
  }
}

function renderHeatmap(heatmap) {
  const container = document.getElementById('heatmap-container');
  if (!container) return;

  const entries = Object.entries(heatmap).slice(-84); // last 12 weeks
  const max = Math.max(...Object.values(heatmap), 1);
  const days = ['D','L','M','M','J','V','S'];

  // Build grid
  let html = '<div style="display:flex;gap:3px;align-items:start">';

  // Day labels
  html += `<div style="display:grid;grid-template-rows:repeat(7,14px);gap:2px;margin-top:16px;margin-right:4px">
    ${days.map(d => `<div style="font-size:9px;color:var(--text-muted);line-height:14px;text-align:right">${d}</div>`).join('')}
  </div>`;

  // Group by weeks
  const weeks = [];
  let currentWeek = [];
  entries.forEach(([date, count], i) => {
    const dayOfWeek = new Date(date).getDay();
    if (i === 0) {
      // Pad first week
      for (let d = 0; d < dayOfWeek; d++) currentWeek.push(null);
    }
    currentWeek.push({ date, count });
    if (currentWeek.length === 7 || i === entries.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  weeks.forEach(week => {
    const monthLabel = week.find(d => d?.date)?.date.slice(5, 7) || '';
    html += `<div style="display:flex;flex-direction:column;gap:3px">`;
    html += `<div style="font-size:9px;color:var(--text-muted);text-align:center;height:12px">${monthLabel}</div>`;
    week.forEach(day => {
      if (!day) {
        html += `<div style="width:14px;height:14px;border-radius:3px"></div>`;
      } else {
        const intensity = day.count > 0 ? Math.ceil((day.count / max) * 4) : 0;
        const colors = ['var(--bg-surface-3)', 'rgba(232,150,123,0.34)', 'rgba(232,150,123,0.68)', 'rgba(27,54,93,0.75)', 'rgba(27,54,93,0.95)'];
        html += `<div title="${day.date}: ${day.count} activité${day.count > 1 ? 's' : ''}"
          style="width:14px;height:14px;border-radius:3px;background:${colors[intensity]};cursor:default"></div>`;
      }
    });
    html += '</div>';
  });

  html += '</div>';
  container.innerHTML = html;
}

function changeProgressLang(lang) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  user.currentLanguage = lang;
  LinguaEngine.saveCurrentUser(user);
  renderProgress();
}

// Global exports
window.renderDashboard = renderDashboard;
window.renderProgress  = renderProgress;
window.changeDashboardLang = changeDashboardLang;
window.changeProgressLang  = changeProgressLang;


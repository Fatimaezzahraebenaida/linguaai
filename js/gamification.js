/* ============================================================
   LinguaAI — Gamification Module (gamification.js)
   Badges, Leaderboard, Daily Challenges, Weekly Goal
   ============================================================ */

function renderGamification() {
  const user = LinguaEngine.getCurrentUser();
  if (!user) { AppRouter.navigate('login'); return; }

  const challenges = LinguaEngine.getDailyChallenges();
  const prog = LinguaEngine.getXPProgress(user.xp || 0);
  const earnedBadges = new Set(user.badges || []);
  const allBadges = LinguaData.badges || [];
  const leaderboard = LinguaData.leaderboard || [];

  // Insert current user into leaderboard
  const userEntry = { name: user.name, avatar: user.avatar, xp: user.xp || 0, level: user.level || 'Débutant', streak: user.streak || 0, lang: (user.studyingLanguages||[]).map(l=>getLangFlag(l)).join(' '), isCurrentUser: true };
  const boardWithUser = [...leaderboard, userEntry].sort((a,b) => b.xp - a.xp).slice(0, 10);
  const userRank = boardWithUser.findIndex(p => p.isCurrentUser) + 1;

  document.getElementById('app-content').innerHTML = `
  <div class="page-wrapper">
    <div class="page-header">
      <h1 class="section-title gradient-text">${t('gamification.title')}</h1>
      <p class="section-subtitle">Progressez, débloquez des récompenses et dépassez vos limites !</p>
    </div>

    <!-- Top Row: XP + Streak + Rank -->
    <div class="grid-3" style="margin-bottom:var(--space-8)">
      <!-- XP & Level -->
      <div class="card" style="border-top:3px solid var(--color-primary)">
        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4)">
          <div style="font-size:2rem">⚡</div>
          <div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Niveau actuel</div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-xl);font-weight:900">${user.level || 'Débutant'}</div>
          </div>
        </div>
        <div class="progress-label-row">
          <span class="progress-label-text">${prog.current} / ${prog.needed} XP</span>
          <span class="progress-label-value">${prog.percentage}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${prog.percentage}%"></div></div>
        <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:var(--space-2)">
          Prochain : <strong style="color:var(--color-primary)">${prog.nextLevel}</strong> (encore ${prog.needed - prog.current} XP)
        </div>
        <div style="margin-top:var(--space-4);font-family:'Outfit',sans-serif;font-size:var(--text-3xl);font-weight:900;
          background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
          ${(user.xp || 0).toLocaleString()} XP
        </div>
      </div>

      <!-- Streak -->
      <div class="card" style="border-top:3px solid var(--color-secondary);text-align:center">
        <div style="font-family:'Outfit',sans-serif;font-size:var(--text-5xl);font-weight:900;color:var(--color-secondary-dark)">${user.streak || 0}</div>
        <div style="font-size:var(--text-base);font-weight:600;color:var(--text-secondary)">jours consécutifs</div>
        <div style="margin-top:var(--space-4);font-size:var(--text-xs);color:var(--text-muted)">
          ${user.streak >= 7 ? 'Semaine parfaite !' : user.streak >= 3 ? 'Continue comme ça !' : 'Étudie chaque jour pour construire une série !'}
        </div>
      </div>

      <!-- Rank -->
      <div class="card" style="border-top:3px solid var(--color-primary);text-align:center">
        <div style="font-family:'Outfit',sans-serif;font-size:var(--text-4xl);font-weight:900;color:var(--color-primary)">#${userRank}</div>
        <div style="font-size:var(--text-base);font-weight:600;color:var(--text-secondary)">Classement mondial</div>
        <div style="margin-top:var(--space-4);display:flex;gap:var(--space-3);justify-content:center">
          <div style="text-align:center">
            <div style="font-weight:800;color:var(--color-success)">${earnedBadges.size}</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Badges</div>
          </div>
          <div style="text-align:center">
            <div style="font-weight:800;color:var(--color-warning)">${(user.completedLessons||[]).length}</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Leçons</div>
          </div>
          <div style="text-align:center">
            <div style="font-weight:800;color:var(--color-primary)">${(user.quizHistory||[]).length}</div>
            <div style="font-size:var(--text-xs);color:var(--text-muted)">Quiz</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Grid -->
    <div style="display:grid;grid-template-columns:1fr 320px;gap:var(--space-6)">
      <!-- Left: Badges -->
      <div>
        <div class="card" style="margin-bottom:var(--space-6)">
          <div class="section-header">
            <div>
              <h2 class="section-title" style="font-size:var(--text-xl);color:var(--color-secondary-dark)">${t('gamification.badges')}</h2>
              <p style="color:var(--text-muted);font-size:var(--text-xs);margin-top:4px">
                ${earnedBadges.size} / ${allBadges.length} badges débloqués
              </p>
            </div>
          </div>

          <!-- Progress bar for badges -->
          <div class="progress-bar" style="margin-bottom:var(--space-6)">
            <div class="progress-fill progress-fill-accent" style="width:${Math.round(earnedBadges.size/allBadges.length*100)}%"></div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--space-4)">
            ${allBadges.map(badge => {
              const earned = earnedBadges.has(badge.id);
              return `
              <div style="
                text-align:center;padding:var(--space-5) var(--space-3);
                background:${earned ? 'rgba(232,150,123,0.14)' : 'var(--bg-surface-2)'};
                border:1px solid ${earned ? 'rgba(27,54,93,0.28)' : 'var(--border)'};
                border-radius:var(--radius-xl);
                opacity:${earned ? '1' : '0.5'};
                transition:all var(--transition-base);cursor:default;
                ${earned ? 'box-shadow:0 0 20px rgba(232,150,123,0.18)' : ''}
              " title="${badge.description}">
                <div style="font-size:2.5rem;margin-bottom:var(--space-2);${!earned ? 'filter:grayscale(1)' : ''}">${badge.icon}</div>
                <div style="font-size:var(--text-xs);font-weight:700;color:${earned ? 'var(--color-primary)' : 'var(--text-muted)'};margin-bottom:4px">${badge.name}</div>
                <div style="font-size:10px;color:var(--text-muted);line-height:1.4">${earned ? '✅ Obtenu' : badge.description}</div>
                ${earned ? `<div style="font-size:10px;color:var(--color-accent);margin-top:4px;font-weight:700">+${badge.xp} XP</div>` : ''}
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div style="display:flex;flex-direction:column;gap:var(--space-6)">
        <!-- Daily Challenges -->
        <div class="card">
          <h2 style="font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-4);color:var(--color-secondary-dark)">${t('gamification.challenges')}</h2>
          <div style="display:flex;flex-direction:column;gap:var(--space-3)">
            ${challenges.map(ch => `
              <div class="challenge-card ${ch.completed ? 'completed' : ''}" onclick="completeChallenge('${ch.id}', this)">
                <div class="challenge-icon-wrap">${ch.icon || '⭐'}</div>
                <div style="flex:1">
                  <div class="challenge-title">${ch.title}</div>
                  <div class="challenge-desc">${ch.description}</div>
                </div>
                <div class="challenge-xp">
                  <div class="challenge-xp-value">+${ch.xpReward}</div>
                  <div class="challenge-xp-label">XP</div>
                </div>
                ${ch.completed ? '<span style="font-size:1.2rem">✅</span>' : '<span style="color:var(--text-muted);font-size:1rem">○</span>'}
              </div>
            `).join('')}
          </div>
          <div style="margin-top:var(--space-4);padding-top:var(--space-4);border-top:1px solid var(--border)">
            <div class="progress-label-row">
              <span class="progress-label-text">${challenges.filter(c=>c.completed).length}/${challenges.length} complétés</span>
              <span class="progress-label-value">${Math.round(challenges.filter(c=>c.completed).length/challenges.length*100)}%</span>
            </div>
            <div class="progress-bar" style="margin-top:var(--space-2)">
              <div class="progress-fill progress-fill-accent" style="width:${Math.round(challenges.filter(c=>c.completed).length/challenges.length*100)}%"></div>
            </div>
          </div>
        </div>

        <!-- Leaderboard -->
        <div class="card">
          <h2 style="font-family:'Outfit',sans-serif;font-size:var(--text-lg);font-weight:800;margin-bottom:var(--space-4)">${t('gamification.leaderboard')}</h2>
          <div style="display:flex;flex-direction:column;gap:var(--space-2)">
            ${boardWithUser.map((p, idx) => {
              const rank = idx + 1;
              const rankIcon = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
              return `
              <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3);
                border-radius:var(--radius-lg);
                ${p.isCurrentUser ? 'background:rgba(232,150,123,0.16);border:1px solid rgba(27,54,93,0.25)' : 'border:1px solid transparent'}">
                <div style="font-size:1.1rem;width:28px;text-align:center">${rankIcon}</div>
                <div style="width:32px;height:32px;border-radius:50%;
                  background:${p.isCurrentUser ? 'var(--gradient-primary)' : 'var(--gradient-secondary)'};
                  display:flex;align-items:center;justify-content:center;font-size:var(--text-xs);font-weight:700;color:white;flex-shrink:0">
                  ${p.avatar}
                </div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:var(--text-sm);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                    ${p.isCurrentUser ? `<strong>${p.name} (moi)</strong>` : p.name}
                  </div>
                  <div style="font-size:10px;color:var(--text-muted)">${p.streak}🔥 · ${p.lang || ''}</div>
                </div>
                <div style="font-family:'Outfit',sans-serif;font-weight:900;font-size:var(--text-sm);color:var(--color-accent)">
                  ${(p.xp||0).toLocaleString()}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Level Roadmap -->
        <div class="card">
          <h2 style="font-size:var(--text-base);font-weight:800;margin-bottom:var(--space-4);color:var(--color-secondary-dark)">Votre parcours</h2>
          ${[
            {name:'Débutant',xp:0,icon:'🌱'},
            {name:'Apprenti',xp:200,icon:'📗'},
            {name:'Intermédiaire',xp:800,icon:'📘'},
            {name:'Avancé',xp:2000,icon:'📙'},
            {name:'Expert',xp:5000,icon:'🏆'},
            {name:'Maître',xp:10000,icon:'💎'}
          ].map(level => {
            const reached = (user.xp||0) >= level.xp;
            const isCurrent = user.level === level.name;
            return `
            <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-3)">
              <div style="font-size:1.3rem;${!reached ? 'filter:grayscale(1);opacity:0.4' : ''}">${level.icon}</div>
              <div style="flex:1">
                <div style="font-size:var(--text-sm);font-weight:${isCurrent ? '800' : '600'};
                  color:${isCurrent ? 'var(--color-primary)' : reached ? 'var(--text-primary)' : 'var(--text-muted)'}">
                  ${level.name} ${isCurrent ? '← vous êtes ici' : ''}
                </div>
                <div style="font-size:10px;color:var(--text-muted)">${level.xp.toLocaleString()} XP requis</div>
              </div>
              ${reached ? '<span style="color:var(--color-success)">✅</span>' : '<span style="color:var(--text-muted)">○</span>'}
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  </div>
  `;
}

function completeChallenge(id, el) {
  const user = LinguaEngine.getCurrentUser();
  if (!user) return;
  if (el.classList.contains('completed')) return;

  LinguaEngine.completeChallenge(id);
  el.classList.add('completed');

  const challenge = LinguaData.dailyChallenges?.find(c => c.id === id);
  if (challenge) {
    showToast(`Défi complété ! +${challenge.xpReward} XP`, 'success');
    showXPGain(challenge.xpReward, challenge.title);
  }
}

window.renderGamification = renderGamification;
window.completeChallenge = completeChallenge;


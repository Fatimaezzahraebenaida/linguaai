/* ============================================================
   LinguaAI — AI Engine (engine.js)
   Spaced repetition, adaptive quiz, recommendations, XP system
   ============================================================ */

(function() {
  'use strict';

  /* ---- Storage Manager ----------------------------------- */
  const Storage = {
    prefix: 'linguaai_',
    get(key) {
      try { return JSON.parse(localStorage.getItem(this.prefix + key)); }
      catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(this.prefix + key, JSON.stringify(value)); }
      catch(e) { console.warn('Storage error:', e); }
    },
    remove(key) { localStorage.removeItem(this.prefix + key); },
    clear() {
      Object.keys(localStorage)
        .filter(k => k.startsWith(this.prefix))
        .forEach(k => localStorage.removeItem(k));
    }
  };

  /* ---- User Manager -------------------------------------- */
  window.LinguaEngine = {

    /* ---- Auth ------------------------------------------- */
    getCurrentUser() {
      const id = Storage.get('currentUserId');
      if (!id) return null;
      const users = Storage.get('users') || {};
      return users[id] || null;
    },

    saveCurrentUser(user) {
      const users = Storage.get('users') || {};
      users[user.id] = user;
      Storage.set('users', users);
    },

    createUser(name, email, password, interfaceLang = 'fr') {
      return {
        id: 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2,7),
        name,
        email,
        passwordHash: btoa(unescape(encodeURIComponent(password))),
        interfaceLang,
        avatar: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
        createdAt: new Date().toISOString(),
        studyingLanguages: [],
        currentLanguage: null,
        xp: 0,
        level: 'Débutant',
        streak: 0,
        lastSession: null,
        lastSessionDate: null,
        totalMinutes: 0,
        badges: [],
        completedLessons: [],
        lessonProgress: {},
        quizHistory: [],
        chatHistory: [],
        conversationCount: 0,
        dailyChallenges: { date: '', challenges: [], completed: [] },
        weeklyGoal: { target: 5, completed: 0, weekStart: null },
        languageLevels: {},
        settings: { notifications: true, sound: true, dailyGoalMinutes: 15, theme: 'dark' }
      };
    },

    login(email, password) {
      const users = Storage.get('users') || {};
      const passwordHash = btoa(unescape(encodeURIComponent(password)));
      const user = Object.values(users).find(u => u.email === email && u.passwordHash === passwordHash);
      if (user) {
        Storage.set('currentUserId', user.id);
        this.updateStreak(user);
        return user;
      }
      return null;
    },

    register(name, email, password, interfaceLang) {
      const users = Storage.get('users') || {};
      if (Object.values(users).find(u => u.email === email)) {
        return { error: 'Cet email est déjà utilisé.' };
      }
      const user = this.createUser(name, email, password, interfaceLang);
      users[user.id] = user;
      Storage.set('users', users);
      Storage.set('currentUserId', user.id);
      return user;
    },

    logout() {
      Storage.set('currentUserId', null);
    },

    updateUser(updates) {
      const user = this.getCurrentUser();
      if (!user) return null;
      const updated = Object.assign(user, updates);
      this.saveCurrentUser(updated);
      return updated;
    },

    setLanguagePlacement(lang, level) {
      const user = this.getCurrentUser();
      if (!user) return;
      if (!user.studyingLanguages.includes(lang)) {
        user.studyingLanguages.push(lang);
      }
      user.currentLanguage = lang;
      user.languageLevels = user.languageLevels || {};
      user.languageLevels[lang] = level;
      this.saveCurrentUser(user);
      return user;
    },

    /* ---- Streak & Session -------------------------------- */
    recordActiveDay(user) {
      if (!user) return 0;
      const dayKey = new Date().toISOString().slice(0, 10);
      user.activeDaysDates = Array.isArray(user.activeDaysDates) ? user.activeDaysDates : [];
      if (!user.activeDaysDates.includes(dayKey)) {
        user.activeDaysDates.push(dayKey);
      }
      return user.activeDaysDates.length;
    },

    updateStreak(user) {
      if (!user) return;
      this.recordActiveDay(user);
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      if (user.lastSessionDate === today) {
        this.saveCurrentUser(user);
        return user.streak; // already counted today
      }

      if (user.lastSessionDate === yesterday) {
        user.streak = (user.streak || 0) + 1;
      } else if (user.lastSessionDate && user.lastSessionDate !== today) {
        user.streak = 1; // streak broken, restart
      } else {
        user.streak = (user.streak || 0) + 1; // first session
      }

      user.lastSessionDate = today;
      user.lastSession = new Date().toISOString();
      this.saveCurrentUser(user);

      // Check for time-based badges
      const hour = new Date().getHours();
      const badges = [];
      if (hour < 8) badges.push('early_bird');
      if (hour >= 22) badges.push('night_owl');
      badges.forEach(b => this._awardBadge(user, b));

      return user.streak;
    },

    recordSessionTime(minutes) {
      const user = this.getCurrentUser();
      if (!user) return;
      user.totalMinutes = (user.totalMinutes || 0) + minutes;
      this.saveCurrentUser(user);

      // Marathon badge (60 min in a day)
      const today = new Date().toDateString();
      const dailyMinutes = Storage.get('dailyMinutes_' + today) || 0;
      const newTotal = dailyMinutes + minutes;
      Storage.set('dailyMinutes_' + today, newTotal);
      if (newTotal >= 60) this._awardBadge(user, 'marathon');
    },

    /* ---- XP & Level System ------------------------------ */
    addXP(amount, reason = '') {
      const user = this.getCurrentUser();
      if (!user) return null;
      user.xp = (user.xp || 0) + amount;
      const newLevel = this.calculateLevel(user.xp);
      const levelUp = newLevel !== user.level;
      user.level = newLevel;
      this.saveCurrentUser(user);
      return { newXP: user.xp, newLevel: user.level, gained: amount, reason, levelUp };
    },

    calculateLevel(xp) {
      if (xp >= 10000) return 'Maître';
      if (xp >= 5000)  return 'Expert';
      if (xp >= 2000)  return 'Avancé';
      if (xp >= 800)   return 'Intermédiaire';
      if (xp >= 200)   return 'Apprenti';
      return 'Débutant';
    },

    getXPProgress(xp) {
      const thresholds = [200, 800, 2000, 5000, 10000];
      const nextThreshold = thresholds.find(t => t > xp) || 10000;
      const prevThreshold = thresholds[thresholds.indexOf(nextThreshold) - 1] || 0;
      const current = xp - prevThreshold;
      const needed = nextThreshold - prevThreshold;
      return {
        current,
        needed,
        percentage: Math.min(100, Math.round((current / needed) * 100)),
        nextLevel: this.calculateLevel(nextThreshold),
        nextThreshold
      };
    },

    /* ---- Spaced Repetition (SM-2 simplified) ------------- */
    getVocabState(userId) {
      const uid = userId || this.getCurrentUser()?.id;
      return Storage.get('vocab_' + uid) || {};
    },

    updateWordReview(wordId, quality) {
      // quality: 0 = wrong, 1 = hesitated, 2 = correct
      const user = this.getCurrentUser();
      if (!user) return;
      const state = this.getVocabState(user.id);
      const word = state[wordId] || {
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        correct: 0,
        wrong: 0,
        nextReview: new Date().toISOString()
      };

      // SM-2 algorithm
      if (quality >= 1) {
        if (word.repetitions === 0)      word.interval = 1;
        else if (word.repetitions === 1) word.interval = 6;
        else word.interval = Math.round(word.interval * word.easeFactor);
        word.repetitions++;
        word.correct = (word.correct || 0) + 1;
      } else {
        word.repetitions = 0;
        word.interval = 1;
        word.wrong = (word.wrong || 0) + 1;
      }

      // Update ease factor
      const q = quality === 2 ? 5 : quality === 1 ? 3 : 0;
      word.easeFactor = Math.max(1.3,
        word.easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)
      );

      // Set next review date
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + word.interval);
      word.nextReview = nextDate.toISOString();
      word.lastReviewed = new Date().toISOString();
      word.lastQuality = quality;

      state[wordId] = word;
      Storage.set('vocab_' + user.id, state);

      // Check vocabulary badges
      const learned = Object.values(state).filter(w => w.repetitions >= 2).length;
      if (learned >= 10)  this._awardBadge(user, 'words_10');
      if (learned >= 50)  this._awardBadge(user, 'words_50');
      if (learned >= 100) this._awardBadge(user, 'words_100');
      if (learned >= 500) this._awardBadge(user, 'words_500');

      return word;
    },

    getDueWords(lang, limit = 20) {
      const user = this.getCurrentUser();
      if (!user) return [];
      const state = this.getVocabState(user.id);
      const vocab = (window.LinguaData?.vocabulary?.[lang]) || [];
      const now = new Date();

      return vocab
        .filter(w => {
          const ws = state[w.id];
          if (!ws) return true; // new word, never reviewed
          return new Date(ws.nextReview) <= now;
        })
        .slice(0, limit);
    },

    getWordStats(lang) {
      const user = this.getCurrentUser();
      if (!user) return { total: 0, learned: 0, reviewing: 0, new: 0 };
      const state = this.getVocabState(user.id);
      const vocab = (window.LinguaData?.vocabulary?.[lang]) || [];

      const learned   = vocab.filter(w => (state[w.id]?.repetitions || 0) >= 3).length;
      const reviewing = vocab.filter(w => (state[w.id]?.repetitions || 0) >= 1 && (state[w.id]?.repetitions || 0) < 3).length;
      const newWords  = vocab.length - learned - reviewing;

      return { total: vocab.length, learned, reviewing, new: Math.max(0, newWords) };
    },

    /* ---- Adaptive Quiz Engine ---------------------------- */
    selectNextQuestion(lang, answeredIds, currentDifficulty) {
      const questions = (window.LinguaData?.quizQuestions?.[lang]) || [];
      const available = questions.filter(q => !answeredIds.includes(q.id));
      if (!available.length) return null;

      const levelMap = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
      const target = currentDifficulty;

      // Sort by proximity to target difficulty
      return available.sort((a, b) =>
        Math.abs(levelMap[a.level] - target) - Math.abs(levelMap[b.level] - target)
      )[0];
    },

    updateDifficulty(currentDifficulty, wasCorrect) {
      if (wasCorrect) return Math.min(5, currentDifficulty + 0.3);
      return Math.max(1, currentDifficulty - 0.4);
    },

    scoreQuiz(questions, answers) {
      const results = questions.map((q, i) => ({
        ...q,
        userAnswer: answers[i],
        correct: answers[i] === q.correct
      }));

      const correctCount = results.filter(r => r.correct).length;
      const mistakes = results.filter(r => !r.correct);

      // Skill breakdown
      const bySkill = {};
      const byLevel = {};
      results.forEach(r => {
        const sk = r.skill || 'grammar';
        const lv = r.level || 'A1';
        if (!bySkill[sk]) bySkill[sk] = { correct: 0, total: 0 };
        if (!byLevel[lv]) byLevel[lv] = { correct: 0, total: 0 };
        bySkill[sk].total++;
        byLevel[lv].total++;
        if (r.correct) { bySkill[sk].correct++; byLevel[lv].correct++; }
      });

      return {
        score: correctCount,
        total: questions.length,
        percentage: Math.round((correctCount / questions.length) * 100),
        mistakes,
        bySkill,
        byLevel,
        results
      };
    },

    saveQuizResult(lang, result, quizType = 'practice') {
      const user = this.getCurrentUser();
      if (!user) return;
      const historyEntry = {
        id: 'quiz_' + Date.now(),
        date: Date.now(),
        lang,
        type: quizType,
        score: result.score,
        total: result.total,
        percentage: result.percentage,
        bySkill: result.bySkill,
        byLevel: result.byLevel,
        mistakes: result.mistakes?.map(m => ({ id: m.id, skill: m.skill, level: m.level })) || []
      };
      user.quizHistory = user.quizHistory || [];
      user.quizHistory.push(historyEntry);
      this.recordActiveDay(user);
      this.saveCurrentUser(user);

      // Award XP
      const xpGained = Math.round(10 + result.percentage * 0.5);
      this.addXP(xpGained, 'Quiz complété');

      // Check badges
      if (result.percentage === 100) this._awardBadge(user, 'quiz_perfect');
      const totalQuizzes = user.quizHistory.length;
      if (totalQuizzes >= 1) this._awardBadge(user, 'first_quiz');
      if (totalQuizzes >= 5) this._awardBadge(user, 'quiz_5');

      if (typeof this.evaluateCertificate === 'function') {
        this.evaluateCertificate(lang);
      }

      return historyEntry;
    },

    /* ---- Placement Test ---------------------------------- */
    runPlacementTest(lang, answers, askedQuestions) {
      const questions = (askedQuestions && askedQuestions.length)
        ? askedQuestions
        : (window.LinguaData?.placementTests?.[lang] || window.LinguaData?.placementTests?.en || []);
      let score = 0;
      answers.forEach((ans, i) => {
        if (questions[i] && ans === questions[i].correct) {
          score += questions[i].difficulty;
        }
      });
      const maxScore = questions.reduce((s, q) => s + q.difficulty, 0);
      const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;

      let level = 'A1';
      if      (pct >= 80) level = 'B2';
      else if (pct >= 65) level = 'B1';
      else if (pct >= 45) level = 'A2';

      return { level, score, maxScore, percentage: Math.round(pct) };
    },

    /* ---- Recommendation Engine --------------------------- */
    getRecommendations(lang) {
      const user = this.getCurrentUser();
      if (!user) return [];

      const recommendations = [];
      const history = (user.quizHistory || []).filter(q => q.lang === lang);
      const dueWords = this.getDueWords(lang).length;

      // Vocabulary due
      if (dueWords > 0) {
        const _t = window.t || (k => k);
        recommendations.push({
          type: 'vocabulary',
          icon: '🃏',
          title: _t('dashboard.rec_due_title'),
          reason: `${dueWords} ${_t('dashboard.rec_due_reason')}`,
          priority: 'high',
          action: `#vocabulary/lang=${lang}`
        });
      }

      // Weak skills from recent quizzes
      if (history.length >= 3) {
        const recentHistory = history.slice(-5);
        const skillTotals = {};
        recentHistory.forEach(h => {
          if (h.bySkill) {
            Object.entries(h.bySkill).forEach(([skill, data]) => {
              if (!skillTotals[skill]) skillTotals[skill] = { correct: 0, total: 0 };
              skillTotals[skill].correct += data.correct;
              skillTotals[skill].total += data.total;
            });
          }
        });
        const weakSkills = Object.entries(skillTotals)
          .filter(([, d]) => d.total > 0 && d.correct / d.total < 0.6)
          .map(([skill]) => skill);
        if (weakSkills.length > 0) {
          const _t = window.t || (k => k);
          recommendations.push({
            type: 'quiz',
            icon: '✏️',
            title: _t('dashboard.rec_weak_title'),
            reason: `${_t('dashboard.rec_weak_reason')} ${weakSkills[0]}`,
            priority: 'high',
            action: `#quiz/lang=${lang}`
          });
        }
      }

      // Next lesson
      const completedIds = (user.completedLessons || []).filter(l => l.lang === lang).map(l => l.id);
      const curriculum = (window.LinguaData?.curriculum?.[lang]) || [];
      const nextLesson = curriculum.find(l => !completedIds.includes(l.id));
      if (nextLesson) {
        const _t = window.t || (k => k);
        recommendations.push({
          type: 'lesson',
          icon: '📚',
          title: _t('dashboard.rec_next_title'),
          reason: nextLesson.title,
          priority: 'medium',
          action: `#lesson/id=${nextLesson.id}/lang=${lang}`
        });
      }

      // AI Teacher
      if ((user.conversationCount || 0) < 5) {
        const _t = window.t || (k => k);
        recommendations.push({
          type: 'chat',
          icon: '🤖',
          title: _t('dashboard.ai_teacher'),
          reason: _t('dashboard.rec_chat_reason'),
          priority: 'low',
          action: '#chat'
        });
      }

      return recommendations.slice(0, 4);
    },

    detectStagnation(lang) {
      const user = this.getCurrentUser();
      if (!user) return null;

      const history = (user.quizHistory || [])
        .filter(q => q.lang === lang && q.date > Date.now() - 7 * 24 * 60 * 60 * 1000);

      if (history.length < 3) return null;

      const avg = history.reduce((s, h) => s + h.percentage, 0) / history.length;
      const trend = history.length >= 3
        ? history[history.length - 1].percentage - history[history.length - 3].percentage
        : 0;

      if (avg < 55) return { risk: 'high', message: 'Vos scores restent faibles. Essayez de revoir les bases.', color: 'danger' };
      if (avg < 70 && trend < 0) return { risk: 'medium', message: 'Quelques difficultés détectées. Continuez, vous y êtes !', color: 'warning' };
      return null;
    },

    getDropoutRisk() {
      const user = this.getCurrentUser();
      if (!user || !user.lastSessionDate) return null;

      const lastDate = new Date(user.lastSessionDate);
      const daysSince = Math.floor((Date.now() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysSince >= 14) return { risk: 'high', message: "⚠️ Vous n'avez pas étudié depuis 2 semaines ! Reprenez maintenant.", color: 'danger' };
      if (daysSince >= 7)  return { risk: 'high', message: "🔥 Votre série de jours est en danger ! Étudiez aujourd'hui.", color: 'warning' };
      if (daysSince >= 3)  return { risk: 'medium', message: "💪 Reprenez votre rythme d'apprentissage.", color: 'warning' };
      return null;
    },

    /* ---- Lessons ---------------------------------------- */
    completeLesson(lessonId, lang) {
      const user = this.getCurrentUser();
      if (!user) return;

      user.completedLessons = user.completedLessons || [];
      if (!user.completedLessons.find(l => l.id === lessonId)) {
        const lesson = window.LinguaData?.curriculum?.[lang]?.find(l => l.id === lessonId);
        user.completedLessons.push({ id: lessonId, lang, completedAt: new Date().toISOString() });
        this.saveCurrentUser(user);

        const xp = lesson?.xpReward || 50;
        this.addXP(xp, `Leçon: ${lesson?.title || lessonId}`);

        // Badges
        if (user.completedLessons.length === 1) this._awardBadge(user, 'first_lesson');
        if (user.completedLessons.length >= 10) this._awardBadge(user, 'lessons_10');

        this.recordActiveDay(user);
        this.saveCurrentUser(user);
        if (typeof this.evaluateCertificate === 'function') {
          this.evaluateCertificate(lang);
        }

        // Check lesson duration for speed badge
        return { xpGained: xp };
      }
      return null;
    },

    getLessonProgress(lang) {
      const user = this.getCurrentUser();
      if (!user) return {};
      const completed = (user.completedLessons || []).filter(l => l.lang === lang).map(l => l.id);
      const curriculum = window.LinguaData?.curriculum?.[lang] || [];

      const byLevel = {};
      curriculum.forEach(lesson => {
        if (!byLevel[lesson.level]) byLevel[lesson.level] = { total: 0, completed: 0 };
        byLevel[lesson.level].total++;
        if (completed.includes(lesson.id)) byLevel[lesson.level].completed++;
      });

      return byLevel;
    },

    /* ---- Badge System ------------------------------------ */
    _awardBadge(user, badgeId) {
      if (!user) user = this.getCurrentUser();
      if (!user) return false;
      if ((user.badges || []).includes(badgeId)) return false;

      user.badges = user.badges || [];
      user.badges.push(badgeId);
      this.saveCurrentUser(user);

      const badge = window.LinguaData?.badges?.find(b => b.id === badgeId);
      if (badge) {
        this.addXP(badge.xp, `Badge: ${badge.name}`);
        // Store newly earned badge for display
        const newBadges = Storage.get('newBadges') || [];
        newBadges.push(badge);
        Storage.set('newBadges', newBadges);
      }
      return true;
    },

    checkAndAwardBadges() {
      const user = this.getCurrentUser();
      if (!user) return [];

      if (user.streak >= 3)  this._awardBadge(user, 'streak_3');
      if (user.streak >= 7)  this._awardBadge(user, 'streak_7');
      if (user.streak >= 30) this._awardBadge(user, 'streak_30');
      if ((user.studyingLanguages || []).length >= 3) this._awardBadge(user, 'polyglot');

      const newBadges = Storage.get('newBadges') || [];
      Storage.set('newBadges', []);
      return newBadges;
    },

    getNewBadges() {
      const badges = Storage.get('newBadges') || [];
      Storage.set('newBadges', []);
      return badges;
    },

    /* ---- Daily Challenges -------------------------------- */
    _localizeChallenge(ch) {
      if (!ch) return ch;
      const lang = window.currentLang || 'fr';
      if (lang === 'fr') return ch;
      const map = {
        en: {
          ch_vocab10: { title: 'Flashcards', description: 'Review 10 vocabulary words' },
          ch_quiz: { title: 'Express Quiz', description: 'Pass a quiz with 80%+' },
          ch_chat: { title: 'Conversation', description: '5 exchanges with the AI Teacher' },
          ch_lesson: { title: 'Lesson of the Day', description: 'Complete a lesson' },
          ch_voice: { title: 'Pronunciation', description: 'Practice 5 sentences aloud' },
          ch_streak: { title: 'Consistency', description: 'Study for 15 minutes' }
        },
        es: {
          ch_vocab10: { title: 'Tarjetas', description: 'Repasar 10 palabras de vocabulario' },
          ch_quiz: { title: 'Quiz Exprés', description: 'Aprobar un quiz con 80%+' },
          ch_chat: { title: 'Conversación', description: '5 intercambios con el Profesor IA' },
          ch_lesson: { title: 'Lección del Día', description: 'Completar una lección' },
          ch_voice: { title: 'Pronunciación', description: 'Practicar 5 frases en voz alta' },
          ch_streak: { title: 'Constancia', description: 'Estudiar durante 15 minutos' }
        }
      };
      const tr = map[lang]?.[ch.id];
      return tr ? { ...ch, title: tr.title, description: tr.description } : ch;
    },

    getDailyChallenges() {
      const user = this.getCurrentUser();
      if (!user) return [];

      const today = new Date().toDateString();
      if (user.dailyChallenges?.date === today && user.dailyChallenges.challenges.length > 0) {
        return user.dailyChallenges.challenges.map(id => this._localizeChallenge({
          ...window.LinguaData.dailyChallenges.find(c => c.id === id),
          completed: (user.dailyChallenges.completed || []).includes(id)
        }));
      }

      // Generate 3 new challenges
      const pool = [...(window.LinguaData?.dailyChallenges || [])];
      const selected = [];
      while (selected.length < 3 && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        selected.push(pool.splice(idx, 1)[0].id);
      }

      user.dailyChallenges = { date: today, challenges: selected, completed: [] };
      this.saveCurrentUser(user);

      return selected.map(id => this._localizeChallenge({
        ...window.LinguaData.dailyChallenges.find(c => c.id === id),
        completed: false
      }));
    },

    completeChallenge(challengeId) {
      const user = this.getCurrentUser();
      if (!user || !user.dailyChallenges) return;
      if ((user.dailyChallenges.completed || []).includes(challengeId)) return;

      user.dailyChallenges.completed = user.dailyChallenges.completed || [];
      user.dailyChallenges.completed.push(challengeId);

      const challenge = window.LinguaData?.dailyChallenges?.find(c => c.id === challengeId);
      if (challenge) this.addXP(challenge.xpReward, challenge.title);

      this.saveCurrentUser(user);
    },

    /* ---- Analytics -------------------------------------- */
    getAnalytics(lang) {
      const user = this.getCurrentUser();
      if (!user) return this._emptyAnalytics();

      const history = (user.quizHistory || []).filter(q => !lang || q.lang === lang);
      const last30 = history.filter(h => h.date > Date.now() - 30 * 24 * 60 * 60 * 1000);

      // Heatmap: last 52 weeks (364 days)
      const heatmap = {};
      for (let i = 363; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const key = d.toISOString().split('T')[0];
        heatmap[key] = 0;
      }
      history.forEach(h => {
        const key = new Date(h.date).toISOString().split('T')[0];
        if (heatmap.hasOwnProperty(key)) heatmap[key]++;
      });

      // Skills (radar chart data)
      const skills = { grammar: 65, vocabulary: 70, reading: 60, listening: 50, speaking: 45, writing: 55 };
      last30.forEach(h => {
        if (h.bySkill) {
          Object.entries(h.bySkill).forEach(([skill, data]) => {
            if (skills.hasOwnProperty(skill) && data.total > 0) {
              skills[skill] = Math.round((skills[skill] + (data.correct / data.total) * 100) / 2);
            }
          });
        }
      });

      // Recent scores (last 14 quizzes)
      const recentScores = last30.slice(-14).map(h => ({
        date: new Date(h.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
        score: h.percentage
      }));

      // Weekly activity
      const weeklyActivity = [0, 0, 0, 0, 0, 0, 0];
      history.forEach(h => {
        const day = new Date(h.date).getDay();
        weeklyActivity[day]++;
      });

      return {
        totalQuizzes: history.length,
        avgScore: history.length ? Math.round(history.reduce((s, h) => s + h.percentage, 0) / history.length) : 0,
        bestScore: history.length ? Math.max(...history.map(h => h.percentage)) : 0,
        heatmap,
        skills,
        recentScores,
        weeklyActivity,
        totalWords: this.getWordStats(lang || user.currentLanguage)
      };
    },

    _emptyAnalytics() {
      return {
        totalQuizzes: 0, avgScore: 0, bestScore: 0,
        heatmap: {}, skills: { grammar: 0, vocabulary: 0, reading: 0, listening: 0, speaking: 0, writing: 0 },
        recentScores: [], weeklyActivity: [0,0,0,0,0,0,0],
        totalWords: { total: 0, learned: 0, reviewing: 0, new: 0 }
      };
    },

    /* ---- AI Teacher (delegates to LinguaTutor) ------------ */
    generateAIResponse(message, lang, context = {}) {
      if (window.LinguaTutor && typeof window.LinguaTutor.respond === 'function') {
        return window.LinguaTutor.respond(message, lang, context);
      }
      return {
        type: 'default',
        text: 'Le professeur IA est en cours de chargement...',
        suggestions: []
      };
    },

    async generateAIResponseAsync(message, lang, context = {}) {
      if (window.LinguaTutor && typeof window.LinguaTutor.respondAsync === 'function') {
        return await window.LinguaTutor.respondAsync(message, lang, context);
      }
      return this.generateAIResponse(message, lang, context);
    },

    _correctSentence(sentence, lang) {
      // Simple rule-based correction for English
      const corrections = [];
      let corrected = sentence;

      // Common mistakes
      const rules = [
        { pattern: /\bi goed\b/gi, fix: 'I went', explanation: '"go" est irrégulier → went' },
        { pattern: /\bi seen\b/gi, fix: 'I saw', explanation: '"see" au passé simple → saw' },
        { pattern: /\bhe have\b/gi, fix: 'he has', explanation: 'He/She/It → has (not have)' },
        { pattern: /\bshe are\b/gi, fix: 'she is', explanation: 'She → is (not are)' },
        { pattern: /\bi are\b/gi, fix: 'I am', explanation: 'I → am (not are)' },
        { pattern: /\bi is\b/gi, fix: 'I am', explanation: 'I → am (not is)' },
        { pattern: /\b(\w+)s is\b/gi, fix: (m) => m.replace(' is', ' are'), explanation: 'Plural nouns → are' }
      ];

      rules.forEach(rule => {
        if (rule.pattern.test(sentence)) {
          corrected = corrected.replace(rule.pattern, typeof rule.fix === 'function' ? rule.fix : rule.fix);
          corrections.push(`→ ${rule.explanation}`);
        }
      });

      if (corrections.length === 0) {
        return {
          type: 'correction',
          text: `✅ **Votre phrase est correcte !**\n\n"${sentence}"\n\nBravo ! Continuez comme ça. 🎉`,
          suggestions: ['Autre phrase à corriger', 'Quiz de grammaire']
        };
      }

      return {
        type: 'correction',
        text: `✏️ **Correction :**\n\n❌ "${sentence}"\n✅ "${corrected}"\n\n📝 **Explication :**\n${corrections.join('\n')}`,
        suggestions: ['Autre phrase', 'Expliquer la règle', 'Quiz']
      };
    },

    saveChatMessage(role, content) {
      const user = this.getCurrentUser();
      if (!user) return;
      user.chatHistory = user.chatHistory || [];
      user.chatHistory.push({ role, content, timestamp: Date.now() });
      // Keep last 100 messages
      if (user.chatHistory.length > 100) user.chatHistory = user.chatHistory.slice(-100);

      if (role === 'user') {
        user.conversationCount = (user.conversationCount || 0) + 1;
        if (user.conversationCount >= 10) this._awardBadge(user, 'conversation_10');
      }
      this.saveCurrentUser(user);
    },

    /* ---- Adaptive Learning & Student Modeling ------------- */
    _ensureLearningProfile(user, lang) {
      user.learningProfiles = user.learningProfiles || {};
      if (!user.learningProfiles[lang]) {
        user.learningProfiles[lang] = {
          weakConcepts: [],
          masteredConcepts: [],
          repeatedMistakes: {},
          conceptStreak: {},
          exerciseScores: [],
          roleplayReports: [],
          lastUpdated: new Date().toISOString()
        };
      }
      return user.learningProfiles[lang];
    },

    getLearningProfile(lang) {
      const user = this.getCurrentUser();
      if (!user) return null;
      const l = lang || user.currentLanguage || 'en';
      const p = this._ensureLearningProfile(user, l);
      const scores = p.exerciseScores || [];
      const totalExercises = scores.length;
      const avgScore = totalExercises > 0
        ? Math.round(scores.reduce((sum, s) => sum + (s.score || 0), 0) / totalExercises)
        : 0;
      const grammarScores = scores.filter(s => s.concept && s.concept !== 'vocabulary');
      const grammarProgress = grammarScores.length > 0
        ? Math.round(grammarScores.reduce((sum, s) => sum + (s.score || 0), 0) / grammarScores.length)
        : Math.min(100, (p.masteredConcepts?.length || 0) * 15);

      const mistakesList = Object.entries(p.repeatedMistakes || {})
        .sort((a, b) => b[1] - a[1])
        .map(([concept, count]) => ({ concept, count }));

      const currentLevel = user.languageLevels?.[l] || 'A1';
      const levelsOrder = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      const idx = levelsOrder.indexOf(currentLevel);
      const canAdvance = idx >= 0 && idx < levelsOrder.length - 1 && totalExercises >= 5 && avgScore >= 85;

      const recommendedNext = (p.weakConcepts && p.weakConcepts.length > 0)
        ? `Pratiquer : ${p.weakConcepts[0]}`
        : totalExercises < 3
          ? 'Faire une série d\'exercices adaptatifs'
          : 'Essayer un scénario Roleplay ou une lecture';

      return {
        lang: l,
        weakConcepts: p.weakConcepts || [],
        masteredConcepts: p.masteredConcepts || [],
        repeatedMistakes: mistakesList.map(m => `${m.concept} (${m.count}x)`),
        repeatedMistakesRaw: mistakesList,
        totalExercises,
        avgScore,
        grammarProgress,
        roleplayCount: (p.roleplayReports || []).length,
        recommendedNext,
        levelReassessmentRecommended: canAdvance,
        suggestedLevel: canAdvance ? levelsOrder[idx + 1] : null
      };
    },

    recordTutorMistakes(lang, errorTags) {
      const user = this.getCurrentUser();
      if (!user || !Array.isArray(errorTags) || errorTags.length === 0) return;
      const l = lang || user.currentLanguage || 'en';
      const p = this._ensureLearningProfile(user, l);
      errorTags.forEach(tag => {
        const clean = String(tag || '').trim();
        if (!clean) return;
        p.repeatedMistakes[clean] = (p.repeatedMistakes[clean] || 0) + 1;
        if (!p.weakConcepts.includes(clean)) {
          p.weakConcepts.unshift(clean);
          p.weakConcepts = p.weakConcepts.slice(0, 12);
        }
        p.conceptStreak[clean] = 0;
      });
      p.lastUpdated = new Date().toISOString();
      this.saveCurrentUser(user);
    },

    recordTutorExercise(lang, concept, score, isCorrect) {
      const user = this.getCurrentUser();
      if (!user) return null;
      const l = lang || user.currentLanguage || 'en';
      const p = this._ensureLearningProfile(user, l);
      const c = String(concept || 'general').trim();

      p.exerciseScores.push({ concept: c, score: Number(score) || 0, correct: !!isCorrect, date: new Date().toISOString() });
      if (p.exerciseScores.length > 100) p.exerciseScores = p.exerciseScores.slice(-100);

      if (isCorrect) {
        p.conceptStreak[c] = (p.conceptStreak[c] || 0) + 1;
        if (p.conceptStreak[c] >= 2) {
          p.weakConcepts = p.weakConcepts.filter(w => w !== c);
          if (!p.masteredConcepts.includes(c)) p.masteredConcepts.push(c);
        }
      } else {
        p.conceptStreak[c] = 0;
        p.repeatedMistakes[c] = (p.repeatedMistakes[c] || 0) + 1;
        if (!p.weakConcepts.includes(c)) p.weakConcepts.unshift(c);
      }
      p.lastUpdated = new Date().toISOString();
      this.saveCurrentUser(user);
      return this.getLearningProfile(l);
    },

    recordRoleplayReport(lang, report) {
      const user = this.getCurrentUser();
      if (!user || !report) return;
      const l = lang || user.currentLanguage || 'en';
      const p = this._ensureLearningProfile(user, l);
      p.roleplayReports.push({ ...report, date: new Date().toISOString() });
      if (p.roleplayReports.length > 30) p.roleplayReports = p.roleplayReports.slice(-30);
      this.saveCurrentUser(user);
    },

    getSavedVocabulary(lang) {
      const user = this.getCurrentUser();
      if (!user) return [];
      const list = Array.isArray(user.personalVocabulary) ? user.personalVocabulary : [];
      return lang ? list.filter(v => v.lang === lang) : list;
    },

    savePersonalVocabulary(entry) {
      const user = this.getCurrentUser();
      if (!user || !entry?.word) return null;
      user.personalVocabulary = Array.isArray(user.personalVocabulary) ? user.personalVocabulary : [];
      const item = {
        id: entry.id || ('pv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
        word: String(entry.word).trim(),
        definition: String(entry.definition || '').trim(),
        example: String(entry.example || '').trim(),
        translation: String(entry.translation || '').trim(),
        lang: entry.lang || user.currentLanguage || 'en',
        dateAdded: new Date().toISOString()
      };
      const existsIdx = user.personalVocabulary.findIndex(
        v => v.word.toLowerCase() === item.word.toLowerCase() && v.lang === item.lang
      );
      if (existsIdx >= 0) user.personalVocabulary[existsIdx] = item;
      else user.personalVocabulary.unshift(item);
      this.saveCurrentUser(user);
      return item;
    },

    removePersonalVocabulary(id) {
      const user = this.getCurrentUser();
      if (!user || !Array.isArray(user.personalVocabulary)) return;
      user.personalVocabulary = user.personalVocabulary.filter(v => v.id !== id);
      this.saveCurrentUser(user);
    },

    /* ---- Voice / Speech --------------------------------- */
    getVoiceSettings(lang) {
      const langMap = {
        en: 'en-US', es: 'es-ES', fr: 'fr-FR',
        de: 'de-DE', it: 'it-IT', pt: 'pt-PT',
        ja: 'ja-JP', ar: 'ar-SA', zh: 'zh-CN'
      };
      return { lang: langMap[lang] || 'en-US' };
    },

      // Levenshtein distance for pronunciation scoring
    levenshtein(a, b) {
      const m = a.length, n = b.length;
      const dp = Array.from({ length: m + 1 }, (_, i) =>
        Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
      );
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          dp[i][j] = a[i-1] === b[j-1]
            ? dp[i-1][j-1]
            : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
        }
      }
      return dp[m][n];
    },

    scoreVoice(spoken, target) {
      const a = spoken.toLowerCase().trim();
      const b = target.toLowerCase().trim();
      const dist = this.levenshtein(a, b);
      const maxLen = Math.max(a.length, b.length);
      const similarity = maxLen > 0 ? Math.round((1 - dist / maxLen) * 100) : 100;
      return {
        similarity,
        perfect: similarity >= 85,
        good: similarity >= 70,
        feedback: similarity >= 85 ? '🎉 Parfait !'
          : similarity >= 70 ? '👍 Très bien !'
          : similarity >= 50 ? '😊 Pas mal, réessayez !'
          : '🔄 Réessayez encore une fois.'
      };
    },

    /* ---- Certification System ---------------------------- */
    computeAchievedLevel(user, lang) {
      const order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      const placementLevel = (user.languageLevels && user.languageLevels[lang]) || 'A1';
      let bestIdx = Math.max(0, order.indexOf(placementLevel));

      const curriculum = window.LinguaData?.curriculum?.[lang] || [];
      const completedIds = new Set((user.completedLessons || []).filter(l => l.lang === lang).map(l => l.id));
      const quizHist = (user.quizHistory || []).filter(q => q.lang === lang);

      // Check highest level where lessons are completed or tests scored >= 70%
      order.forEach((lv, idx) => {
        const lvLessons = curriculum.filter(l => l.level === lv);
        const lvLessonsDone = lvLessons.length > 0 && lvLessons.every(l => completedIds.has(l.id));

        let lvQuizPassed = false;
        let lvCorrect = 0, lvTotal = 0;
        quizHist.forEach(q => {
          const stat = q.byLevel && q.byLevel[lv];
          if (stat && stat.total > 0) {
            lvCorrect += stat.correct || 0;
            lvTotal += stat.total || 0;
          }
        });
        if (lvTotal > 0 && (lvCorrect / lvTotal) * 100 >= 70) {
          lvQuizPassed = true;
        }

        if ((lvLessonsDone || lvQuizPassed) && idx > bestIdx) {
          bestIdx = idx;
        }
      });

      return order[bestIdx] || 'A1';
    },

    /* Levels really reached in a language: every lesson of the level is done, or at
       least 70% on 5+ quiz questions of that level. The placement test alone is not enough. */
    getReachedLevels(user, lang) {
      const curriculum = window.LinguaData?.curriculum?.[lang] || [];
      const completedIds = new Set((user.completedLessons || []).filter(l => l.lang === lang).map(l => l.id));
      const quizHist = (user.quizHistory || []).filter(q => q.lang === lang);

      return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => {
        const lessons = curriculum.filter(l => l.level === level);
        const lessonsCompleted = lessons.filter(l => completedIds.has(l.id)).length;
        const stats = quizHist.map(q => q.byLevel?.[level]).filter(Boolean);
        const questions = stats.reduce((s, x) => s + (x.total || 0), 0);
        const correct = stats.reduce((s, x) => s + (x.correct || 0), 0);
        const finalScore = questions ? Math.round((correct / questions) * 1000) / 10 : 0;
        const lessonsDone = lessons.length > 0 && lessonsCompleted === lessons.length;
        return {
          level,
          reached: lessonsDone || (questions >= 5 && finalScore >= 70),
          lessonsCompleted,
          totalLessons: lessons.length,
          exercisesCompleted: questions,
          finalScore,
          progressPercent: lessons.length ? Math.round((lessonsCompleted / lessons.length) * 100) : 0
        };
      }).filter(l => l.reached);
    },

    getLanguageCertMetrics(lang) {
      const user = this.getCurrentUser();
      if (!user) return null;
      const curriculum = window.LinguaData?.curriculum?.[lang] || [];
      const totalLessons = curriculum.length || 1;
      const completedLessons = (user.completedLessons || []).filter(l => l.lang === lang).length;

      const quizHist = (user.quizHistory || []).filter(q => q.lang === lang);
      const exHistory = (user.exerciseHistory || []).filter(e => e.targetLang === lang);
      const exercisesCompleted = exHistory.length + quizHist.reduce((s, q) => s + (q.total || 0), 0);

      let finalScore = 0;
      if (quizHist.length > 0) {
        finalScore = quizHist.reduce((s, q) => s + (q.percentage || 0), 0) / quizHist.length;
      } else if (exHistory.length > 0) {
        finalScore = (exHistory.filter(e => e.correct).length / exHistory.length) * 100;
      }

      const progressPercent = Math.min(100, Math.round((completedLessons / totalLessons) * 100));
      const activeDays = Math.max(
        Array.isArray(user.activeDaysDates) ? user.activeDaysDates.length : 0,
        user.streak || 0,
        1
      );
      const level = this.computeAchievedLevel(user, lang);
      const parts = String(user.name || 'Étudiant').trim().split(/\s+/);
      const firstName = parts[0] || 'Étudiant';
      const lastName = parts.slice(1).join(' ') || '';

      return {
        studentId: user.id,
        firstName,
        lastName,
        language: lang,
        level,
        activeDays,
        lessonsCompleted: completedLessons,
        totalLessons,
        exercisesCompleted,
        finalScore: Math.round(finalScore * 10) / 10,
        progressPercent,
        displayLang: window.currentLang || user.interfaceLang || 'fr'
      };
    },

    async evaluateCertificate(lang) {
      const supported = ['fr', 'en', 'ar', 'es', 'it', 'pt'];
      if (!supported.includes(lang)) return null;
      const metrics = this.getLanguageCertMetrics(lang);
      if (!metrics) return null;
      // One certificate per level reached, then the existing full-course evaluation
      for (const { reached, ...levelMetrics } of this.getReachedLevels(this.getCurrentUser(), lang)) {
        await this._requestCertificate({ ...metrics, ...levelMetrics, levelReached: true });
      }
      return this._requestCertificate(metrics);
    },

    async _requestCertificate(metrics) {
      try {
        const res = await fetch('/api/certificates/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(metrics)
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data.issuedNow && data.certificate && typeof window.onCertificateIssued === 'function') {
          window.onCertificateIssued(data.certificate, data.notification);
        }
        return data;
      } catch (err) {
        console.warn('Certificate evaluation error:', err);
        return null;
      }
    }
  };

})();

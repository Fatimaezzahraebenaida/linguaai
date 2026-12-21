/* ============================================================
   LinguaAI — Intelligent Multilingual Tutor Client (tutor.js)
   Connects to the backend /api/tutor/* endpoints with automatic
   language detection (fr, en, ar, it, pt, es), conversation
   history, timeout/error handling, and zero exposed API keys.
   ============================================================ */

(function () {
  'use strict';

  const SUPPORTED_LANGS = ['fr', 'en', 'ar', 'it', 'pt', 'es'];

  const LANG_META = {
    fr: { name: 'Français',  flag: '🇫🇷' },
    en: { name: 'English',   flag: '🇬🇧' },
    ar: { name: 'العربية',   flag: '🇸🇦' },
    it: { name: 'Italiano',  flag: '🇮🇹' },
    pt: { name: 'Português', flag: '🇵🇹' },
    es: { name: 'Español',   flag: '🇪🇸' }
  };

  const ERROR_MESSAGES = {
    empty: {
      fr: '✏️ Veuillez écrire un message avant d\'envoyer.',
      en: '✏️ Please type a message before sending.',
      ar: '✏️ يرجى كتابة رسالة قبل الإرسال.',
      it: '✏️ Per favore scrivi un messaggio prima di inviare.',
      pt: '✏️ Por favor, escreva uma mensagem antes de enviar.',
      es: '✏️ Por favor, escribe un mensaje antes de enviar.'
    },
    timeout: {
      fr: '⏱️ Le professeur IA met trop de temps à répondre. Veuillez réessayer dans un instant.',
      en: '⏱️ The AI tutor took too long to respond. Please try again in a moment.',
      ar: '⏱️ استغرق المعلم الذكي وقتاً طويلاً للرد. يرجى المحاولة مرة أخرى بعد قليل.',
      it: '⏱️ Il tutor IA ha impiegato troppo tempo a rispondere. Riprova tra un attimo.',
      pt: '⏱️ O tutor de IA demorou muito para responder. Tente novamente em instantes.',
      es: '⏱️ El tutor de IA tardó demasiado en responder. Inténtalo de nuevo en un momento.'
    },
    rate_limit: {
      fr: '⏳ Le service IA gratuit est temporairement limité (1 requête / 45s). Patientez quelques secondes ou configurez GEMINI_API_KEY / OPENAI_API_KEY / GROQ_API_KEY dans `.env`.',
      en: '⏳ The free AI service is temporarily rate-limited (1 request / 45s). Please wait a few seconds or configure GEMINI_API_KEY / OPENAI_API_KEY / GROQ_API_KEY in `.env`.',
      ar: '⏳ خدمة الذكاء الاصطناعي المجانية محدودة مؤقتاً (طلب واحد كل 45 ثانية). يرجى الانتظار بضع ثوانٍ أو إضافة مفتاح API في `.env`.',
      it: '⏳ Il servizio IA gratuito è temporaneamente limitato (1 richiesta / 45s). Attendi qualche secondo o configura una chiave API in `.env`.',
      pt: '⏳ O serviço de IA gratuito está temporariamente limitado (1 requisição / 45s). Aguarde alguns segundos ou configure uma chave API em `.env`.',
      es: '⏳ El servicio de IA gratuito está temporalmente limitado (1 consulta / 45s). Espera unos segundos o configura una clave API en `.env`.'
    },
    api: {
      fr: '⚠️ Impossible de joindre le service IA pour le moment. Vérifiez votre connexion ou la configuration du serveur (.env).',
      en: '⚠️ Unable to reach the AI service right now. Please check your connection or server configuration (.env).',
      ar: '⚠️ تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً. يرجى التحقق من الاتصال أو إعدادات الخادم (.env).',
      it: '⚠️ Impossibile raggiungere il servizio IA al momento. Controlla la connessione o la configurazione del server (.env).',
      pt: '⚠️ Não foi possível conectar ao serviço de IA no momento. Verifique sua conexão ou a configuração do servidor (.env).',
      es: '⚠️ No se pudo conectar con el servicio de IA en este momento. Verifica tu conexión o la configuración del servidor (.env).'
    }
  };

  const FOLLOWUP_SUGGESTIONS = {
    fr: ['Donne-moi un autre exemple', 'Explique plus simplement', 'Fais-moi un mini exercice'],
    en: ['Give me another example', 'Explain more simply', 'Give me a quick exercise'],
    ar: ['أعطني مثالاً آخر', 'اشرح لي بطريقة أبسط', 'أعطني تمريناً سريعاً'],
    it: ['Fammi un altro esempio', 'Spiega più semplicemente', 'Fammi un piccolo esercizio'],
    pt: ['Dê-me outro exemplo', 'Explique de forma mais simples', 'Faça um pequeno exercício'],
    es: ['Dame otro ejemplo', 'Explícalo más simple', 'Hazme un pequeño ejercicio']
  };

  /* ---- Client-side Language Detection (mirrors backend) ---- */
  function detectLanguage(text, fallback = 'fr') {
    const clean = String(text || '').trim();
    if (!clean) return SUPPORTED_LANGS.includes(fallback) ? fallback : 'fr';

    const arabicMatches = clean.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g);
    if (arabicMatches && (arabicMatches.length >= 2 || arabicMatches.length / clean.length > 0.2)) {
      return 'ar';
    }

    const lower = clean.toLowerCase();
    const tokens = lower.match(/[a-zà-öø-ÿ']+/g) || [];
    const stopwords = {
      fr: new Set(['je','tu','il','elle','nous','vous','ils','elles','le','la','les','un','une','des','du','de','et','est','sont','suis','avec','pour','dans','sur','pas','ne','que','qui','comment','pourquoi','où','bonjour','merci','corrige','conjugue','explique','traduis','phrase','verbe','différence','entre']),
      en: new Set(['i','you','he','she','it','we','they','the','a','an','is','are','am','was','were','have','has','do','does','did','will','would','can','could','what','how','why','when','where','this','that','with','for','into','hello','thanks','please','correct','translate','explain','sentence','word','verb','improve','vocabulary']),
      es: new Set(['yo','tú','él','ella','nosotros','ellos','el','la','los','las','un','una','y','o','es','son','soy','estoy','está','con','para','por','en','no','que','qué','cómo','dónde','hola','gracias','corrige','conjuga','explica','traduce','frase','verbo','puedo','quiero','mejorar','vocabulario']),
      it: new Set(['io','tu','lui','lei','noi','loro','il','lo','la','i','gli','le','un','una','e','è','sono','ho','hai','ha','con','per','in','su','non','che','cosa','come','perché','dove','ciao','grazie','correggi','coniuga','spiega','traduci','frase','verbo','posso','differenza','tra']),
      pt: new Set(['eu','tu','ele','ela','nós','eles','você','o','a','os','as','um','uma','e','é','são','sou','estou','está','tenho','tem','com','para','por','em','no','na','não','que','como','porque','quando','onde','olá','obrigado','obrigada','corrige','corrija','conjugue','explique','traduza','frase','verbo'])
    };

    const scores = { fr: 0, en: 0, es: 0, it: 0, pt: 0 };
    for (const [code, set] of Object.entries(stopwords)) {
      for (const tok of tokens) {
        if (set.has(tok)) scores[code] += 2;
        if (code === 'fr' && tok.includes("'")) {
          const [prefix, rest] = tok.split("'", 2);
          if (['j','l','d','n','s','c','qu','m','t'].includes(prefix)) scores.fr += 2.5;
          if (set.has(rest)) scores.fr += 1.5;
        }
      }
    }

    if (/[ñ¿¡]/.test(lower)) scores.es += 5;
    if (/[ãõ]/.test(lower) || /\b\w+(ção|ções)\b/.test(lower)) scores.pt += 4;
    if (/[ìò]/.test(lower) || /\b\w+(zione|zioni)\b/.test(lower)) scores.it += 3;
    if (/[çœæàêîôûù]/.test(lower)) scores.fr += 2;
    if (/\b\w+(ing|would|should)\b/.test(lower)) scores.en += 1.5;

    let best = null;
    let bestScore = 0;
    for (const [code, score] of Object.entries(scores)) {
      if (score > bestScore) {
        best = code;
        bestScore = score;
      }
    }
    if (best) return best;
    return SUPPORTED_LANGS.includes(fallback) ? fallback : 'fr';
  }

  function getLocalizedError(kind, lang) {
    const table = ERROR_MESSAGES[kind] || ERROR_MESSAGES.api;
    return table[lang] || table[window.currentLang] || table.fr;
  }

  /* ---- Backend API Calls ----------------------------------- */
  async function checkHealth() {
    try {
      const res = await fetch('/api/tutor/health', { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function respondAsync(message, defaultLang, context = {}) {
    const raw = String(message || '').trim();
    const uiFallback = SUPPORTED_LANGS.includes(window.currentLang) ? window.currentLang : 'fr';
    const detectedLocal = detectLanguage(raw, uiFallback);

    if (!raw) {
      return {
        type: 'error',
        isError: true,
        detectedLang: detectedLocal,
        text: getLocalizedError('empty', detectedLocal),
        suggestions: []
      };
    }

    const user = window.LinguaEngine?.getCurrentUser?.();
    const targetLang = defaultLang || user?.currentLanguage || 'en';
    const userLevel = user?.languageLevels?.[targetLang] || 'A1';
    const scenario = context.scenario || 'free';
    const explanationLang = context.explanationLang || user?.interfaceLang || 'fr';
    const darijaMode = !!context.darijaMode;
    const mode = context.mode || 'conversation';
    const topic = context.topic || 'daily_life';
    const correctionMode = context.correctionMode || 'immediate';
    const studentProfile = window.LinguaEngine?.getLearningProfile?.(targetLang) || null;

    // Build clean conversation history from active session or user.chatHistory
    const rawHistory = Array.isArray(context.history)
      ? context.history
      : (user?.chatHistory || []);

    const history = rawHistory
      .slice(-20)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map(m => ({ role: m.role, content: m.content }));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: raw,
          targetLang,
          userLevel,
          scenario,
          explanationLang,
          darijaMode,
          mode,
          topic,
          correctionMode,
          studentProfile,
          history
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        let errKind = 'api';
        if (res.status === 504 || data.error === 'TIMEOUT') errKind = 'timeout';
        else if (res.status === 429 || data.error === 'RATE_LIMITED') errKind = 'rate_limit';
        else if (res.status === 400 && data.error === 'EMPTY_MESSAGE') errKind = 'empty';
        return {
          type: 'error',
          isError: true,
          detectedLang: detectedLocal,
          text: getLocalizedError(errKind, detectedLocal),
          suggestions: []
        };
      }

      const replyText = String(data.reply || '').trim();
      if (!replyText) {
        return {
          type: 'error',
          isError: true,
          detectedLang: detectedLocal,
          text: getLocalizedError('api', detectedLocal),
          suggestions: []
        };
      }

      if (Array.isArray(data.errorTags) && data.errorTags.length > 0 && window.LinguaEngine?.recordTutorMistakes) {
        window.LinguaEngine.recordTutorMistakes(targetLang, data.errorTags);
      }

      const replyLang = data.detectedLang || detectedLocal;
      return {
        type: 'llm',
        isError: false,
        detectedLang: replyLang,
        provider: data.provider,
        text: replyText,
        errorTags: data.errorTags || [],
        suggestions: FOLLOWUP_SUGGESTIONS[replyLang] || FOLLOWUP_SUGGESTIONS.fr
      };
    } catch (err) {
      const kind = err && err.name === 'AbortError' ? 'timeout' : 'api';
      return {
        type: 'error',
        isError: true,
        detectedLang: detectedLocal,
        text: getLocalizedError(kind, detectedLocal),
        suggestions: []
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function respond(message, defaultLang) {
    const detected = detectLanguage(message, defaultLang || window.currentLang || 'fr');
    return {
      type: 'error',
      isError: true,
      detectedLang: detected,
      text: getLocalizedError('api', detected),
      suggestions: []
    };
  }

  async function _postJson(endpoint, payload, timeoutMs = 25000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload || {})
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function initiateConversation(params) {
    return _postJson('/api/tutor/initiate', params, 15000);
  }

  function generateExercise(params) {
    return _postJson('/api/tutor/exercise', params, 25000);
  }

  function evaluateExercise(params) {
    return _postJson('/api/tutor/evaluate-exercise', params, 15000);
  }

  function generateReading(params) {
    return _postJson('/api/tutor/reading', params, 25000);
  }

  function evaluateWriting(params) {
    return _postJson('/api/tutor/writing', params, 25000);
  }

  function generateRoleplayReport(params) {
    return _postJson('/api/tutor/roleplay-report', params, 20000);
  }

  window.LinguaTutor = {
    SUPPORTED_LANGS,
    LANG_META,
    detectLanguage,
    checkHealth,
    respond,
    respondAsync,
    initiateConversation,
    generateExercise,
    evaluateExercise,
    generateReading,
    evaluateWriting,
    generateRoleplayReport
  };
})();

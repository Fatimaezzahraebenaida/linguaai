/* ============================================================
   LinguaAI — Main Application (app.js)
   SPA Router, i18n, Landing Page, Auth Pages, Global Utilities
   ============================================================ */

/* ---- i18n System ------------------------------------------ */
const i18n = {
  fr: {
    nav: { dashboard:'Tableau de bord', courses:'Cours', vocabulary:'Vocabulaire', quiz:'Quiz', teacher:'Professeur IA', progress:'Progression', certificates:'Mes certificats', admin_certs:'Admin Certificats', profile:'Profil' },
    auth: { login:'Se connecter', register:"S'inscrire", logout:'Se déconnecter', email:'Email', password:'Mot de passe', name:'Nom complet', confirmPassword:'Confirmer le mot de passe', forgotPassword:'Mot de passe oublié ?', alreadyAccount:'Déjà un compte ?', noAccount:'Pas encore de compte ?', logged_out:'Vous avez été déconnecté.' },
    landing: { hero_badge:'Propulsé par l\'IA', hero_title:'Apprenez les langues avec l\'Intelligence Artificielle', hero_subtitle:'Une expérience personnalisée, adaptative et gamifiée pour maîtriser n\'importe quelle langue à votre rythme.', cta_primary:'Commencer gratuitement', cta_secondary:'Découvrir', features_title:'Pourquoi LinguaAI ?', features_subtitle:'Tout ce dont vous avez besoin pour maîtriser une nouvelle langue', languages_title:'9 Langues Disponibles', stats_learners:'Apprenants', stats_languages:'Langues', stats_exercises:'Exercices', stats_satisfaction:'Satisfaction', levels:'niveaux',
      feat1_title:'Recommandation IA', feat1_desc:'Algorithme adaptatif qui analyse vos performances et vous propose des activités personnalisées.',
      feat2_title:'Révision Espacée', feat2_desc:'Méthode SM-2 (Leitner) pour mémoriser le vocabulaire à long terme avec un timing optimal.',
      feat3_title:'Professeur Virtuel', feat3_desc:'IA conversationnelle qui répond à vos questions, corrige vos erreurs et génère des quiz.',
      feat4_title:'Gamification', feat4_desc:'Points, badges, séries de jours et défis quotidiens pour rester motivé et progresser.',
      feat5_title:'Reconnaissance Vocale', feat5_desc:'Pratiquez la prononciation avec la Web Speech API. Scoring de similarité en temps réel.',
      feat6_title:'Analytics Avancés', feat6_desc:"Tableau de bord avec graphiques de progression, heatmap d'activité et radar de compétences.",
      how_title:'Comment ça marche ?', step_label:'ÉTAPE',
      step1_title:'Testez votre niveau', step1_desc:'Passez un test de positionnement intelligent pour évaluer vos compétences actuelles.',
      step2_title:'Parcours personnalisé', step2_desc:"L'IA crée un programme sur mesure adapté à votre niveau, vos objectifs et votre rythme.",
      step3_title:'Progressez rapidement', step3_desc:'Pratiquez chaque jour avec des leçons, quiz et conversations. Suivez vos progrès en temps réel.',
      testimonials_title:'Ce que disent nos apprenants',
      t1_name:'Marie D.', t1_role:'Ingénieure, 32 ans', t1_lang:'Anglais', t1_quote:"J'ai atteint le niveau B2 en 6 mois grâce à la révision espacée. Les défis quotidiens m'ont gardée motivée !",
      t2_name:'Carlos R.', t2_role:'Étudiant, 24 ans', t2_lang:'Français', t2_quote:'Le professeur IA est incroyable. Il corrige mes erreurs instantanément et génère des quiz sur mesure.',
      t3_name:'Yuki T.', t3_role:'Développeuse, 28 ans', t3_lang:'Allemand', t3_quote:"Le tableau de bord analytique m'aide à voir exactement mes points faibles. Je progresse plus vite qu'avec un tuteur !",
      cta_title:'Prêt à commencer votre aventure linguistique ?', cta_desc:"Rejoignez 50 000+ apprenants et maîtrisez une nouvelle langue avec l'IA.", cta_btn:"Commencer gratuitement — C'est gratuit 🎉",
      footer_desc:"Plateforme d'apprentissage des langues intelligente basée sur l'IA.",
      footer_product:'Produit', footer_legal:'Légal', footer_copyright:'© 2026 LinguaAI. Tous droits réservés. Propulsé par l\'IA.',
      footer_p1:'Fonctionnalités', footer_p2:'Langues', footer_p3:'Tarifs', footer_p4:'FAQ',
      footer_l1:'Confidentialité', footer_l2:'CGU', footer_l3:'Cookies', footer_l4:'Contact'
    },
    dashboard: { welcome:'Bon retour', current_level:'Niveau actuel', daily_goal:'Objectif quotidien', streak:'Série de jours', xp_today:'XP aujourd\'hui', recommendations:'Recommandations', challenges:'Défis du jour', recent_activity:'Activité récente', continue_learning:'Continuer l\'apprentissage',
      lessons_done:'Leçons complétées', words_learned:'Mots appris', total_time:'Temps total', quizzes_done:'Quiz complétés',
      see_all:'Voir tout →', all_lessons_done:'Toutes les leçons complétées !', practice:'Pratiquer', resume:'Reprendre',
      priority:'Priorité', suggested:'Suggéré', optional:'Optionnel', challenges_done:'défis complétés',
      quick_actions:'Actions rapides', quick_quiz:'Quiz rapide', review_vocab:'Réviser vocabulaire', ai_teacher:'Professeur IA', view_progress:'Voir ma progression', my_languages:'Mes langues',
      vocab_total:'Total', vocab_words:'mots', vocab_mastered:'maîtrisé',
      greet_morning:'Bonjour', greet_afternoon:'Bon après-midi', greet_evening:'Bonsoir',
      next_level:'Prochain :', xp_total_lbl:'XP total', review_btn:'Réviser →',
      mod_grammar:'Grammaire', mod_vocabulary:'Vocabulaire',
      rec_due_title:'Révision du jour', rec_due_reason:'mots à réviser aujourd\'hui',
      rec_weak_title:'Renforcement ciblé', rec_weak_reason:'Point faible détecté :',
      rec_next_title:'Prochaine leçon', rec_chat_reason:'Pratiquez avec votre professeur virtuel'
    },
    quiz: { start:'Démarrer le Quiz', next:'Question suivante →', finish:'Terminer', score:'Score', correct:'Correct !', wrong:'Incorrect', explanation:'Explication', results:'Résultats', great:'Excellent !', good:'Bien joué !', keep_practicing:'Continuez à pratiquer !', see_results:'Voir les résultats', correct_count:'bonnes réponses', skill_results:'Résultats par compétence', errors_to_review:'Erreurs à réviser', no_answer:'(Pas de réponse)', new_quiz:'Nouveau Quiz', see_progress:'Voir progression', quiz_completed:'Quiz complété', correct_answer:'Réponse correcte :', expected_answer:'Réponse attendue :', practice_title:'Quiz Pratique', practice_desc:'Entraînement libre · 10 questions', timed_title:'Quiz Chrono', timed_desc:'30 secondes par question', grammar_title:'Grammaire', grammar_desc:'Focus sur les règles grammaticales', vocab_title:'Vocabulaire', vocab_desc:'Mots et leurs traductions', no_courses:'Aucun cours disponible pour cette langue.', start_lesson:'Commencer', exercises:'exercices' },
    vocabulary: { title:'Révision du Vocabulaire', flip:'Cliquez pour retourner', knew:'Je savais', hesitated:'J\'hésitais', didnt_know:'Je ne savais pas', due_today:'À réviser aujourd\'hui', learned:'Appris', new:'Nouveaux', reviewing:'En révision', session_complete:'Session terminée !', skip:'Passer →', see_answer:'Voir la réponse', check:'Vérifier', your_translation:'Votre traduction...' },
    courses: { title:'Mes Cours', all_levels:'Tous les niveaux', in_progress:'En cours', completed:'Terminés', not_started:'Non commencé', start_lesson:'Commencer', continue:'Continuer', duration:'min', xp:'XP', tab_theory:'Leçon', tab_examples:'Exemples', tab_exercises:'Exercices', practical_examples:'Exemples pratiques', coming_soon:'Contenu à venir...', correct_label:'Correct !', wrong_label:'Incorrect' },
    placement: { title:'Test de Positionnement', subtitle:'Évaluons votre niveau actuel', question:'Question', of:'sur', next:'Suivant', result_title:'Votre niveau est', result_subtitle:'Nous avons adapté votre parcours d\'apprentissage', start_learning:'Commencer l\'apprentissage' },
    chat: { title:'Professeur IA', placeholder:'Posez une question ou pratiquez...', send:'Envoyer', scenarios:'Scénarios', free_chat:'Conversation Libre', typing:'Le professeur écrit...' },
    progress: { title:'Mes Progrès', overview:'Vue d\'ensemble', skills:'Compétences', history:'Historique', heatmap:'Activité', weekly:'Cette semaine', monthly:'Ce mois-ci', all_time:'Tout le temps',
      total_conv:'Total conversations', ex_done:'Exercices complétés', avg_ex:'Score moyen exercices', grammar_prog:'Progrès grammaire',
      ai_analysis:'Analyse Adaptative du Professeur IA', next_rec:'Recommandation suivante :', weak_points:'Points à renforcer :', practice_ai:'Pratiquer avec le Professeur IA →',
      score_evo:'Évolution des scores', skills_radar:'Radar des compétences', learning_activity:'Activité d\'apprentissage', no_quizzes:'Complétez un quiz pour voir votre évolution.',
      skill_grammar:'Grammaire', skill_vocab:'Vocabulaire', skill_reading:'Lecture', skill_listening:'Écoute', skill_speaking:'Oral', skill_writing:'Écriture'
    },
    gamification: { title:'Récompenses & Défis', badges:'Mes Badges', challenges:'Défis Quotidiens', leaderboard:'Classement', weekly_goal:'Objectif hebdomadaire', earned:'Obtenu', locked:'Verrouillé' },
    profile: { title:'Mon Profil', studying:'J\'étudie', interface_lang:'Langue d\'interface', settings:'Paramètres', daily_goal_minutes:'Objectif quotidien (minutes)', sound:'Sons activés', save:'Enregistrer', saved:'Sauvegardé !' },
    common: { loading:'Chargement...', error:'Erreur', success:'Succès', cancel:'Annuler', confirm:'Confirmer', back:'Retour', close:'Fermer', yes:'Oui', no:'Non', or:'ou', and:'et', attention:'Attention', info:'Info', consecutive_days:'jours consécutifs', badge_unlocked:'Badge débloqué !', load_error:'Erreur de chargement', back_dashboard:'Retour au tableau de bord' },
    errors: { email_required:'L\'email est requis', password_required:'Le mot de passe est requis', name_required:'Le nom est requis', password_mismatch:'Les mots de passe ne correspondent pas', email_invalid:'Email invalide', login_failed:'Email ou mot de passe incorrect', register_failed:'Erreur lors de l\'inscription', select_language:'Veuillez sélectionner une langue' }
  },
  en: {
    nav: { dashboard:'Dashboard', courses:'Courses', vocabulary:'Vocabulary', quiz:'Quiz', teacher:'AI Teacher', progress:'Progress', certificates:'My Certificates', admin_certs:'Admin Certificates', profile:'Profile' },
    auth: { login:'Log In', register:'Sign Up', logout:'Log Out', email:'Email', password:'Password', name:'Full Name', confirmPassword:'Confirm Password', forgotPassword:'Forgot password?', alreadyAccount:'Already have an account?', noAccount:'No account yet?', logged_out:'You have been logged out.' },
    landing: { hero_badge:'AI-Powered', hero_title:'Learn Languages with Artificial Intelligence', hero_subtitle:'A personalized, adaptive, and gamified experience to master any language at your own pace.', cta_primary:'Start for Free', cta_secondary:'Learn More', features_title:'Why LinguaAI?', features_subtitle:'Everything you need to master a new language', languages_title:'9 Languages Available', stats_learners:'Learners', stats_languages:'Languages', stats_exercises:'Exercises', stats_satisfaction:'Satisfaction', levels:'levels',
      feat1_title:'AI Recommendations', feat1_desc:'Adaptive algorithm that analyzes your performance and suggests personalized activities.',
      feat2_title:'Spaced Repetition', feat2_desc:'SM-2 (Leitner) method to memorize vocabulary long-term with optimal timing.',
      feat3_title:'Virtual Teacher', feat3_desc:'Conversational AI that answers your questions, corrects your errors, and generates quizzes.',
      feat4_title:'Gamification', feat4_desc:'Points, badges, day streaks and daily challenges to stay motivated and progress.',
      feat5_title:'Voice Recognition', feat5_desc:'Practice pronunciation with the Web Speech API. Real-time similarity scoring.',
      feat6_title:'Advanced Analytics', feat6_desc:'Dashboard with progress charts, activity heatmap and skills radar.',
      how_title:'How does it work?', step_label:'STEP',
      step1_title:'Test your level', step1_desc:'Take a smart placement test to evaluate your current skills.',
      step2_title:'Personalized path', step2_desc:'The AI creates a custom program adapted to your level, goals and pace.',
      step3_title:'Progress quickly', step3_desc:'Practice every day with lessons, quizzes and conversations. Track your progress in real time.',
      testimonials_title:'What our learners say',
      t1_name:'Marie D.', t1_role:'Engineer, 32', t1_lang:'English', t1_quote:'I reached B2 level in 6 months thanks to spaced repetition. The daily challenges kept me motivated!',
      t2_name:'Carlos R.', t2_role:'Student, 24', t2_lang:'French', t2_quote:'The AI teacher is incredible. It corrects my errors instantly and generates custom quizzes.',
      t3_name:'Yuki T.', t3_role:'Developer, 28', t3_lang:'German', t3_quote:'The analytics dashboard helps me see exactly my weak points. I progress faster than with a tutor!',
      cta_title:'Ready to start your language adventure?', cta_desc:'Join 50,000+ learners and master a new language with AI.', cta_btn:'Start for free — It\'s free 🎉',
      footer_desc:'Intelligent language learning platform powered by AI.',
      footer_product:'Product', footer_legal:'Legal', footer_copyright:'© 2026 LinguaAI. All rights reserved. Powered by AI.',
      footer_p1:'Features', footer_p2:'Languages', footer_p3:'Pricing', footer_p4:'FAQ',
      footer_l1:'Privacy', footer_l2:'Terms', footer_l3:'Cookies', footer_l4:'Contact'
    },
    dashboard: { welcome:'Welcome back', current_level:'Current Level', daily_goal:'Daily Goal', streak:'Day Streak', xp_today:'XP Today', recommendations:'Recommendations', challenges:'Daily Challenges', recent_activity:'Recent Activity', continue_learning:'Continue Learning',
      lessons_done:'Lessons completed', words_learned:'Words learned', total_time:'Total time', quizzes_done:'Quizzes completed',
      see_all:'See all →', all_lessons_done:'All lessons completed!', practice:'Practice', resume:'Resume',
      priority:'Priority', suggested:'Suggested', optional:'Optional', challenges_done:'challenges completed',
      quick_actions:'Quick Actions', quick_quiz:'Quick Quiz', review_vocab:'Review Vocabulary', ai_teacher:'AI Teacher', view_progress:'View My Progress', my_languages:'My Languages',
      vocab_total:'Total', vocab_words:'words', vocab_mastered:'mastered',
      greet_morning:'Good morning', greet_afternoon:'Good afternoon', greet_evening:'Good evening',
      next_level:'Next:', xp_total_lbl:'total XP', review_btn:'Review →',
      mod_grammar:'Grammar', mod_vocabulary:'Vocabulary',
      rec_due_title:'Daily Review', rec_due_reason:'words to review today',
      rec_weak_title:'Targeted Practice', rec_weak_reason:'Weak area detected:',
      rec_next_title:'Next Lesson', rec_chat_reason:'Practice with your virtual teacher'
    },
    quiz: { start:'Start Quiz', next:'Next Question →', finish:'Finish', score:'Score', correct:'Correct!', wrong:'Incorrect', explanation:'Explanation', results:'Results', great:'Excellent!', good:'Well done!', keep_practicing:'Keep Practicing!', see_results:'See results', correct_count:'correct answers', skill_results:'Results by skill', errors_to_review:'Errors to review', no_answer:'(No answer)', new_quiz:'New Quiz', see_progress:'View progress', quiz_completed:'Quiz completed', correct_answer:'Correct answer:', expected_answer:'Expected answer:', practice_title:'Practice Quiz', practice_desc:'Free practice · 10 questions', timed_title:'Timed Quiz', timed_desc:'30 seconds per question', grammar_title:'Grammar', grammar_desc:'Focus on grammar rules', vocab_title:'Vocabulary', vocab_desc:'Words and their translations', no_courses:'No courses available for this language.', start_lesson:'Start', exercises:'exercises' },
    vocabulary: { title:'Vocabulary Review', flip:'Click to flip', knew:'I knew it', hesitated:'I hesitated', didnt_know:'I didn\'t know', due_today:'Due today', learned:'Learned', new:'New', reviewing:'Reviewing', session_complete:'Session Complete!', skip:'Skip →', see_answer:'See answer', check:'Check', your_translation:'Your translation...' },
    courses: { title:'My Courses', all_levels:'All Levels', in_progress:'In Progress', completed:'Completed', not_started:'Not Started', start_lesson:'Start', continue:'Continue', duration:'min', xp:'XP', tab_theory:'Lesson', tab_examples:'Examples', tab_exercises:'Exercises', practical_examples:'Practical examples', coming_soon:'Content coming soon...', correct_label:'Correct!', wrong_label:'Incorrect' },
    placement: { title:'Placement Test', subtitle:'Let\'s evaluate your current level', question:'Question', of:'of', next:'Next', result_title:'Your level is', result_subtitle:'We\'ve adapted your learning path', start_learning:'Start Learning' },
    chat: { title:'AI Teacher', placeholder:'Ask a question or practice...', send:'Send', scenarios:'Scenarios', free_chat:'Free Chat', typing:'Teacher is typing...' },
    progress: { title:'My Progress', overview:'Overview', skills:'Skills', history:'History', heatmap:'Activity', weekly:'This Week', monthly:'This Month', all_time:'All Time',
      total_conv:'Total conversations', ex_done:'Exercises completed', avg_ex:'Avg. exercise score', grammar_prog:'Grammar progress',
      ai_analysis:'AI Teacher Adaptive Analysis', next_rec:'Next recommendation:', weak_points:'Areas to improve:', practice_ai:'Practice with AI Teacher →',
      score_evo:'Score Evolution', skills_radar:'Skills Radar', learning_activity:'Learning Activity', no_quizzes:'Complete a quiz to see your progress.',
      skill_grammar:'Grammar', skill_vocab:'Vocabulary', skill_reading:'Reading', skill_listening:'Listening', skill_speaking:'Speaking', skill_writing:'Writing'
    },
    gamification: { title:'Rewards & Challenges', badges:'My Badges', challenges:'Daily Challenges', leaderboard:'Leaderboard', weekly_goal:'Weekly Goal', earned:'Earned', locked:'Locked' },
    profile: { title:'My Profile', studying:'I\'m studying', interface_lang:'Interface Language', settings:'Settings', daily_goal_minutes:'Daily Goal (minutes)', sound:'Sound Enabled', save:'Save', saved:'Saved!' },
    common: { loading:'Loading...', error:'Error', success:'Success', cancel:'Cancel', confirm:'Confirm', back:'Back', close:'Close', yes:'Yes', no:'No', or:'or', and:'and', attention:'Warning', info:'Info', consecutive_days:'consecutive days', badge_unlocked:'Badge unlocked!', load_error:'Loading error', back_dashboard:'Back to dashboard' },
    errors: { email_required:'Email is required', password_required:'Password is required', name_required:'Name is required', password_mismatch:'Passwords do not match', email_invalid:'Invalid email', login_failed:'Incorrect email or password', register_failed:'Registration error', select_language:'Please select a language' }
  },
  es: {
    nav: { dashboard:'Panel', courses:'Cursos', vocabulary:'Vocabulario', quiz:'Quiz', teacher:'Profesor IA', progress:'Progreso', certificates:'Mis certificados', admin_certs:'Admin Certificados', profile:'Perfil' },
    auth: { login:'Iniciar sesión', register:'Registrarse', logout:'Cerrar sesión', email:'Correo', password:'Contraseña', name:'Nombre completo', confirmPassword:'Confirmar contraseña', forgotPassword:'¿Olvidaste tu contraseña?', alreadyAccount:'¿Ya tienes una cuenta?', noAccount:'¿No tienes cuenta?', logged_out:'Has cerrado sesión.' },
    landing: { hero_badge:'Impulsado por IA', hero_title:'Aprende idiomas con Inteligencia Artificial', hero_subtitle:'Una experiencia personalizada, adaptativa y gamificada para dominar cualquier idioma a tu ritmo.', cta_primary:'Empezar gratis', cta_secondary:'Descubrir', features_title:'¿Por qué LinguaAI?', features_subtitle:'Todo lo que necesitas para dominar un nuevo idioma', languages_title:'9 Idiomas Disponibles', stats_learners:'Estudiantes', stats_languages:'Idiomas', stats_exercises:'Ejercicios', stats_satisfaction:'Satisfacción', levels:'niveles',
      feat1_title:'Recomendación IA', feat1_desc:'Algoritmo adaptativo que analiza tu rendimiento y propone actividades personalizadas.',
      feat2_title:'Revisión Espaciada', feat2_desc:'Método SM-2 (Leitner) para memorizar vocabulario a largo plazo con tiempo óptimo.',
      feat3_title:'Profesor Virtual', feat3_desc:'IA conversacional que responde tus preguntas, corrige errores y genera quizzes.',
      feat4_title:'Gamificación', feat4_desc:'Puntos, insignias, rachas diarias y desafíos para mantenerte motivado y progresar.',
      feat5_title:'Reconocimiento de Voz', feat5_desc:'Practica pronunciación con la Web Speech API. Puntuación de similitud en tiempo real.',
      feat6_title:'Analíticas Avanzadas', feat6_desc:'Panel con gráficos de progreso, mapa de actividad y radar de habilidades.',
      how_title:'¿Cómo funciona?', step_label:'PASO',
      step1_title:'Prueba tu nivel', step1_desc:'Realiza un test de posicionamiento inteligente para evaluar tus habilidades actuales.',
      step2_title:'Ruta personalizada', step2_desc:'La IA crea un programa a medida adaptado a tu nivel, objetivos y ritmo.',
      step3_title:'Progresa rápido', step3_desc:'Practica cada día con lecciones, quizzes y conversaciones. Sigue tu progreso en tiempo real.',
      testimonials_title:'Lo que dicen nuestros estudiantes',
      t1_name:'Marie D.', t1_role:'Ingeniera, 32 años', t1_lang:'Inglés', t1_quote:'Alcancé el nivel B2 en 6 meses gracias a la revisión espaciada. ¡Los desafíos diarios me mantuvieron motivada!',
      t2_name:'Carlos R.', t2_role:'Estudiante, 24 años', t2_lang:'Francés', t2_quote:'El profesor IA es increíble. Corrige mis errores al instante y genera quizzes personalizados.',
      t3_name:'Yuki T.', t3_role:'Desarrolladora, 28 años', t3_lang:'Alemán', t3_quote:'El panel analítico me ayuda a ver exactamente mis puntos débiles. ¡Progreso más rápido que con un tutor!',
      cta_title:'¿Listo para comenzar tu aventura lingüística?', cta_desc:'Únete a más de 50 000 estudiantes y domina un nuevo idioma con IA.', cta_btn:'Empezar gratis — Es gratis 🎉',
      footer_desc:'Plataforma inteligente de aprendizaje de idiomas basada en IA.',
      footer_product:'Producto', footer_legal:'Legal', footer_copyright:'© 2026 LinguaAI. Todos los derechos reservados. Impulsado por IA.',
      footer_p1:'Funcionalidades', footer_p2:'Idiomas', footer_p3:'Precios', footer_p4:'FAQ',
      footer_l1:'Privacidad', footer_l2:'Términos', footer_l3:'Cookies', footer_l4:'Contacto'
    },
    dashboard: { welcome:'Bienvenido de vuelta', current_level:'Nivel actual', daily_goal:'Meta diaria', streak:'Racha de días', xp_today:'XP hoy', recommendations:'Recomendaciones', challenges:'Desafíos del día', recent_activity:'Actividad reciente', continue_learning:'Continuar aprendiendo',
      lessons_done:'Lecciones completadas', words_learned:'Palabras aprendidas', total_time:'Tiempo total', quizzes_done:'Quizzes completados',
      see_all:'Ver todo →', all_lessons_done:'¡Todas las lecciones completadas!', practice:'Practicar', resume:'Reanudar',
      priority:'Prioridad', suggested:'Sugerido', optional:'Opcional', challenges_done:'desafíos completados',
      quick_actions:'Acciones rápidas', quick_quiz:'Quiz rápido', review_vocab:'Repasar vocabulario', ai_teacher:'Profesor IA', view_progress:'Ver mi progreso', my_languages:'Mis idiomas',
      vocab_total:'Total', vocab_words:'palabras', vocab_mastered:'dominado',
      greet_morning:'Buenos días', greet_afternoon:'Buenas tardes', greet_evening:'Buenas noches',
      next_level:'Siguiente:', xp_total_lbl:'XP total', review_btn:'Repasar →',
      mod_grammar:'Gramática', mod_vocabulary:'Vocabulario',
      rec_due_title:'Repaso del día', rec_due_reason:'palabras por repasar hoy',
      rec_weak_title:'Refuerzo específico', rec_weak_reason:'Punto débil detectado:',
      rec_next_title:'Próxima lección', rec_chat_reason:'Practica con tu profesor virtual'
    },
    quiz: { start:'Iniciar Quiz', next:'Siguiente pregunta →', finish:'Terminar', score:'Puntuación', correct:'¡Correcto!', wrong:'Incorrecto', explanation:'Explicación', results:'Resultados', great:'¡Excelente!', good:'¡Bien hecho!', keep_practicing:'¡Sigue practicando!', see_results:'Ver resultados', correct_count:'respuestas correctas', skill_results:'Resultados por habilidad', errors_to_review:'Errores a revisar', no_answer:'(Sin respuesta)', new_quiz:'Nuevo Quiz', see_progress:'Ver progreso', quiz_completed:'Quiz completado', correct_answer:'Respuesta correcta:', expected_answer:'Respuesta esperada:', practice_title:'Quiz Práctica', practice_desc:'Práctica libre · 10 preguntas', timed_title:'Quiz Cronometrado', timed_desc:'30 segundos por pregunta', grammar_title:'Gramática', grammar_desc:'Enfoque en reglas gramaticales', vocab_title:'Vocabulario', vocab_desc:'Palabras y sus traducciones', no_courses:'No hay cursos disponibles para este idioma.', start_lesson:'Iniciar', exercises:'ejercicios' },
    vocabulary: { title:'Revisión de Vocabulario', flip:'Haz clic para voltear', knew:'Lo sabía', hesitated:'Dudé', didnt_know:'No lo sabía', due_today:'Para hoy', learned:'Aprendido', new:'Nuevas', reviewing:'Repasando', session_complete:'¡Sesión completada!', skip:'Pasar →', see_answer:'Ver respuesta', check:'Verificar', your_translation:'Tu traducción...' },
    courses: { title:'Mis Cursos', all_levels:'Todos los niveles', in_progress:'En progreso', completed:'Completados', not_started:'No iniciado', start_lesson:'Iniciar', continue:'Continuar', duration:'min', xp:'XP', tab_theory:'Lección', tab_examples:'Ejemplos', tab_exercises:'Ejercicios', practical_examples:'Ejemplos prácticos', coming_soon:'Contenido próximamente...', correct_label:'¡Correcto!', wrong_label:'Incorrecto' },
    placement: { title:'Test de Nivel', subtitle:'Evaluemos tu nivel actual', question:'Pregunta', of:'de', next:'Siguiente', result_title:'Tu nivel es', result_subtitle:'Hemos adaptado tu camino de aprendizaje', start_learning:'Comenzar a aprender' },
    chat: { title:'Profesor IA', placeholder:'Haz una pregunta o practica...', send:'Enviar', scenarios:'Escenarios', free_chat:'Conversación Libre', typing:'El profesor está escribiendo...' },
    progress: { title:'Mi Progreso', overview:'Resumen', skills:'Habilidades', history:'Historial', heatmap:'Actividad', weekly:'Esta semana', monthly:'Este mes', all_time:'Todo el tiempo',
      total_conv:'Total conversaciones', ex_done:'Ejercicios completados', avg_ex:'Puntuación media', grammar_prog:'Progreso gramática',
      ai_analysis:'Análisis Adaptativo del Profesor IA', next_rec:'Siguiente recomendación:', weak_points:'Puntos a reforzar:', practice_ai:'Practicar con el Profesor IA →',
      score_evo:'Evolución de puntuaciones', skills_radar:'Radar de habilidades', learning_activity:'Actividad de aprendizaje', no_quizzes:'Completa un quiz para ver tu evolución.',
      skill_grammar:'Gramática', skill_vocab:'Vocabulario', skill_reading:'Lectura', skill_listening:'Escucha', skill_speaking:'Oral', skill_writing:'Escritura'
    },
    gamification: { title:'Recompensas y Desafíos', badges:'Mis Insignias', challenges:'Desafíos Diarios', leaderboard:'Clasificación', weekly_goal:'Meta semanal', earned:'Obtenido', locked:'Bloqueado' },
    profile: { title:'Mi Perfil', studying:'Estudio', interface_lang:'Idioma de interfaz', settings:'Ajustes', daily_goal_minutes:'Meta diaria (minutos)', sound:'Sonido activado', save:'Guardar', saved:'¡Guardado!' },
    common: { loading:'Cargando...', error:'Error', success:'Éxito', cancel:'Cancelar', confirm:'Confirmar', back:'Volver', close:'Cerrar', yes:'Sí', no:'No', or:'o', and:'y', attention:'Atención', info:'Info', consecutive_days:'días consecutivos', badge_unlocked:'¡Insignia desbloqueada!', load_error:'Error de carga', back_dashboard:'Volver al panel' },
    errors: { email_required:'El correo es obligatorio', password_required:'La contraseña es obligatoria', name_required:'El nombre es obligatorio', password_mismatch:'Las contraseñas no coinciden', email_invalid:'Correo inválido', login_failed:'Correo o contraseña incorrectos', register_failed:'Error al registrarse', select_language:'Por favor selecciona un idioma' }
  }
};

/* ---- Lesson content translations (UI meta-language) -------- */
/* These are the explanatory texts shown in the UI around lesson content.
   The lesson's TARGET language content (theory HTML) stays as-is.
   We only translate: example translations column, exercise questions/answers,
   system messages shown to the user in their interface language. */
const lessonMeta = {
  fr: {
    // Arabic lesson
    ar_a1_g1: {
      title: "الحروف العربية — L'alphabet arabe",
      theory_intro: "<h3>L'alphabet arabe</h3><p>L'arabe s'écrit <strong>de droite à gauche</strong>. L'alphabet comporte <strong>28 lettres</strong>, toutes des consonnes. Les voyelles courtes sont indiquées par des signes diacritiques.</p><h3>Lettres de base</h3>",
      theory_phrases: "<h3>Phrases essentielles</h3><ul><li><strong>مرحباً</strong> (Marhaban) — Bonjour</li><li><strong>شكراً</strong> (Shukran) — Merci</li><li><strong>من فضلك</strong> (Min fadlak) — S'il vous plaît</li></ul>",
      ex_translations: ['Bonjour !','Merci beaucoup.','Je m\'appelle Marie.','Je suis de France.','Comment vas-tu ?','Bien, merci.','S\'il vous plaît !','Au revoir.'],
      q1: 'Comment dit-on "Merci" en arabe ?', q1_ans: 'Bonjour',
      q2: 'Que signifie "مرحباً" ?', q2_opts: ['Au revoir','Merci','Bonjour','S\'il vous plaît'], q2_ans: 'Bonjour', q2_exp: '"مرحباً" (Marhaban) = Bonjour.'
    },
    // Japanese lesson
    ja_a1_g1: {
      q1: 'Comment dit-on "Bonjour" en japonais ?', q1_ans: 'こんにちは',
      q2: 'Que signifie "ありがとう" ?', q2_opts: ['Au revoir','Bonjour','Merci','S\'il vous plaît'], q2_ans: 'Merci', q2_exp: '"ありがとう" (Arigatō) = Merci.'
    }
  },
  en: {
    ar_a1_g1: {
      title: "الحروف العربية — The Arabic alphabet",
      theory_intro: "<h3>The Arabic Alphabet</h3><p>Arabic is written <strong>right to left</strong>. The alphabet has <strong>28 letters</strong>, all consonants. Short vowels are indicated by diacritical marks.</p><h3>Basic Letters</h3>",
      theory_phrases: "<h3>Essential Phrases</h3><ul><li><strong>مرحباً</strong> (Marhaban) — Hello</li><li><strong>شكراً</strong> (Shukran) — Thank you</li><li><strong>من فضلك</strong> (Min fadlak) — Please</li></ul>",
      ex_translations: ['Hello!','Thank you very much.','My name is Marie.','I am from France.','How are you?','Fine, thank you.','Please!','Goodbye.'],
      q1: 'How do you say "Thank you" in Arabic?', q1_ans: 'شكراً',
      q2: 'What does "مرحباً" mean?', q2_opts: ['Goodbye','Thank you','Hello','Please'], q2_ans: 'Hello', q2_exp: '"مرحباً" (Marhaban) = Hello.'
    },
    ja_a1_g1: {
      q1: 'How do you say "Hello" in Japanese?', q1_ans: 'こんにちは',
      q2: 'What does "ありがとう" mean?', q2_opts: ['Goodbye','Hello','Thank you','Please'], q2_ans: 'Thank you', q2_exp: '"ありがとう" (Arigatō) = Thank you.'
    }
  },
  es: {
    ar_a1_g1: {
      title: "الحروف العربية — El alfabeto árabe",
      theory_intro: "<h3>El alfabeto árabe</h3><p>El árabe se escribe <strong>de derecha a izquierda</strong>. El alfabeto tiene <strong>28 letras</strong>, todas consonantes. Las vocales cortas se indican con signos diacríticos.</p><h3>Letras básicas</h3>",
      theory_phrases: "<h3>Frases esenciales</h3><ul><li><strong>مرحباً</strong> (Marhaban) — Hola</li><li><strong>شكراً</strong> (Shukran) — Gracias</li><li><strong>من فضلك</strong> (Min fadlak) — Por favor</li></ul>",
      ex_translations: ['¡Hola!','Muchas gracias.','Me llamo Marie.','Soy de Francia.','¿Cómo estás?','Bien, gracias.','¡Por favor!','Adiós.'],
      q1: '¿Cómo se dice "Gracias" en árabe?', q1_ans: 'شكراً',
      q2: '¿Qué significa "مرحباً"?', q2_opts: ['Adiós','Gracias','Hola','Por favor'], q2_ans: 'Hola', q2_exp: '"مرحباً" (Marhaban) = Hola.'
    },
    ja_a1_g1: {
      q1: '¿Cómo se dice "Hola" en japonés?', q1_ans: 'こんにちは',
      q2: '¿Qué significa "ありがとう"?', q2_opts: ['Adiós','Hola','Gracias','Por favor'], q2_ans: 'Gracias', q2_exp: '"ありがとう" (Arigatō) = Gracias.'
    }
  }
};

/* Helper: get translation for a lesson example in current UI lang */
window.getExTranslation = function(lessonId, idx, fallback) {
  const meta = lessonMeta[window.currentLang]?.[lessonId];
  if (meta && meta.ex_translations && meta.ex_translations[idx] !== undefined) {
    return meta.ex_translations[idx];
  }
  return fallback;
};

/* Helper: get localized lesson title */
window.getLessonTitle = function(lesson) {
  const meta = lessonMeta[window.currentLang]?.[lesson.id];
  return (meta && meta.title) ? meta.title : lesson.title;
};

/* Helper: get localized theory HTML for a lesson */
window.getLessonTheory = function(lesson) {
  const meta = lessonMeta[window.currentLang]?.[lesson.id];
  if (!meta) return lesson.theory;
  let theory = lesson.theory;
  if (meta.theory_intro) {
    // Replace the french intro paragraph block
    theory = theory.replace(/<h3>[^<]*<\/h3>\s*<p>[\s\S]*?<\/p>\s*<h3>[^<]*<\/h3>/, meta.theory_intro);
  }
  if (meta.theory_phrases) {
    theory = theory.replace(/<h3>Ph[^<]*<\/h3>[\s\S]*?<\/ul>/, meta.theory_phrases);
  }
  return theory;
};

/* Helper: get localized examples for a lesson */
window.getLessonExamples = function(lesson) {
  const meta = lessonMeta[window.currentLang]?.[lesson.id];
  if (!meta || !meta.ex_translations) return lesson.examples;
  return lesson.examples.map((ex, i) => ({
    ...ex,
    translation: meta.ex_translations[i] || ex.translation
  }));
};

/* Helper: get localized exercises for a lesson */
window.getLessonExercises = function(lesson) {
  const meta = lessonMeta[window.currentLang]?.[lesson.id];
  if (!meta) return lesson.exercises;
  return lesson.exercises.map((ex, i) => {
    if (i === 0 && meta.q1) return { ...ex, question: meta.q1, answer: meta.q1_ans };
    if (i === 1 && meta.q2) return { ...ex, question: meta.q2, options: meta.q2_opts || ex.options, answer: meta.q2_ans, explanation: meta.q2_exp || ex.explanation };
    return ex;
  });
};

/* Translated level names */
const levelNames = {
  fr: { 'Débutant':'Débutant', 'Apprenti':'Apprenti', 'Intermédiaire':'Intermédiaire', 'Avancé':'Avancé', 'Expert':'Expert', 'Maître':'Maître' },
  en: { 'Débutant':'Beginner', 'Apprenti':'Apprentice', 'Intermédiaire':'Intermediate', 'Avancé':'Advanced', 'Expert':'Expert', 'Maître':'Master' },
  es: { 'Débutant':'Principiante', 'Apprenti':'Aprendiz', 'Intermédiaire':'Intermedio', 'Avancé':'Avanzado', 'Expert':'Experto', 'Maître':'Maestro' }
};

window.tLevel = function(levelKey) {
  return levelNames[window.currentLang]?.[levelKey] || levelKey;
};

window.currentLang = localStorage.getItem('linguaai_ui_lang') || 'fr';

function t(key) {
  const parts = key.split('.');
  let obj = i18n[window.currentLang] || i18n.fr;
  for (const part of parts) {
    if (obj && typeof obj === 'object') obj = obj[part];
    else return key;
  }
  return obj || key;
}

function setLang(lang) {
  if (!i18n[lang]) return;
  window.currentLang = lang;
  localStorage.setItem('linguaai_ui_lang', lang);
  document.documentElement.lang = lang;

  // Update flag and code
  const flags = { fr: '🇫🇷', en: '🇬🇧', es: '🇪🇸' };
  const codes = { fr: 'FR', en: 'EN', es: 'ES' };
  const flagEl = document.getElementById('current-lang-flag');
  const codeEl = document.getElementById('current-lang-code');
  if (flagEl) flagEl.textContent = flags[lang];
  if (codeEl) codeEl.textContent = codes[lang];

  // Update all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Re-render current page
  if (AppRouter.currentPage) AppRouter.renderPage(AppRouter.currentPage);
}

/* ---- SPA Router ------------------------------------------- */
const AppRouter = {
  currentPage: 'landing',
  params: {},
  publicPages: ['landing', 'login', 'register', 'placement', 'verify'],

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  },

  handleRoute() {
    const hash = location.hash.slice(1) || 'landing';
    const [page, ...paramParts] = hash.split('/');

    this.params = {};
    paramParts.forEach(p => {
      const eqIdx = p.indexOf('=');
      if (eqIdx > -1) {
        this.params[p.slice(0, eqIdx)] = p.slice(eqIdx + 1);
      }
    });

    const user = LinguaEngine.getCurrentUser();
    if (!user && !this.publicPages.includes(page)) {
      this.navigate('landing');
      return;
    }
    if (user && (page === 'landing' || page === '')) {
      this.navigate('dashboard');
      return;
    }

    this.currentPage = page || 'landing';
    this.renderPage(this.currentPage);
  },

  navigate(page, params = {}) {
    const paramStr = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('/');
    location.hash = page + (paramStr ? '/' + paramStr : '');
  },

  renderPage(page) {
    // ✅ FIX DÉFINITIF : synchroniser la langue du profil utilisateur AVANT tout rendu
    const _currentUser = LinguaEngine.getCurrentUser();
    if (_currentUser && _currentUser.interfaceLang && _currentUser.interfaceLang !== window.currentLang) {
      window.currentLang = _currentUser.interfaceLang;
      localStorage.setItem('linguaai_ui_lang', _currentUser.interfaceLang);
    }

    showLoading();
    updateNavbar();
    updateSidebar();

    const content = document.getElementById('app-content');
    if (!content) { hideLoading(); return; }

    // Small delay for smooth loading effect
    setTimeout(() => {
      content.innerHTML = '';
      content.className = 'app-content page-enter';

      try {
        switch (page) {
          case 'landing':   renderLanding(); break;
          case 'login':     if (typeof renderLogin === 'function') renderLogin(); else renderLanding(); break;
          case 'register':  if (typeof renderRegister === 'function') renderRegister(); else renderLanding(); break;
          case 'placement': if (typeof renderPlacement === 'function') renderPlacement(AppRouter.params.lang); break;
          case 'dashboard': if (typeof renderDashboard === 'function') renderDashboard(); break;
          case 'courses':   if (typeof renderCourses === 'function') renderCourses(); break;
          case 'lesson':    if (typeof renderLesson === 'function') renderLesson(AppRouter.params.id, AppRouter.params.lang); break;
          case 'quiz':      if (typeof renderQuiz === 'function') renderQuiz(AppRouter.params.lang, AppRouter.params.level); break;
          case 'vocabulary':if (typeof renderVocabulary === 'function') renderVocabulary(AppRouter.params.lang); break;
          case 'chat':      if (typeof renderChat === 'function') renderChat(); break;
          case 'progress':     if (typeof renderProgress === 'function') renderProgress(); break;
          case 'certificates': if (typeof renderCertificates === 'function') renderCertificates(); break;
          case 'gamification': if (typeof renderCertificates === 'function') renderCertificates(); break;
          case 'verify':       if (typeof renderVerifyCertificate === 'function') renderVerifyCertificate(AppRouter.params.id); break;
          case 'admin-certs':  if (typeof renderAdminCertificates === 'function') renderAdminCertificates(); break;
          case 'profile':      if (typeof renderProfile === 'function') renderProfile(); break;
          default:          renderLanding(); break;
        }
      } catch (err) {
        console.error('Page render error:', err);
        content.innerHTML = `<div class="page-wrapper" style="text-align:center;padding:80px 20px">
          <h2 class="section-title">${t('common.load_error')}</h2>
          <p class="section-subtitle" style="margin-top:8px">${err.message}</p>
          <a href="#dashboard" class="btn btn-primary" style="margin-top:24px;display:inline-flex">${t('common.back_dashboard')}</a>
        </div>`;
      }

      hideLoading();
      // Check for new badges to display
      const newBadges = LinguaEngine.getNewBadges();
      newBadges.forEach(badge => {
        setTimeout(() => showBadgeToast(badge), 500);
      });
    }, 80);
  }
};

/* ---- Navbar & Sidebar Updates ----------------------------- */
function updateNavbar() {
  const user = LinguaEngine.getCurrentUser();
  const authLinks = document.getElementById('nav-auth-links');
  const userMenu = document.getElementById('nav-user-menu');
  const sidebar = document.getElementById('sidebar');

  if (authLinks) authLinks.style.display = user ? 'none' : 'flex';
  if (userMenu)  userMenu.style.display  = user ? 'flex' : 'none';
  if (sidebar)   sidebar.style.display   = user ? 'flex' : 'none';

  document.body.classList.toggle('no-sidebar', !user);

  if (user) {
    const nameEl   = document.getElementById('user-name-display');
    const avatarEl = document.getElementById('user-avatar-display');
    if (nameEl)   nameEl.textContent   = user.name.split(' ')[0];
    if (avatarEl) avatarEl.textContent = user.avatar || user.name.slice(0, 2).toUpperCase();

    // Update sidebar footer with streak & XP
    updateSidebarFooter(user);
  }
}

function updateSidebar() {
  const page = AppRouter.currentPage;
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
}

function updateSidebarFooter(user) {
  const footer = document.getElementById('sidebar-footer');
  if (!footer || !user) return;
  const prog = LinguaEngine.getXPProgress(user.xp || 0);
  footer.innerHTML = `
    <div style="margin-bottom:var(--space-3)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
        <span class="level-pill" style="font-size:10px;padding:2px 8px">${window.tLevel ? window.tLevel(user.level || 'Débutant') : (user.level || 'Débutant')}</span>
        <span style="font-size:var(--text-xs);color:var(--text-muted)">${user.xp || 0} XP</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${prog.percentage}%"></div></div>
    </div>
    <div style="display:flex;align-items:center;gap:var(--space-2)">
      <span style="font-size:var(--text-sm);font-weight:700;color:var(--color-secondary-dark)">${user.streak || 0}</span>
      <span style="font-size:var(--text-xs);color:var(--text-muted)">${t('common.consecutive_days')}</span>
    </div>
  `;
}

/* ---- Landing Page ---------------------------------------- */
function renderLanding() {
  const content = document.getElementById('app-content');
  if (!content) return;

  content.style.padding = '0';
  content.innerHTML = `
  <!-- HERO -->
  <section style="
    min-height:100vh; display:flex; align-items:center; justify-content:center;
    position:relative; overflow:hidden; padding:var(--space-20) var(--space-8) var(--space-16);
    background: radial-gradient(ellipse at 20% 50%, rgba(27,54,93,0.05) 0%, transparent 60%),
                radial-gradient(ellipse at 80% 20%, rgba(232,150,123,0.10) 0%, transparent 60%),
                #F3E9DC;
    text-align:center;
  ">
    <!-- Blobs -->
    <div class="hero-blob hero-blob-1"></div>
    <div class="hero-blob hero-blob-2"></div>
    <div class="hero-blob hero-blob-3"></div>

    <!-- Floating Words -->
    <div style="position:absolute;inset:0;pointer-events:none;overflow:hidden">
      ${[
        {text:'Hello',     top:'15%', left:'8%',  size:'1.6rem', delay:'0s',   opacity:0.5},
        {text:'Bonjour',   top:'25%', right:'6%', size:'1.3rem', delay:'1s',   opacity:0.4},
        {text:'Hola',      top:'65%', left:'5%',  size:'1.8rem', delay:'2s',   opacity:0.45},
        {text:'Ciao',      top:'75%', right:'8%', size:'1.4rem', delay:'0.5s', opacity:0.4},
        {text:'こんにちは',  top:'40%', left:'2%',  size:'1rem',   delay:'1.5s', opacity:0.35},
        {text:'مرحباً',    top:'55%', right:'3%', size:'1.2rem', delay:'2.5s', opacity:0.4},
        {text:'Olá',       top:'10%', right:'20%',size:'1.1rem', delay:'3s',   opacity:0.3},
        {text:'Hallo',     top:'80%', left:'20%', size:'1.3rem', delay:'0.8s', opacity:0.35},
      ].map((w, idx) => `
        <div style="
          position:absolute;
          ${w.top ? `top:${w.top};` : ''}
          ${w.bottom ? `bottom:${w.bottom};` : ''}
          ${w.left ? `left:${w.left};` : ''}
          ${w.right ? `right:${w.right};` : ''}
          font-family:'Outfit',sans-serif;
          font-size:${w.size};
          font-weight:800;
          opacity:${w.opacity};
          background:${idx % 2 === 1 ? 'var(--gradient-accent)' : 'var(--gradient-primary)'};
          -webkit-background-clip:text;
          -webkit-text-fill-color:transparent;
          background-clip:text;
          animation:float ${3 + Math.random() * 2}s ease-in-out infinite;
          animation-delay:${w.delay};
        ">${w.text}</div>
      `).join('')}
    </div>

    <!-- Hero Content -->
    <div style="position:relative;z-index:2;max-width:800px;">
      <div class="animate-fade-in-up" style="display:inline-flex;align-items:center;gap:var(--space-2);
        background:rgba(232,150,123,0.18);border:1px solid rgba(27,54,93,0.28);
        border-radius:var(--radius-full);padding:6px 18px;margin-bottom:var(--space-6);
        font-size:var(--text-sm);font-weight:600;color:var(--color-primary)">
        ${t('landing.hero_badge').replace(/✨\s*/g, '')}
      </div>

      <h1 class="animate-fade-in-up delay-1" style="
        font-family:'Playfair Display',Georgia,serif;
        font-style:italic;
        font-size:clamp(2.5rem,6vw,4rem);
        font-weight:900;
        line-height:1.15;
        letter-spacing:-0.02em;
        margin-bottom:var(--space-6);
        color:var(--color-primary);
      ">${(() => {
        const words = t('landing.hero_title').split(' ');
        const splitAt = Math.max(1, words.length - 2);
        return `${words.slice(0, splitAt).join(' ')} <span style="color:var(--color-secondary-dark)">${words.slice(splitAt).join(' ')}</span>`;
      })()}</h1>

      <p class="animate-fade-in-up delay-2" style="
        font-size:clamp(1rem,2.5vw,1.2rem);
        color:var(--text-secondary);
        line-height:1.7;
        margin-bottom:var(--space-10);
        max-width:600px;margin-left:auto;margin-right:auto;
      ">${t('landing.hero_subtitle')}</p>

      <div class="animate-fade-in-up delay-3" style="display:flex;gap:var(--space-4);justify-content:center;flex-wrap:wrap;margin-bottom:var(--space-16)">
        <a href="#register" class="btn btn-primary btn-xl" style="font-size:1rem">
          ${t('landing.cta_primary')}
        </a>
        <a href="#login" class="btn btn-ghost btn-lg" style="font-size:1rem">
          ${t('auth.login')} →
        </a>
      </div>

      <!-- Stats Row -->
      <div class="animate-fade-in-up delay-4" style="
        display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-6);
        background:rgba(252,249,244,0.82);border:1px solid var(--border);
        border-radius:var(--radius-2xl);padding:var(--space-6);
      ">
        ${[
          {value:'50K+', label:t('landing.stats_learners')},
          {value:'9',    label:t('landing.stats_languages')},
          {value:'10K+', label:t('landing.stats_exercises')},
          {value:'95%',  label:t('landing.stats_satisfaction')}
        ].map((s, idx) => `
          <div style="text-align:center">
            <div style="font-family:'Outfit',sans-serif;font-size:clamp(1.5rem,3vw,2rem);font-weight:900;
              color:${idx % 2 === 1 ? 'var(--color-secondary-dark)' : 'var(--color-primary)'}">
              ${s.value}
            </div>
            <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:2px">${s.label}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- FEATURES -->
  <section style="padding:var(--space-20) var(--space-8);background:var(--bg-surface)">
    <div style="max-width:1100px;margin:0 auto">
      <div style="text-align:center;margin-bottom:var(--space-12)">
        <h2 style="font-family:'Outfit',sans-serif;font-size:clamp(1.75rem,4vw,2.5rem);font-weight:900;letter-spacing:-0.02em">
          ${t('landing.features_title')}
        </h2>
        <p style="color:var(--text-secondary);margin-top:var(--space-3);font-size:var(--text-lg)">${t('landing.features_subtitle')}</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:var(--space-6)">
        ${[
          {num:'01', title:t('landing.feat1_title'), desc:t('landing.feat1_desc'), color:'var(--color-primary)'},
          {num:'02', title:t('landing.feat2_title'), desc:t('landing.feat2_desc'), color:'var(--color-secondary)'},
          {num:'03', title:t('landing.feat3_title'), desc:t('landing.feat3_desc'), color:'var(--color-primary)'},
          {num:'04', title:t('landing.feat4_title'), desc:t('landing.feat4_desc'), color:'var(--color-accent)'},
          {num:'05', title:t('landing.feat5_title'), desc:t('landing.feat5_desc'), color:'var(--color-secondary)'},
          {num:'06', title:t('landing.feat6_title'), desc:t('landing.feat6_desc'), color:'var(--color-primary)'},
        ].map((f, i) => `
          <div class="card card-hover reveal" style="
            animation-delay:${i * 0.1}s;
            border-top:3px solid ${f.color};
          ">
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-xs);font-weight:800;letter-spacing:0.15em;color:${f.color};margin-bottom:var(--space-3)">${f.num}</div>
            <h3 style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:var(--text-xl);font-weight:800;margin-bottom:var(--space-3);color:${i % 2 === 1 ? 'var(--color-secondary-dark)' : 'var(--color-primary)'}">${f.title}</h3>
            <p style="color:var(--text-secondary);font-size:var(--text-sm);line-height:1.7">${f.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- LANGUAGES -->
  <section style="padding:var(--space-20) var(--space-8)">
    <div style="max-width:1100px;margin:0 auto">
      <div style="text-align:center;margin-bottom:var(--space-12)">
        <h2 style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:clamp(1.75rem,4vw,2.5rem);font-weight:900;letter-spacing:-0.02em;color:var(--color-secondary-dark)">
          ${t('landing.languages_title')}
        </h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--space-4)">
        ${(LinguaData.languages || []).map((lang, i) => `
          <div class="lang-card reveal" style="animation-delay:${i * 0.08}s">
            <div style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:1.1rem;font-weight:800;color:var(--color-primary);margin-bottom:6px">${lang.id.toUpperCase()}</div>
            <div class="lang-name">${(lang.names && lang.names[window.currentLang]) || lang.name}</div>
            <div class="lang-native" style="color:var(--text-muted);font-size:11px">${lang.nativeName}</div>
            <div style="font-size:10px;color:var(--text-muted);margin-top:2px">${lang.levels.length} ${t('landing.levels')}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- HOW IT WORKS -->
  <section style="padding:var(--space-20) var(--space-8);background:var(--bg-surface)">
    <div style="max-width:900px;margin:0 auto;text-align:center">
      <h2 style="font-family:'Outfit',sans-serif;font-size:clamp(1.75rem,4vw,2.5rem);font-weight:900;margin-bottom:var(--space-12)">
        ${t('landing.how_title')}
      </h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-8)">
        ${[
          {step:'01', title:t('landing.step1_title'), desc:t('landing.step1_desc')},
          {step:'02', title:t('landing.step2_title'), desc:t('landing.step2_desc')},
          {step:'03', title:t('landing.step3_title'), desc:t('landing.step3_desc')},
        ].map(s => `
          <div style="text-align:center">
            <div style="
              width:72px;height:72px;border-radius:50%;
              background:var(--gradient-primary);
              color:#FCF9F2;font-family:'Outfit',sans-serif;font-weight:900;letter-spacing:0.06em;
              display:flex;align-items:center;justify-content:center;
              font-size:1.4rem;margin:0 auto var(--space-4);
              box-shadow:var(--shadow-glow-primary);
            ">${s.step}</div>
            <div style="font-family:'Outfit',sans-serif;font-size:var(--text-xs);font-weight:800;
              color:var(--color-primary);letter-spacing:0.1em;margin-bottom:var(--space-2)">${t('landing.step_label')} ${s.step}</div>
            <h3 style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:var(--text-xl);font-weight:700;margin-bottom:var(--space-3);color:var(--color-secondary-dark)">${s.title}</h3>
            <p style="color:var(--text-secondary);font-size:var(--text-sm);line-height:1.7">${s.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- TESTIMONIALS -->
  <section style="padding:var(--space-20) var(--space-8)">
    <div style="max-width:1000px;margin:0 auto">
      <h2 style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:clamp(1.75rem,4vw,2.5rem);font-weight:900;text-align:center;margin-bottom:var(--space-12);color:var(--color-secondary-dark)">
        ${t('landing.testimonials_title')}
      </h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:var(--space-6)">
        ${[
          {name:t('landing.t1_name'), role:t('landing.t1_role'), lang:t('landing.t1_lang'), quote:t('landing.t1_quote'), stars:5},
          {name:t('landing.t2_name'), role:t('landing.t2_role'), lang:t('landing.t2_lang'), quote:t('landing.t2_quote'), stars:5},
          {name:t('landing.t3_name'), role:t('landing.t3_role'), lang:t('landing.t3_lang'), quote:t('landing.t3_quote'), stars:5},
        ].map(tm => `
          <div class="card card-hover">
            <div style="display:flex;gap:4px;margin-bottom:var(--space-4);color:var(--color-primary);font-size:0.9rem;letter-spacing:2px">
              ${'★'.repeat(tm.stars)}
            </div>
            <p style="color:var(--text-secondary);font-size:var(--text-sm);line-height:1.7;font-style:italic;margin-bottom:var(--space-4)">"${tm.quote}"</p>
            <div style="display:flex;align-items:center;gap:var(--space-3)">
              <div class="avatar avatar-sm" style="background:var(--gradient-secondary)">${tm.name.split(' ').map(w=>w[0]).join('')}</div>
              <div>
                <div style="font-weight:600;font-size:var(--text-sm)">${tm.name}</div>
                <div style="font-size:var(--text-xs);color:var(--text-muted)">${tm.role} · ${tm.lang}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- CTA BANNER -->
  <section style="padding:var(--space-20) var(--space-8)">
    <div style="max-width:900px;margin:0 auto">
      <div style="
        text-align:center;
        padding:var(--space-16) var(--space-8);
        border-radius:var(--radius-2xl);
        background:linear-gradient(135deg, rgba(27,54,93,0.09) 0%, rgba(232,150,123,0.16) 100%);
        border:1px solid rgba(27,54,93,0.22);
        position:relative;overflow:hidden;
      ">
        <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 0%, rgba(232,150,123,0.20), transparent 70%);"></div>
        <div style="position:relative;z-index:1">
          <h2 style="font-family:'Outfit',sans-serif;font-size:clamp(1.75rem,4vw,2.5rem);font-weight:900;margin-bottom:var(--space-4)">
            ${t('landing.cta_title')}
          </h2>
          <p style="color:var(--text-secondary);font-size:var(--text-lg);margin-bottom:var(--space-8)">
            ${t('landing.cta_desc')}
          </p>
          <a href="#register" class="btn btn-primary btn-xl">
            ${t('landing.cta_btn').replace(/🎉/g, '').trim()}
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer style="border-top:1px solid var(--border);padding:var(--space-12) var(--space-8)">
    <div style="max-width:1100px;margin:0 auto;display:flex;flex-wrap:wrap;gap:var(--space-8);justify-content:space-between;align-items:start">
      <div>
        <div style="font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:var(--text-xl);font-weight:800;margin-bottom:var(--space-3)">
          <span style="color:var(--color-primary)">Lingua</span><span style="color:var(--color-secondary-dark)">AI</span>
        </div>
        <p style="color:var(--text-muted);font-size:var(--text-sm);max-width:280px">
          ${t('landing.footer_desc')}
        </p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:var(--space-8)">
        <div>
          <div style="font-weight:600;font-size:var(--text-sm);margin-bottom:var(--space-3)">${t('landing.footer_product')}</div>
          ${[t('landing.footer_p1'),t('landing.footer_p2'),t('landing.footer_p3'),t('landing.footer_p4')].map(l=>`<div style="color:var(--text-muted);font-size:var(--text-sm);margin-bottom:var(--space-2)">${l}</div>`).join('')}
        </div>
        <div>
          <div style="font-weight:600;font-size:var(--text-sm);margin-bottom:var(--space-3)">${t('landing.footer_legal')}</div>
          ${[t('landing.footer_l1'),t('landing.footer_l2'),t('landing.footer_l3'),t('landing.footer_l4')].map(l=>`<div style="color:var(--text-muted);font-size:var(--text-sm);margin-bottom:var(--space-2)">${l}</div>`).join('')}
        </div>
      </div>
    </div>
    <div style="max-width:1100px;margin:var(--space-8) auto 0;padding-top:var(--space-6);border-top:1px solid var(--border);text-align:center;color:var(--text-muted);font-size:var(--text-xs)">
      ${t('landing.footer_copyright')}
    </div>
  </footer>
  `;

  // Scroll-triggered animations
  setTimeout(initRevealAnimations, 100);
}

/* ---- Toast System ----------------------------------------- */
function showToast(message, type = 'info', duration = 3500, title = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const titles = { success: t('common.success'), error: t('common.error'), warning: t('common.attention'), info: t('common.info') };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-title">${title || titles[type]}</div>
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>
    <button class="toast-close" onclick="this.closest('.toast').remove()">Fermer</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function showBadgeToast(badge) {
  if (!badge) return;
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast toast-success';
  toast.style.borderLeft = '4px solid var(--color-accent)';
  toast.style.background = 'rgba(var(--color-accent-rgb), 0.08)';
  toast.innerHTML = `
    <div class="toast-icon" style="font-size:1.5rem">${badge.icon}</div>
    <div class="toast-content">
      <div class="toast-title" style="color:var(--color-accent)">${t('common.badge_unlocked')}</div>
      <div class="toast-message"><strong>${badge.name}</strong> — ${badge.description}</div>
      <div style="font-size:10px;color:var(--color-accent);font-weight:700;margin-top:4px">+${badge.xp} XP</div>
    </div>
    <button class="toast-close" onclick="this.closest('.toast').remove()">✕</button>
  `;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 5000);
}

function showXPGain(amount, reason = '') {
  const el = document.createElement('div');
  el.className = 'xp-particle';
  el.textContent = `+${amount} XP`;
  el.style.left = `${Math.random() * 60 + 20}%`;
  el.style.top = '70%';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}

/* ---- Loading --------------------------------------------- */
function showLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.classList.add('active');
}
function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.classList.remove('active');
}

/* ---- Utility Functions ----------------------------------- */
function animateCounter(el, target, duration = 1200) {
  const start = 0;
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function initRevealAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function getLangName(langId) {
  const lang = LinguaData.languages?.find(l => l.id === langId);
  if (!lang) return langId;
  return (lang.names && lang.names[window.currentLang]) ? lang.names[window.currentLang] : (lang.name || langId);
}

function getLangFlag(langId) {
  return LinguaData.languages?.find(l => l.id === langId)?.flag || '🌍';
}

/* ---- Vocabulary Translation Helper ----------------------- */
// Dictionary of EN vocab translations per UI language
const _vocabTranslations = {
  // EN words → {fr, en, es}
  'hello':          {fr:'bonjour',           en:'hello',               es:'hola'},
  'goodbye':        {fr:'au revoir',          en:'goodbye',             es:'adiós'},
  'thank you':      {fr:'merci',              en:'thank you',           es:'gracias'},
  'please':         {fr:'s\'il vous plaît',   en:'please',              es:'por favor'},
  'yes':            {fr:'oui',               en:'yes',                 es:'sí'},
  'no':             {fr:'non',               en:'no',                  es:'no'},
  'house':          {fr:'maison',             en:'house',               es:'casa'},
  'book':           {fr:'livre',              en:'book',                es:'libro'},
  'water':          {fr:'eau',               en:'water',               es:'agua'},
  'food':           {fr:'nourriture',         en:'food',                es:'comida'},
  'family':         {fr:'famille',            en:'family',              es:'familia'},
  'friend':         {fr:'ami(e)',             en:'friend',              es:'amigo/a'},
  'work':           {fr:'travail',            en:'work',                es:'trabajo'},
  'school':         {fr:'école',              en:'school',              es:'escuela'},
  'car':            {fr:'voiture',            en:'car',                 es:'coche'},
  'beautiful':      {fr:'beau/belle',         en:'beautiful',           es:'hermoso/a'},
  'big':            {fr:'grand(e)',           en:'big',                 es:'grande'},
  'small':          {fr:'petit(e)',           en:'small',               es:'pequeño/a'},
  'happy':          {fr:'heureux/heureuse',   en:'happy',               es:'feliz'},
  'tired':          {fr:'fatigué(e)',         en:'tired',               es:'cansado/a'},
  'doctor':         {fr:'médecin',            en:'doctor',              es:'médico/a'},
  'teacher':        {fr:'professeur',         en:'teacher',             es:'profesor/a'},
  'morning':        {fr:'matin',              en:'morning',             es:'mañana'},
  'evening':        {fr:'soir',              en:'evening',             es:'tarde/noche'},
  'week':           {fr:'semaine',            en:'week',                es:'semana'},
  'money':          {fr:'argent',             en:'money',               es:'dinero'},
  'street':         {fr:'rue',               en:'street',              es:'calle'},
  'city':           {fr:'ville',              en:'city',                es:'ciudad'},
  'country':        {fr:'pays',              en:'country',             es:'país'},
  'language':       {fr:'langue',             en:'language',            es:'idioma'},
  'understand':     {fr:'comprendre',         en:'understand',          es:'entender'},
  'important':      {fr:'important(e)',       en:'important',           es:'importante'},
  'different':      {fr:'différent(e)',       en:'different',           es:'diferente'},
  'together':       {fr:'ensemble',           en:'together',            es:'juntos'},
  'problem':        {fr:'problème',           en:'problem',             es:'problema'},
  'experience':     {fr:'expérience',         en:'experience',          es:'experiencia'},
  'opportunity':    {fr:'opportunité',        en:'opportunity',         es:'oportunidad'},
  'responsibility': {fr:'responsabilité',     en:'responsibility',      es:'responsabilidad'},
  'achievement':    {fr:'réussite',           en:'achievement',         es:'logro'},
  'negotiation':    {fr:'négociation',        en:'negotiation',         es:'negociación'},
  'nevertheless':   {fr:'néanmoins',          en:'nevertheless',        es:'sin embargo'},
  'furthermore':    {fr:'de plus',            en:'furthermore',         es:'además'},
  'however':        {fr:'cependant',          en:'however',             es:'sin embargo'},
  'although':       {fr:'bien que',           en:'although',            es:'aunque'},
  'suggest':        {fr:'suggérer',           en:'suggest',             es:'sugerir'},
  // ES words → {fr, en, es}
  'hola':           {fr:'bonjour/salut',      en:'hello/hi',            es:'hola'},
  'gracias':        {fr:'merci',              en:'thank you',           es:'gracias'},
  'por favor':      {fr:'s\'il vous plaît',   en:'please',              es:'por favor'},
  'casa':           {fr:'maison',             en:'house',               es:'casa'},
  'libro':          {fr:'livre',              en:'book',                es:'libro'},
  'agua':           {fr:'eau',               en:'water',               es:'agua'},
  'familia':        {fr:'famille',            en:'family',              es:'familia'},
  'amigo/a':        {fr:'ami(e)',             en:'friend',              es:'amigo/a'},
  'trabajo':        {fr:'travail',            en:'work/job',            es:'trabajo'},
  'escuela':        {fr:'école',              en:'school',              es:'escuela'},
  'bonito/a':       {fr:'beau/belle',         en:'beautiful/pretty',    es:'bonito/a'},
  'grande':         {fr:'grand(e)',           en:'big/large',           es:'grande'},
  'pequeño/a':      {fr:'petit(e)',           en:'small/little',        es:'pequeño/a'},
  'feliz':          {fr:'heureux/heureuse',   en:'happy',               es:'feliz'},
  'cansado/a':      {fr:'fatigué(e)',         en:'tired',               es:'cansado/a'},
  'ciudad':         {fr:'ville',              en:'city',                es:'ciudad'},
  'dinero':         {fr:'argent',             en:'money',               es:'dinero'},
  'comida':         {fr:'nourriture/repas',   en:'food/meal',           es:'comida'},
  'tiempo':         {fr:'temps/météo',        en:'time/weather',        es:'tiempo'},
  'importante':     {fr:'important(e)',       en:'important',           es:'importante'}
};

function getWordTranslation(word) {
  const uiLang = window.currentLang || 'fr';
  const key = (word.word || '').toLowerCase();
  if (_vocabTranslations[key] && _vocabTranslations[key][uiLang]) {
    return _vocabTranslations[key][uiLang];
  }
  // Fallback: use stored translation (French)
  return word.translation || '';
}

function getWordExampleTranslation(word) {
  const uiLang = window.currentLang || 'fr';
  if (uiLang === 'fr') return word.exampleTranslation || '';
  // For EN/ES: show the example itself (it's already in the target language)
  return word.example || '';
}

function getUiLangFlag() {
  const flags = { fr: '🇫🇷', en: '🇬🇧', es: '🇪🇸' };
  return flags[window.currentLang || 'fr'] || '🌍';
}



function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(window.currentLang + '-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function confetti() {
  const colors = ['var(--color-primary)','var(--color-secondary)','var(--color-accent)','var(--color-success)','#ff6b9d'];
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'confetti-particle';
      p.style.cssText = `
        left:${Math.random() * 100}vw;
        top:-20px;
        background:${colors[Math.floor(Math.random() * colors.length)]};
        width:${6 + Math.random() * 8}px;
        height:${6 + Math.random() * 8}px;
        animation-duration:${1.5 + Math.random()}s;
        animation-delay:${Math.random() * 0.5}s;
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2500);
    }, i * 30);
  }
}

/* ---- Navbar Event Listeners ------------------------------ */
function initNavbarEvents() {
  // Language dropdown
  const langBtn = document.getElementById('lang-selector-btn');
  const langDropdown = document.getElementById('lang-dropdown');
  if (langBtn && langDropdown) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langDropdown.classList.toggle('open');
      userDropdown?.classList.remove('open');
    });
    langDropdown.querySelectorAll('.lang-option').forEach(opt => {
      opt.addEventListener('click', () => {
        // ✅ changeInterfaceLang sauvegarde dans le profil ET applique la langue
        const changeLang = window.changeInterfaceLang || setLang;
        changeLang(opt.dataset.lang);
        langDropdown.classList.remove('open');
      });
    });
  }

  // User menu dropdown
  const userBtn = document.getElementById('user-menu-btn');
  const userDropdown = document.getElementById('user-dropdown');
  if (userBtn && userDropdown) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle('open');
      langDropdown?.classList.remove('open');
    });
  }

  // Close dropdowns on outside click
  document.addEventListener('click', () => {
    langDropdown?.classList.remove('open');
    userDropdown?.classList.remove('open');
  });

  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      LinguaEngine.logout();
      showToast(t('auth.logged_out'), 'info');
      AppRouter.navigate('landing');
    });
  }
}

/* ---- App Initialization ---------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved language — prioritize user profile interfaceLang
  const user0 = LinguaEngine.getCurrentUser();
  const savedLang = (user0 && user0.interfaceLang) || localStorage.getItem('linguaai_ui_lang') || 'fr';
  window.currentLang = savedLang;
  document.documentElement.lang = savedLang;
  localStorage.setItem('linguaai_ui_lang', savedLang); // sync localStorage
  const flags = { fr: '🇫🇷', en: '🇬🇧', es: '🇪🇸' };
  const codes = { fr: 'FR', en: 'EN', es: 'ES' };
  const flagEl = document.getElementById('current-lang-flag');
  const codeEl = document.getElementById('current-lang-code');
  if (flagEl) flagEl.textContent = flags[savedLang] || '🇫🇷';
  if (codeEl) codeEl.textContent = codes[savedLang] || 'FR';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Update streak on load
  const user = LinguaEngine.getCurrentUser();
  if (user) LinguaEngine.updateStreak(user);

  // Init navbar events
  initNavbarEvents();

  // Start router
  AppRouter.init();

  console.log('%cLinguaAI', 'color:#1B365D;font-size:24px;font-weight:900;font-family:"Playfair Display",serif;font-style:italic');
  console.log('%cPlateforme d\'apprentissage IA — v1.0', 'color:#E8967B;font-size:12px');
});

// Make key functions globally accessible
window.t = t;
window.showToast = showToast;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.confetti = confetti;
window.showXPGain = showXPGain;
window.AppRouter = AppRouter;
window.animateCounter = animateCounter;
window.initRevealAnimations = initRevealAnimations;
window.getLangName = getLangName;
window.getLangFlag = getLangFlag;
window.getWordTranslation = getWordTranslation;
window.getWordExampleTranslation = getWordExampleTranslation;
window.getUiLangFlag = getUiLangFlag;
window.setLang = setLang; // ✅ export global pour auth.js et autres modules

// ✅ Helper : change la langue d'interface ET sauvegarde dans le profil
window.changeInterfaceLang = function(lang) {
  if (!i18n[lang]) return;
  // Mettre à jour le profil utilisateur en base
  const user = LinguaEngine.getCurrentUser();
  if (user) {
    user.interfaceLang = lang;
    LinguaEngine.saveCurrentUser(user);
  }
  setLang(lang);
};

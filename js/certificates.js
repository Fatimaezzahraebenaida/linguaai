/* ============================================================
   LinguaAI — Certificates & Admin Module (certificates.js)
   Mes certificats, A4 Landscape Preview, QR Verification,
   PDF Download, Notifications & Admin Console
   ============================================================ */

(function() {
  'use strict';

  const CERT_LANGUAGES = ['fr', 'en', 'ar', 'es', 'it', 'pt'];

  const LANG_NAMES = {
    fr: { fr: 'Français', en: 'French', es: 'Francés', it: 'Francese', pt: 'Francês', ar: 'الفرنسية' },
    en: { fr: 'Anglais', en: 'English', es: 'Inglés', it: 'Inglese', pt: 'Inglês', ar: 'الإنجليزية' },
    ar: { fr: 'Arabe', en: 'Arabic', es: 'Árabe', it: 'Arabo', pt: 'Árabe', ar: 'العربية' },
    es: { fr: 'Espagnol', en: 'Spanish', es: 'Español', it: 'Spagnolo', pt: 'Espanhol', ar: 'الإسبانية' },
    it: { fr: 'Italien', en: 'Italian', es: 'Italiano', it: 'Italiano', pt: 'Italiano', ar: 'الإيطالية' },
    pt: { fr: 'Portugais', en: 'Portuguese', es: 'Portugués', it: 'Portoghese', pt: 'Português', ar: 'البرتغالية' }
  };

  const CERT_COPY = {
    fr: {
      pageTitle: 'Mes certificats',
      pageSub: 'Suivez votre progression et téléchargez vos certificats officiels LinguaAI.',
      emptyMsg: "Vous n’avez pas encore obtenu de certificat. Continuez votre apprentissage pour débloquer votre premier certificat !",
      progressTitle: 'Conditions pour obtenir votre certificat',
      viewBtn: 'Voir le certificat',
      pdfBtn: 'Télécharger en PDF',
      verifyBtn: 'Vérifier le certificat',
      certLangLabel: 'Langue du certificat',
      obtainedOn: 'Obtenu le',
      title: 'CERTIFICAT DE RÉUSSITE',
      awardedTo: 'Ce certificat est décerné à',
      forCompleting: 'Pour avoir terminé avec succès sa formation personnalisée en',
      atLevel: 'au niveau',
      duration: "Durée d'apprentissage",
      daysUnit: 'jours actifs',
      finalScore: 'Note finale',
      progress: 'Progression',
      issuedAt: "Date d'obtention",
      certNo: 'Numéro du certificat',
      signature: 'Signature numérique',
      board: 'Direction Pédagogique LinguaAI',
      scanQr: 'Vérification QR',
      notificationsTitle: 'Notifications récentes',
      markRead: 'Tout marquer comme lu',
      adminBtn: 'Espace Administrateur',
      validLabel: 'Valide',
      revokedLabel: 'Révoqué',
      levelRule: 'Un certificat est délivré à chaque niveau atteint : toutes les leçons du niveau terminées, ou au moins 70 % de bonnes réponses sur 5 questions de quiz ou plus. Le certificat de fin de formation suit les critères ci-dessous.',
      criteriaPrefix: 'Critères configurés :',
      allLessonsReq: 'Toutes les leçons terminées',
      oneLessonReq: 'Au moins 1 leçon',
      activeDaysLbl: 'Jours actifs',
      reqLessonsLbl: 'Leçons obligatoires',
      exercisesDoneLbl: 'Exercices réalisés',
      validatedTag: '(Validé)',
      closeBtn: 'Fermer',
      verifyPageTitle: 'Vérification de certificat',
      verifyPageSub: "Contrôlez l'authenticité d'un certificat LinguaAI par son identifiant unique.",
      verifyBtnShort: 'Vérifier',
      notFoundTitle: 'Certificat introuvable',
      validTitle: 'Certificat authentique et valide',
      revokedTitle: 'Certificat révoqué',
      holderLbl: 'Titulaire :',
      adminTitle: 'Administration des certificats',
      adminSub: "Configurez les critères d'obtention, consultez les statistiques et gérez les certificats délivrés.",
      backToCerts: 'Retour à Mes certificats',
      adminCondTitle: "Conditions d'obtention configurables",
      minDaysLbl: 'Jours actifs minimum',
      minProgLbl: 'Progression minimum (%)',
      minScoreLbl: 'Note finale minimum (%)',
      minExLbl: 'Exercices minimum',
      saveBtn: 'Enregistrer',
      issuedListTitle: 'Certificats délivrés',
      searchPlaceholder: 'Rechercher étudiant / ID...',
      allLangsOpt: 'Toutes langues',
      allLevelsOpt: 'Tous niveaux',
      filterBtn: 'Filtrer',
      noCertsFound: 'Aucun certificat trouvé.',
      totalIssued: 'Total délivrés',
      validCerts: 'Certificats valides',
      revokedCerts: 'Certificats révoqués',
      certifiedLangs: 'Langues certifiées',
      revokeBtn: 'Révoquer',
      reactivateBtn: 'Réactiver'
    },
    en: {
      pageTitle: 'My Certificates',
      pageSub: 'Track your requirements and download your official LinguaAI certificates.',
      emptyMsg: "You haven't earned a certificate yet. Keep learning to unlock your first certificate!",
      progressTitle: 'Requirements to earn your certificate',
      viewBtn: 'View Certificate',
      pdfBtn: 'Download PDF',
      verifyBtn: 'Verify Certificate',
      certLangLabel: 'Certificate language',
      obtainedOn: 'Issued on',
      title: 'CERTIFICATE OF ACHIEVEMENT',
      awardedTo: 'This certificate is awarded to',
      forCompleting: 'For successfully completing the personalized training in',
      atLevel: 'at level',
      duration: 'Learning duration',
      daysUnit: 'active days',
      finalScore: 'Final score',
      progress: 'Progress',
      issuedAt: 'Date of issue',
      certNo: 'Certificate ID',
      signature: 'Digital signature',
      board: 'LinguaAI Academic Board',
      scanQr: 'QR Verification',
      notificationsTitle: 'Recent notifications',
      markRead: 'Mark all as read',
      adminBtn: 'Admin Console',
      validLabel: 'Valid',
      revokedLabel: 'Revoked',
      levelRule: 'You earn a certificate for each level you reach: all lessons of the level completed, or at least 70% correct on 5 or more quiz questions. The full-course certificate follows the criteria below.',
      criteriaPrefix: 'Configured criteria:',
      allLessonsReq: 'All lessons completed',
      oneLessonReq: 'At least 1 lesson',
      activeDaysLbl: 'Active days',
      reqLessonsLbl: 'Required lessons',
      exercisesDoneLbl: 'Exercises completed',
      validatedTag: '(Validated)',
      closeBtn: 'Close',
      verifyPageTitle: 'Certificate Verification',
      verifyPageSub: 'Verify the authenticity of a LinguaAI certificate using its unique ID.',
      verifyBtnShort: 'Verify',
      notFoundTitle: 'Certificate not found',
      validTitle: 'Authentic and valid certificate',
      revokedTitle: 'Revoked certificate',
      holderLbl: 'Holder:',
      adminTitle: 'Certificate Administration',
      adminSub: 'Configure requirements, view statistics, and manage issued certificates.',
      backToCerts: 'Back to My Certificates',
      adminCondTitle: 'Configurable Requirements',
      minDaysLbl: 'Minimum active days',
      minProgLbl: 'Minimum progress (%)',
      minScoreLbl: 'Minimum final score (%)',
      minExLbl: 'Minimum exercises',
      saveBtn: 'Save',
      issuedListTitle: 'Issued Certificates',
      searchPlaceholder: 'Search student / ID...',
      allLangsOpt: 'All languages',
      allLevelsOpt: 'All levels',
      filterBtn: 'Filter',
      noCertsFound: 'No certificates found.',
      totalIssued: 'Total issued',
      validCerts: 'Valid certificates',
      revokedCerts: 'Revoked certificates',
      certifiedLangs: 'Certified languages',
      revokeBtn: 'Revoke',
      reactivateBtn: 'Reactivate'
    },
    es: {
      pageTitle: 'Mis certificados',
      pageSub: 'Sigue tu progreso y descarga tus certificados oficiales de LinguaAI.',
      emptyMsg: 'Aún no has obtenido ningún certificado. ¡Sigue aprendiendo para desbloquear tu primer certificado!',
      progressTitle: 'Condiciones para obtener tu certificado',
      viewBtn: 'Ver el certificado',
      pdfBtn: 'Descargar en PDF',
      verifyBtn: 'Verificar certificado',
      certLangLabel: 'Idioma del certificado',
      obtainedOn: 'Obtenido el',
      title: 'CERTIFICADO DE LOGRO',
      awardedTo: 'Se otorga este certificado a',
      forCompleting: 'Por haber completado con éxito su formación personalizada en',
      atLevel: 'en el nivel',
      duration: 'Duración de aprendizaje',
      daysUnit: 'días activos',
      finalScore: 'Nota final',
      progress: 'Progreso',
      issuedAt: 'Fecha de emisión',
      certNo: 'Número de certificado',
      signature: 'Firma digital',
      board: 'Dirección Académica LinguaAI',
      scanQr: 'Verificación QR',
      notificationsTitle: 'Notificaciones recientes',
      markRead: 'Marcar todo como leído',
      adminBtn: 'Espacio Administrador',
      validLabel: 'Válido',
      revokedLabel: 'Revocado',
      levelRule: 'Obtienes un certificado por cada nivel alcanzado: todas las lecciones del nivel completadas, o al menos un 70 % de aciertos en 5 o más preguntas de quiz. El certificado final sigue los criterios siguientes.',
      criteriaPrefix: 'Criterios configurados:',
      allLessonsReq: 'Todas las lecciones completadas',
      oneLessonReq: 'Al menos 1 lección',
      activeDaysLbl: 'Días activos',
      reqLessonsLbl: 'Lecciones obligatorias',
      exercisesDoneLbl: 'Ejercicios realizados',
      validatedTag: '(Validado)',
      closeBtn: 'Cerrar',
      verifyPageTitle: 'Verificación de certificado',
      verifyPageSub: 'Verifica la autenticidad de un certificado LinguaAI mediante su identificador único.',
      verifyBtnShort: 'Verificar',
      notFoundTitle: 'Certificado no encontrado',
      validTitle: 'Certificado auténtico y válido',
      revokedTitle: 'Certificado revocado',
      holderLbl: 'Titular:',
      adminTitle: 'Administración de certificados',
      adminSub: 'Configura los requisitos, consulta las estadísticas y gestiona los certificados emitidos.',
      backToCerts: 'Volver a Mis certificados',
      adminCondTitle: 'Condiciones configurables',
      minDaysLbl: 'Días activos mínimos',
      minProgLbl: 'Progreso mínimo (%)',
      minScoreLbl: 'Nota final mínima (%)',
      minExLbl: 'Ejercicios mínimos',
      saveBtn: 'Guardar',
      issuedListTitle: 'Certificados emitidos',
      searchPlaceholder: 'Buscar estudiante / ID...',
      allLangsOpt: 'Todos los idiomas',
      allLevelsOpt: 'Todos los niveles',
      filterBtn: 'Filtrar',
      noCertsFound: 'No se encontraron certificados.',
      totalIssued: 'Total emitidos',
      validCerts: 'Certificados válidos',
      revokedCerts: 'Certificados revocados',
      certifiedLangs: 'Idiomas certificados',
      revokeBtn: 'Revocar',
      reactivateBtn: 'Reactivar'
    },
    ar: {
      pageTitle: 'شهاداتي',
      levelRule: 'تحصل على شهادة عند بلوغ كل مستوى: إكمال جميع دروس المستوى، أو 70% على الأقل من الإجابات الصحيحة في 5 أسئلة اختبار أو أكثر. أما شهادة نهاية التكوين فتتبع الشروط أدناه.',
      pageSub: 'تابع تقدمك وحمّل شهاداتك الرسمية من منصة LinguaAI.',
      emptyMsg: 'لم تحصل على أي شهادة بعد. واصل التعلم لفتح أول شهادة لك!',
      progressTitle: 'شروط الحصول على الشهادة',
      viewBtn: 'عرض الشهادة',
      pdfBtn: 'تحميل PDF',
      verifyBtn: 'التحقق من الشهادة',
      certLangLabel: 'لغة الشهادة',
      obtainedOn: 'تاريخ الإصدار',
      title: 'شهادة إتمام ونجاح',
      awardedTo: 'تُمنح هذه الشهادة إلى',
      forCompleting: 'لإتمامه بنجاح البرنامج التدريبي المخصص في لغة',
      atLevel: 'بالمستوى',
      duration: 'مدة التعلم',
      daysUnit: 'يوماً نشطاً',
      finalScore: 'النتيجة النهائية',
      progress: 'نسبة التقدم',
      issuedAt: 'تاريخ الإصدار',
      certNo: 'رقم الشهادة',
      signature: 'التوقيع الرقمي',
      board: 'الإدارة الأكاديمية LinguaAI',
      scanQr: 'التحقق عبر QR',
      notificationsTitle: 'الإشعارات الأخيرة',
      markRead: 'تحديد الكل كمقروء'
    },
    it: {
      pageTitle: 'I miei certificati',
      pageSub: 'Monitora i tuoi progressi e scarica i tuoi certificati ufficiali LinguaAI.',
      emptyMsg: 'Non hai ancora ottenuto nessun certificato. Continua a imparare per sbloccare il tuo primo certificato!',
      progressTitle: 'Requisiti per ottenere il certificato',
      viewBtn: 'Visualizza certificato',
      pdfBtn: 'Scarica PDF',
      verifyBtn: 'Verifica certificato',
      certLangLabel: 'Lingua del certificato',
      obtainedOn: 'Rilasciato il',
      title: 'CERTIFICATO DI COMPLETAMENTO',
      awardedTo: 'Questo certificato è conferito a',
      forCompleting: 'Per aver completato con successo la formazione personalizzata in',
      atLevel: 'al livello',
      duration: 'Durata di apprendimento',
      daysUnit: 'giorni attivi',
      finalScore: 'Punteggio finale',
      progress: 'Avanzamento',
      issuedAt: 'Data di rilascio',
      certNo: 'Numero certificato',
      signature: 'Firma digitale',
      board: 'Direzione Accademica LinguaAI',
      scanQr: 'Verifica QR',
      notificationsTitle: 'Notifiche recenti',
      markRead: 'Segna tutto come letto'
    },
    pt: {
      pageTitle: 'Meus certificados',
      pageSub: 'Acompanhe o seu progresso e descarregue os seus certificados oficiais LinguaAI.',
      emptyMsg: 'Ainda não obteve nenhum certificado. Continue a aprender para desbloquear o seu primeiro certificado!',
      progressTitle: 'Condições para obter o certificado',
      viewBtn: 'Ver certificado',
      pdfBtn: 'Descarregar PDF',
      verifyBtn: 'Verificar certificado',
      certLangLabel: 'Idioma do certificado',
      obtainedOn: 'Emitido em',
      title: 'CERTIFICADO DE CONCLUSÃO',
      awardedTo: 'Este certificado é concedido a',
      forCompleting: 'Por concluir com êxito a sua formação personalizada em',
      atLevel: 'no nível',
      duration: 'Duração de aprendizagem',
      daysUnit: 'dias ativos',
      finalScore: 'Nota final',
      progress: 'Progresso',
      issuedAt: 'Data de emissão',
      certNo: 'Número do certificado',
      signature: 'Assinatura digital',
      board: 'Direção Académica LinguaAI',
      scanQr: 'Verificação QR',
      notificationsTitle: 'Notificações recentes',
      markRead: 'Marcar tudo como lido'
    }
  };

  function getCopy(lang) {
    return CERT_COPY[lang] || CERT_COPY[window.currentLang] || CERT_COPY.fr;
  }

  function getLangLabel(targetLang, displayLang) {
    const dl = displayLang || window.currentLang || 'fr';
    return (LANG_NAMES[targetLang] && LANG_NAMES[targetLang][dl]) || targetLang.toUpperCase();
  }

  function renderQrSvg(matrix, sizePx = 88) {
    if (!Array.isArray(matrix) || !matrix.length) {
      return `<div style="width:${sizePx}px;height:${sizePx}px;border:1px solid #C9A24D;display:flex;align-items:center;justify-content:center;font-size:10px;color:#1B365D">QR</div>`;
    }
    const n = matrix.length;
    const rects = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          rects.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#1B365D"/>`);
        }
      }
    }
    const vb = n + 4;
    return `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border:1.5px solid #C9A24D;border-radius:6px;display:block">${rects.join('')}</svg>`;
  }

  function buildCertificateSheetHTML(cert, displayLang, qrMatrix) {
    const dl = CERT_COPY[displayLang] ? displayLang : 'fr';
    const c = CERT_COPY[dl];
    const isRtl = dl === 'ar';
    const targetName = getLangLabel(cert.language, dl);
    const fullName = `${cert.first_name || ''} ${cert.last_name || ''}`.trim();
    const issuedDate = String(cert.issued_at || '').slice(0, 10);
    const verifyUrl = `${window.location.origin}/#verify/id=${cert.certificate_uid}`;

    return `
      <div class="cert-a4-sheet ${isRtl ? 'cert-rtl' : ''}" dir="${isRtl ? 'rtl' : 'ltr'}">
        <div class="cert-a4-inner cert-ribbon-layout">
          <div class="cert-corner cert-tl"></div>
          <div class="cert-corner cert-tr"></div>
          <div class="cert-corner cert-bl"></div>
          <div class="cert-corner cert-br"></div>

          <!-- Left / Main Column -->
          <div class="cert-main-col">
            <div class="cert-top-brand">
              <div class="cert-brand">Lingua<span style="color:#D1785B">AI</span></div>
              <span class="cert-brand-sep"></span>
              <span class="cert-brand-sub">${c.board}</span>
            </div>

            <div class="cert-date-line">${c.issuedAt} : ${issuedDate}</div>

            <div class="cert-student-name">${fullName}</div>

            <div class="cert-awarded-to">${c.forCompleting}</div>

            <div class="cert-course-title">
              ${targetName} — <span class="cert-level-pill">${c.atLevel} ${cert.level}</span>
            </div>

            <div class="cert-practice-summary">
              <span><strong>${cert.active_days}</strong> ${c.daysUnit}</span>
              <span>·</span>
              <span><strong>${cert.lessons_completed || 0}</strong> leçons</span>
              <span>·</span>
              <span><strong>${cert.exercises_completed || 0}</strong> exercices</span>
              ${cert.final_score ? `<span>·</span>
              <span>${c.finalScore} : <strong>${Math.round(cert.final_score)} %</strong></span>` : ''}
              ${cert.progress_percent ? `<span>·</span>
              <span>${c.progress} : <strong>${Math.round(cert.progress_percent)} %</strong></span>` : ''}
            </div>

            <div class="cert-sig-block">
              <div class="cert-sig-script">LinguaAI</div>
              <div class="cert-sig-line"></div>
              <div class="cert-sig-label">${c.signature} · ${c.board}</div>
              <div class="cert-uid-line">${c.certNo} : <strong>${cert.certificate_uid}</strong></div>
            </div>
          </div>

          <!-- Right Ribbon Column (Coursera-style banner + circular seal + QR) -->
          <div class="cert-side-col">
            <div class="cert-ribbon-banner">
              <div class="cert-ribbon-title">${c.title}</div>
              <div class="cert-official-seal">
                <div class="cert-official-seal-ring">
                  <span class="cert-seal-top-txt">LINGUAAI · ${cert.level}</span>
                  <span class="cert-seal-center-brand">LinguaAI</span>
                  <span class="cert-seal-bot-txt">${Math.round(cert.final_score || cert.progress_percent)}% · ${cert.active_days}J</span>
                </div>
              </div>
            </div>

            <div class="cert-verify-footer">
              <div class="cert-qr-box" data-qr-uid="${cert.certificate_uid}">
                ${renderQrSvg(qrMatrix, 72)}
              </div>
              <div class="cert-verify-text">
                <div><strong>${c.scanQr}</strong></div>
                <div style="word-break:break-all;font-size:0.6rem;color:#6A7B94">${verifyUrl}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---- Congratulations Modal + Notification ----------------- */
  window.onCertificateIssued = function(cert, notification) {
    if (typeof confetti === 'function') confetti();
    const langName = getLangLabel(cert.language, window.currentLang || 'fr');
    const msg = notification?.message ||
      `Félicitations ${cert.first_name} ! Vous avez terminé votre formation en ${langName} et obtenu le niveau ${cert.level}. Votre certificat est maintenant disponible.`;

    if (typeof showToast === 'function') {
      showToast(msg, 'success', 6000, 'Certificat débloqué');
    }

    const existing = document.getElementById('cert-congrats-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'cert-congrats-modal';
    modal.className = 'cert-modal-overlay';
    modal.innerHTML = `
      <div class="cert-modal-card animate-bounce-in" style="max-width:540px;text-align:center">
        <div class="cert-gold-seal" style="margin:0 auto var(--space-4)">
          <div class="cert-seal-inner">
            <span class="cert-seal-level">${cert.level}</span>
            <span class="cert-seal-sub">LinguaAI</span>
          </div>
        </div>
        <h2 style="font-size:var(--text-2xl);margin-bottom:var(--space-3);color:var(--color-primary)">
          Félicitations ${cert.first_name} !
        </h2>
        <p style="color:var(--text-secondary);font-size:var(--text-base);line-height:1.65;margin-bottom:var(--space-6)">
          ${msg}
        </p>
        <div style="display:flex;gap:var(--space-3);justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="downloadCertificatePdf('${cert.certificate_uid}');document.getElementById('cert-congrats-modal')?.remove()">
            Télécharger en PDF
          </button>
          <button class="btn btn-ghost" onclick="document.getElementById('cert-congrats-modal')?.remove();AppRouter.navigate('certificates')">
            Voir mes certificats
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  window.downloadCertificatePdf = function(uid, displayLang) {
    const lang = displayLang || window.currentLang || 'fr';
    const url = `/api/certificates/pdf?uid=${encodeURIComponent(uid)}&lang=${encodeURIComponent(lang)}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${uid}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  window.openCertificateModal = async function(cert, defaultDisplayLang) {
    let dl = defaultDisplayLang || window.currentLang || 'fr';
    let qrMatrix = null;
    try {
      const r = await fetch(`/api/certificates/verify?uid=${encodeURIComponent(cert.certificate_uid)}`);
      if (r.ok) {
        const d = await r.json();
        qrMatrix = d.qrMatrix || null;
      }
    } catch {}

    const existing = document.getElementById('cert-viewer-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'cert-viewer-modal';
    modal.className = 'cert-modal-overlay';

    const renderBody = () => {
      const c = getCopy(dl);
      modal.innerHTML = `
        <div class="cert-modal-card cert-modal-wide animate-scale-in">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);margin-bottom:var(--space-4);flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap">
              <label style="font-size:var(--text-xs);font-weight:700;color:var(--text-secondary)">${c.certLangLabel} :</label>
              <select id="cert-modal-lang-select" class="select" style="width:auto;padding:6px 12px;font-size:var(--text-xs)">
                ${CERT_LANGUAGES.map(l => `<option value="${l}" ${l === dl ? 'selected' : ''}>${getLangLabel(l, window.currentLang || 'fr')}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" onclick="downloadCertificatePdf('${cert.certificate_uid}','${dl}')">${c.pdfBtn}</button>
              <button class="btn btn-ghost btn-sm" onclick="document.getElementById('cert-viewer-modal')?.remove();AppRouter.navigate('verify',{id:'${cert.certificate_uid}'})">${c.verifyBtn}</button>
              <button class="btn btn-ghost btn-sm" onclick="document.getElementById('cert-viewer-modal')?.remove()">${c.closeBtn || t('common.close')}</button>
            </div>
          </div>
          <div class="cert-preview-scroll">
            ${buildCertificateSheetHTML(cert, dl, qrMatrix)}
          </div>
        </div>
      `;
      modal.querySelector('#cert-modal-lang-select')?.addEventListener('change', (e) => {
        dl = e.target.value;
        renderBody();
      });
    };

    renderBody();
    document.body.appendChild(modal);
  };

  /* ---- Student Page: "Mes certificats" --------------------- */
  window.renderCertificates = async function() {
    const user = LinguaEngine.getCurrentUser();
    if (!user) return AppRouter.navigate('login');

    const content = document.getElementById('app-content');
    const uiLang = window.currentLang || user.interfaceLang || 'fr';
    const c = getCopy(uiLang);

    content.innerHTML = `<div class="page-wrapper"><div class="card"><p style="color:var(--text-secondary)">${t('common.loading')}</p></div></div>`;

    const studyingCertLangs = (user.studyingLanguages || []).filter(l => CERT_LANGUAGES.includes(l));
    const targetLangs = studyingCertLangs.length ? studyingCertLangs : ['en', 'fr', 'es'];

    // Evaluate each studied language automatically using real DB/user metrics
    let evalResults = [];
    try {
      evalResults = await Promise.all(
        targetLangs.map(async (lang) => {
          try {
            return { lang, evalData: await LinguaEngine.evaluateCertificate(lang) };
          } catch (e) {
            return { lang, evalData: null };
          }
        })
      );
    } catch (e) {
      evalResults = targetLangs.map(lang => ({ lang, evalData: null }));
    }

    let certificates = [];
    let notifications = [];
    let settings = { min_active_days: 15, min_progress_percent: 100, min_final_score: 70, require_all_lessons: 1, min_exercises: 3 };
    try {
      const [certRes, notifRes, setRes] = await Promise.all([
        fetch(`/api/certificates?studentId=${encodeURIComponent(user.id)}`),
        fetch(`/api/notifications?studentId=${encodeURIComponent(user.id)}`),
        fetch('/api/certificates/settings')
      ]);
      if (certRes.ok) certificates = (await certRes.json()).certificates || [];
      if (notifRes.ok) notifications = (await notifRes.json()).notifications || [];
      if (setRes.ok) settings = (await setRes.json()).settings || settings;
    } catch (e) {
      console.warn('Certificates fetch error:', e);
    }

    // Fetch QR matrices for inline previews
    const qrMap = {};
    await Promise.all(certificates.map(async (cert) => {
      try {
        const vr = await fetch(`/api/certificates/verify?uid=${encodeURIComponent(cert.certificate_uid)}`);
        if (vr.ok) qrMap[cert.certificate_uid] = (await vr.json()).qrMatrix || null;
      } catch {}
    }));

    const unreadCount = notifications.filter(n => !n.is_read).length;

    content.innerHTML = `
      <div class="page-wrapper">
        <div class="section-header">
          <div>
            <h1 class="section-title">${c.pageTitle}</h1>
            <p class="section-subtitle">${c.pageSub}</p>
          </div>
          <div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
            <button class="btn btn-ghost btn-sm" onclick="AppRouter.navigate('admin-certs')">${c.adminBtn || 'Admin'}</button>
          </div>
        </div>

        ${notifications.length ? `
          <div class="card" style="margin-bottom:var(--space-6);border-left:4px solid var(--color-secondary)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-3);gap:var(--space-2);flex-wrap:wrap">
              <h2 style="font-size:var(--text-lg)">${c.notificationsTitle} ${unreadCount ? `<span class="badge badge-primary">${unreadCount}</span>` : ''}</h2>
              ${unreadCount ? `<button class="btn btn-ghost btn-sm" onclick="markAllCertNotifsRead('${user.id}')">${c.markRead}</button>` : ''}
            </div>
            <div style="display:flex;flex-direction:column;gap:var(--space-2)">
              ${notifications.slice(0, 3).map(n => `
                <div style="padding:var(--space-3);border-radius:var(--radius-md);background:${n.is_read ? 'var(--bg-surface-2)' : 'rgba(232,150,123,0.16)'};border:1px solid var(--border);font-size:var(--text-sm)">
                  <strong style="color:var(--color-primary)">${n.title}</strong> — ${n.message}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Certificates List -->
        <div class="card" style="margin-bottom:var(--space-8)">
          <h2 style="font-size:var(--text-xl);margin-bottom:var(--space-4)">${c.pageTitle} (${certificates.length})</h2>
          ${certificates.length === 0 ? `
            <div style="padding:var(--space-8);text-align:center;background:var(--bg-surface-2);border-radius:var(--radius-lg);border:1px dashed var(--border)">
              <p style="font-size:var(--text-base);color:var(--text-secondary);max-width:560px;margin:0 auto">${c.emptyMsg}</p>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:var(--space-6)">
              ${certificates.map((cert, idx) => `
                <div class="card" style="background:var(--bg-surface-2);border:1px solid var(--border)">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap;margin-bottom:var(--space-4)">
                    <div>
                      <h3 style="font-size:var(--text-xl);color:${idx % 2 === 1 ? 'var(--color-secondary-dark)' : 'var(--color-primary)'}">
                        ${getLangLabel(cert.language, uiLang)} — ${cert.level}
                      </h3>
                      <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:4px">
                        ${c.obtainedOn} ${String(cert.issued_at).slice(0, 10)} · ID : <strong>${cert.certificate_uid}</strong>
                        · <span class="badge ${cert.status === 'valid' ? 'badge-success' : 'badge-danger'}">${cert.status === 'valid' ? (c.validLabel || 'Valide') : (c.revokedLabel || 'Révoqué')}</span>
                      </div>
                    </div>
                    <div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
                      <button class="btn btn-primary btn-sm" id="btn-view-cert-${idx}">${c.viewBtn}</button>
                      <button class="btn btn-secondary btn-sm" onclick="downloadCertificatePdf('${cert.certificate_uid}','${uiLang}')">${c.pdfBtn}</button>
                      <button class="btn btn-ghost btn-sm" onclick="AppRouter.navigate('verify',{id:'${cert.certificate_uid}'})">${c.verifyBtn}</button>
                    </div>
                  </div>
                  <div class="cert-preview-mini-wrap">
                    ${buildCertificateSheetHTML(cert, uiLang, qrMap[cert.certificate_uid] || null)}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Requirements Progress per Studied Language -->
        <div class="card">
          <h2 style="font-size:var(--text-xl);margin-bottom:var(--space-2)">${c.progressTitle}</h2>
          <p style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:var(--space-3)">${c.levelRule}</p>
          <p style="font-size:var(--text-xs);color:var(--text-muted);margin-bottom:var(--space-6)">
            ${c.criteriaPrefix} ${settings.min_active_days} ${c.daysUnit} min. · ${settings.min_progress_percent}% ${c.progress} · ${settings.min_final_score}% ${c.finalScore} · ${settings.require_all_lessons ? c.allLessonsReq : c.oneLessonReq} · ${settings.min_exercises} ${c.exercisesDoneLbl} min.
          </p>

          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:var(--space-5)">
            ${evalResults.map(({ lang, evalData }) => {
              let cs = evalData?.criteriaStatus;
              if (!cs && typeof LinguaEngine.getLanguageCertMetrics === 'function') {
                const m = LinguaEngine.getLanguageCertMetrics(lang);
                if (m) {
                  cs = {
                    activeDays: { current: m.activeDays, required: settings.min_active_days, met: m.activeDays >= settings.min_active_days },
                    progressPercent: { current: m.progressPercent, required: settings.min_progress_percent, met: m.progressPercent >= settings.min_progress_percent },
                    finalScore: { current: m.finalScore, required: settings.min_final_score, met: m.finalScore >= settings.min_final_score },
                    lessonsCompleted: { current: m.lessonsCompleted, required: settings.require_all_lessons ? m.totalLessons : 1, met: settings.require_all_lessons ? m.lessonsCompleted >= m.totalLessons : m.lessonsCompleted >= 1 },
                    exercisesCompleted: { current: m.exercisesCompleted, required: settings.min_exercises, met: m.exercisesCompleted >= settings.min_exercises }
                  };
                }
              }
              if (!cs) return '';
              const checks = [
                { label: c.activeDaysLbl, cur: cs.activeDays.current, req: cs.activeDays.required, unit: '', met: cs.activeDays.met },
                { label: c.progress, cur: cs.progressPercent.current, req: cs.progressPercent.required, unit: '%', met: cs.progressPercent.met },
                { label: c.finalScore, cur: cs.finalScore.current, req: cs.finalScore.required, unit: '%', met: cs.finalScore.met },
                { label: c.reqLessonsLbl, cur: cs.lessonsCompleted.current, req: cs.lessonsCompleted.required, unit: '', met: cs.lessonsCompleted.met },
                { label: c.exercisesDoneLbl, cur: cs.exercisesCompleted.current, req: cs.exercisesCompleted.required, unit: '', met: cs.exercisesCompleted.met }
              ];
              const metCount = checks.filter(x => x.met).length;
              const overallPct = Math.round((metCount / checks.length) * 100);

              return `
                <div style="padding:var(--space-5);background:var(--bg-surface-2);border:1px solid var(--border);border-radius:var(--radius-lg)">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-3)">
                    <h3 style="font-size:var(--text-lg)">${getLangLabel(lang, uiLang)}</h3>
                    <span class="badge ${overallPct === 100 ? 'badge-success' : 'badge-primary'}">${overallPct}%</span>
                  </div>
                  <div class="progress-bar" style="margin-bottom:var(--space-4)">
                    <div class="progress-fill" style="width:${overallPct}%"></div>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px">
                    ${checks.map(ch => `
                      <div style="display:flex;justify-content:space-between;font-size:var(--text-xs)">
                        <span style="color:var(--text-secondary)">${ch.label}</span>
                        <span style="font-weight:700;color:${ch.met ? 'var(--color-success)' : 'var(--color-secondary-dark)'}">
                          ${ch.cur}${ch.unit} / ${ch.req}${ch.unit} ${ch.met ? c.validatedTag : ''}
                        </span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    certificates.forEach((cert, idx) => {
      const btn = document.getElementById(`btn-view-cert-${idx}`);
      if (btn) btn.addEventListener('click', () => window.openCertificateModal(cert, uiLang));
    });
  };

  window.markAllCertNotifsRead = async function(studentId) {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId })
      });
      renderCertificates();
    } catch {}
  };

  /* ---- Public / QR Verification Page ---------------------- */
  window.renderVerifyCertificate = async function(uidParam) {
    const content = document.getElementById('app-content');
    const uid = (uidParam || '').trim();
    const uiLang = window.currentLang || 'fr';
    const c = getCopy(uiLang);

    content.innerHTML = `
      <div class="page-wrapper" style="max-width:860px;margin:0 auto">
        <div class="section-header">
          <div>
            <h1 class="section-title">${c.verifyPageTitle}</h1>
            <p class="section-subtitle">${c.verifyPageSub}</p>
          </div>
          <a href="#certificates" class="btn btn-ghost btn-sm">${t('common.back')}</a>
        </div>

        <div class="card" style="margin-bottom:var(--space-6)">
          <form id="verify-cert-form" style="display:flex;gap:var(--space-3);flex-wrap:wrap">
            <input type="text" id="verify-uid-input" class="input" style="flex:1;min-width:220px"
              placeholder="Ex: LAI-2026-EN-B1-..." value="${uid}" required />
            <button type="submit" class="btn btn-primary">${c.verifyBtnShort}</button>
          </form>
        </div>

        <div id="verify-result-box"></div>
      </div>
    `;

    const runVerify = async (idToCheck) => {
      const box = document.getElementById('verify-result-box');
      if (!box || !idToCheck) return;
      box.innerHTML = `<div class="card">${t('common.loading')}</div>`;
      try {
        const res = await fetch(`/api/certificates/verify?uid=${encodeURIComponent(idToCheck)}`);
        const data = await res.json();
        if (!data.found) {
          box.innerHTML = `<div class="card" style="border-left:4px solid var(--color-danger)">
            <h3 style="color:var(--color-danger);margin-bottom:6px">Certificat introuvable</h3>
            <p style="font-size:var(--text-sm);color:var(--text-secondary)">Aucun certificat ne correspond à l'identifiant <strong>${idToCheck}</strong>.</p>
          </div>`;
          return;
        }
        const cert = data.certificate;
        const isValid = data.valid;
        box.innerHTML = `
          <div class="card" style="border-left:4px solid ${isValid ? 'var(--color-success)' : 'var(--color-danger)'};margin-bottom:var(--space-6)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--space-3)">
              <div>
                <h3 style="color:${isValid ? 'var(--color-success)' : 'var(--color-danger)'}">
                  ${isValid ? 'Certificat authentique et valide' : 'Certificat révoqué'}
                </h3>
                <p style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:4px">
                  Titulaire : <strong>${cert.first_name} ${cert.last_name}</strong> · ${getLangLabel(cert.language, uiLang)} (${cert.level}) · Délivré le ${String(cert.issued_at).slice(0, 10)}
                </p>
                ${cert.revoked_reason ? `<p style="font-size:var(--text-xs);color:var(--color-danger);margin-top:4px">Motif : ${cert.revoked_reason}</p>` : ''}
              </div>
              <button class="btn btn-primary btn-sm" onclick="downloadCertificatePdf('${cert.certificate_uid}','${uiLang}')">Télécharger en PDF</button>
            </div>
          </div>
          <div class="cert-preview-scroll">
            ${buildCertificateSheetHTML(cert, uiLang, data.qrMatrix)}
          </div>
        `;
      } catch (e) {
        box.innerHTML = `<div class="card">Erreur lors de la vérification.</div>`;
      }
    };

    document.getElementById('verify-cert-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('verify-uid-input')?.value.trim();
      if (val) runVerify(val);
    });

    if (uid) runVerify(uid);
  };

  /* ---- Admin Page: Certification Console ------------------ */
  window.renderAdminCertificates = async function() {
    const content = document.getElementById('app-content');
    const uiLang = window.currentLang || 'fr';
    const c = getCopy(uiLang);
    content.innerHTML = `
      <div class="page-wrapper">
        <div class="section-header">
          <div>
            <h1 class="section-title">${c.adminTitle}</h1>
            <p class="section-subtitle">${c.adminSub}</p>
          </div>
          <a href="#certificates" class="btn btn-ghost btn-sm">${c.backToCerts}</a>
        </div>

        <div id="admin-stats-row" class="grid-4" style="margin-bottom:var(--space-6)"></div>

        <div class="card" style="margin-bottom:var(--space-6)">
          <h2 style="font-size:var(--text-xl);margin-bottom:var(--space-4)">${c.adminCondTitle}</h2>
          <form id="admin-settings-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-4);align-items:end">
            <div>
              <label class="form-label">${c.minDaysLbl}</label>
              <input type="number" min="1" id="adm-min-days" class="input" required />
            </div>
            <div>
              <label class="form-label">${c.minProgLbl}</label>
              <input type="number" min="10" max="100" id="adm-min-prog" class="input" required />
            </div>
            <div>
              <label class="form-label">${c.minScoreLbl}</label>
              <input type="number" min="10" max="100" id="adm-min-score" class="input" required />
            </div>
            <div>
              <label class="form-label">${c.minExLbl}</label>
              <input type="number" min="0" id="adm-min-ex" class="input" required />
            </div>
            <div>
              <label class="form-label">${c.reqLessonsLbl}</label>
              <select id="adm-req-all" class="select">
                <option value="1">${c.allLessonsReq}</option>
                <option value="0">${c.oneLessonReq}</option>
              </select>
            </div>
            <div>
              <button type="submit" class="btn btn-primary w-full">${c.saveBtn}</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:var(--space-3);flex-wrap:wrap;margin-bottom:var(--space-4)">
            <h2 style="font-size:var(--text-xl)">${c.issuedListTitle}</h2>
            <div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
              <input type="text" id="adm-search" class="input" style="width:200px" placeholder="${c.searchPlaceholder}" />
              <select id="adm-filter-lang" class="select" style="width:140px">
                <option value="">${c.allLangsOpt}</option>
                ${CERT_LANGUAGES.map(l => `<option value="${l}">${getLangLabel(l, uiLang)}</option>`).join('')}
              </select>
              <select id="adm-filter-level" class="select" style="width:120px">
                <option value="">${c.allLevelsOpt}</option>
                ${['A1','A2','B1','B2','C1','C2'].map(lv => `<option value="${lv}">${lv}</option>`).join('')}
              </select>
              <button class="btn btn-secondary btn-sm" id="adm-filter-btn">${c.filterBtn}</button>
            </div>
          </div>
          <div id="admin-certs-table"></div>
        </div>
      </div>
    `;

    const loadAdminData = async () => {
      try {
        const search = document.getElementById('adm-search')?.value || '';
        const lang = document.getElementById('adm-filter-lang')?.value || '';
        const level = document.getElementById('adm-filter-level')?.value || '';

        const [setRes, listRes] = await Promise.all([
          fetch('/api/certificates/settings'),
          fetch(`/api/admin/certificates?search=${encodeURIComponent(search)}&language=${encodeURIComponent(lang)}&level=${encodeURIComponent(level)}`)
        ]);

        if (setRes.ok) {
          const s = (await setRes.json()).settings;
          document.getElementById('adm-min-days').value = s.min_active_days;
          document.getElementById('adm-min-prog').value = s.min_progress_percent;
          document.getElementById('adm-min-score').value = s.min_final_score;
          document.getElementById('adm-min-ex').value = s.min_exercises;
          document.getElementById('adm-req-all').value = String(s.require_all_lessons);
        }

        if (listRes.ok) {
          const data = await listRes.json();
          const st = data.stats || { total: 0, valid: 0, revoked: 0, byLanguage: {} };
          document.getElementById('admin-stats-row').innerHTML = [
            { label: c.totalIssued, value: st.total, color: 'var(--color-primary)' },
            { label: c.validCerts, value: st.valid, color: 'var(--color-success)' },
            { label: c.revokedCerts, value: st.revoked, color: 'var(--color-danger)' },
            { label: c.certifiedLangs, value: Object.keys(st.byLanguage || {}).length, color: 'var(--color-secondary-dark)' }
          ].map(k => `
            <div class="stat-card">
              <div>
                <div class="stat-value" style="color:${k.color}">${k.value}</div>
                <div class="stat-label">${k.label}</div>
              </div>
            </div>
          `).join('');

          const certs = data.certificates || [];
          const tbl = document.getElementById('admin-certs-table');
          if (!certs.length) {
            tbl.innerHTML = `<p style="color:var(--text-muted);font-size:var(--text-sm)">${c.noCertsFound}</p>`;
          } else {
            tbl.innerHTML = `
              <div style="overflow-x:auto">
                <table class="cert-admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Étudiant</th>
                      <th>Langue / Niveau</th>
                      <th>Note / Jours</th>
                      <th>Date</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${certs.map(cert => `
                      <tr>
                        <td><code>${cert.certificate_uid}</code></td>
                        <td>${cert.first_name} ${cert.last_name}</td>
                        <td>${getLangLabel(cert.language, 'fr')} · <strong>${cert.level}</strong></td>
                        <td>${Math.round(cert.final_score)}% · ${cert.active_days}j</td>
                        <td>${String(cert.issued_at).slice(0, 10)}</td>
                        <td><span class="badge ${cert.status === 'valid' ? 'badge-success' : 'badge-danger'}">${cert.status === 'valid' ? c.validLabel : c.revokedLabel}</span></td>
                        <td style="display:flex;gap:6px;flex-wrap:wrap">
                          <button class="btn btn-ghost btn-sm" onclick="AppRouter.navigate('verify',{id:'${cert.certificate_uid}'})">${c.verifyBtnShort}</button>
                          <button class="btn btn-sm ${cert.status === 'valid' ? 'btn-danger' : 'btn-success'}"
                            onclick="adminToggleCertStatus('${cert.certificate_uid}','${cert.status === 'valid' ? 'revoked' : 'valid'}')">
                            ${cert.status === 'valid' ? c.revokeBtn : c.reactivateBtn}
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `;
          }
        }
      } catch (e) {
        console.warn('Admin load error:', e);
      }
    };

    window.adminToggleCertStatus = async (uid, nextStatus) => {
      const reason = nextStatus === 'revoked' ? 'Révoqué par l’administrateur' : '';
      await fetch('/api/admin/certificates/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, status: nextStatus, reason })
      });
      if (typeof showToast === 'function') {
        showToast(nextStatus === 'revoked' ? 'Certificat révoqué.' : 'Certificat réactivé.', 'info');
      }
      loadAdminData();
    };

    document.getElementById('admin-settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        min_active_days: Number(document.getElementById('adm-min-days').value),
        min_progress_percent: Number(document.getElementById('adm-min-prog').value),
        min_final_score: Number(document.getElementById('adm-min-score').value),
        min_exercises: Number(document.getElementById('adm-min-ex').value),
        require_all_lessons: document.getElementById('adm-req-all').value === '1'
      };
      const res = await fetch('/api/admin/certificates/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok && typeof showToast === 'function') {
        showToast('Conditions de certification mises à jour !', 'success');
      }
    });

    document.getElementById('adm-filter-btn')?.addEventListener('click', loadAdminData);
    loadAdminData();
  };
})();

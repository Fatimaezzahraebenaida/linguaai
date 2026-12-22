"""
LinguaAI Pedagogical Engine (tutor_pedagogy.py)
Multilingual (fr, en, es, it, pt, ar + Moroccan Darija explanations)
Provides conversation initiation, adaptive error correction, interactive
roleplay, personalized exercises, reading comprehension, writing evaluation,
and roleplay performance reports when cloud LLMs are unavailable or as structured
pedagogical support.
"""

import difflib
import random
import re

from tutor_knowledge import (
    CORRECTION_RULES,
    LESSONS,
    ROLEPLAY_NEXT,
    SOCIAL,
    THEMES,
    pick_expl,
)

SUPPORTED_LANGS = ("fr", "en", "es", "it", "pt", "ar")

INITIATION_GREETINGS = {
    "en": {
        "daily_life": "Hello! How are you today? What did you do this morning?",
        "travel": "Hi! Have you traveled anywhere recently, or where would you love to go next?",
        "food": "Hello! What is your favorite dish, and do you enjoy cooking?",
        "culture": "Hi there! What kind of music, movies, or books do you enjoy?",
        "technology": "Hello! How do you use technology in your daily life or studies?",
        "education": "Hi! What subject are you most interested in learning right now?",
        "business": "Hello! What kind of company or industry would you like to work in?",
        "work": "Hi! Tell me about your typical workday or your dream job.",
        "sports": "Hello! Do you practice any sports or follow any teams?",
        "environment": "Hi! What small habits do you think help protect the environment?",
        "interests": "Hello! What do you like to do in your free time?",
        "current_events": "Hi! Have you read any interesting news lately?",
    },
    "fr": {
        "daily_life": "Bonjour ! Comment s'est passée ta journée ? Qu'as-tu fait aujourd'hui ?",
        "travel": "Salut ! Quel est le plus beau voyage que tu aies fait, ou où aimerais-tu aller ?",
        "food": "Bonjour ! Quel est ton plat préféré et aimes-tu cuisiner ?",
        "culture": "Salut ! Quel genre de films, de livres ou de musique aimes-tu ?",
        "technology": "Bonjour ! Comment utilises-tu la technologie au quotidien ?",
        "education": "Salut ! Qu'aimes-tu apprendre en ce moment ?",
        "business": "Bonjour ! Dans quel domaine professionnel aimerais-tu évoluer ?",
        "work": "Salut ! Peux-tu me décrire ta journée de travail ou ton métier idéal ?",
        "sports": "Bonjour ! Pratiques-tu un sport régulièrement ?",
        "environment": "Salut ! Que penses-tu de l'écologie dans notre vie quotidienne ?",
        "interests": "Bonjour ! Quelles sont tes passions pendant ton temps libre ?",
        "current_events": "Salut ! Y a-t-il un sujet d'actualité qui t'intéresse en ce moment ?",
    },
    "es": {
        "daily_life": "¡Hola! ¿Cómo estás hoy? ¿Qué hiciste esta mañana?",
        "travel": "¡Hola! ¿A qué país te gustaría viajar próximamente y por qué?",
        "food": "¡Hola! ¿Cuál es tu comida favorita? ¿Sabes cocinarla?",
        "culture": "¡Hola! ¿Qué tipo de música o películas prefieres?",
        "technology": "¡Hola! ¿Cómo te ayuda la tecnología en tu vida diaria?",
        "education": "¡Hola! ¿Qué es lo que más te gusta estudiar?",
        "business": "¡Hola! ¿En qué sector te gustaría trabajar?",
        "work": "¡Hola! ¿Cómo es un día normal en tu trabajo o estudios?",
        "sports": "¡Hola! ¿Practicas algún deporte o tienes un equipo favorito?",
        "environment": "¡Hola! ¿Qué haces en tu día a día para cuidar el medio ambiente?",
        "interests": "¡Hola! ¿Qué te gusta hacer en tu tiempo libre?",
        "current_events": "¡Hola! ¿Has visto alguna noticia interesante últimamente?",
    },
    "it": {
        "daily_life": "Ciao! Come stai oggi? Cosa hai fatto stamattina?",
        "travel": "Ciao! Qual è il viaggio dei tuoi sogni?",
        "food": "Ciao! Qual è il tuo piatto italiano preferito?",
        "culture": "Ciao! Che tipo di musica o film ti piace guardare?",
        "technology": "Ciao! Come usi la tecnologia ogni giorno?",
        "education": "Ciao! Cosa stai studiando o imparando in questo periodo?",
        "business": "Ciao! In quale settore ti piacerebbe lavorare?",
        "work": "Ciao! Com'è la tua giornata tipo?",
        "sports": "Ciao! Fai sport nel tempo libero?",
        "environment": "Ciao! Cosa ne pensi della tutela dell'ambiente?",
        "interests": "Ciao! Quali sono i tuoi hobby preferiti?",
        "current_events": "Ciao! C'è una notizia recente che ti ha colpito?",
    },
    "pt": {
        "daily_life": "Olá! Como estás hoje? O que fizeste esta manhã?",
        "travel": "Olá! Que lugar do mundo gostarias de visitar?",
        "food": "Olá! Qual é o teu prato favorito?",
        "culture": "Olá! Que tipo de música ou filmes preferes?",
        "technology": "Olá! Como usas a tecnologia no teu dia a dia?",
        "education": "Olá! O que gostas mais de aprender?",
        "business": "Olá! Em que área profissional gostarias de trabalhar?",
        "work": "Olá! Como é um dia normal no teu trabalho ou nos teus estudos?",
        "sports": "Olá! Praticas algum desporto?",
        "environment": "Olá! O que fazes para ajudar o meio ambiente?",
        "interests": "Olá! O que gostas de fazer nos tempos livres?",
        "current_events": "Olá! Viste alguma notícia interessante recentemente?",
    },
    "ar": {
        "daily_life": "مرحباً! كيف حالك اليوم؟ ماذا فعلت هذا الصباح؟",
        "travel": "أهلاً بك! إلى أي بلد تحب أن تسافر ولماذا؟",
        "food": "مرحباً! ما هو طعامك المفضل وهل تحب الطبخ؟",
        "culture": "أهلاً! ما نوع الكتب أو الأفلام التي تفضلها؟",
        "technology": "مرحباً! كيف تستخدم التكنولوجيا في حياتك اليومية؟",
        "education": "أهلاً! ما هي المادة أو المهارة التي تستمتع بتعلمها؟",
        "business": "مرحباً! في أي مجال عمل تطمح إلى النجاح؟",
        "work": "أهلاً! حدثني عن يومك المعتاد في العمل أو الدراسة.",
        "sports": "مرحباً! هل تمارس رياضة معينة في وقت فراغك؟",
        "environment": "أهلاً! كيف يمكننا المساهمة في حماية البيئة؟",
        "interests": "مرحباً! ما هي هواياتك المفضلة؟",
        "current_events": "أهلاً! هل قرأت خبراً مثيراً للاهتمام مؤخراً؟",
    },
}

ROLEPLAY_OPENERS = {
    "restaurant": {
        "en": "🍽️ *Welcome to Bistro Lingua!* I'm your waiter tonight. Would you like a table for one or two, and can I bring you something to drink?",
        "fr": "🍽️ *Bienvenue au Bistro Lingua !* Je suis votre serveur ce soir. Une table pour combien de personnes ? Désirez-vous boire quelque chose pour commencer ?",
        "es": "🍽️ *¡Bienvenido a Bistro Lingua!* Soy su camarero esta noche. ¿Mesa para cuántas personas? ¿Desea algo para beber?",
        "it": "🍽️ *Benvenuto al Bistro Lingua!* Sono il vostro cameriere stasera. Un tavolo per quanti? Desiderate qualcosa da bere?",
        "pt": "🍽️ *Bem-vindo ao Bistro Lingua!* Sou o seu empregado hoje. Mesa para quantas pessoas? Gostaria de beber algo?",
        "ar": "🍽️ *أهلاً بك في مطعم لينغوا!* أنا النادل اليوم. طاولة لكم شخص؟ وهل تود طلب مشروب في البداية؟",
    },
    "airport": {
        "en": "✈️ *Good morning! Welcome to the check-in desk.* May I see your passport and booking reference, please? Where are you flying today?",
        "fr": "✈️ *Bonjour ! Bienvenue au comptoir d'enregistrement.* Puis-je voir votre passeport et votre billet, s'il vous plaît ? Quelle est votre destination ?",
        "es": "✈️ *¡Buenos días! Bienvenido al mostrador de facturación.* ¿Puedo ver su pasaporte y su billete, por favor?",
        "it": "✈️ *Buongiorno! Benvenuto al banco del check-in.* Posso vedere il suo passaporto e il biglietto, per favore?",
        "pt": "✈️ *Bom dia! Bem-vindo ao balcão de check-in.* Posso ver o seu passaporte e bilhete, por favor?",
        "ar": "✈️ *صباح الخير! مرحباً بك في مكتب تسجيل الوصول.* هل يمكنني رؤية جواز سفرك وتذكرتك من فضلك؟",
    },
    "hotel": {
        "en": "🏨 *Welcome to Grand Hotel Lingua!* I'm the receptionist. Do you have a reservation with us, or would you like to book a room?",
        "fr": "🏨 *Bienvenue au Grand Hôtel Lingua !* Je suis le réceptionniste. Avez-vous une réservation ou souhaitez-vous réserver une chambre ?",
        "es": "🏨 *¡Bienvenido al Gran Hotel Lingua!* Soy el recepcionista. ¿Tiene una reserva con nosotros?",
        "it": "🏨 *Benvenuto al Grand Hotel Lingua!* Sono il receptionist. Ha già una prenotazione?",
        "pt": "🏨 *Bem-vindo ao Grande Hotel Lingua!* Sou o rececionista. Tem reserva connosco?",
        "ar": "🏨 *أهلاً بك في فندق لينغوا الكبير!* أنا موظف الاستقبال. هل لديك حجز مسبق أم ترغب في حجز غرفة؟",
    },
    "job_interview": {
        "en": "💼 *Hello, thank you for coming in today.* I'm the hiring manager. To start, could you tell me a little about yourself and your experience?",
        "fr": "💼 *Bonjour, merci d'être venu aujourd'hui.* Je suis le recruteur. Pour commencer, pouvez-vous vous présenter et parler de votre parcours ?",
        "es": "💼 *Hola, gracias por venir hoy.* Soy el responsable de selección. Para empezar, ¿puede hablarme un poco de usted y su experiencia?",
        "it": "💼 *Buongiorno, grazie per essere qui.* Sono il selezionatore. Per iniziare, può parlarmi di sé e della sua esperienza?",
        "pt": "💼 *Olá, obrigado por vir hoje.* Sou o recrutador. Para começar, pode falar-me um pouco sobre si e a sua experiência?",
        "ar": "💼 *مرحباً، شكراً لحضورك اليوم.* أنا مسؤول التوظيف. في البداية، هل يمكنك التحدث قليلاً عن نفسك وخبرتك؟",
    },
    "shopping": {
        "en": "🛍️ *Hello! Welcome to our store.* I'm here to help. Are you looking for something specific today?",
        "fr": "🛍️ *Bonjour ! Bienvenue dans notre boutique.* Puis-je vous aider ? Cherchez-vous quelque chose en particulier ?",
        "es": "🛍️ *¡Hola! Bienvenido a nuestra tienda.* ¿En qué puedo ayudarle hoy?",
        "it": "🛍️ *Ciao! Benvenuto nel nostro negozio.* Posso aiutarla a trovare qualcosa?",
        "pt": "🛍️ *Olá! Bem-vindo à nossa loja.* Posso ajudar a encontrar algo?",
        "ar": "🛍️ *أهلاً بك في متجرنا!* كيف يمكنني مساعدتك اليوم؟ هل تبحث عن شيء محدد؟",
    },
    "university": {
        "en": "🎓 *Hello! Welcome to the university campus.* I'm Professor Martin. Which course are you taking this semester?",
        "fr": "🎓 *Bonjour ! Bienvenue sur le campus.* Je suis votre professeur. Quel cours suivez-vous ce semestre ?",
        "es": "🎓 *¡Hola! Bienvenido a la universidad.* Soy el profesor. ¿Qué asignatura estás cursando este semestre?",
        "it": "🎓 *Ciao! Benvenuto all'università.* Sono il professore. Quale corso segui questo semestre?",
        "pt": "🎓 *Olá! Bem-vindo à universidade.* Sou o professor. Que curso está a frequentar?",
        "ar": "🎓 *مرحباً بك في الجامعة!* أنا الأستاذ. ما هي المادة التي تدرسها هذا الفصل؟",
    },
    "professional_meeting": {
        "en": "📊 *Good morning everyone, thanks for joining the meeting.* Let's start with a quick update on our current project. What is your status?",
        "fr": "📊 *Bonjour à tous, merci de participer à cette réunion.* Faisons un point sur le projet en cours. Où en êtes-vous ?",
        "es": "📊 *Buenos días a todos, gracias por asistir a la reunión.* Empecemos con el estado del proyecto actual.",
        "it": "📊 *Buongiorno a tutti, grazie per la partecipazione.* Facciamo il punto sul progetto attuale.",
        "pt": "📊 *Bom dia a todos, obrigado por participarem na reunião.* Vamos começar pela atualização do projeto.",
        "ar": "📊 *صباح الخير جميعاً، شكراً لحضور الاجتماع.* لنبدأ بمناقشة حالة المشروع الحالي. ما هي مستجداتك؟",
    },
}

# Common error detection rules per language for structured 6-part correction
ERROR_PATTERNS = {
    # English rules live in tutor_knowledge.CORRECTION_RULES (they handle context and verb forms)
    "en": [],
    "fr": [
        (
            r"\bj'?ai\s+allé\b",
            "j'ai allé → je suis allé(e)",
            "Le verbe « aller » utilise l'auxiliaire « être » au passé composé.",
            "Je suis allé(e) au cinéma hier.",
            "Complétez : « Hier, elle ____ (aller) à l'école. »",
        ),
        (
            r"\bje\s+suis\s+faim\b",
            "je suis faim → j'ai faim",
            "En français, on utilise le verbe « avoir » (avoir faim, avoir soif, avoir froid).",
            "J'ai très faim ce matin.",
            "Complétez : « Nous ____ (avoir) soif. »",
        ),
        (
            r"\bje\s+suis\s+\d+\s+ans\b",
            "je suis X ans → j'ai X ans",
            "Pour exprimer l'âge en français, on utilise « avoir ».",
            "Elle a vingt ans.",
            "Complétez : « Mon frère ____ 18 ans. »",
        ),
        (
            r"\bmalgré\s+que\b",
            "malgré que → bien que",
            "On utilise « malgré + nom » ou « bien que + subjonctif ».",
            "Bien qu'il pleuve, je sors.",
            "Complétez : « ____ (Malgré / Bien que) la pluie, nous marchons. »",
        ),
        (
            r"(?<!sais )(?<!saurais )(?<!demande )(?<!savoir )\bsi\s+j'?aurais\b",
            "si j'aurais → si j'avais",
            "Après « si » hypothétique, on n'utilise jamais le conditionnel, mais l'imparfait.",
            "Si j'avais le temps, je voyagerais.",
            "Complétez : « Si tu ____ (venir), nous serions contents. »",
        ),
    ],
    "es": [
        (
            r"\byo\s+es\b",
            "yo es → yo soy",
            "Con el pronombre «yo», el verbo «ser» es «soy».",
            "Yo soy estudiante.",
            'Completa: "Yo ____ (ser) de Madrid."',
        ),
        (
            r"\bestoy\s+(alto|inteligente|médico|profesor)\b",
            "estoy → soy",
            "Para profesiones o características permanentes se usa «ser», no «estar».",
            "Ella es médica.",
            'Elige: "Mi hermano ____ (es / está) ingeniero."',
        ),
        (
            r"\bsoy\s+en\s+(casa|madrid|la\s+escuela)\b",
            "soy en → estoy en",
            "Para ubicación geográfica se usa siempre «estar».",
            "Estamos en casa.",
            'Completa: "El libro ____ (estar) en la mesa."',
        ),
    ],
    "it": [
        (
            r"\bho\s+andato\b",
            "ho andato → sono andato/a",
            "Il verbo «andare» usa l'ausiliare «essere» al passato prossimo.",
            "Ieri sono andato al mare.",
            'Completa: "Maria ____ (andare) a Roma."',
        ),
        (
            r"\bio\s+è\b",
            "io è → io sono",
            "Con «io» si usa «sono».",
            "Io sono felice.",
            'Completa: "Io ____ (essere) italiano."',
        ),
    ],
    "pt": [
        (
            r"\beu\s+é\b",
            "eu é → eu sou",
            "Com «eu», usa-se «sou».",
            "Eu sou estudante.",
            'Completa: "Eu ____ (ser) do Brasil."',
        ),
        (
            r"\beu\s+gosto\s+música\b",
            "gosto música → gosto de música",
            "O verbo «gostar» exige a preposição «de».",
            "Eu gosto de viajar.",
            'Completa: "Nós gostamos ____ estudar."',
        ),
    ],
    "ar": [
        (
            r"أنا\s+يذهب",
            "أنا يذهب → أنا أذهب",
            "الفعل المضارع مع الضمير «أنا» يبدأ بالهمزة (أذهب).",
            "أنا أذهب إلى الجامعة صباحاً.",
            "أكمل: «أنا ____ (كتب) الدرس.»",
        ),
        (
            r"نحن\s+أذهب",
            "نحن أذهب → نحن نذهب",
            "الفعل المضارع مع الضمير «نحن» يبدأ بالنون (نذهب).",
            "نحن نذهب إلى المكتبة.",
            "أكمل: «نحن ____ (قرأ) الكتاب.»",
        ),
    ],
}


def get_initiation_message(
    target_lang: str,
    user_level: str = "A1",
    topic: str = "daily_life",
    scenario: str = "free",
    explanation_lang: str | None = None,
    darija_mode: bool = False,
) -> str:
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    if scenario and scenario != "free" and scenario in ROLEPLAY_OPENERS:
        opener = ROLEPLAY_OPENERS[scenario].get(lang, ROLEPLAY_OPENERS[scenario]["en"])
        return opener

    topic_map = INITIATION_GREETINGS.get(lang, INITIATION_GREETINGS["en"])
    greeting = topic_map.get(topic, topic_map["daily_life"])
    if darija_mode and lang == "ar":
        greeting += "\n\n*(يمكنك التحدث معي بالعربية الفصحى، وإذا احتجت شرحاً بالدارجة المغربية فقط اطلب مني ذلك!)*"
    return greeting


def _format_correction_block(
    original: str,
    corrected: str,
    error_id: str,
    explanation: str,
    example: str,
    mini_ex: str,
    exp_lang: str,
    darija_mode: bool = False,
) -> str:
    labels = {
        "fr": (
            "Phrase originale",
            "Phrase corrigée",
            "Erreur identifiée",
            "Explication",
            "Exemple supplémentaire",
            "Mini-exercice",
        ),
        "en": (
            "Original sentence",
            "Corrected sentence",
            "Error identified",
            "Explanation",
            "Additional example",
            "Mini exercise",
        ),
        "es": (
            "Frase original",
            "Frase corregida",
            "Error identificado",
            "Explicación",
            "Ejemplo adicional",
            "Mini ejercicio",
        ),
        "it": (
            "Frase originale",
            "Frase corretta",
            "Errore identificato",
            "Spiegazione",
            "Esempio aggiuntivo",
            "Mini esercizio",
        ),
        "pt": (
            "Frase original",
            "Frase corrigida",
            "Erro identificado",
            "Explicação",
            "Exemplo adicional",
            "Mini exercício",
        ),
        "ar": (
            "الجملة الأصلية",
            "الجملة المصححة",
            "الخطأ المحدد",
            "الشرح",
            "مثال إضافي",
            "تمرين قصير",
        ),
    }
    l = labels.get(exp_lang, labels["fr"])
    darija_note = (
        "\n\n🇲🇦 *بالدارجة: خاصنا نستعملو الصيغة الصحيحة باش تكون الجملة طبيعية ومفهومة.*"
        if darija_mode
        else ""
    )
    return (
        f"✏️ **{l[0]} :** {original}\n"
        f"✅ **{l[1]} :** {corrected}\n"
        f"🔍 **{l[2]} :** {error_id}\n"
        f"📝 **{l[3]} :** {explanation}{darija_note}\n"
        f"💡 **{l[4]} :** {example}\n"
        f"🎯 **{l[5]} :** {mini_ex}"
    )


def find_errors(
    message: str, target_lang: str, exp_lang: str = "fr"
) -> tuple[str, list]:
    """Apply every known rule. Returns (corrected text, list of errors found)."""
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    corrected, errors = message.replace("’", "'"), []

    for (
        pattern,
        repl,
        label,
        concept,
        expl,
        example,
        mini_ex,
        _,
    ) in CORRECTION_RULES.get(lang, []):
        fixed = re.sub(pattern, repl, corrected, flags=re.I)
        if fixed != corrected:
            corrected = fixed
            errors.append(
                {
                    "label": label,
                    "concept": concept,
                    "explanation": pick_expl(expl, exp_lang),
                    "example": example,
                    "mini": mini_ex,
                }
            )

    for pattern, label, explanation, example, mini_ex in ERROR_PATTERNS.get(lang, []):
        if not re.search(pattern, corrected, flags=re.I):
            continue
        wrong, _, right = (x.strip() for x in label.partition("→"))
        fixed = re.sub(
            rf"(?<!\w){re.escape(wrong)}(?!\w)", lambda m: right, corrected, flags=re.I
        )
        if fixed == corrected and lang == "es" and wrong == "estoy":
            continue
        corrected = fixed
        errors.append(
            {
                "label": label,
                "concept": label,
                "explanation": explanation,
                "example": example,
                "mini": mini_ex,
            }
        )

    if errors and lang == "en":
        corrected = re.sub(r"\bi\b(?!\.)", "I", corrected)
    if errors and corrected and message[:1].isupper():
        corrected = corrected[0].upper() + corrected[1:]
    return corrected, errors


def detect_and_correct_errors(
    message: str, target_lang: str, exp_lang: str, darija_mode: bool = False
) -> tuple[str | None, list]:
    """Check if message contains known grammar/conjugation errors and return formatted correction + error tags."""
    corrected, errors = find_errors(message, target_lang, exp_lang)
    if not errors:
        return None, []
    label = " ; ".join(e["label"] for e in errors)
    explanation = (
        errors[0]["explanation"]
        if len(errors) == 1
        else "".join(f"\n- {e['explanation']}" for e in errors)
    )
    block = _format_correction_block(
        message,
        corrected,
        label,
        explanation,
        errors[0]["example"],
        errors[0]["mini"],
        exp_lang,
        darija_mode,
    )
    return block, list(dict.fromkeys(e["concept"] for e in errors))


def _contextual_followup(message: str, lang: str, history: list | None) -> str | None:
    """Pick a question about what the student is actually talking about, never asked twice."""
    asked = " ".join(
        m.get("content", "") for m in (history or []) if m.get("role") == "assistant"
    )
    for pattern, questions in THEMES.values():
        if re.search(pattern, message, flags=re.I) and questions[lang] not in asked:
            return questions[lang]
    return None


def social_reply(message: str, lang: str) -> str | None:
    """Greetings, thanks, 'how are you' and goodbyes, answered in the learning language."""
    for _, pattern, replies in SOCIAL:
        if re.search(pattern, message.strip(), flags=re.I):
            return replies.get(lang, replies["en"])
    return None


def generate_conversational_reply(
    message: str,
    target_lang: str,
    user_level: str = "A1",
    scenario: str = "free",
    topic: str = "daily_life",
    explanation_lang: str | None = None,
    darija_mode: bool = False,
    correction_mode: str = "immediate",
    history: list | None = None,
) -> tuple[str, list]:
    """Generate a rich, interactive teacher reply that NEVER returns None."""
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    exp_lang = explanation_lang if explanation_lang in SUPPORTED_LANGS else lang

    correction_block, error_tags = detect_and_correct_errors(
        message, lang, exp_lang, darija_mode
    )

    # Roleplay continuation
    if scenario and scenario != "free":
        rp_followups = {
            "restaurant": {
                "en": "Certainly! That's a great choice. Would you like any side dish or dessert with that? (Try answering in a full sentence!)",
                "fr": "Très bien ! C'est un excellent choix. Souhaitez-vous un accompagnement ou un dessert avec cela ?",
                "es": "¡Perfecto! Excelente elección. ¿Desea algún acompañamiento o postre?",
                "it": "Perfetto! Ottima scelta. Desidera un contorno o un dolce?",
                "pt": "Perfeito! Excelente escolha. Gostaria de algum acompanhamento ou sobremesa?",
                "ar": "بكل سرور! اختيار ممتاز. هل ترغب في طلب طبق جانبي أو تحلية مع ذلك؟",
            },
            "airport": {
                "en": "Thank you! Here is your boarding pass. Gate B12 boards in 40 minutes. Do you have any luggage to check in?",
                "fr": "Merci ! Voici votre carte d'embarquement. Avez-vous des bagages à enregistrer ?",
                "es": "¡Gracias! Aquí tiene su tarjeta de embarque. ¿Tiene equipaje para facturar?",
                "it": "Grazie! Ecco la sua carta d'imbarco. Ha bagagli da imbarcare?",
                "pt": "Obrigado! Aqui está o seu cartão de embarque. Tem bagagem para despachar?",
                "ar": "شكراً لك! تفضل بطاقة الصعود إلى الطائرة. هل لديك حقائب لشحنها؟",
            },
            "hotel": {
                "en": "Of course! We have a quiet room with a city view available. How many nights will you be staying?",
                "fr": "Bien sûr ! Nous avons une chambre calme disponible. Pour combien de nuits restez-vous ?",
                "es": "¡Por supuesto! Tenemos una habitación tranquila disponible. ¿Cuántas noches se quedará?",
                "it": "Certamente! Abbiamo una camera silenziosa disponibile. Per quante notti?",
                "pt": "Com certeza! Temos um quarto tranquilo disponível. Quantas noites vai ficar?",
                "ar": "بالطبع! لدينا غرفة هادئة متاحة. كم ليلة ستقيم معنا؟",
            },
            "job_interview": {
                "en": "That's very interesting! Could you tell me about a challenge you solved in your previous role or studies?",
                "fr": "C'est très intéressant ! Pouvez-vous me parler d'un défi que vous avez relevé récemment ?",
                "es": "¡Muy interesante! ¿Puede contarme sobre un reto que superó recientemente?",
                "it": "Molto interessante! Può parlarmi di una sfida che ha affrontato?",
                "pt": "Muito interessante! Pode falar-me de um desafio que superou?",
                "ar": "هذا مثير للاهتمام! هل يمكنك إخباري عن تحدٍ واجهته وكيف تغلبت عليه؟",
            },
        }
        steps = [rp_followups[scenario][lang]] if scenario in rp_followups else []
        steps += ROLEPLAY_NEXT[lang]
        asked = " ".join(
            m.get("content", "")
            for m in (history or [])
            if m.get("role") == "assistant"
        )
        reply = next((s for s in steps if s not in asked), steps[-1])
        if correction_block and correction_mode in ("immediate", "after_response"):
            reply = f"{correction_block}\n\n---\n{reply}"
        return reply, error_tags

    # Normal interactive conversation follow-ups
    followups = {
        "en": [
            "That's great! Can you tell me a bit more about that? Try adding **because** or **when** to make your sentence longer.",
            "Interesting! What did you enjoy most about it, and what are your plans for tomorrow?",
            'Well said! Let\'s practice a useful expression: *"on the other hand"*. Can you use it in a sentence?',
        ],
        "fr": [
            "Très bien ! Peux-tu développer un peu plus ? Essaie d'ajouter **parce que** ou **quand** pour enrichir ta phrase.",
            "C'est intéressant ! Qu'est-ce qui t'a le plus plu, et quels sont tes projets pour demain ?",
            "Bravo ! Voici une expression utile : *« d'un autre côté »*. Peux-tu l'utiliser dans une phrase ?",
        ],
        "es": [
            "¡Muy bien! ¿Puedes darme un poco más de detalle usando **porque** o **cuando**?",
            "¡Qué interesante! ¿Qué es lo que más te gustó y qué planes tienes para mañana?",
            "¡Buen trabajo! Intenta usar la expresión *«por otro lado»* en tu próxima frase.",
        ],
        "it": [
            "Molto bene! Puoi aggiungere qualche dettaglio usando **perché** o **quando**?",
            "Interessante! Cosa ti è piaciuto di più e quali sono i tuoi programmi per domani?",
            "Bravo! Prova a usare l'espressione *«inoltre»* nella tua prossima risposta.",
        ],
        "pt": [
            "Muito bem! Podes explicar com mais detalhes usando **porque** ou **quando**?",
            "Que interessante! O que mais gostaste e quais são os teus planos para amanhã?",
            "Ótimo! Tenta usar a expressão *«além disso»* na tua próxima frase.",
        ],
        "ar": [
            "ممتاز! هل يمكنك إضافة المزيد من التفاصيل باستخدام **لأن** أو **عندما**؟",
            "رائع جداً! ما الذي أعجبك أكثر، وما هي خططك ليوم غد؟",
            "أحسنت! حاول استخدام التعبير *«بالإضافة إلى ذلك»* في جملتك القادمة.",
        ],
    }

    contextual = _contextual_followup(message, lang, history)
    word_count = len(message.split())
    if word_count <= 3 and not contextual and not correction_block:
        encourage = {
            "en": "Good start! Try writing a slightly longer sentence (6–10 words) so we can practice more grammar together. What else happened today?",
            "fr": "Bon début ! Essaie d'écrire une phrase un peu plus longue (6 à 10 mots) pour pratiquer davantage. Que s'est-il passé d'autre ?",
            "es": "¡Buen comienzo! Intenta escribir una frase un poco más larga para practicar más.",
            "it": "Buon inizio! Prova a scrivere una frase più lunga per esercitarti di più.",
            "pt": "Bom começo! Tenta escrever uma frase um pouco mais longa para praticar mais.",
            "ar": "بداية جيدة! حاول كتابة جملة أطول قليلاً لكي نتدرب معاً بشكل أفضل.",
        }
        return encourage.get(lang, encourage["en"]), error_tags

    idx = len(history or []) % 3
    reply = contextual or followups.get(lang, followups["en"])[idx]
    if correction_block and correction_mode == "immediate":
        reply = f"{correction_block}\n\n---\n{reply}"
    elif correction_block and correction_mode == "after_response":
        reply = f"{reply}\n\n---\n{correction_block}"
    return reply, error_tags


EXERCISE_BANK = {
    "en": [
        {
            "type": "fill_blank",
            "concept": "past_simple",
            "level": "A1",
            "question": 'Complete: "Yesterday, I ____ (go) to the library."',
            "options": [],
            "answer": "went",
            "hint": "'Go' is irregular in the past simple.",
            "explanation": "The simple past of 'go' is 'went'.",
            "example": "She went home at 6 PM.",
        },
        {
            "type": "mcq",
            "concept": "subject_verb_agreement",
            "level": "A1",
            "question": "Choose the correct sentence:",
            "options": [
                "He have a car.",
                "He has a car.",
                "He having a car.",
                "He are a car.",
            ],
            "answer": "He has a car.",
            "hint": "Third-person singular uses 'has'.",
            "explanation": "With he/she/it, 'have' becomes 'has'.",
            "example": "She has two sisters.",
        },
        {
            "type": "conjugation",
            "concept": "present_perfect",
            "level": "B1",
            "question": 'Conjugate in Present Perfect: "They ____ (finish) their homework."',
            "options": [],
            "answer": "have finished",
            "hint": "have/has + past participle",
            "explanation": "'They' takes 'have' + past participle 'finished'.",
            "example": "I have finished reading the book.",
        },
        {
            "type": "correction",
            "concept": "past_simple",
            "level": "A2",
            "question": 'Correct the sentence: "Last week I goed to the cinema."',
            "options": [],
            "answer": "Last week I went to the cinema.",
            "hint": "Check the past form of 'go'.",
            "explanation": "'Go' is irregular → 'went'.",
            "example": "We went to London last year.",
        },
        {
            "type": "reconstruction",
            "concept": "word_order",
            "level": "A2",
            "question": "Put the words in order: `always / coffee / morning / drinks / she / the / in`",
            "options": [],
            "answer": "She always drinks coffee in the morning",
            "hint": "Subject + adverb + verb + object + time.",
            "explanation": "Frequency adverbs like 'always' go before the main verb.",
            "example": "He usually reads before bed.",
        },
        {
            "type": "translation",
            "concept": "vocabulary",
            "level": "A2",
            "question": 'Translate into English: "J\'apprends une nouvelle langue."',
            "options": [],
            "answer": "I am learning a new language.",
            "hint": "Use present continuous: am + -ing.",
            "explanation": "'J'apprends' (ongoing action) translates to 'I am learning'.",
            "example": "She is learning Spanish.",
        },
    ],
    "fr": [
        {
            "type": "fill_blank",
            "concept": "passe_compose",
            "level": "A1",
            "question": "Complétez : « Hier, je ____ (aller) au marché. »",
            "options": [],
            "answer": "suis allé",
            "hint": "Le verbe 'aller' utilise l'auxiliaire 'être'.",
            "explanation": "Avec 'aller' au passé composé, on utilise 'être' : je suis allé(e).",
            "example": "Elle est allée à Paris.",
        },
        {
            "type": "mcq",
            "concept": "articles",
            "level": "A1",
            "question": "Choisissez la bonne phrase :",
            "options": ["J'ai faim.", "Je suis faim.", "J'ai faims.", "Je fais faim."],
            "answer": "J'ai faim.",
            "hint": "En français, on utilise 'avoir' pour la faim.",
            "explanation": "Expressions avec 'avoir' : avoir faim, avoir soif, avoir chaud.",
            "example": "Nous avons soif.",
        },
        {
            "type": "conjugation",
            "concept": "imparfait",
            "level": "B1",
            "question": "Conjuguez à l'imparfait : « Quand j'étais petit, je ____ (jouer) au foot. »",
            "options": [],
            "answer": "jouais",
            "hint": "Terminaison de 'je' à l'imparfait : -ais.",
            "explanation": "L'imparfait décrit une habitude passée : je jouais.",
            "example": "Nous jouions ensemble.",
        },
        {
            "type": "correction",
            "concept": "conditionnel",
            "level": "B2",
            "question": "Corrigez la phrase : « Si j'aurais le temps, je voyagerais. »",
            "options": [],
            "answer": "Si j'avais le temps, je voyagerais.",
            "hint": "Jamais de conditionnel juste après 'si'.",
            "explanation": "La structure correcte est : Si + imparfait, conditionnel présent.",
            "example": "Si tu venais, nous serions ravis.",
        },
    ],
    "es": [
        {
            "type": "mcq",
            "concept": "ser_estar",
            "level": "A1",
            "question": 'Elige la opción correcta: "Madrid ____ en España."',
            "options": ["es", "está", "son", "están"],
            "answer": "está",
            "hint": "Para ubicación geográfica, usa 'estar'.",
            "explanation": "Siempre usamos 'estar' para expresar dónde está algo o alguien.",
            "example": "El museo está en el centro.",
        },
        {
            "type": "fill_blank",
            "concept": "preterito",
            "level": "A2",
            "question": 'Completa en pretérito indefinido: "Ayer nosotros ____ (ir) al cine."',
            "options": [],
            "answer": "fuimos",
            "hint": "El verbo 'ir' es irregular en pretérito.",
            "explanation": "Pretérito indefinido de 'ir' para nosotros: fuimos.",
            "example": "Ellos fueron al restaurante.",
        },
    ],
    "it": [
        {
            "type": "mcq",
            "concept": "ausiliari",
            "level": "A1",
            "question": "Scegli la frase corretta:",
            "options": [
                "Ho andato a casa.",
                "Sono andato a casa.",
                "Sono avuto a casa.",
                "Ho stato a casa.",
            ],
            "answer": "Sono andato a casa.",
            "hint": "I verbi di movimento usano 'essere'.",
            "explanation": "Il verbo 'andare' richiede l'ausiliare 'essere'.",
            "example": "Siamo andati al cinema.",
        },
        {
            "type": "fill_blank",
            "concept": "presente",
            "level": "A1",
            "question": 'Completa: "Loro ____ (parlare) italiano molto bene."',
            "options": [],
            "answer": "parlano",
            "hint": "Terza persona plurale dei verbi in -are.",
            "explanation": "Per 'loro', la desinenza è -ano: parlano.",
            "example": "Noi parliamo italiano.",
        },
    ],
    "pt": [
        {
            "type": "mcq",
            "concept": "preposicoes",
            "level": "A1",
            "question": "Escolhe a frase correta:",
            "options": [
                "Eu gosto música.",
                "Eu gosto de música.",
                "Eu gosto em música.",
                "Eu gosto por música.",
            ],
            "answer": "Eu gosto de música.",
            "hint": "O verbo 'gostar' pede sempre 'de'.",
            "explanation": "Em português dizemos 'gostar de + substantivo/verbo'.",
            "example": "Ela gosta de ler.",
        },
        {
            "type": "fill_blank",
            "concept": "ser_estar",
            "level": "A1",
            "question": 'Completa: "Nós ____ (estar) muito felizes hoje."',
            "options": [],
            "answer": "estamos",
            "hint": "Estado temporário → estar.",
            "explanation": "Para sentimentos passageiros, usa-se 'estar' (estamos).",
            "example": "Eles estão cansados.",
        },
    ],
    "ar": [
        {
            "type": "mcq",
            "concept": "present_tense",
            "level": "A1",
            "question": "اختر الجملة الصحيحة:",
            "options": [
                "أنا أذهب إلى المدرسة.",
                "أنا يذهب إلى المدرسة.",
                "أنا نذهب إلى المدرسة.",
                "أنا تذهب إلى المدرسة.",
            ],
            "answer": "أنا أذهب إلى المدرسة.",
            "hint": "المضارع مع (أنا) يبدأ بالهمزة.",
            "explanation": "مع الضمير «أنا» نستخدم حرف المضارعة (أ): أذهب.",
            "example": "أنا أقرأ كتاباً مفيداً.",
        },
        {
            "type": "fill_blank",
            "concept": "nahw_gender",
            "level": "A2",
            "question": 'أكمل الجملة: "هذا كتابٌ ____ (مفيد / مفيدة)."',
            "options": [],
            "answer": "مفيد",
            "hint": "الصفة تطابق الموصوف في التذكير والتأنيث.",
            "explanation": "كلمة «كتاب» مذكر، لذلك نختار الصفة المذكرة «مفيد».",
            "example": "هذه قصة جميلة.",
        },
    ],
}


# Every grammar lesson also provides one exercise
for _lesson in LESSONS:
    EXERCISE_BANK[_lesson["lang"]].append(_lesson["exercise"])

_LEVELS = ("A1", "A2", "B1", "B2", "C1", "C2")


def _near_level(candidates: list, user_level: str) -> list:
    """Keep the exercises closest to the student's level (at least two to preserve variety)."""
    if user_level not in _LEVELS:
        return candidates
    target = _LEVELS.index(user_level)
    for gap in range(len(_LEVELS)):
        near = [
            e
            for e in candidates
            if abs(_LEVELS.index(e.get("level", "A1")) - target) <= gap
        ]
        if len(near) >= 2:
            return near
    return candidates


def generate_exercise(
    target_lang: str,
    user_level: str = "A1",
    exercise_type: str = "auto",
    weak_concepts: list | None = None,
    topic: str = "daily_life",
) -> dict:
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    bank = EXERCISE_BANK.get(lang, EXERCISE_BANK["en"])

    candidates = bank
    if exercise_type and exercise_type != "auto":
        filtered = [e for e in bank if e["type"] == exercise_type]
        if filtered:
            candidates = filtered

    if weak_concepts:
        weak_set = {w.lower() for w in weak_concepts}
        targeted = [
            e for e in candidates if any(w in e["concept"].lower() for w in weak_set)
        ]
        if targeted:
            candidates = targeted

    chosen = dict(random.choice(_near_level(candidates, user_level)))
    chosen["id"] = f"ex_{lang}_{random.randint(1000, 9999)}"
    chosen["targetLang"] = lang
    chosen["level"] = user_level or chosen.get("level", "A1")
    return chosen


def evaluate_exercise_answer(
    exercise: dict, user_answer: str, exp_lang: str = "fr"
) -> dict:
    expected = str(exercise.get("answer", "")).strip()
    given = str(user_answer or "").strip()

    def _norm(s: str) -> str:
        s = s.lower().replace("’", "'")
        s = re.sub(r"\(e\)|\(e\)s|/a\b", "", s)
        for short, full in (
            ("i'm", "i am"),
            ("n't", " not"),
            ("'re", " are"),
            ("'ve", " have"),
            ("'ll", " will"),
        ):
            s = s.replace(short, full)
        return re.sub(r"\s+", " ", re.sub(r"[.!؟?،,;:\"'«»*]", "", s)).strip()

    n_exp = _norm(expected)
    n_giv = _norm(given)
    ratio = (
        difflib.SequenceMatcher(None, n_exp, n_giv).ratio() if n_exp and n_giv else 0.0
    )
    # Close answers are accepted for translations only: elsewhere the small difference IS the mistake.
    is_correct = bool(n_exp) and (
        n_exp == n_giv or (exercise.get("type") == "translation" and ratio >= 0.92)
    )
    score = 100 if is_correct else int(round(ratio * 60))

    return {
        "correct": is_correct,
        "score": score,
        "expectedAnswer": expected,
        "concept": exercise.get("concept", "general"),
        "explanation": exercise.get("explanation", ""),
        "example": exercise.get("example", ""),
    }


READING_PASSAGES = {
    "en": {
        "A1": {
            "title": "A Morning in London",
            "passage": "Every morning, Sara wakes up at seven o'clock. She drinks a cup of tea and eats toast with honey. Then she walks to the bus stop near her house. At university, she studies English literature and meets her friends in the library.",
            "vocabulary": [
                {
                    "word": "wake up",
                    "definition": "stop sleeping",
                    "example": "I wake up early on Mondays.",
                    "translation": "se réveiller",
                },
                {
                    "word": "bus stop",
                    "definition": "place where a bus picks up passengers",
                    "example": "Wait at the bus stop.",
                    "translation": "arrêt de bus",
                },
                {
                    "word": "library",
                    "definition": "place with books for reading or borrowing",
                    "example": "The library is very quiet.",
                    "translation": "bibliothèque",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "What does Sara drink in the morning?",
                    "options": ["Coffee", "Tea", "Orange juice", "Milk"],
                    "answer": "Tea",
                    "explanation": "The text says: 'She drinks a cup of tea'.",
                },
                {
                    "question": "How does she go to the bus stop?",
                    "options": ["By car", "By bike", "She walks", "By train"],
                    "answer": "She walks",
                    "explanation": "The text says: 'she walks to the bus stop'.",
                },
            ],
            "openQuestions": [
                {
                    "question": "Where does Sara meet her friends?",
                    "sampleAnswer": "She meets her friends in the library.",
                }
            ],
        },
        "B1": {
            "title": "Remote Work and Digital Balance",
            "passage": "Over the past decade, remote work has transformed how teams collaborate across time zones. While employees appreciate the flexibility and lack of commuting, experts warn that separating professional duties from personal life requires clear boundaries and intentional daily routines.",
            "vocabulary": [
                {
                    "word": "commuting",
                    "definition": "traveling regularly between home and work",
                    "example": "Commuting by train takes 40 minutes.",
                    "translation": "trajet domicile-travail",
                },
                {
                    "word": "boundaries",
                    "definition": "limits that separate two areas",
                    "example": "Set clear boundaries for work hours.",
                    "translation": "limites",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "What do experts recommend for remote workers?",
                    "options": [
                        "Working longer hours",
                        "Clear boundaries and routines",
                        "Avoiding teams",
                        "Traveling daily",
                    ],
                    "answer": "Clear boundaries and routines",
                    "explanation": "Experts warn that separating work and life requires clear boundaries and intentional routines.",
                },
            ],
            "openQuestions": [
                {
                    "question": "What is one advantage of remote work mentioned in the text?",
                    "sampleAnswer": "Flexibility and the lack of commuting.",
                }
            ],
        },
    },
    "fr": {
        "A1": {
            "title": "Un samedi au marché",
            "passage": "Chaque samedi matin, Karim va au marché avec sa sœur. Ils achètent des fruits frais, du pain chaud et du fromage. Le marchand sourit toujours et leur offre une pomme. Ensuite, ils rentrent à la maison pour préparer le déjeuner en famille.",
            "vocabulary": [
                {
                    "word": "marchand",
                    "definition": "personne qui vend des produits",
                    "example": "Le marchand vend des oranges.",
                    "translation": "merchant",
                },
                {
                    "word": "préparer",
                    "definition": "cuisiner ou organiser quelque chose",
                    "example": "Nous préparons le dîner.",
                    "translation": "to prepare",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "Quand Karim va-t-il au marché ?",
                    "options": [
                        "Le dimanche",
                        "Le samedi matin",
                        "Le lundi soir",
                        "Le vendredi",
                    ],
                    "answer": "Le samedi matin",
                    "explanation": "Le texte dit : « Chaque samedi matin, Karim va au marché ».",
                },
            ],
            "openQuestions": [
                {
                    "question": "Qu'est-ce que le marchand leur offre ?",
                    "sampleAnswer": "Il leur offre une pomme.",
                }
            ],
        }
    },
    "es": {
        "A1": {
            "title": "Un paseo por Sevilla",
            "passage": "Lucía vive en Sevilla, una ciudad muy soleada en el sur de España. Por la tarde, le gusta caminar por el parque y tomar un zumo de naranja con sus amigos. La ciudad tiene mucha historia y música.",
            "vocabulary": [
                {
                    "word": "soleada",
                    "definition": "con mucho sol",
                    "example": "Es una tarde soleada.",
                    "translation": "ensoleillée",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "¿Dónde vive Lucía?",
                    "options": [
                        "En Madrid",
                        "En Sevilla",
                        "En Barcelona",
                        "En Valencia",
                    ],
                    "answer": "En Sevilla",
                    "explanation": "El texto indica: 'Lucía vive en Sevilla'.",
                },
            ],
            "openQuestions": [
                {
                    "question": "¿Qué toma Lucía con sus amigos?",
                    "sampleAnswer": "Toma un zumo de naranja.",
                }
            ],
        }
    },
    "it": {
        "A1": {
            "title": "Colazione a Roma",
            "passage": "Marco fa colazione al bar ogni mattina prima di andare al lavoro. Prende un cappuccino e un cornetto caldo. Saluta sempre i suoi colleghi con un sorriso.",
            "vocabulary": [
                {
                    "word": "colazione",
                    "definition": "il primo pasto della giornata",
                    "example": "Faccio colazione alle otto.",
                    "translation": "petit-déjeuner",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "Cosa prende Marco al bar?",
                    "options": [
                        "Un tè",
                        "Un cappuccino e un cornetto",
                        "Una pizza",
                        "Un gelato",
                    ],
                    "answer": "Un cappuccino e un cornetto",
                    "explanation": "Nel testo: 'Prende un cappuccino e un cornetto caldo'.",
                },
            ],
            "openQuestions": [
                {
                    "question": "Quando va al bar Marco?",
                    "sampleAnswer": "Ogni mattina prima di andare al lavoro.",
                }
            ],
        }
    },
    "pt": {
        "A1": {
            "title": "Uma tarde em Lisboa",
            "passage": "O Pedro mora em Lisboa perto do rio. Aos fins de semana, ele gosta de andar de bicicleta e beber um café numa esplanada com os amigos.",
            "vocabulary": [
                {
                    "word": "esplanada",
                    "definition": "zona exterior de um café ou restaurante",
                    "example": "Sentamo-nos na esplanada.",
                    "translation": "terrasse",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "Onde mora o Pedro?",
                    "options": ["No Porto", "Em Lisboa", "Em Coimbra", "Em Faro"],
                    "answer": "Em Lisboa",
                    "explanation": "O texto diz: 'O Pedro mora em Lisboa'.",
                },
            ],
            "openQuestions": [
                {
                    "question": "O que faz ele aos fins de semana?",
                    "sampleAnswer": "Gosta de andar de bicicleta e beber um café.",
                }
            ],
        }
    },
    "ar": {
        "A1": {
            "title": "صباح في المكتبة",
            "passage": "يذهب طارق كل صباح إلى المكتبة العامة. يقرأ كتباً في التاريخ والعلوم، ويكتب ملاحظات مفيدة في دفتره. يحب طارق الهدوء والتركيز أثناء القراءة.",
            "vocabulary": [
                {
                    "word": "المكتبة",
                    "definition": "مكان يحتوي على الكتب للقراءة والبحث",
                    "example": "المكتبة قريبة من منزلي.",
                    "translation": "library / bibliothèque",
                },
                {
                    "word": "الهدوء",
                    "definition": "السكون وعدم وجود ضوضاء",
                    "example": "أحب الهدوء في الصباح.",
                    "translation": "calm / calme",
                },
            ],
            "mcqQuestions": [
                {
                    "question": "إلى أين يذهب طارق كل صباح؟",
                    "options": [
                        "إلى السوق",
                        "إلى المكتبة العامة",
                        "إلى الملعب",
                        "إلى المطار",
                    ],
                    "answer": "إلى المكتبة العامة",
                    "explanation": "ورد في النص: يذهب طارق كل صباح إلى المكتبة العامة.",
                },
            ],
            "openQuestions": [
                {
                    "question": "ماذا يكتب طارق في دفتره؟",
                    "sampleAnswer": "يكتب ملاحظات مفيدة.",
                }
            ],
        }
    },
}


def generate_reading_content(
    target_lang: str, user_level: str = "A1", topic: str = "daily_life"
) -> dict:
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    lang_passages = READING_PASSAGES.get(lang, READING_PASSAGES["en"])
    if user_level in ("B1", "B2", "C1", "C2") and "B1" in lang_passages:
        return dict(lang_passages["B1"])
    return dict(lang_passages.get("A1", next(iter(lang_passages.values()))))


def evaluate_writing_text(
    text: str,
    writing_type: str,
    target_lang: str,
    user_level: str = "A1",
    exp_lang: str = "fr",
) -> dict:
    lang = target_lang if target_lang in SUPPORTED_LANGS else "en"
    clean = text.strip()
    corrected = clean
    errors = []

    corrected, found = find_errors(clean, lang, exp_lang)
    for err in found:
        errors.append(
            {
                "issue": err["label"],
                "explanation": err["explanation"],
                "example": err["example"],
            }
        )

    # Capitalize first letter & ensure ending punctuation
    if corrected and corrected[0].islower():
        corrected = corrected[0].upper() + corrected[1:]
        errors.append(
            {
                "issue": "Capitalization",
                "explanation": "Start sentences with a capital letter.",
            }
        )
    if corrected and corrected[-1] not in ".!?؟":
        corrected += (
            "؟" if lang == "ar" and ("?" in corrected or "؟" in corrected) else "."
        )
        errors.append(
            {
                "issue": "Punctuation",
                "explanation": "End sentences with proper punctuation.",
            }
        )

    word_count = len(clean.split())
    base_score = max(55, 92 - len(errors) * 10)
    vocab_score = min(96, 65 + min(word_count, 30))

    suggestions = [
        "Use linking words (however, therefore, moreover / cependant, donc, de plus) to improve flow.",
        "Vary your vocabulary by replacing repeated common verbs or adjectives.",
    ]
    if word_count < 12:
        suggestions.append("Try expanding your text with an example or a reason.")

    return {
        "originalText": clean,
        "correctedText": corrected,
        "errors": errors,
        "suggestions": suggestions,
        "improvedVersion": corrected,
        "scores": {
            "grammar": base_score,
            "vocabulary": vocab_score,
            "coherence": min(95, 70 + min(word_count, 25)),
            "overall": round((base_score + vocab_score) / 2),
        },
    }


def generate_roleplay_report_data(
    scenario: str, history: list, target_lang: str, user_level: str = "A1"
) -> dict:
    user_msgs = [
        m.get("content", "")
        for m in (history or [])
        if m.get("role") == "user" and m.get("content")
    ]
    mistakes = []
    corrected_sentences = []
    for msg in user_msgs:
        fixed, found = find_errors(msg, target_lang)
        if found:
            mistakes.extend(f"{e['label']}: {e['explanation']}" for e in found)
            corrected_sentences.append({"original": msg, "corrected": fixed})

    turns = len(user_msgs)
    avg_len = sum(len(m.split()) for m in user_msgs) / max(1, turns)
    comm_score = min(96, 65 + turns * 6 + int(avg_len * 1.5))
    grammar_score = max(55, 92 - len(mistakes) * 10)
    vocab_score = min(95, 68 + int(avg_len * 2))

    return {
        "scenario": scenario,
        "grammarScore": grammar_score,
        "vocabScore": vocab_score,
        "communicationScore": comm_score,
        "overallScore": round((grammar_score + vocab_score + comm_score) / 3),
        "grammarEvaluation": (
            "Good control of basic structures."
            if grammar_score >= 75
            else "Some recurring verb/agreement mistakes to review."
        ),
        "vocabEvaluation": (
            "Appropriate vocabulary for the situation."
            if vocab_score >= 75
            else "Try using more specific expressions for this scenario."
        ),
        "communicationEvaluation": (
            "Natural and clear responses."
            if turns >= 2
            else "Try participating for a few more turns to practice deeper dialogue."
        ),
        "mistakes": mistakes,
        "correctedSentences": corrected_sentences,
        "recommendations": [
            "Practice full-sentence answers in this scenario.",
            "Review any corrected sentences above and save new expressions to your vocabulary list.",
        ],
    }

"""
Intelligent Fallback Engine for LinguaAI Tutor
Used ONLY when the primary cloud LLM is unconfigured/rate-limited (e.g. Pollinations 45s limit).
Handles conjugation (irregular + regular verbs, cross-language mapping, typo tolerance),
correction, grammar explanations, live MyMemory translation, and Wikipedia general knowledge
in all 6 languages (fr, en, ar, it, pt, es).
"""

import difflib
import html
import json
import os
import re
import ssl
import urllib.parse
import urllib.request

from tutor_knowledge import (
    ADVICE,
    DONT_KNOW,
    EN_IRREGULAR,
    LESSONS,
    MINI_EXERCISES,
    NO_IDEA,
    THEMES,
    VOCAB,
    VOCAB_ORDER,
    en_past,
    en_third,
    pick_expl,
    ui,
)


def _build_ssl_context() -> ssl.SSLContext:
    """Verified HTTPS even when Python ships without root certificates (python.org builds on macOS)."""
    context = ssl.create_default_context()
    if not context.cert_store_stats().get("x509_ca"):
        try:
            import certifi

            context.load_verify_locations(certifi.where())
        except ImportError:
            for path in ("/etc/ssl/cert.pem", "/etc/ssl/certs/ca-certificates.crt"):
                if os.path.isfile(path):
                    context.load_verify_locations(path)
                    break
    return context


SSL_CONTEXT = _build_ssl_context()

LANG_NAMES = {
    "fr": {
        "fr": "français",
        "en": "French",
        "ar": "الفرنسية",
        "it": "francese",
        "pt": "francês",
        "es": "francés",
    },
    "en": {
        "fr": "anglais",
        "en": "English",
        "ar": "الإنجليزية",
        "it": "inglese",
        "pt": "inglês",
        "es": "inglés",
    },
    "ar": {
        "fr": "arabe",
        "en": "Arabic",
        "ar": "العربية",
        "it": "arabo",
        "pt": "árabe",
        "es": "árabe",
    },
    "it": {
        "fr": "italien",
        "en": "Italian",
        "ar": "الإيطالية",
        "it": "italiano",
        "pt": "italiano",
        "es": "italiano",
    },
    "pt": {
        "fr": "portugais",
        "en": "Portuguese",
        "ar": "البرتغالية",
        "it": "portoghese",
        "pt": "português",
        "es": "portugués",
    },
    "es": {
        "fr": "espagnol",
        "en": "Spanish",
        "ar": "الإسبانية",
        "it": "spagnolo",
        "pt": "espanhol",
        "es": "español",
    },
}

LANG_ALIASES = {
    "fr": [
        "français",
        "francais",
        "french",
        "frances",
        "francés",
        "francese",
        "الفرنسية",
        "فرنسي",
    ],
    "en": [
        "anglais",
        "english",
        "inglés",
        "ingles",
        "inglese",
        "inglês",
        "الإنجليزية",
        "إنجليزي",
        "انجليزي",
    ],
    "ar": ["arabe", "arabic", "árabe", "arabo", "العربية", "عربي"],
    "it": ["italien", "italian", "italiano", "الإيطالية", "إيطالي", "ايطالي"],
    "pt": [
        "portugais",
        "portuguese",
        "portugués",
        "português",
        "portoghese",
        "البرتغالية",
        "برتغالي",
    ],
    "es": [
        "espagnol",
        "spanish",
        "español",
        "spagnolo",
        "espanhol",
        "الإسبانية",
        "إسباني",
        "اسباني",
    ],
}

PRONOUNS = {
    "fr": ["Je", "Tu", "Il/Elle", "Nous", "Vous", "Ils/Elles"],
    "en": ["I", "You", "He/She/It", "We", "You", "They"],
    "es": ["Yo", "Tú", "Él/Ella", "Nosotros", "Vosotros", "Ellos/Ellas"],
    "it": ["Io", "Tu", "Lui/Lei", "Noi", "Voi", "Loro"],
    "pt": ["Eu", "Tu/Você", "Ele/Ela", "Nós", "Vocês", "Eles/Elas"],
    "ar": [
        "أنا (Ana)",
        "أنتَ (Anta)",
        "أنتِ (Anti)",
        "هو (Huwa)",
        "هي (Hiya)",
        "نحن (Nahnu)",
    ],
}

# Cross-language verb equivalents for common concepts (normalized keys without accents)
CONCEPT_MAP = {
    "etre": {
        "fr": ["être"],
        "en": ["be"],
        "es": ["ser", "estar"],
        "it": ["essere"],
        "pt": ["ser", "estar"],
        "ar": ["كان"],
    },
    "be": {
        "fr": ["être"],
        "en": ["be"],
        "es": ["ser", "estar"],
        "it": ["essere"],
        "pt": ["ser", "estar"],
        "ar": ["كان"],
    },
    "ser": {
        "fr": ["être"],
        "en": ["be"],
        "es": ["ser", "estar"],
        "it": ["essere"],
        "pt": ["ser"],
        "ar": ["كان"],
    },
    "estar": {
        "fr": ["être"],
        "en": ["be"],
        "es": ["estar"],
        "it": ["stare"],
        "pt": ["estar"],
        "ar": ["كان"],
    },
    "avoir": {
        "fr": ["avoir"],
        "en": ["have"],
        "es": ["tener", "haber"],
        "it": ["avere"],
        "pt": ["ter"],
        "ar": ["ملك"],
    },
    "have": {
        "fr": ["avoir"],
        "en": ["have"],
        "es": ["tener"],
        "it": ["avere"],
        "pt": ["ter"],
        "ar": ["ملك"],
    },
    "aller": {
        "fr": ["aller"],
        "en": ["go"],
        "es": ["ir"],
        "it": ["andare"],
        "pt": ["ir"],
        "ar": ["ذهب"],
    },
    "go": {
        "fr": ["aller"],
        "en": ["go"],
        "es": ["ir"],
        "it": ["andare"],
        "pt": ["ir"],
        "ar": ["ذهب"],
    },
    "ir": {
        "fr": ["aller"],
        "en": ["go"],
        "es": ["ir"],
        "it": ["andare"],
        "pt": ["ir"],
        "ar": ["ذهب"],
    },
    "faire": {
        "fr": ["faire"],
        "en": ["do", "make"],
        "es": ["hacer"],
        "it": ["fare"],
        "pt": ["fazer"],
        "ar": ["فعل"],
    },
    "do": {
        "fr": ["faire"],
        "en": ["do"],
        "es": ["hacer"],
        "it": ["fare"],
        "pt": ["fazer"],
        "ar": ["فعل"],
    },
    "pouvoir": {
        "fr": ["pouvoir"],
        "en": ["can"],
        "es": ["poder"],
        "it": ["potere"],
        "pt": ["poder"],
        "ar": ["استطاع"],
    },
    "vouloir": {
        "fr": ["vouloir"],
        "en": ["want"],
        "es": ["querer"],
        "it": ["volere"],
        "pt": ["querer"],
        "ar": ["أراد"],
    },
    "savoir": {
        "fr": ["savoir"],
        "en": ["know"],
        "es": ["saber"],
        "it": ["sapere"],
        "pt": ["saber"],
        "ar": ["علم"],
    },
    "venir": {
        "fr": ["venir"],
        "en": ["come"],
        "es": ["venir"],
        "it": ["venire"],
        "pt": ["vir"],
        "ar": ["جاء"],
    },
    "prendre": {
        "fr": ["prendre"],
        "en": ["take"],
        "es": ["tomar"],
        "it": ["prendere"],
        "pt": ["tomar"],
        "ar": ["أخذ"],
    },
    "dire": {
        "fr": ["dire"],
        "en": ["say"],
        "es": ["decir"],
        "it": ["dire"],
        "pt": ["dizer"],
        "ar": ["قال"],
    },
    "voir": {
        "fr": ["voir"],
        "en": ["see"],
        "es": ["ver"],
        "it": ["vedere"],
        "pt": ["ver"],
        "ar": ["رأى"],
    },
    "manger": {
        "fr": ["manger"],
        "en": ["eat"],
        "es": ["comer"],
        "it": ["mangiare"],
        "pt": ["comer"],
        "ar": ["أكل"],
    },
    "parler": {
        "fr": ["parler"],
        "en": ["speak"],
        "es": ["hablar"],
        "it": ["parlare"],
        "pt": ["falar"],
        "ar": ["تحدث"],
    },
    "ecrire": {
        "fr": ["écrire"],
        "en": ["write"],
        "es": ["escribir"],
        "it": ["scrivere"],
        "pt": ["escrever"],
        "ar": ["كتب"],
    },
}

IRREGULAR_VERBS = {
    "fr": {
        "être": {
            "pres": ["suis", "es", "est", "sommes", "êtes", "sont"],
            "past": ["ai été", "as été", "a été", "avons été", "avez été", "ont été"],
            "imp": ["étais", "étais", "était", "étions", "étiez", "étaient"],
            "fut": ["serai", "seras", "sera", "serons", "serez", "seront"],
        },
        "avoir": {
            "pres": ["ai", "as", "a", "avons", "avez", "ont"],
            "past": ["ai eu", "as eu", "a eu", "avons eu", "avez eu", "ont eu"],
            "imp": ["avais", "avais", "avait", "avions", "aviez", "avaient"],
            "fut": ["aurai", "auras", "aura", "aurons", "aurez", "auront"],
        },
        "aller": {
            "pres": ["vais", "vas", "va", "allons", "allez", "vont"],
            "past": [
                "suis allé(e)",
                "es allé(e)",
                "est allé(e)",
                "sommes allé(e)s",
                "êtes allé(e)(s)",
                "sont allé(e)s",
            ],
            "imp": ["allais", "allais", "allait", "allions", "alliez", "allaient"],
            "fut": ["irai", "iras", "ira", "irons", "irez", "iront"],
        },
        "faire": {
            "pres": ["fais", "fais", "fait", "faisons", "faites", "font"],
            "past": [
                "ai fait",
                "as fait",
                "a fait",
                "avons fait",
                "avez fait",
                "ont fait",
            ],
            "imp": [
                "faisais",
                "faisais",
                "faisait",
                "faisions",
                "faisiez",
                "faisaient",
            ],
            "fut": ["ferai", "feras", "fera", "ferons", "ferez", "feront"],
        },
        "pouvoir": {
            "pres": ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"],
            "past": ["ai pu", "as pu", "a pu", "avons pu", "avez pu", "ont pu"],
            "fut": ["pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront"],
        },
        "vouloir": {
            "pres": ["veux", "veux", "veut", "voulons", "voulez", "veulent"],
            "past": [
                "ai voulu",
                "as voulu",
                "a voulu",
                "avons voulu",
                "avez voulu",
                "ont voulu",
            ],
            "fut": ["voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront"],
        },
        "savoir": {
            "pres": ["sais", "sais", "sait", "savons", "savez", "savent"],
            "past": ["ai su", "as su", "a su", "avons su", "avez su", "ont su"],
            "fut": ["saurai", "sauras", "saura", "saurons", "saurez", "sauront"],
        },
        "venir": {
            "pres": ["viens", "viens", "vient", "venons", "venez", "viennent"],
            "past": [
                "suis venu(e)",
                "es venu(e)",
                "est venu(e)",
                "sommes venu(e)s",
                "êtes venu(e)(s)",
                "sont venu(e)s",
            ],
            "fut": [
                "viendrai",
                "viendras",
                "viendra",
                "viendrons",
                "viendrez",
                "viendront",
            ],
        },
        "prendre": {
            "pres": ["prends", "prends", "prend", "prenons", "prenez", "prennent"],
            "past": [
                "ai pris",
                "as pris",
                "a pris",
                "avons pris",
                "avez pris",
                "ont pris",
            ],
            "fut": [
                "prendrai",
                "prendras",
                "prendra",
                "prendrons",
                "prendrez",
                "prendront",
            ],
        },
        "dire": {
            "pres": ["dis", "dis", "dit", "disons", "dites", "disent"],
            "past": ["ai dit", "as dit", "a dit", "avons dit", "avez dit", "ont dit"],
            "fut": ["dirai", "diras", "dira", "dirons", "direz", "diront"],
        },
        "voir": {
            "pres": ["vois", "vois", "voit", "voyons", "voyez", "voient"],
            "past": ["ai vu", "as vu", "a vu", "avons vu", "avez vu", "ont vu"],
            "fut": ["verrai", "verras", "verra", "verrons", "verrez", "verront"],
        },
        "écrire": {
            "pres": ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"],
            "past": [
                "ai écrit",
                "as écrit",
                "a écrit",
                "avons écrit",
                "avez écrit",
                "ont écrit",
            ],
            "fut": ["écrirai", "écriras", "écrira", "écrirons", "écrirez", "écriront"],
        },
    },
    "en": {
        "be": {
            "pres": ["am", "are", "is", "are", "are", "are"],
            "past": ["was", "were", "was", "were", "were", "were"],
            "fut": ["will be"] * 6,
        },
        "have": {
            "pres": ["have", "have", "has", "have", "have", "have"],
            "past": ["had"] * 6,
            "fut": ["will have"] * 6,
        },
        "do": {
            "pres": ["do", "do", "does", "do", "do", "do"],
            "past": ["did"] * 6,
            "fut": ["will do"] * 6,
        },
        "go": {
            "pres": ["go", "go", "goes", "go", "go", "go"],
            "past": ["went"] * 6,
            "fut": ["will go"] * 6,
        },
        "make": {
            "pres": ["make", "make", "makes", "make", "make", "make"],
            "past": ["made"] * 6,
            "fut": ["will make"] * 6,
        },
        "see": {
            "pres": ["see", "see", "sees", "see", "see", "see"],
            "past": ["saw"] * 6,
            "fut": ["will see"] * 6,
        },
        "take": {
            "pres": ["take", "take", "takes", "take", "take", "take"],
            "past": ["took"] * 6,
            "fut": ["will take"] * 6,
        },
        "eat": {
            "pres": ["eat", "eat", "eats", "eat", "eat", "eat"],
            "past": ["ate"] * 6,
            "fut": ["will eat"] * 6,
        },
        "speak": {
            "pres": ["speak", "speak", "speaks", "speak", "speak", "speak"],
            "past": ["spoke"] * 6,
            "fut": ["will speak"] * 6,
        },
        "write": {
            "pres": ["write", "write", "writes", "write", "write", "write"],
            "past": ["wrote"] * 6,
            "fut": ["will write"] * 6,
        },
        "know": {
            "pres": ["know", "know", "knows", "know", "know", "know"],
            "past": ["knew"] * 6,
            "fut": ["will know"] * 6,
        },
    },
    "es": {
        "ser": {
            "pres": ["soy", "eres", "es", "somos", "sois", "son"],
            "past": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
            "imp": ["era", "eras", "era", "éramos", "erais", "eran"],
            "fut": ["seré", "serás", "será", "seremos", "seréis", "serán"],
        },
        "estar": {
            "pres": ["estoy", "estás", "está", "estamos", "estáis", "están"],
            "past": [
                "estuve",
                "estuviste",
                "estuvo",
                "estuvimos",
                "estuvisteis",
                "estuvieron",
            ],
            "imp": ["estaba", "estabas", "estaba", "estábamos", "estabais", "estaban"],
            "fut": ["estaré", "estarás", "estará", "estaremos", "estaréis", "estarán"],
        },
        "tener": {
            "pres": ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"],
            "past": ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"],
            "fut": ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"],
        },
        "haber": {
            "pres": ["he", "has", "ha", "hemos", "habéis", "han"],
            "past": ["hube", "hubiste", "hubo", "hubimos", "hubisteis", "hubieron"],
            "fut": ["habré", "habrás", "habrá", "habremos", "habréis", "habrán"],
        },
        "ir": {
            "pres": ["voy", "vas", "va", "vamos", "vais", "van"],
            "past": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
            "imp": ["iba", "ibas", "iba", "íbamos", "ibais", "iban"],
            "fut": ["iré", "irás", "irá", "iremos", "iréis", "irán"],
        },
        "hacer": {
            "pres": ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"],
            "past": ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"],
            "fut": ["haré", "harás", "hará", "haremos", "haréis", "harán"],
        },
        "poder": {
            "pres": ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"],
            "past": ["pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron"],
            "fut": ["podré", "podrás", "podrá", "podremos", "podréis", "podrán"],
        },
        "querer": {
            "pres": ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"],
            "past": [
                "quise",
                "quisiste",
                "quiso",
                "quisimos",
                "quisisteis",
                "quisieron",
            ],
            "fut": ["querré", "querrás", "querrá", "querremos", "querréis", "querrán"],
        },
        "saber": {
            "pres": ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"],
            "past": ["supe", "supiste", "supo", "supimos", "supisteis", "supieron"],
            "fut": ["sabré", "sabrás", "sabrá", "sabremos", "sabréis", "sabrán"],
        },
        "decir": {
            "pres": ["digo", "dices", "dice", "decimos", "decís", "dicen"],
            "past": ["dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron"],
            "fut": ["diré", "dirás", "dirá", "diremos", "diréis", "dirán"],
        },
        "ver": {
            "pres": ["veo", "ves", "ve", "vemos", "veis", "ven"],
            "past": ["vi", "viste", "vio", "vimos", "visteis", "vieron"],
            "fut": ["veré", "verás", "verá", "veremos", "veréis", "verán"],
        },
    },
    "it": {
        "essere": {
            "pres": ["sono", "sei", "è", "siamo", "siete", "sono"],
            "past": [
                "sono stato/a",
                "sei stato/a",
                "è stato/a",
                "siamo stati/e",
                "siete stati/e",
                "sono stati/e",
            ],
            "fut": ["sarò", "sarai", "sarà", "saremo", "sarete", "saranno"],
        },
        "avere": {
            "pres": ["ho", "hai", "ha", "abbiamo", "avete", "hanno"],
            "past": [
                "ho avuto",
                "hai avuto",
                "ha avuto",
                "abbiamo avuto",
                "avete avuto",
                "hanno avuto",
            ],
            "fut": ["avrò", "avrai", "avrà", "avremo", "avrete", "avranno"],
        },
        "andare": {
            "pres": ["vado", "vai", "va", "andiamo", "andate", "vanno"],
            "past": [
                "sono andato/a",
                "sei andato/a",
                "è andato/a",
                "siamo andati/e",
                "siete andati/e",
                "sono andati/e",
            ],
            "fut": ["andrò", "andrai", "andrà", "andremo", "andrete", "andranno"],
        },
        "fare": {
            "pres": ["faccio", "fai", "fa", "facciamo", "fate", "fanno"],
            "past": [
                "ho fatto",
                "hai fatto",
                "ha fatto",
                "abbiamo fatto",
                "avete fatto",
                "hanno fatto",
            ],
            "fut": ["farò", "farai", "farà", "faremo", "farete", "faranno"],
        },
        "potere": {
            "pres": ["posso", "puoi", "può", "possiamo", "potete", "possono"],
            "past": [
                "ho potuto",
                "hai potuto",
                "ha potuto",
                "abbiamo potuto",
                "avete potuto",
                "hanno potuto",
            ],
            "fut": ["potrò", "potrai", "potrà", "potremo", "potrete", "potranno"],
        },
        "volere": {
            "pres": ["voglio", "vuoi", "vuole", "vogliamo", "volete", "vogliono"],
            "past": [
                "ho voluto",
                "hai voluto",
                "ha voluto",
                "abbiamo voluto",
                "avete voluto",
                "hanno voluto",
            ],
            "fut": ["vorrò", "vorrai", "vorrà", "vorremo", "vorrete", "vorranno"],
        },
    },
    "pt": {
        "ser": {
            "pres": ["sou", "és", "é", "somos", "sois", "são"],
            "past": ["fui", "foste", "foi", "fomos", "fostes", "foram"],
            "fut": ["serei", "serás", "será", "seremos", "sereis", "serão"],
        },
        "estar": {
            "pres": ["estou", "estás", "está", "estamos", "estais", "estão"],
            "past": [
                "estive",
                "estiveste",
                "esteve",
                "estivemos",
                "estivestes",
                "estiveram",
            ],
            "fut": ["estarei", "estarás", "estará", "estaremos", "estareis", "estarão"],
        },
        "ter": {
            "pres": ["tenho", "tens", "tem", "temos", "tendes", "têm"],
            "past": ["tive", "tiveste", "teve", "tivemos", "tivestes", "tiveram"],
            "fut": ["terei", "terás", "terá", "teremos", "tereis", "terão"],
        },
        "ir": {
            "pres": ["vou", "vais", "vai", "vamos", "ides", "vão"],
            "past": ["fui", "foste", "foi", "fomos", "fostes", "foram"],
            "fut": ["irei", "irás", "irá", "iremos", "ireis", "irão"],
        },
        "fazer": {
            "pres": ["faço", "fazes", "faz", "fazemos", "fazeis", "fazem"],
            "past": ["fiz", "fizeste", "fez", "fizemos", "fizestes", "fizeram"],
            "fut": ["farei", "farás", "fará", "faremos", "fareis", "farão"],
        },
    },
    "ar": {
        "كان": {
            "pres": [
                "أكون (akūnu)",
                "تكون (takūnu)",
                "تكونين (takūnīna)",
                "يكون (yakūnu)",
                "تكون (takūnu)",
                "نكون (nakūnu)",
            ],
            "past": [
                "كنتُ (kuntu)",
                "كنتَ (kunta)",
                "كنتِ (kunti)",
                "كانَ (kāna)",
                "كانتْ (kānat)",
                "كنّا (kunnā)",
            ],
            "fut": ["سأكون", "ستكون", "ستكونين", "سيكون", "ستكون", "سنكون"],
        },
        "كتب": {
            "pres": [
                "أكتب (aktubu)",
                "تكتب (taktubu)",
                "تكتبين (taktubīna)",
                "يكتب (yaktubu)",
                "تكتب (taktubu)",
                "نكتب (naktubu)",
            ],
            "past": [
                "كتبتُ (katabtu)",
                "كتبتَ (katabta)",
                "كتبتِ (katabti)",
                "كتبَ (kataba)",
                "كتبتْ (katabat)",
                "كتبنا (katabnā)",
            ],
        },
        "ذهب": {
            "pres": [
                "أذهب (adhhabu)",
                "تذهب (tadhhabu)",
                "تذهبين (tadhhabīna)",
                "يذهب (yadhhabu)",
                "تذهب (tadhhabu)",
                "نذهب (nadhhabu)",
            ],
            "past": [
                "ذهبتُ (dhahabtu)",
                "ذهبتَ (dhahabta)",
                "ذهبتِ (dhahabti)",
                "ذهبَ (dhahaba)",
                "ذهبتْ (dhahabat)",
                "ذهبنا (dhahabnā)",
            ],
        },
        "أكل": {
            "pres": [
                "آكل (ākulu)",
                "تأكل (ta'kulu)",
                "تأكلين (ta'kulīna)",
                "يأكل (ya'kulu)",
                "تأكل (ta'kulu)",
                "نأكل (na'kulu)",
            ],
            "past": [
                "أكلتُ (akaltu)",
                "أكلتَ (akalta)",
                "أكلتِ (akalti)",
                "أكلَ (akala)",
                "أكلتْ (akalat)",
                "أكلنا (akalnā)",
            ],
        },
    },
}


def _strip_accents(text: str) -> str:
    rep = str.maketrans("àâäéèêëîïôöùûüçñáíóúãõ", "aaaeeeeiioouuucnaiouao")
    return text.lower().translate(rep)


def _detect_requested_target_lang(message: str, default_lang: str) -> str:
    tokens = re.findall(r"[\w\u0600-\u06FF]+", message.lower())
    all_aliases = {}
    for code, aliases in LANG_ALIASES.items():
        for a in aliases:
            all_aliases[a] = code
            all_aliases[_strip_accents(a)] = code

    for tok in tokens:
        if tok in all_aliases:
            return all_aliases[tok]
        stripped = _strip_accents(tok)
        if stripped in all_aliases:
            return all_aliases[stripped]

    # Fuzzy match for typos like "espgnol" -> "espagnol"
    alias_keys = list(all_aliases.keys())
    for tok in tokens:
        if len(tok) >= 5:
            matches = difflib.get_close_matches(
                _strip_accents(tok), alias_keys, n=1, cutoff=0.78
            )
            if matches:
                return all_aliases[matches[0]]

    return default_lang if default_lang in LANG_NAMES else "fr"


# Verbs whose regular pattern would be wrong: never invent a conjugation for them.
_NOT_REGULAR = re.compile(
    r"^(fr:(.*(ouvrir|offrir|courir|partir|sortir|dormir|servir|sentir|mentir|mourir|tenir|quérir|cueillir|ueillir|ettre|aître|oire|ire|indre|uire|ivre|oudre|re?prendre|rompre|clure|plaire|taire)|envoyer|.*oir|fuir)"
    r"|es:(dar|conocer|parecer|poner|salir|traer|venir|oír|dormir|pedir|sentir|servir|seguir|morir|pensar|empezar|comenzar|cerrar|contar|encontrar|volver|perder|entender|jugar|conducir|traducir|caer|creer|leer|.*(gar|car|zar))"
    r"|it:(dare|stare|dire|bere|venire|uscire|sapere|dovere|tenere|rimanere|salire|scegliere|capire|finire|preferire|pulire|spedire|costruire|.*(care|gare|ciare|giare|iare))"
    r"|pt:(dar|dizer|trazer|saber|poder|querer|ver|vir|pôr|ler|crer|sair|cair|ouvir|pedir|dormir|sentir|servir|seguir|perder|.*(gar|car|çar|ger|gir)))$"
)


def _conjugate_regular(verb: str, lang: str) -> dict | None:
    v = verb.lower().strip()
    if lang == "fr" and v in {
        "partir",
        "sortir",
        "dormir",
        "servir",
        "sentir",
        "mentir",
    }:
        s, long = v[:-3], v[:-2]
        aux = (
            ("suis", "es", "est", "sommes", "êtes", "sont")
            if v in {"partir", "sortir"}
            else ("ai", "as", "a", "avons", "avez", "ont")
        )
        agree = (
            ("(e)", "(e)", "(e)", "(e)s", "(e)(s)", "(e)s")
            if v in {"partir", "sortir"}
            else ("",) * 6
        )
        return {
            "pres": [
                s + "s",
                s + "s",
                s + "t",
                long + "ons",
                long + "ez",
                long + "ent",
            ],
            "past": [f"{a} {long}i{g}" for a, g in zip(aux, agree)],
            "fut": [v + e for e in ("ai", "as", "a", "ons", "ez", "ont")],
        }
    if _NOT_REGULAR.match(f"{lang}:{v}"):
        return None
    if lang == "fr" and len(v) > 3 and v.endswith("er"):
        stem = v[:-2]
        return {
            "pres": [
                stem + "e",
                stem + "es",
                stem + "e",
                (
                    stem + "e"
                    if stem.endswith("g")
                    else stem[:-1] + "ç" if stem.endswith("c") else stem
                )
                + "ons",
                stem + "ez",
                stem + "ent",
            ],
            "past": [
                "ai " + stem + "é",
                "as " + stem + "é",
                "a " + stem + "é",
                "avons " + stem + "é",
                "avez " + stem + "é",
                "ont " + stem + "é",
            ],
            "fut": [v + "ai", v + "as", v + "a", v + "ons", v + "ez", v + "ont"],
        }
    if lang == "fr" and len(v) > 3 and v.endswith("ir"):
        stem = v[:-2]
        return {
            "pres": [
                stem + "is",
                stem + "is",
                stem + "it",
                stem + "issons",
                stem + "issez",
                stem + "issent",
            ],
            "past": [
                "ai " + stem + "i",
                "as " + stem + "i",
                "a " + stem + "i",
                "avons " + stem + "i",
                "avez " + stem + "i",
                "ont " + stem + "i",
            ],
            "fut": [v + "ai", v + "as", v + "a", v + "ons", v + "ez", v + "ont"],
        }
    if lang == "fr" and len(v) > 3 and v.endswith("re"):
        stem = v[:-2]
        return {
            "pres": [
                stem + "s",
                stem + "s",
                stem,
                stem + "ons",
                stem + "ez",
                stem + "ent",
            ],
            "past": [
                "ai " + stem + "u",
                "as " + stem + "u",
                "a " + stem + "u",
                "avons " + stem + "u",
                "avez " + stem + "u",
                "ont " + stem + "u",
            ],
            "fut": [
                stem + "rai",
                stem + "ras",
                stem + "ra",
                stem + "rons",
                stem + "rez",
                stem + "ront",
            ],
        }
    if lang == "es" and len(v) > 3 and v[-2:] in {"ar", "er", "ir"}:
        stem, end = v[:-2], v[-2:]
        if end == "ar":
            return {
                "pres": [
                    stem + "o",
                    stem + "as",
                    stem + "a",
                    stem + "amos",
                    stem + "áis",
                    stem + "an",
                ],
                "past": [
                    stem + "é",
                    stem + "aste",
                    stem + "ó",
                    stem + "amos",
                    stem + "asteis",
                    stem + "aron",
                ],
                "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
            }
        if end == "er":
            return {
                "pres": [
                    stem + "o",
                    stem + "es",
                    stem + "e",
                    stem + "emos",
                    stem + "éis",
                    stem + "en",
                ],
                "past": [
                    stem + "í",
                    stem + "iste",
                    stem + "ió",
                    stem + "imos",
                    stem + "isteis",
                    stem + "ieron",
                ],
                "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
            }
        return {
            "pres": [
                stem + "o",
                stem + "es",
                stem + "e",
                stem + "imos",
                stem + "ís",
                stem + "en",
            ],
            "past": [
                stem + "í",
                stem + "iste",
                stem + "ió",
                stem + "imos",
                stem + "isteis",
                stem + "ieron",
            ],
            "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
        }
    if lang == "it" and len(v) > 4 and v[-3:] in {"are", "ere", "ire"}:
        stem, end = v[:-3], v[-3:]
        if end == "are":
            return {
                "pres": [
                    stem + "o",
                    stem + "i",
                    stem + "a",
                    stem + "iamo",
                    stem + "ate",
                    stem + "ano",
                ],
                "fut": [
                    stem + "erò",
                    stem + "erai",
                    stem + "erà",
                    stem + "eremo",
                    stem + "erete",
                    stem + "eranno",
                ],
            }
        if end == "ere":
            return {
                "pres": [
                    stem + "o",
                    stem + "i",
                    stem + "e",
                    stem + "iamo",
                    stem + "ete",
                    stem + "ono",
                ],
                "fut": [
                    stem + "erò",
                    stem + "erai",
                    stem + "erà",
                    stem + "eremo",
                    stem + "erete",
                    stem + "eranno",
                ],
            }
        return {
            "pres": [
                stem + "o",
                stem + "i",
                stem + "e",
                stem + "iamo",
                stem + "ite",
                stem + "ono",
            ],
            "fut": [
                stem + "irò",
                stem + "irai",
                stem + "irà",
                stem + "iremo",
                stem + "irete",
                stem + "iranno",
            ],
        }
    if lang == "pt" and len(v) > 3 and v[-2:] in {"ar", "er", "ir"}:
        stem, end = v[:-2], v[-2:]
        if end == "ar":
            return {
                "pres": [
                    stem + "o",
                    stem + "as",
                    stem + "a",
                    stem + "amos",
                    stem + "am",
                    stem + "am",
                ],
                "past": [
                    stem + "ei",
                    stem + "aste",
                    stem + "ou",
                    stem + "ámos",
                    stem + "aram",
                    stem + "aram",
                ],
                "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"],
            }
        if end == "er":
            return {
                "pres": [
                    stem + "o",
                    stem + "es",
                    stem + "e",
                    stem + "emos",
                    stem + "em",
                    stem + "em",
                ],
                "past": [
                    stem + "i",
                    stem + "este",
                    stem + "eu",
                    stem + "emos",
                    stem + "eram",
                    stem + "eram",
                ],
                "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"],
            }
        return {
            "pres": [
                stem + "o",
                stem + "es",
                stem + "e",
                stem + "imos",
                stem + "em",
                stem + "em",
            ],
            "past": [
                stem + "i",
                stem + "iste",
                stem + "iu",
                stem + "imos",
                stem + "iram",
                stem + "iram",
            ],
            "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"],
        }
    if lang == "en" and re.match(r"^[a-z]{2,}$", v):
        past = (
            "/".join(dict.fromkeys(EN_IRREGULAR[v]))
            if v in EN_IRREGULAR
            else en_past(v)
        )
        return {
            "pres": [v, v, en_third(v), v, v, v],
            "past": [past.split("/")[0]] * 6,
            "fut": ["will " + v] * 6,
        }
    return None


def _tense_label(tense_key: str, ui_lang: str) -> str:
    labels = {
        "pres": {
            "fr": "Présent",
            "en": "Present",
            "es": "Presente",
            "it": "Presente",
            "pt": "Presente",
            "ar": "المضارع",
        },
        "past": {
            "fr": "Passé composé / Passé",
            "en": "Past Simple",
            "es": "Pretérito perfecto simple",
            "it": "Passato prossimo",
            "pt": "Pretérito perfeito",
            "ar": "الماضي",
        },
        "imp": {
            "fr": "Imparfait",
            "en": "Imperfect",
            "es": "Pretérito imperfecto",
            "it": "Imperfetto",
            "pt": "Pretérito imperfeito",
            "ar": "الماضي المستمر",
        },
        "fut": {
            "fr": "Futur",
            "en": "Future",
            "es": "Futuro",
            "it": "Futuro semplice",
            "pt": "Futuro",
            "ar": "المستقبل",
        },
    }
    return labels.get(tense_key, {}).get(ui_lang, tense_key)


_NON_VERBS = set(
    "i you he she it we they je tu il elle nous vous ils elles on comment quoi can could would how what do does "
    "peux peut pouvez puis tense tenses temps all every me mon ma mes my s il te plait plus parfait perfect simple "
    "continuous passe present futur puedes puoi pode todos todas tutti then puis also aussi this that ce cet cette "
    "of for with from is are indicatif conditionnel subjonctif subjunctive conditional give show help want need".split()
)


def _handle_conjugation(
    message: str, detected_lang: str, target_lang: str
) -> str | None:
    msg_norm = _strip_accents(message)
    lang_for_verb = _detect_requested_target_lang(message, target_lang or detected_lang)
    tokens = re.findall(r"[\w\u0600-\u06FF'-]+", message)

    ignore = {
        "conjugue",
        "cojugue",
        "conjuguer",
        "conjug",
        "conjugate",
        "conjuga",
        "coniuga",
        "conjugar",
        "le",
        "la",
        "l",
        "les",
        "un",
        "une",
        "des",
        "du",
        "de",
        "en",
        "au",
        "a",
        "à",
        "et",
        "and",
        "y",
        "e",
        "ou",
        "or",
        "verbe",
        "verbes",
        "verb",
        "verbs",
        "verbo",
        "verbos",
        "tous",
        "toutes",
        "exercice",
        "exemple",
        "ex",
        "avec",
        "pour",
        "donne",
        "corrige",
        "the",
        "to",
        "in",
        "el",
        "il",
        "o",
        "em",
        "passe",
        "passé",
        "compose",
        "composé",
        "present",
        "présent",
        "futur",
        "imparfait",
        "future",
        "past",
        "please",
        "stp",
        "svp",
        "moi",
        "me",
        "por",
        "favor",
        "صرف",
        "تصريف",
        "فعل",
        "الفعل",
        "في",
        "الى",
        "إلى",
    }
    for aliases in LANG_ALIASES.values():
        ignore.update(_strip_accents(a) for a in aliases)
        ignore.update(aliases)

    # Extract candidate verb tokens (also handle quoted « aller »)
    quoted = re.findall(r"[«\"'“]([^»\"'”]+)[»\"'”]", message)
    candidates = []
    for q in quoted:
        for part in re.findall(r"[\w\u0600-\u06FF'-]+", q):
            low = part.lower()
            if _strip_accents(low) not in ignore and len(low) >= 2:
                candidates.append(low)
    for tok in tokens:
        low = tok.lower()
        if _strip_accents(low) not in ignore and len(low) >= 2:
            candidates.append(low)

    has_conj_keyword = bool(
        re.search(r"\b(conjug|cojug|conjuq|coniug)|تصريف|صرف", msg_norm)
    )
    # Without an explicit request, only a bare list of verbs ("ser et estar", "verbe aller") is a conjugation request.
    if not has_conj_keyword and ("?" in message or len(tokens) > 5):
        return None

    # Resolve all matching verbs in order, deduplicated
    vocab_keys = list(CONCEPT_MAP.keys()) + [
        k for d in IRREGULAR_VERBS.values() for k in d.keys()
    ]
    vocab_norms = [_strip_accents(k) for k in vocab_keys]
    lang_bank = IRREGULAR_VERBS.get(lang_for_verb, {})

    resolved_verbs = []
    seen = set()

    def _add_verb(v: str) -> None:
        if v and v not in seen:
            seen.add(v)
            resolved_verbs.append(v)

    for cand in candidates:
        c_norm = _strip_accents(cand)
        if c_norm in CONCEPT_MAP:
            for mapped in CONCEPT_MAP[c_norm].get(lang_for_verb, [cand]):
                _add_verb(mapped)
            continue
        direct = next((k for k in lang_bank if _strip_accents(k) == c_norm), None)
        if direct:
            _add_verb(direct)
            continue
        if (
            has_conj_keyword
            and c_norm not in _NON_VERBS
            and _conjugate_regular(cand, lang_for_verb)
        ):
            _add_verb(cand)
            continue
        if has_conj_keyword:
            close = difflib.get_close_matches(c_norm, vocab_norms, n=1, cutoff=0.78)
            if close:
                hit = close[0]
                if hit in CONCEPT_MAP:
                    for mapped in CONCEPT_MAP[hit].get(lang_for_verb, [cand]):
                        _add_verb(mapped)

    if not has_conj_keyword and (
        len(resolved_verbs) < 1
        or len(candidates) > len(resolved_verbs)
        or (len(resolved_verbs) < 2 and not re.search(r"\bverb(e|o)?\b|فعل", msg_norm))
    ):
        return None
    if not resolved_verbs and has_conj_keyword and candidates:
        resolved_verbs = [candidates[0]]
    if not resolved_verbs:
        return None

    lang_label = LANG_NAMES.get(lang_for_verb, {}).get(detected_lang, lang_for_verb)
    pronouns = PRONOUNS.get(lang_for_verb, PRONOUNS["fr"])

    sections = []
    for verb in resolved_verbs[:8]:
        data = IRREGULAR_VERBS.get(lang_for_verb, {}).get(verb) or _conjugate_regular(
            verb, lang_for_verb
        )
        if not data:
            continue
        lines = [f"### 🔤 {verb} ({lang_label})"]
        for tense_key, forms in data.items():
            lines.append(f"**{_tense_label(tense_key, detected_lang)} :**")
            for p, f in zip(pronouns, forms):
                if (
                    lang_for_verb == "fr"
                    and p == "Je"
                    and _strip_accents(f)[:1] in "aeiouyh"
                ):
                    lines.append(f"- J'**{f}**")
                else:
                    lines.append(f"- {p} **{f}**")
        if lang_for_verb == "en" and verb in EN_IRREGULAR:
            lines.append(f"**Past participle :** {EN_IRREGULAR[verb][1]}")
        sections.append("\n".join(lines))

    if not sections:
        return None

    if lang_for_verb == "es" and set(resolved_verbs) == {"ser", "estar"}:
        notes = {
            "fr": "\n\n💡 **Différence :** **ser** exprime l'identité ou une caractéristique permanente (*Soy estudiante*), tandis que **estar** exprime un état temporaire ou un lieu (*Estoy cansado / Estoy en Madrid*).",
            "en": "\n\n💡 **Note:** **ser** is used for identity/permanent traits (*Soy estudiante*), while **estar** is used for temporary states or locations (*Estoy cansado / Estoy en Madrid*).",
            "es": "\n\n💡 **Nota:** **ser** expresa identidad o características permanentes (*Soy estudiante*) y **estar** expresa estados temporales o ubicación (*Estoy cansado / Estoy en Madrid*).",
        }
        sections.append(notes.get(detected_lang, notes["fr"]))

    return "\n\n".join(sections)


def _handle_translation(
    message: str, detected_lang: str, target_lang: str
) -> str | None:
    msg_low = message.lower()
    if not any(
        k in msg_low
        for k in [
            "tradui",
            "translate",
            "traduc",
            "traduza",
            "ترجم",
            "comment dit-on",
            "comment on dit",
            "comment dire",
            "how do you say",
            "how to say",
            "c'est quoi en",
            "cómo se dice",
            "come si dice",
            "como se diz",
            "كيف نقول",
            "كيف أقول",
        ]
    ):
        return None

    dest = _detect_requested_target_lang(
        message, target_lang or ("en" if detected_lang == "fr" else "fr")
    )
    # Extract phrase between quotes, after ':' or after the translation keyword
    quoted = re.findall(
        r"[«\"“]\s*([^»\"”]+?)\s*[»\"”]|(?<!\w)'([^']+)'(?!\w)", message
    )
    if quoted:
        phrase = (quoted[0][0] or quoted[0][1]).strip()
    elif ":" in message:
        phrase = message.split(":", 1)[1].strip()
    else:
        names = "|".join(re.escape(a) for al in LANG_ALIASES.values() for a in al)
        link = r"(?:en|into|to|in|em|al|a|na|إلى|الى|ب)"
        phrase = re.sub(
            r"^.*?(traduis(?:-moi)?|traduire|traduction de|translate|traduce|traducir|traduci|traduza|traduz|ترجم|"
            r"comment dit-on|comment on dit|comment dire|how do you say|how to say|c'est quoi|cómo se dice|"
            r"come si dice|como se diz|كيف نقول|كيف أقول)\s+",
            "",
            message,
            flags=re.I,
        )
        phrase = re.sub(rf"^{link}\s+(?:l')?(?:{names})\s+", "", phrase, flags=re.I)
        phrase = re.sub(
            rf"\s+{link}\s*(?:l')?(?:{names})\W*$", "", phrase, flags=re.I
        ).strip(" ?!.")

    if not phrase or len(phrase) < 2:
        return None

    src = detected_lang
    if src == dest:
        src = "en" if dest != "en" else "fr"
    translated = _translate(phrase, src, dest)
    if not translated:
        return None
    dest_name = LANG_NAMES.get(dest, {}).get(detected_lang, dest)
    return f"🌍 **({dest_name})** : **{translated}**\n\n*« {phrase} » → {translated}*"


def _translate(phrase: str, src: str, dest: str) -> str | None:
    url = f"https://api.mymemory.translated.net/get?q={urllib.parse.quote(phrase[:450])}&langpair={urllib.parse.quote(src + '|' + dest)}"
    try:
        with urllib.request.urlopen(url, timeout=6, context=SSL_CONTEXT) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        text = html.unescape(
            (data.get("responseData") or {}).get("translatedText") or ""
        ).strip()
        if (
            str(data.get("responseStatus")) != "200"
            or "MYMEMORY WARNING" in text.upper()
        ):
            return None
        return text or None
    except Exception:
        return None


# ---------------------------------------------------------------------------
# Grammar lessons, follow-ups, exercise answers, corrections, vocabulary
# ---------------------------------------------------------------------------
_ASK_RE = re.compile(
    r"\?|؟|\b(expli\w*|spieg\w*|difference\w*|diferenc\w*|differenz\w*|regles?|rules?|regola|regla|regra|quand|when|"
    r"comment|how|cuando|como|quando|come|vs|versus|utilis\w*|cours|lecon|lesson|grammar|grammaire|apprend\w*|"
    r"teach|what|c'est quoi|parle-moi|rappel\w*|comprend\w*|understand)\b|اشرح|شرح|الفرق|ما هي|ما هو|متى|قاعدة"
)
_MORE_RE = re.compile(
    r"\b(autres? exemples?|(?:another|more) examples?|otros? ejemplos?|(?:altro|altri) esemp\w+|outros? exemplos?)\b|مثال"
)
_SIMPLER_RE = re.compile(
    r"plus simple|simplifi|simpl(er|y|ify)|mas simple|mas facil|piu semplic|mais simples|pas compris|don'?t understand|no entiendo|non capisco|nao entendi|أبسط|لم أفهم"
)
_COMMAND_RE = re.compile(
    r"\?|؟|\b(expli\w*|spieg\w*|conjug\w*|coniug\w*|tradu\w*|translate|corrig\w*|correct|corregg\w*|give me|donne\w*|fais\w*|"
    r"dame|dammi|hazme|fammi|exerci\w*|ejercicio|eserciz\w*|vocab\w*|merci|thanks?|gracias|grazie|obrigad\w|oui|non|ok|yes|bonjour|hello|hola|ciao)\b|تمرين|اشرح|ترجم|صحح"
)


def _find_lesson(message: str, target_lang: str) -> dict | None:
    norm = _strip_accents(message)
    lang = _detect_requested_target_lang(message, target_lang)
    for text in (norm, message.lower()):
        hits = [l for l in LESSONS if l["re"].search(text)]
        if hits:
            return (
                next((l for l in hits if l["lang"] == lang), None)
                or next((l for l in hits if l["lang"] == target_lang), None)
                or hits[0]
            )
    return None


def _render_lesson(
    lesson: dict, exp_lang: str, examples: list, simple: bool = False
) -> str:
    text = lesson.get(exp_lang) or lesson["fr"]
    head = f"### 📐 {lesson['title']}"
    if simple:
        text = f"**{ui('simple', exp_lang)} :** " + text.split("\n")[0]
    ex = "\n".join(f"- {e}" for e in examples)
    return f"{head}\n{text}\n\n**{ui('examples', exp_lang)} :**\n{ex}\n\n🎯 **{ui('try', exp_lang)} :** {lesson['exercise']['question']}"


def _handle_grammar(message: str, target_lang: str, exp_lang: str) -> str | None:
    if (
        not _ASK_RE.search(_strip_accents(message))
        and not _ASK_RE.search(message)
        and len(message.split()) > 5
    ):
        return None
    lesson = _find_lesson(message, target_lang)
    return _render_lesson(lesson, exp_lang, lesson["examples"][:2]) if lesson else None


def _recent_lesson(history: list | None) -> dict | None:
    for item in reversed((history or [])[-8:]):
        if item.get("role") == "assistant":
            for lesson in LESSONS:
                if f"📐 {lesson['title']}\n" in item.get("content", ""):
                    return lesson
    return None


def _recent_mini(history: list | None) -> dict | None:
    last = next(
        (
            m.get("content", "")
            for m in reversed(history or [])
            if m.get("role") == "assistant"
        ),
        "",
    )
    return next((e for e in MINI_EXERCISES if e["question"] in last), None)


def _handle_followup(message: str, history: list | None, exp_lang: str) -> str | None:
    norm = _strip_accents(message)
    more = _MORE_RE.search(norm) or _MORE_RE.search(message)
    simpler = _SIMPLER_RE.search(norm) or _SIMPLER_RE.search(message)
    if not (more or simpler):
        return None
    lesson = _recent_lesson(history)
    if lesson:
        return _render_lesson(
            lesson,
            exp_lang,
            lesson["examples"][2:] if more else lesson["examples"][:1],
            simple=bool(simpler),
        )
    mini = _recent_mini(history)
    if mini and mini.get("explanations"):
        return (
            f"**{ui('simple', exp_lang)} :** {pick_expl(mini['explanations'], exp_lang)}\n\n"
            f"**{ui('examples', exp_lang)} :**\n- {mini['example']}\n\n🎯 **{ui('try', exp_lang)} :** {mini['question']}"
        )
    return ui("which", exp_lang)


def _handle_exercise_answer(
    message: str, history: list | None, exp_lang: str
) -> tuple[str, list] | None:
    """Mark the student's answers when the previous tutor message contained exercises."""
    last = next(
        (
            m.get("content", "")
            for m in reversed(history or [])
            if m.get("role") == "assistant"
        ),
        "",
    )
    if (
        not last
        or _COMMAND_RE.search(_strip_accents(message))
        or _COMMAND_RE.search(message)
    ):
        return None
    pending = {}
    for ex in [e for bank in EXERCISE_BANK.values() for e in bank] + MINI_EXERCISES:
        if ex["question"] in last:
            options_shown = not ex["options"] or all(
                str(o) in last for o in ex["options"]
            )
            if options_shown:
                pending.setdefault(ex["question"], ex)
    exercises = sorted(pending.values(), key=lambda e: last.index(e["question"]))
    if not exercises:
        return None
    if DONT_KNOW.search(_strip_accents(message)) or DONT_KNOW.search(message):
        lines = []
        for ex in exercises:
            note = pick_expl(
                ex.get("explanations") or ex.get("explanation", ""), exp_lang
            )
            lines.append(
                f"💡 {ex['question']}\n→ **{ex['answer']}**"
                + (f"\n📝 {note}" if note else "")
            )
        return "\n\n".join(lines) + f"\n\n{ui('next', exp_lang)}", []

    numbered = re.findall(
        r"(?:^|[\s,;])(\d)\s*[:.)\-]\s*(.+?)(?=[\s,;]+\d\s*[:.)\-]|$)",
        message,
        flags=re.S,
    )
    if numbered:
        pairs = [
            (exercises[int(n) - 1], a)
            for n, a in numbered
            if 0 < int(n) <= len(exercises)
        ]
    else:
        lines = [x.strip() for x in message.splitlines() if x.strip()]
        if len(lines) == len(exercises):
            pairs = list(zip(exercises, lines))
        else:
            match = next(
                (
                    e
                    for e in exercises
                    if evaluate_exercise_answer(e, message)["correct"]
                ),
                exercises[0],
            )
            pairs = [(match, message)]

    results, tags = [], []
    for ex, answer in pairs:
        answer = answer.strip(" ,;")
        correct = evaluate_exercise_answer(ex, answer)["correct"]
        filled = re.search(r"[\"«]\s*([^\"»]*____[^\"»]*?)\s*[\"»]", ex["question"])
        if not correct and filled:  # the student rewrote the whole sentence
            full = re.sub(r"____(\s*\([^)]*\))?", ex["answer"], filled.group(1))
            correct = evaluate_exercise_answer({"answer": full}, answer)["correct"]
            if (
                not correct
                and not numbered
                and len(answer.split()) > len(ex["answer"].split()) + 1
                and difflib.SequenceMatcher(
                    None, full.lower().split(), answer.lower().split()
                ).ratio()
                < 0.6
            ):
                return (
                    None  # not an answer: the student simply continues the conversation
                )
        elif (
            not correct
            and not filled
            and not numbered
            and difflib.SequenceMatcher(
                None, ex["answer"].lower(), answer.lower()
            ).ratio()
            < 0.4
        ):
            return None
        note = pick_expl(ex.get("explanations") or ex.get("explanation", ""), exp_lang)
        if correct:
            results.append(f"✅ **{ui('correct', exp_lang)}** {ex['answer']}")
        else:
            results.append(
                f"❌ {answer}\n{ui('wrong', exp_lang)} **{ex['answer']}**."
                + (f"\n📝 {note}" if note else "")
            )
            tags.append(ex["concept"])
    if not results:
        return None
    return "\n\n".join(results) + f"\n\n{ui('next', exp_lang)}", tags


def _handle_advice(message: str, exp_lang: str) -> str | None:
    """Practical advice when the student asks how to learn better."""
    norm = _strip_accents(message)
    asks = re.search(
        r"\?|؟|^\W*(comment|how|como|come|كيف)\b|conseil|advice|\btips?\b|\b(aide[- ]moi|help me|ayudame|aiutami|ajuda-me)\b|ساعدني",
        norm,
    )
    about_study = re.search(
        r"\b(je veux|j'aimerais|i want|i need|quiero|voglio|quero)\b.*\b(anglais|francais|espagnol|italien|portugais|arabe|english|french|"
        r"spanish|italian|portuguese|arabic|ingles|frances|espanol|italiano|portugues|prononciation|pronunciation|accent)\b",
        norm,
    )
    if not (asks or about_study):
        return None
    return next(
        (
            pick_expl(texts, exp_lang)
            for rx, texts in ADVICE
            if rx.search(norm) or rx.search(message)
        ),
        None,
    )


def _handle_correction_request(
    message: str, target_lang: str, exp_lang: str, darija_mode: bool
) -> tuple[str, list] | None:
    m = re.match(
        r"^\W*(?:peux-tu |can you |please )?(corrige[rz]?(?:-moi)?|correct|corrija|corrígeme|correggi|صحح)\b"
        r"(?:\s+(?:cette phrase|ma phrase|this sentence|my sentence|esta frase|questa frase|mi frase|هذه الجملة|the sentence|la phrase))?\s*:?\s*(.+)$",
        message,
        flags=re.I | re.S,
    )
    if not m:
        return None
    sentence = m.group(2).strip(' "«»“”')
    if len(sentence.split()) < 2:
        return None
    block, tags = detect_and_correct_errors(
        sentence, target_lang, exp_lang, darija_mode
    )
    return (block, tags) if block else (ui("no_error", exp_lang), [])


def _handle_vocabulary(
    message: str, target_lang: str, topic: str, exp_lang: str
) -> str | None:
    if not re.search(
        r"vocab|\bmots? (sur|de)\b|\bwords (about|for)\b|palabras|parole|palavras|مفردات|كلمات",
        _strip_accents(message),
    ):
        return None
    if target_lang not in VOCAB_ORDER:
        return None
    norm = _strip_accents(message)
    aliases = {
        "food": "nourriture|aliment|cuisine",
        "travel": "voyage|transport",
        "work": "travail|metier|business",
        "family": "famille",
        "study": "etude|ecole",
    }
    theme = (
        next((k for k, a in aliases.items() if re.search(a, norm)), None)
        or next(
            (k for k in VOCAB if re.search(THEMES[k][0], message, flags=re.I)), None
        )
        or (topic if topic in VOCAB else "food")
    )
    t = VOCAB_ORDER.index(target_lang)
    e = VOCAB_ORDER.index(
        exp_lang
        if exp_lang != target_lang and exp_lang in VOCAB_ORDER
        else ("fr" if target_lang != "fr" else "en")
    )
    rows = "\n".join(f"- **{r[t]}** : {r[e]}" for r in VOCAB[theme])
    return f"### 📚 {ui('vocab', exp_lang)}\n{rows}\n\n✍️ {ui('use_word', exp_lang)}"


def _handle_wikipedia_general(message: str, detected_lang: str) -> str | None:
    clean = re.sub(r"[?!؟.,]+$", "", message.strip())
    # Only real "who is / what is" questions: anything else is conversation
    m = re.match(
        r"^(qui (?:est|était)|qu'est[- ]ce que? (?:c'est )?|c'est quoi|what (?:is|are)|who (?:is|was)|qué es|quién (?:es|fue)|"
        r"cosa è|cos'è|chi è|o que é|quem é|ما هو|ما هي|من هو|من هي)\s*(?:que\s+|qu')?(?:l'|la\s|le\s|les\s|un\s|une\s|the\s|an?\s|el\s|il\s|o\s)?(.+)$",
        clean,
        flags=re.I,
    )
    if not m or re.search(
        r"\b(your|my|you|ton|ta|tes|mon|ma|tu|tuo|mio|mi|teu|meu|time|heure|difference|différence|this|that|ça|cela)\b",
        clean,
        re.I,
    ):
        return None
    topic = m.group(2).strip()
    if not topic or len(topic) < 2 or len(topic.split()) > 6:
        return None
    wiki_lang = detected_lang if detected_lang in LANG_NAMES else "fr"
    url = f"https://{wiki_lang}.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(topic.replace(' ', '_'))}"
    req = urllib.request.Request(url, headers={"User-Agent": "LinguaAI/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=6, context=SSL_CONTEXT) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            extract = (data.get("extract") or "").strip()
            if extract:
                return f"💡 **{data.get('title', topic)}**\n\n{extract}"
    except Exception:
        pass
    return None


from tutor_pedagogy import (
    EXERCISE_BANK,
    detect_and_correct_errors,
    evaluate_exercise_answer,
    generate_conversational_reply,
    generate_exercise,
    social_reply,
)


def _handle_exercise_request(
    message: str,
    detected_lang: str,
    target_lang: str,
    user_level: str = "A1",
    topic: str = "daily_life",
    explanation_lang: str | None = None,
    history: list | None = None,
) -> str | None:
    msg_norm = _strip_accents(message)
    ex_keywords = [
        "exercice",
        "exercise",
        "ejercicio",
        "esercizio",
        "exercicio",
        "تمرين",
        "تمارين",
        "تدريب",
        "تدريبات",
    ]
    last = next(
        (
            m.get("content", "")
            for m in reversed(history or [])
            if m.get("role") == "assistant"
        ),
        "",
    )
    accepts = re.match(
        r"^\W*(oui|yes|yeah|ok|d'accord|si|sí|sim|certo|claro|sure|نعم)\b",
        message.lower(),
    )
    wants_next = (
        bool(accepts)
        and len(message.split()) <= 4
        and any(ui("next", code) in last for code in LANG_NAMES)
    )
    if not wants_next and not any(
        k in msg_norm or k in message.lower() for k in ex_keywords
    ):
        return None

    all_langs = ["fr", "en", "es", "it", "pt", "ar"]
    all_lang_markers = [
        "toute",
        "toutes",
        "tous",
        "6 langue",
        "six langue",
        "all lang",
        "six lang",
        "6 lang",
        "كل اللغات",
        "جميع اللغات",
        "ست لغات",
        "todos los idiomas",
        "tutte le lingue",
        "todas as linguas",
    ]

    if any(m in msg_norm or m in message.lower() for m in all_lang_markers):
        langs = all_langs
    else:
        mentioned = []
        for code, aliases in LANG_ALIASES.items():
            for a in aliases:
                if (
                    re.search(rf"(?<!\w){re.escape(_strip_accents(a))}(?!\w)", msg_norm)
                    or a in message.lower()
                ):
                    if code not in mentioned:
                        mentioned.append(code)
                    break
        langs = (
            mentioned
            if mentioned
            else [target_lang if target_lang in all_langs else "fr"]
        )

    exp_lang = explanation_lang or detected_lang or "fr"
    sections = []
    lesson = _find_lesson(message, target_lang) or _recent_lesson(history)
    choices = {
        "fr": "Choix",
        "en": "Options",
        "es": "Opciones",
        "it": "Opzioni",
        "pt": "Opções",
        "ar": "الاختيارات",
    }.get(exp_lang, "Choix")
    hint = {
        "fr": "Indice",
        "en": "Hint",
        "es": "Pista",
        "it": "Suggerimento",
        "pt": "Dica",
        "ar": "تلميح",
    }.get(exp_lang, "Indice")

    if len(langs) > 1:
        # 1 targeted exercise per requested language (covers all 6 languages cleanly)
        ex_types = ["mcq", "fill_blank", "conjugation"]
        for idx, code in enumerate(langs):
            ex = generate_exercise(
                code, user_level, ex_types[idx % len(ex_types)], [], topic
            )
            lang_label = LANG_NAMES.get(code, {}).get(exp_lang, code.upper())
            block = [
                f"### {lang_label} ({user_level})",
                f"**{ex.get('question', '')}**",
            ]
            if ex.get("options"):
                block.append(
                    f"{choices} : " + " | ".join(str(o) for o in ex["options"])
                )
            if ex.get("hint"):
                block.append(f"*{hint} : {ex['hint']}*")
            sections.append("\n".join(block))
    else:
        code = langs[0]
        lang_label = LANG_NAMES.get(code, {}).get(exp_lang, code.upper())
        sections.append(f"### Exercices — {lang_label} ({user_level})")
        plural = re.search(
            r"exercices|exercises|ejercicios|esercizi\b|exercicios|تمارين|تدريبات|\b[2-9]\b",
            msg_norm,
        )
        seen = "\n".join(
            m.get("content", "")
            for m in (history or [])
            if m.get("role") == "assistant"
        )
        picked = {}
        if (
            lesson
            and lesson["lang"] == code
            and lesson["exercise"]["question"] not in seen
        ):
            picked[lesson["exercise"]["question"]] = lesson["exercise"]
        for attempt in range(
            40
        ):  # distinct exercises, not already seen in this conversation when possible
            if len(picked) >= (3 if plural else 1):
                break
            ex = generate_exercise(
                code,
                user_level,
                ("mcq", "fill_blank", "auto")[len(picked)] if attempt < 10 else "auto",
                [],
                topic,
            )
            if attempt >= 25 or ex["question"] not in seen:
                picked.setdefault(ex["question"], ex)
        for idx, ex in enumerate(picked.values(), start=1):
            block = [f"**{idx}. {ex.get('question', '')}**"]
            if ex.get("options"):
                block.append(
                    f"{choices} : " + " | ".join(str(o) for o in ex["options"])
                )
            if ex.get("hint"):
                block.append(f"*{hint} : {ex['hint']}*")
            sections.append("\n".join(block))

    footer = {
        "fr": "Répondez avec vos réponses (ex. `1: ...`) et je les corrigerai immédiatement !",
        "en": "Reply with your answers (e.g., `1: ...`) and I will correct them right away!",
        "es": "¡Responde con tus respuestas (ej. `1: ...`) y las corregiré enseguida!",
        "it": "Rispondi con le tue risposte (es. `1: ...`) e le correggerò subito!",
        "pt": "Responda com as suas respostas (ex. `1: ...`) e eu corrigirei logo!",
        "ar": "أجب بإجاباتك (مثلاً `1: ...`) وسأصححها لك فوراً!",
    }
    sections.append(footer.get(exp_lang, footer["fr"]))
    return "\n\n".join(sections)


def generate_fallback_reply(
    message: str,
    detected_lang: str,
    target_lang: str,
    user_level: str = "A1",
    scenario: str = "free",
    topic: str = "daily_life",
    explanation_lang: str | None = None,
    darija_mode: bool = False,
    correction_mode: str = "immediate",
    history: list | None = None,
) -> tuple[str, list]:
    """Try intelligent local/free fallbacks when the primary LLM is unavailable or rate-limited."""
    lang = target_lang or detected_lang
    exp_lang = explanation_lang or detected_lang
    in_roleplay = bool(scenario and scenario != "free")

    for handler in (
        lambda: _handle_exercise_answer(message, history, exp_lang),
        lambda: (
            pick_expl(NO_IDEA, exp_lang)
            if not in_roleplay and DONT_KNOW.search(_strip_accents(message))
            else None
        ),
        lambda: _handle_followup(message, history, exp_lang),
        lambda: _handle_correction_request(message, lang, exp_lang, darija_mode),
        lambda: _handle_exercise_request(
            message, detected_lang, lang, user_level, topic, exp_lang, history
        ),
        lambda: _handle_translation(message, detected_lang, target_lang),
        lambda: _handle_conjugation(message, detected_lang, target_lang),
        lambda: _handle_grammar(message, lang, exp_lang),
        lambda: None if in_roleplay else _handle_advice(message, exp_lang),
        lambda: _handle_vocabulary(message, lang, topic, exp_lang),
        lambda: None if in_roleplay else social_reply(message, lang),
        lambda: (
            None if in_roleplay else _handle_wikipedia_general(message, detected_lang)
        ),
    ):
        res = handler()
        if res:
            return res if isinstance(res, tuple) else (res, [])

    # The student wrote in another language: show how to say it, then continue in the learning language.
    if not in_roleplay and (
        re.search(r"[?؟]\s*$", message)
        or re.search(r"\b(conjug|coniug)|صرف", _strip_accents(message))
    ):
        return ui("offline", exp_lang), []
    romance = {"es", "it", "pt"}
    prefix = ""
    if (
        detected_lang != lang
        and lang in LANG_NAMES
        and not {detected_lang, lang} <= romance
        and len(message.split()) >= 3
    ):
        translated = _translate(message, detected_lang, lang)
        if translated:
            prefix = f"💬 {ui('say_it', exp_lang)} : **{translated}**\n\n"

    reply, tags = generate_conversational_reply(
        message=message,
        target_lang=lang,
        user_level=user_level,
        scenario=scenario,
        topic=topic,
        explanation_lang=exp_lang,
        darija_mode=darija_mode,
        correction_mode=correction_mode,
        history=history,
    )
    return prefix + reply, tags

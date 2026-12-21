"""
Intelligent Fallback Engine for LinguaAI Tutor
Used ONLY when the primary cloud LLM is unconfigured/rate-limited (e.g. Pollinations 45s limit).
Handles conjugation (irregular + regular verbs, cross-language mapping, typo tolerance),
correction, grammar explanations, live MyMemory translation, and Wikipedia general knowledge
in all 6 languages (fr, en, ar, it, pt, es).
"""

import difflib
import json
import re
import urllib.parse
import urllib.request

LANG_NAMES = {
    "fr": {"fr": "français", "en": "French", "ar": "الفرنسية", "it": "francese", "pt": "francês", "es": "francés"},
    "en": {"fr": "anglais", "en": "English", "ar": "الإنجليزية", "it": "inglese", "pt": "inglês", "es": "inglés"},
    "ar": {"fr": "arabe", "en": "Arabic", "ar": "العربية", "it": "arabo", "pt": "árabe", "es": "árabe"},
    "it": {"fr": "italien", "en": "Italian", "ar": "الإيطالية", "it": "italiano", "pt": "italiano", "es": "italiano"},
    "pt": {"fr": "portugais", "en": "Portuguese", "ar": "البرتغالية", "it": "portoghese", "pt": "português", "es": "portugués"},
    "es": {"fr": "espagnol", "en": "Spanish", "ar": "الإسبانية", "it": "spagnolo", "pt": "espanhol", "es": "español"},
}

LANG_ALIASES = {
    "fr": ["français", "francais", "french", "frances", "francés", "francese", "الفرنسية", "فرنسي"],
    "en": ["anglais", "english", "inglés", "ingles", "inglese", "inglês", "الإنجليزية", "إنجليزي", "انجليزي"],
    "ar": ["arabe", "arabic", "árabe", "arabo", "العربية", "عربي"],
    "it": ["italien", "italian", "italiano", "الإيطالية", "إيطالي", "ايطالي"],
    "pt": ["portugais", "portuguese", "portugués", "português", "portoghese", "البرتغالية", "برتغالي"],
    "es": ["espagnol", "spanish", "español", "spagnolo", "espanhol", "الإسبانية", "إسباني", "اسباني"],
}

PRONOUNS = {
    "fr": ["Je", "Tu", "Il/Elle", "Nous", "Vous", "Ils/Elles"],
    "en": ["I", "You", "He/She/It", "We", "You", "They"],
    "es": ["Yo", "Tú", "Él/Ella", "Nosotros", "Vosotros", "Ellos/Ellas"],
    "it": ["Io", "Tu", "Lui/Lei", "Noi", "Voi", "Loro"],
    "pt": ["Eu", "Tu/Você", "Ele/Ela", "Nós", "Vocês", "Eles/Elas"],
    "ar": ["أنا (Ana)", "أنتَ (Anta)", "أنتِ (Anti)", "هو (Huwa)", "هي (Hiya)", "نحن (Nahnu)"],
}

# Cross-language verb equivalents for common concepts (normalized keys without accents)
CONCEPT_MAP = {
    "etre": {"fr": ["être"], "en": ["be"], "es": ["ser", "estar"], "it": ["essere"], "pt": ["ser", "estar"], "ar": ["كان"]},
    "be": {"fr": ["être"], "en": ["be"], "es": ["ser", "estar"], "it": ["essere"], "pt": ["ser", "estar"], "ar": ["كان"]},
    "ser": {"fr": ["être"], "en": ["be"], "es": ["ser", "estar"], "it": ["essere"], "pt": ["ser"], "ar": ["كان"]},
    "estar": {"fr": ["être"], "en": ["be"], "es": ["estar"], "it": ["stare"], "pt": ["estar"], "ar": ["كان"]},
    "avoir": {"fr": ["avoir"], "en": ["have"], "es": ["tener", "haber"], "it": ["avere"], "pt": ["ter"], "ar": ["ملك"]},
    "have": {"fr": ["avoir"], "en": ["have"], "es": ["tener"], "it": ["avere"], "pt": ["ter"], "ar": ["ملك"]},
    "aller": {"fr": ["aller"], "en": ["go"], "es": ["ir"], "it": ["andare"], "pt": ["ir"], "ar": ["ذهب"]},
    "go": {"fr": ["aller"], "en": ["go"], "es": ["ir"], "it": ["andare"], "pt": ["ir"], "ar": ["ذهب"]},
    "ir": {"fr": ["aller"], "en": ["go"], "es": ["ir"], "it": ["andare"], "pt": ["ir"], "ar": ["ذهب"]},
    "faire": {"fr": ["faire"], "en": ["do", "make"], "es": ["hacer"], "it": ["fare"], "pt": ["fazer"], "ar": ["فعل"]},
    "do": {"fr": ["faire"], "en": ["do"], "es": ["hacer"], "it": ["fare"], "pt": ["fazer"], "ar": ["فعل"]},
    "pouvoir": {"fr": ["pouvoir"], "en": ["can"], "es": ["poder"], "it": ["potere"], "pt": ["poder"], "ar": ["استطاع"]},
    "vouloir": {"fr": ["vouloir"], "en": ["want"], "es": ["querer"], "it": ["volere"], "pt": ["querer"], "ar": ["أراد"]},
    "savoir": {"fr": ["savoir"], "en": ["know"], "es": ["saber"], "it": ["sapere"], "pt": ["saber"], "ar": ["علم"]},
    "venir": {"fr": ["venir"], "en": ["come"], "es": ["venir"], "it": ["venire"], "pt": ["vir"], "ar": ["جاء"]},
    "prendre": {"fr": ["prendre"], "en": ["take"], "es": ["tomar"], "it": ["prendere"], "pt": ["tomar"], "ar": ["أخذ"]},
    "dire": {"fr": ["dire"], "en": ["say"], "es": ["decir"], "it": ["dire"], "pt": ["dizer"], "ar": ["قال"]},
    "voir": {"fr": ["voir"], "en": ["see"], "es": ["ver"], "it": ["vedere"], "pt": ["ver"], "ar": ["رأى"]},
    "manger": {"fr": ["manger"], "en": ["eat"], "es": ["comer"], "it": ["mangiare"], "pt": ["comer"], "ar": ["أكل"]},
    "parler": {"fr": ["parler"], "en": ["speak"], "es": ["hablar"], "it": ["parlare"], "pt": ["falar"], "ar": ["تحدث"]},
    "ecrire": {"fr": ["écrire"], "en": ["write"], "es": ["escribir"], "it": ["scrivere"], "pt": ["escrever"], "ar": ["كتب"]},
}

IRREGULAR_VERBS = {
    "fr": {
        "être": {"pres": ["suis", "es", "est", "sommes", "êtes", "sont"], "past": ["ai été", "as été", "a été", "avons été", "avez été", "ont été"], "imp": ["étais", "étais", "était", "étions", "étiez", "étaient"], "fut": ["serai", "seras", "sera", "serons", "serez", "seront"]},
        "avoir": {"pres": ["ai", "as", "a", "avons", "avez", "ont"], "past": ["ai eu", "as eu", "a eu", "avons eu", "avez eu", "ont eu"], "imp": ["avais", "avais", "avait", "avions", "aviez", "avaient"], "fut": ["aurai", "auras", "aura", "aurons", "aurez", "auront"]},
        "aller": {"pres": ["vais", "vas", "va", "allons", "allez", "vont"], "past": ["suis allé(e)", "es allé(e)", "est allé(e)", "sommes allé(e)s", "êtes allé(e)(s)", "sont allé(e)s"], "imp": ["allais", "allais", "allait", "allions", "alliez", "allaient"], "fut": ["irai", "iras", "ira", "irons", "irez", "iront"]},
        "faire": {"pres": ["fais", "fais", "fait", "faisons", "faites", "font"], "past": ["ai fait", "as fait", "a fait", "avons fait", "avez fait", "ont fait"], "imp": ["faisais", "faisais", "faisait", "faisions", "faisiez", "faisaient"], "fut": ["ferai", "feras", "fera", "ferons", "ferez", "feront"]},
        "pouvoir": {"pres": ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], "past": ["ai pu", "as pu", "a pu", "avons pu", "avez pu", "ont pu"], "fut": ["pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront"]},
        "vouloir": {"pres": ["veux", "veux", "veut", "voulons", "voulez", "veulent"], "past": ["ai voulu", "as voulu", "a voulu", "avons voulu", "avez voulu", "ont voulu"], "fut": ["voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront"]},
        "savoir": {"pres": ["sais", "sais", "sait", "savons", "savez", "savent"], "past": ["ai su", "as su", "a su", "avons su", "avez su", "ont su"], "fut": ["saurai", "sauras", "saura", "saurons", "saurez", "sauront"]},
        "venir": {"pres": ["viens", "viens", "vient", "venons", "venez", "viennent"], "past": ["suis venu(e)", "es venu(e)", "est venu(e)", "sommes venu(e)s", "êtes venu(e)(s)", "sont venu(e)s"], "fut": ["viendrai", "viendras", "viendra", "viendrons", "viendrez", "viendront"]},
        "prendre": {"pres": ["prends", "prends", "prend", "prenons", "prenez", "prennent"], "past": ["ai pris", "as pris", "a pris", "avons pris", "avez pris", "ont pris"], "fut": ["prendrai", "prendras", "prendra", "prendrons", "prendrez", "prendront"]},
        "dire": {"pres": ["dis", "dis", "dit", "disons", "dites", "disent"], "past": ["ai dit", "as dit", "a dit", "avons dit", "avez dit", "ont dit"], "fut": ["dirai", "diras", "dira", "dirons", "direz", "diront"]},
        "voir": {"pres": ["vois", "vois", "voit", "voyons", "voyez", "voient"], "past": ["ai vu", "as vu", "a vu", "avons vu", "avez vu", "ont vu"], "fut": ["verrai", "verras", "verra", "verrons", "verrez", "verront"]},
        "écrire": {"pres": ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"], "past": ["ai écrit", "as écrit", "a écrit", "avons écrit", "avez écrit", "ont écrit"], "fut": ["écrirai", "écriras", "écrira", "écrirons", "écrirez", "écriront"]},
    },
    "en": {
        "be": {"pres": ["am", "are", "is", "are", "are", "are"], "past": ["was", "were", "was", "were", "were", "were"], "fut": ["will be"] * 6},
        "have": {"pres": ["have", "have", "has", "have", "have", "have"], "past": ["had"] * 6, "fut": ["will have"] * 6},
        "do": {"pres": ["do", "do", "does", "do", "do", "do"], "past": ["did"] * 6, "fut": ["will do"] * 6},
        "go": {"pres": ["go", "go", "goes", "go", "go", "go"], "past": ["went"] * 6, "fut": ["will go"] * 6},
        "make": {"pres": ["make", "make", "makes", "make", "make", "make"], "past": ["made"] * 6, "fut": ["will make"] * 6},
        "see": {"pres": ["see", "see", "sees", "see", "see", "see"], "past": ["saw"] * 6, "fut": ["will see"] * 6},
        "take": {"pres": ["take", "take", "takes", "take", "take", "take"], "past": ["took"] * 6, "fut": ["will take"] * 6},
        "eat": {"pres": ["eat", "eat", "eats", "eat", "eat", "eat"], "past": ["ate"] * 6, "fut": ["will eat"] * 6},
        "speak": {"pres": ["speak", "speak", "speaks", "speak", "speak", "speak"], "past": ["spoke"] * 6, "fut": ["will speak"] * 6},
        "write": {"pres": ["write", "write", "writes", "write", "write", "write"], "past": ["wrote"] * 6, "fut": ["will write"] * 6},
        "know": {"pres": ["know", "know", "knows", "know", "know", "know"], "past": ["knew"] * 6, "fut": ["will know"] * 6},
    },
    "es": {
        "ser": {"pres": ["soy", "eres", "es", "somos", "sois", "son"], "past": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], "imp": ["era", "eras", "era", "éramos", "erais", "eran"], "fut": ["seré", "serás", "será", "seremos", "seréis", "serán"]},
        "estar": {"pres": ["estoy", "estás", "está", "estamos", "estáis", "están"], "past": ["estuve", "estuviste", "estuvo", "estuvimos", "estuvisteis", "estuvieron"], "imp": ["estaba", "estabas", "estaba", "estábamos", "estabais", "estaban"], "fut": ["estaré", "estarás", "estará", "estaremos", "estaréis", "estarán"]},
        "tener": {"pres": ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], "past": ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"], "fut": ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"]},
        "haber": {"pres": ["he", "has", "ha", "hemos", "habéis", "han"], "past": ["hube", "hubiste", "hubo", "hubimos", "hubisteis", "hubieron"], "fut": ["habré", "habrás", "habrá", "habremos", "habréis", "habrán"]},
        "ir": {"pres": ["voy", "vas", "va", "vamos", "vais", "van"], "past": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], "imp": ["iba", "ibas", "iba", "íbamos", "ibais", "iban"], "fut": ["iré", "irás", "irá", "iremos", "iréis", "irán"]},
        "hacer": {"pres": ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"], "past": ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"], "fut": ["haré", "harás", "hará", "haremos", "haréis", "harán"]},
        "poder": {"pres": ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"], "past": ["pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron"], "fut": ["podré", "podrás", "podrá", "podremos", "podréis", "podrán"]},
        "querer": {"pres": ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"], "past": ["quise", "quisiste", "quiso", "quisimos", "quisisteis", "quisieron"], "fut": ["querré", "querrás", "querrá", "querremos", "querréis", "querrán"]},
        "saber": {"pres": ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"], "past": ["supe", "supiste", "supo", "supimos", "supisteis", "supieron"], "fut": ["sabré", "sabrás", "sabrá", "sabremos", "sabréis", "sabrán"]},
        "decir": {"pres": ["digo", "dices", "dice", "decimos", "decís", "dicen"], "past": ["dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron"], "fut": ["diré", "dirás", "dirá", "diremos", "diréis", "dirán"]},
        "ver": {"pres": ["veo", "ves", "ve", "vemos", "veis", "ven"], "past": ["vi", "viste", "vio", "vimos", "visteis", "vieron"], "fut": ["veré", "verás", "verá", "veremos", "veréis", "verán"]},
    },
    "it": {
        "essere": {"pres": ["sono", "sei", "è", "siamo", "siete", "sono"], "past": ["sono stato/a", "sei stato/a", "è stato/a", "siamo stati/e", "siete stati/e", "sono stati/e"], "fut": ["sarò", "sarai", "sarà", "saremo", "sarete", "saranno"]},
        "avere": {"pres": ["ho", "hai", "ha", "abbiamo", "avete", "hanno"], "past": ["ho avuto", "hai avuto", "ha avuto", "abbiamo avuto", "avete avuto", "hanno avuto"], "fut": ["avrò", "avrai", "avrà", "avremo", "avrete", "avranno"]},
        "andare": {"pres": ["vado", "vai", "va", "andiamo", "andate", "vanno"], "past": ["sono andato/a", "sei andato/a", "è andato/a", "siamo andati/e", "siete andati/e", "sono andati/e"], "fut": ["andrò", "andrai", "andrà", "andremo", "andrete", "andranno"]},
        "fare": {"pres": ["faccio", "fai", "fa", "facciamo", "fate", "fanno"], "past": ["ho fatto", "hai fatto", "ha fatto", "abbiamo fatto", "avete fatto", "hanno fatto"], "fut": ["farò", "farai", "farà", "faremo", "farete", "faranno"]},
        "potere": {"pres": ["posso", "puoi", "può", "possiamo", "potete", "possono"], "past": ["ho potuto", "hai potuto", "ha potuto", "abbiamo potuto", "avete potuto", "hanno potuto"], "fut": ["potrò", "potrai", "potrà", "potremo", "potrete", "potranno"]},
        "volere": {"pres": ["voglio", "vuoi", "vuole", "vogliamo", "volete", "vogliono"], "past": ["ho voluto", "hai voluto", "ha voluto", "abbiamo voluto", "avete voluto", "hanno voluto"], "fut": ["vorrò", "vorrai", "vorrà", "vorremo", "vorrete", "vorranno"]},
    },
    "pt": {
        "ser": {"pres": ["sou", "és", "é", "somos", "sois", "são"], "past": ["fui", "foste", "foi", "fomos", "fostes", "foram"], "fut": ["serei", "serás", "será", "seremos", "sereis", "serão"]},
        "estar": {"pres": ["estou", "estás", "está", "estamos", "estais", "estão"], "past": ["estive", "estiveste", "esteve", "estivemos", "estivestes", "estiveram"], "fut": ["estarei", "estarás", "estará", "estaremos", "estareis", "estarão"]},
        "ter": {"pres": ["tenho", "tens", "tem", "temos", "tendes", "têm"], "past": ["tive", "tiveste", "teve", "tivemos", "tivestes", "tiveram"], "fut": ["terei", "terás", "terá", "teremos", "tereis", "terão"]},
        "ir": {"pres": ["vou", "vais", "vai", "vamos", "ides", "vão"], "past": ["fui", "foste", "foi", "fomos", "fostes", "foram"], "fut": ["irei", "irás", "irá", "iremos", "ireis", "irão"]},
        "fazer": {"pres": ["faço", "fazes", "faz", "fazemos", "fazeis", "fazem"], "past": ["fiz", "fizeste", "fez", "fizemos", "fizestes", "fizeram"], "fut": ["farei", "farás", "fará", "faremos", "fareis", "farão"]},
    },
    "ar": {
        "كان": {"pres": ["أكون (akūnu)", "تكون (takūnu)", "تكونين (takūnīna)", "يكون (yakūnu)", "تكون (takūnu)", "نكون (nakūnu)"], "past": ["كنتُ (kuntu)", "كنتَ (kunta)", "كنتِ (kunti)", "كانَ (kāna)", "كانتْ (kānat)", "كنّا (kunnā)"], "fut": ["سأكون", "ستكون", "ستكونين", "سيكون", "ستكون", "سنكون"]},
        "كتب": {"pres": ["أكتب (aktubu)", "تكتب (taktubu)", "تكتبين (taktubīna)", "يكتب (yaktubu)", "تكتب (taktubu)", "نكتب (naktubu)"], "past": ["كتبتُ (katabtu)", "كتبتَ (katabta)", "كتبتِ (katabti)", "كتبَ (kataba)", "كتبتْ (katabat)", "كتبنا (katabnā)"]},
        "ذهب": {"pres": ["أذهب (adhhabu)", "تذهب (tadhhabu)", "تذهبين (tadhhabīna)", "يذهب (yadhhabu)", "تذهب (tadhhabu)", "نذهب (nadhhabu)"], "past": ["ذهبتُ (dhahabtu)", "ذهبتَ (dhahabta)", "ذهبتِ (dhahabti)", "ذهبَ (dhahaba)", "ذهبتْ (dhahabat)", "ذهبنا (dhahabnā)"]},
        "أكل": {"pres": ["آكل (ākulu)", "تأكل (ta'kulu)", "تأكلين (ta'kulīna)", "يأكل (ya'kulu)", "تأكل (ta'kulu)", "نأكل (na'kulu)"], "past": ["أكلتُ (akaltu)", "أكلتَ (akalta)", "أكلتِ (akalti)", "أكلَ (akala)", "أكلتْ (akalat)", "أكلنا (akalnā)"]},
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
            matches = difflib.get_close_matches(_strip_accents(tok), alias_keys, n=1, cutoff=0.78)
            if matches:
                return all_aliases[matches[0]]

    return default_lang if default_lang in LANG_NAMES else "fr"


def _conjugate_regular(verb: str, lang: str) -> dict | None:
    v = verb.lower().strip()
    if lang == "fr" and len(v) > 3 and v.endswith("er"):
        stem = v[:-2]
        return {
            "pres": [stem + "e", stem + "es", stem + "e", stem + "ons", stem + "ez", stem + "ent"],
            "past": ["ai " + stem + "é", "as " + stem + "é", "a " + stem + "é", "avons " + stem + "é", "avez " + stem + "é", "ont " + stem + "é"],
            "fut": [v + "ai", v + "as", v + "a", v + "ons", v + "ez", v + "ont"],
        }
    if lang == "fr" and len(v) > 3 and v.endswith("ir"):
        stem = v[:-2]
        return {
            "pres": [stem + "is", stem + "is", stem + "it", stem + "issons", stem + "issez", stem + "issent"],
            "past": ["ai " + stem + "i", "as " + stem + "i", "a " + stem + "i", "avons " + stem + "i", "avez " + stem + "i", "ont " + stem + "i"],
            "fut": [v + "ai", v + "as", v + "a", v + "ons", v + "ez", v + "ont"],
        }
    if lang == "fr" and len(v) > 3 and v.endswith("re"):
        stem = v[:-2]
        return {
            "pres": [stem + "s", stem + "s", stem, stem + "ons", stem + "ez", stem + "ent"],
            "past": ["ai " + stem + "u", "as " + stem + "u", "a " + stem + "u", "avons " + stem + "u", "avez " + stem + "u", "ont " + stem + "u"],
            "fut": [stem + "rai", stem + "ras", stem + "ra", stem + "rons", stem + "rez", stem + "ront"],
        }
    if lang == "es" and len(v) > 3 and v[-2:] in {"ar", "er", "ir"}:
        stem, end = v[:-2], v[-2:]
        if end == "ar":
            return {
                "pres": [stem + "o", stem + "as", stem + "a", stem + "amos", stem + "áis", stem + "an"],
                "past": [stem + "é", stem + "aste", stem + "ó", stem + "amos", stem + "asteis", stem + "aron"],
                "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
            }
        if end == "er":
            return {
                "pres": [stem + "o", stem + "es", stem + "e", stem + "emos", stem + "éis", stem + "en"],
                "past": [stem + "í", stem + "iste", stem + "ió", stem + "imos", stem + "isteis", stem + "ieron"],
                "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
            }
        return {
            "pres": [stem + "o", stem + "es", stem + "e", stem + "imos", stem + "ís", stem + "en"],
            "past": [stem + "í", stem + "iste", stem + "ió", stem + "imos", stem + "isteis", stem + "ieron"],
            "fut": [v + "é", v + "ás", v + "á", v + "emos", v + "éis", v + "án"],
        }
    if lang == "it" and len(v) > 4 and v[-3:] in {"are", "ere", "ire"}:
        stem, end = v[:-3], v[-3:]
        if end == "are":
            return {"pres": [stem + "o", stem + "i", stem + "a", stem + "iamo", stem + "ate", stem + "ano"], "fut": [stem + "erò", stem + "erai", stem + "erà", stem + "eremo", stem + "erete", stem + "eranno"]}
        if end == "ere":
            return {"pres": [stem + "o", stem + "i", stem + "e", stem + "iamo", stem + "ete", stem + "ono"], "fut": [stem + "erò", stem + "erai", stem + "erà", stem + "eremo", stem + "erete", stem + "eranno"]}
        return {"pres": [stem + "o", stem + "i", stem + "e", stem + "iamo", stem + "ite", stem + "ono"], "fut": [stem + "irò", stem + "irai", stem + "irà", stem + "iremo", stem + "irete", stem + "iranno"]}
    if lang == "pt" and len(v) > 3 and v[-2:] in {"ar", "er", "ir"}:
        stem, end = v[:-2], v[-2:]
        if end == "ar":
            return {"pres": [stem + "o", stem + "as", stem + "a", stem + "amos", stem + "am", stem + "am"], "past": [stem + "ei", stem + "aste", stem + "ou", stem + "ámos", stem + "aram", stem + "aram"], "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"]}
        if end == "er":
            return {"pres": [stem + "o", stem + "es", stem + "e", stem + "emos", stem + "em", stem + "em"], "past": [stem + "i", stem + "este", stem + "eu", stem + "emos", stem + "eram", stem + "eram"], "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"]}
        return {"pres": [stem + "o", stem + "es", stem + "e", stem + "imos", stem + "em", stem + "em"], "past": [stem + "i", stem + "iste", stem + "iu", stem + "imos", stem + "iram", stem + "iram"], "fut": [v + "ei", v + "ás", v + "á", v + "emos", v + "ão", v + "ão"]}
    if lang == "en" and re.match(r"^[a-z]{2,}$", v):
        third = v + "es" if v.endswith(("s", "sh", "ch", "x", "z", "o")) else (v[:-1] + "ies" if v.endswith("y") and v[-2] not in "aeiou" else v + "s")
        past = v + "d" if v.endswith("e") else v + "ed"
        return {"pres": [v, v, third, v, v, v], "past": [past] * 6, "fut": ["will " + v] * 6}
    return None


def _tense_label(tense_key: str, ui_lang: str) -> str:
    labels = {
        "pres": {"fr": "Présent", "en": "Present", "es": "Presente", "it": "Presente", "pt": "Presente", "ar": "المضارع"},
        "past": {"fr": "Passé composé / Passé", "en": "Past Simple", "es": "Pretérito perfecto simple", "it": "Passato prossimo", "pt": "Pretérito perfeito", "ar": "الماضي"},
        "imp": {"fr": "Imparfait", "en": "Imperfect", "es": "Pretérito imperfecto", "it": "Imperfetto", "pt": "Pretérito imperfeito", "ar": "الماضي المستمر"},
        "fut": {"fr": "Futur", "en": "Future", "es": "Futuro", "it": "Futuro semplice", "pt": "Futuro", "ar": "المستقبل"},
    }
    return labels.get(tense_key, {}).get(ui_lang, tense_key)


def _handle_conjugation(message: str, detected_lang: str, target_lang: str) -> str | None:
    msg_norm = _strip_accents(message)
    lang_for_verb = _detect_requested_target_lang(message, target_lang or detected_lang)
    tokens = re.findall(r"[\w\u0600-\u06FF'-]+", message)

    ignore = {
        "conjugue", "cojugue", "conjuguer", "conjug", "conjugate", "conjuga", "coniuga", "conjugar",
        "le", "la", "l", "les", "un", "une", "des", "du", "de", "en", "au", "a", "à", "et", "and", "y", "e", "ou", "or",
        "verbe", "verbes", "verb", "verbs", "verbo", "verbos", "tous", "toutes", "exercice", "exemple", "ex", "avec", "pour",
        "donne", "corrige", "the", "to", "in", "el", "il", "o", "em", "passe", "passé", "compose", "composé", "present",
        "présent", "futur", "imparfait", "future", "past", "please", "stp", "svp", "moi", "me", "por", "favor",
        "صرف", "تصريف", "فعل", "الفعل", "في", "الى", "إلى"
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

    has_conj_keyword = any(k in msg_norm for k in ["conjug", "cojug", "conju", "coniug", "verbe", "verb", "verbo", "تصريف", "صرف", "فعل"])

    # Resolve all matching verbs in order, deduplicated
    vocab_keys = list(CONCEPT_MAP.keys()) + [k for d in IRREGULAR_VERBS.values() for k in d.keys()]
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
        if _conjugate_regular(cand, lang_for_verb):
            _add_verb(cand)
            continue
        if has_conj_keyword:
            close = difflib.get_close_matches(c_norm, vocab_norms, n=1, cutoff=0.78)
            if close:
                hit = close[0]
                if hit in CONCEPT_MAP:
                    for mapped in CONCEPT_MAP[hit].get(lang_for_verb, [cand]):
                        _add_verb(mapped)

    if not has_conj_keyword and len(resolved_verbs) < 2:
        return None
    if not resolved_verbs and has_conj_keyword and candidates:
        resolved_verbs = [candidates[0]]
    if not resolved_verbs:
        return None

    lang_label = LANG_NAMES.get(lang_for_verb, {}).get(detected_lang, lang_for_verb)
    pronouns = PRONOUNS.get(lang_for_verb, PRONOUNS["fr"])

    sections = []
    for verb in resolved_verbs[:8]:
        data = IRREGULAR_VERBS.get(lang_for_verb, {}).get(verb) or _conjugate_regular(verb, lang_for_verb)
        if not data:
            continue
        lines = [f"### 🔤 {verb} ({lang_label})"]
        for tense_key, forms in data.items():
            lines.append(f"**{_tense_label(tense_key, detected_lang)} :**")
            for p, f in zip(pronouns, forms):
                lines.append(f"- {p} **{f}**")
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


def _handle_translation(message: str, detected_lang: str, target_lang: str) -> str | None:
    msg_low = message.lower()
    if not any(k in msg_low for k in ["tradui", "translate", "traduc", "traduza", "ترجم", "comment dit-on", "how do you say", "c'est quoi en"]):
        return None

    dest = _detect_requested_target_lang(message, target_lang or ("en" if detected_lang == "fr" else "fr"))
    # Extract phrase after ':' or quotes or translation keyword
    phrase = ""
    quoted = re.findall(r"[«\"'“]([^»\"'”]+)[»\"'”]", message)
    if quoted:
        phrase = quoted[0].strip()
    elif ":" in message:
        phrase = message.split(":", 1)[1].strip()
    else:
        phrase = re.sub(r"^(traduis|tradui|translate|traduce|traduci|traduza|ترجم)\s+", "", message, flags=re.I)
        phrase = re.sub(r"\s+(en|into|to|in|em|a|إلى|الى)\s+[\w\u0600-\u06FF]+.*$", "", phrase, flags=re.I).strip()

    if not phrase or len(phrase) < 2:
        return None

    src = detected_lang
    if src == dest:
        src = "en" if dest != "en" else "fr"

    url = f"https://api.mymemory.translated.net/get?q={urllib.parse.quote(phrase)}&langpair={urllib.parse.quote(src + '|' + dest)}"
    try:
        with urllib.request.urlopen(url, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            translated = (data.get("responseData") or {}).get("translatedText", "").strip()
            if translated:
                dest_name = LANG_NAMES.get(dest, {}).get(detected_lang, dest)
                return f"🌍 **({dest_name})** : **{translated}**\n\n*« {phrase} » → {translated}*"
    except Exception:
        pass
    return None


def _handle_grammar(message: str, detected_lang: str) -> str | None:
    low = _strip_accents(message)
    if ("passe simple" in low or "passé simple" in message.lower()) and "imparfait" in low:
        replies = {
            "fr": "📐 **Passé simple vs Imparfait :**\n\n- **Imparfait** : action habituelle, description ou action en cours dans le passé (*Il **pleuvait** quand je suis sorti* ; *Quand j'étais petit, je **jouais** au foot*).\n- **Passé simple** : action ponctuelle, brève et achevée dans un récit littéraire (*Soudain, il **ouvrit** la porte*).\n\n💡 À l'oral, on remplace le passé simple par le **passé composé** (*il a ouvert*).",
            "en": "📐 **Passé simple vs Imparfait (French):**\n\n- **Imparfait**: ongoing background, habits, descriptions (*Il pleuvait*).\n- **Passé simple**: sudden, completed action in formal/literary writing (*Il ouvrit la porte*).",
        }
        return replies.get(detected_lang, replies["fr"])
    if "ser" in low and "estar" in low:
        return "📐 **Ser vs Estar (Español) :**\n\n- **SER** : identité, profession, nationalité, heure, caractéristique durable (*Soy médico*, *Es las tres*).\n- **ESTAR** : lieu géographique, état physique/émotionnel temporaire (*Estoy en casa*, *Está cansada*)."
    if "present perfect" in low or ("since" in low and "for" in low):
        return "📐 **Present Perfect (English) :**\n\n- Structure : `have / has + past participle` (*I have lived here for 5 years*).\n- **Since** = point de départ (*since 2020*), **For** = durée (*for 3 years*)."
    if "por" in low and "para" in low:
        return "📐 **Por vs Para :**\n\n- **Por** : cause, moyen, durée (*Gracias por tu ayuda*, *por la mañana*).\n- **Para** : but, destinataire, direction (*Este regalo es para ti*, *para aprender*)."
    return None


def _handle_wikipedia_general(message: str, detected_lang: str) -> str | None:
    clean = re.sub(r"[?!؟.,]+$", "", message.strip())
    # Extract core topic from common question prefixes
    topic = re.sub(
        r"^(qui est|qu'est-ce que|c'est quoi|pourquoi|comment|what is|who is|why is|qué es|quién es|cosa è|o que é|ما هو|من هو)\s+",
        "",
        clean,
        flags=re.I,
    ).strip()
    if not topic or len(topic) < 2 or len(topic.split()) > 6:
        return None
    wiki_lang = detected_lang if detected_lang in LANG_NAMES else "fr"
    url = f"https://{wiki_lang}.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(topic.replace(' ', '_'))}"
    req = urllib.request.Request(url, headers={"User-Agent": "LinguaAI/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            extract = (data.get("extract") or "").strip()
            if extract:
                return f"💡 **{data.get('title', topic)}**\n\n{extract}"
    except Exception:
        pass
    return None


from tutor_pedagogy import generate_conversational_reply, generate_exercise


def _handle_exercise_request(
    message: str,
    detected_lang: str,
    target_lang: str,
    user_level: str = "A1",
    topic: str = "daily_life",
    explanation_lang: str | None = None,
) -> str | None:
    msg_norm = _strip_accents(message)
    ex_keywords = [
        "exercice", "exercise", "ejercicio", "esercizio", "exercicio",
        "تمرين", "تمارين", "تدريب", "تدريبات",
    ]
    if not any(k in msg_norm or k in message.lower() for k in ex_keywords):
        return None

    all_langs = ["fr", "en", "es", "it", "pt", "ar"]
    all_lang_markers = [
        "toute", "toutes", "tous", "6 langue", "six langue", "all lang",
        "six lang", "6 lang", "كل اللغات", "جميع اللغات", "ست لغات",
        "todos los idiomas", "tutte le lingue", "todas as linguas",
    ]

    if any(m in msg_norm or m in message.lower() for m in all_lang_markers):
        langs = all_langs
    else:
        mentioned = []
        for code, aliases in LANG_ALIASES.items():
            for a in aliases:
                if re.search(rf"(?<!\w){re.escape(_strip_accents(a))}(?!\w)", msg_norm) or a in message.lower():
                    if code not in mentioned:
                        mentioned.append(code)
                    break
        langs = mentioned if mentioned else [target_lang if target_lang in all_langs else "fr"]

    exp_lang = explanation_lang or detected_lang or "fr"
    sections = []

    if len(langs) > 1:
        # 1 targeted exercise per requested language (covers all 6 languages cleanly)
        ex_types = ["mcq", "fill_blank", "conjugation"]
        for idx, code in enumerate(langs):
            ex = generate_exercise(code, user_level, topic, ex_types[idx % len(ex_types)], [], exp_lang)
            lang_label = LANG_NAMES.get(code, {}).get(exp_lang, code.upper())
            block = [f"### {lang_label} ({user_level})", f"**{ex.get('question', '')}**"]
            if ex.get("options"):
                block.append("Choix : " + " | ".join(str(o) for o in ex["options"]))
            if ex.get("hint"):
                block.append(f"*Indice : {ex['hint']}*")
            sections.append("\n".join(block))
    else:
        code = langs[0]
        lang_label = LANG_NAMES.get(code, {}).get(exp_lang, code.upper())
        sections.append(f"### Exercices — {lang_label} ({user_level})")
        for idx, ex_type in enumerate(["mcq", "fill_blank", "conjugation"], start=1):
            ex = generate_exercise(code, user_level, topic, ex_type, [], exp_lang)
            block = [f"**{idx}. {ex.get('question', '')}**"]
            if ex.get("options"):
                block.append("Choix : " + " | ".join(str(o) for o in ex["options"]))
            if ex.get("hint"):
                block.append(f"*Indice : {ex['hint']}*")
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
    for handler in (
        lambda: _handle_exercise_request(message, detected_lang, target_lang, user_level, topic, explanation_lang),
        lambda: _handle_conjugation(message, detected_lang, target_lang),
        lambda: _handle_grammar(message, detected_lang),
        lambda: _handle_translation(message, detected_lang, target_lang),
        lambda: _handle_wikipedia_general(message, detected_lang),
    ):
        res = handler()
        if res:
            return res, []

    return generate_conversational_reply(
        message=message,
        target_lang=target_lang or detected_lang,
        user_level=user_level,
        scenario=scenario,
        topic=topic,
        explanation_lang=explanation_lang or detected_lang,
        darija_mode=darija_mode,
        correction_mode=correction_mode,
        history=history,
    )

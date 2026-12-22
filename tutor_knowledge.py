"""
LinguaAI Tutor Knowledge Base (tutor_knowledge.py)
Pure data + small helpers used by the tutor when no cloud LLM is available:
grammar lessons, correction rules, themed questions, vocabulary and UI phrases.
"""

import re

# ---------------------------------------------------------------------------
# English irregular verbs: base -> (past, past participle)
# ---------------------------------------------------------------------------
EN_IRREGULAR = {
    v[0]: (v[1], v[2])
    for v in (x.split() for x in """
be was been|become became become|begin began begun|break broke broken|bring brought brought|build built built
buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|do did done
draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feel felt felt|fight fought fought
find found found|fly flew flown|forget forgot forgotten|get got got|give gave given|go went gone|grow grew grown
have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|keep kept kept|know knew known|learn learned learned
leave left left|lend lent lent|let let let|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid
put put put|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen
sell sold sold|send sent sent|shut shut shut|sing sang sung|sit sat sat|sleep slept slept|speak spoke spoken
spend spent spent|stand stood stood|steal stole stolen|swim swam swum|take took taken|teach taught taught
tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken
wear wore worn|win won won|write wrote written""".replace("\n", "|").split("|"))
    if len(v) == 3
}

_EN_REGULAR = (
    "like want need play work live study watch visit cook walk talk call travel love help start "
    "finish listen use try look ask answer clean open close stay enjoy"
).split()


def en_third(v: str) -> str:
    special = {"be": "is", "have": "has"}
    if v in special:
        return special[v]
    if v.endswith(("s", "sh", "ch", "x", "z", "o")):
        return v + "es"
    if v.endswith("y") and v[-2:-1] not in "aeiou":
        return v[:-1] + "ies"
    return v + "s"


def en_past(v: str) -> str:
    if v in EN_IRREGULAR:
        return EN_IRREGULAR[v][0]
    if v.endswith("e"):
        return v + "d"
    if v.endswith("y") and v[-2:-1] not in "aeiou":
        return v[:-1] + "ied"
    if re.fullmatch(
        r"[^aeiou]*[aeiou][bdgklmnprt]", v
    ):  # stop -> stopped, chat -> chatted
        return v + v[-1] + "ed"
    return v + "ed"


_EN_VERBS = [v for v in list(EN_IRREGULAR) + _EN_REGULAR if v != "be"]
_THIRD_TO_BASE = {en_third(v): v for v in _EN_VERBS}
_PAST_TO_BASE = {en_past(v): v for v in _EN_VERBS if en_past(v) != v}
_FAKE_PAST = {}
for _v in EN_IRREGULAR:
    if _v in {
        "be",
        "see",
        "leave",
        "learn",
        "wake",
        "wear",
        "find",
        "lend",
        "ring",
        "fall",
        "hide",
        "do",
        "have",
    }:
        continue
    for _f in {(_v + "d") if _v.endswith("e") else _v + "ed", _v + _v[-1] + "ed"}:
        _FAKE_PAST[_f] = _v

# Verbs that clearly describe a completed action when used with "yesterday", "last week"...
_ACTION = (
    "go eat see buy play watch work study visit come drink sleep cook meet take make write travel run "
    "drive walk talk speak call"
).split()
_AUX = {
    "do",
    "does",
    "did",
    "can",
    "could",
    "will",
    "would",
    "should",
    "must",
    "may",
    "might",
    "shall",
    "let",
    "make",
    "makes",
    "made",
    "help",
    "helped",
    "and",
    "to",
    "don't",
    "doesn't",
    "didn't",
}
_PAST_MARK = (
    r"\b(yesterday|last\s+(?:night|week|weekend|month|year|summer|winter)|ago)\b"
)
_NOT_PAST = r"\b(now|every|usually|always|often|today|tomorrow|will|if|when)\b"


def _alt(words) -> str:
    return "|".join(sorted(map(re.escape, words), key=len, reverse=True))


def _unless_aux(build):
    """Replacement callable: leave the text unchanged when an auxiliary precedes the subject."""

    def _sub(m):
        if (m.group("pre") or "").strip().lower() in _AUX:
            return m.group(0)
        return (m.group("pre") or "") + build(m)

    return _sub


_PRE = r"(?P<pre>\b[\w']+\s+)?\b"


def _past_sub(m):
    text = m.string
    if not re.search(_PAST_MARK, text, re.I) or re.search(_NOT_PAST, text, re.I):
        return m.group(0)
    return _unless_aux(lambda x: f"{x.group('s')} {en_past(x.group('v').lower())}")(m)


def _neg_past_sub(m):
    text = m.string
    if not re.search(_PAST_MARK, text, re.I) or re.search(_NOT_PAST, text, re.I):
        return m.group(0)
    return f"didn't {m.group('v')}"


# Rule: (regex, replacement, label, concept, {fr, en} explanation, example, mini exercise, answer)
CORRECTION_RULES = {
    "en": [
        (
            r"\b(?:don'?t|doesn'?t)\s+(?P<v>" + _alt(_ACTION) + r")\b",
            _neg_past_sub,
            "don't / doesn't → didn't",
            "past_simple",
            {
                "fr": "Avec un moment passé terminé (yesterday, last week…), la négation se fait avec « didn't + verbe de base ».",
                "en": 'With a finished past time (yesterday, last week…), the negative is "didn\'t + base verb".',
            },
            "I didn't go out last night.",
            'Complete: "She ____ (not / work) yesterday."',
            "didn't work",
        ),
        (
            _PRE + r"(?P<s>I|you|he|she|we|they)\s+(?P<v>" + _alt(_ACTION) + r")\b",
            _past_sub,
            "present → past simple",
            "past_simple",
            {
                "fr": "Avec un moment passé terminé (yesterday, last week, two days ago…), on utilise le past simple.",
                "en": "With a finished past time (yesterday, last week, two days ago…), use the past simple.",
            },
            "I went to the supermarket yesterday.",
            'Complete: "Last week, I ____ (go) to the cinema."',
            "went",
        ),
        (
            r"\b(" + _alt(_FAKE_PAST) + r")\b",
            lambda m: en_past(_FAKE_PAST[m.group(1).lower()]),
            "irregular past form",
            "past_simple",
            {
                "fr": "Ce verbe est irrégulier : son passé ne se forme pas avec « -ed ».",
                "en": 'This verb is irregular: its past tense is not formed with "-ed".',
            },
            "We bought tickets and went to Paris.",
            'Complete: "She ____ (go) home early."',
            "went",
        ),
        (
            _PRE + r"(?P<s>he|she)\s+don'?t\b",
            _unless_aux(lambda m: f"{m.group('s')} doesn't"),
            "he/she don't → doesn't",
            "subject_verb_agreement",
            {
                "fr": "À la 3ᵉ personne du singulier (he/she/it), « don't » devient « doesn't ».",
                "en": 'In the third person singular (he/she/it), "don\'t" becomes "doesn\'t".',
            },
            "She doesn't like coffee.",
            'Complete: "He ____ (not / play) tennis."',
            "doesn't play",
        ),
        (
            r"\b(doesn'?t|didn'?t|don'?t)\s+("
            + _alt(
                set(_THIRD_TO_BASE)
                | (set(_PAST_TO_BASE) - {"saw", "felt", "found", "left"})
            )
            + r")\b",
            lambda m: f"{m.group(1)} {_THIRD_TO_BASE.get(m.group(2).lower()) or _PAST_TO_BASE[m.group(2).lower()]}",
            "auxiliary + base verb",
            "negation",
            {
                "fr": "Après « don't / doesn't / didn't », le verbe reste toujours à la forme de base.",
                "en": "After \"don't / doesn't / didn't\", the verb always stays in the base form.",
            },
            "She didn't go to work.",
            'Complete: "He doesn\'t ____ (play / plays) tennis."',
            "play",
        ),
        (
            _PRE
            + r"(?P<s>he|she)\s+(?P<v>"
            + _alt(v for v in _EN_VERBS if en_past(v) != v)
            + r")\b",
            _unless_aux(lambda m: f"{m.group('s')} {en_third(m.group('v').lower())}"),
            "he/she + verb → verb + -s",
            "subject_verb_agreement",
            {
                "fr": "Au présent, on ajoute « -s » au verbe avec he/she/it (have → has, go → goes).",
                "en": 'In the present simple, add "-s" to the verb with he/she/it (have → has, go → goes).',
            },
            "She has a new book and he goes to school.",
            'Complete: "He ____ (have) two brothers."',
            "has",
        ),
        (
            _PRE + r"(?P<s>I)\s+(?:is|are)\b",
            _unless_aux(lambda m: "I am"),
            "I is/are → I am",
            "verb_to_be",
            {
                "fr": "Le pronom « I » prend toujours « am » au présent.",
                "en": 'The pronoun "I" always takes "am" in the present.',
            },
            "I am very happy today.",
            'Complete: "I ____ (be) a student."',
            "am",
        ),
        (
            _PRE + r"(?P<s>he|she|it)\s+are\b",
            _unless_aux(lambda m: f"{m.group('s')} is"),
            "are → is",
            "verb_to_be",
            {
                "fr": "Avec he/she/it, le verbe « be » se conjugue « is ».",
                "en": 'Use "is" with he/she/it.',
            },
            "He is at university.",
            'Complete: "The book ____ (be) on the table."',
            "is",
        ),
        (
            r"\b(we|they|people)\s+is\b",
            r"\1 are",
            "is → are",
            "verb_to_be",
            {
                "fr": "Avec un sujet pluriel (we, they, people), on utilise « are ».",
                "en": 'Use "are" with plural subjects (we, they, people).',
            },
            "They are my friends.",
            'Complete: "We ____ (be) ready."',
            "are",
        ),
        (
            r"\b(I)\s*(?:am|'m)\s+agree\b",
            r"\1 agree",
            "I am agree → I agree",
            "verb_to_be",
            {
                "fr": "« Agree » est un verbe, pas un adjectif : pas de « am » devant.",
                "en": '"Agree" is a verb, not an adjective, so do not use "am" before it.',
            },
            "I completely agree with you.",
            'Choose: "I ____ (agree / am agree) with your idea."',
            "agree",
        ),
        (
            r"\bI\s+am\s+(live|work|study|go|like|want|have|need|play|speak)\b",
            r"I \1",
            "I am + verb → I + verb",
            "present_simple",
            {
                "fr": "On ne met pas « am » devant un verbe de base : « I work » ou « I am working ».",
                "en": 'Do not put "am" before a base verb: say "I work" or "I am working".',
            },
            "I work in Paris. I am working right now.",
            'Choose: "I ____ (live / am live) in Rabat."',
            "live",
        ),
        (
            r"\b(I|he|she|you|we|they)\s+(?:have|has)\s+(\d+|\w+teen|\w+ty(?:[- ]\w+)?)\s+years(?:\s+old)?(?=\s*(?:[.,!?;]|and\b|but\b|$))",
            lambda m: f"{m.group(1)} {({'i': 'am', 'he': 'is', 'she': 'is'}).get(m.group(1).lower(), 'are')} {m.group(2)} years old",
            "have X years → be X years old",
            "verb_to_be",
            {
                "fr": "En anglais, l'âge s'exprime avec « be », pas avec « have ».",
                "en": 'Age is expressed with "be", not "have".',
            },
            "My sister is twenty years old.",
            'Complete: "He ____ 18 years old."',
            "is",
        ),
        (
            r"\bsince\s+((?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a few)\s+(?:minutes|hours|days|weeks|months|years))\b(?!\s+ago)",
            r"for \1",
            "since + duration → for",
            "since_for",
            {
                "fr": "« For » s'emploie avec une durée, « since » avec un point de départ (since 2020).",
                "en": 'Use "for" with a duration and "since" with a starting point (since 2020).',
            },
            "I have lived here for five years.",
            'Complete: "I have worked here ____ (since / for) 2020."',
            "since",
        ),
        (
            r"\bmore\s+(better|worse|bigger|smaller|easier|faster|cheaper|older|younger|taller|harder|happier|stronger)\b",
            r"\1",
            "more + -er → -er",
            "comparatives",
            {
                "fr": "Ces comparatifs sont déjà complets : on n'ajoute pas « more ».",
                "en": 'These comparatives are already complete: do not add "more".',
            },
            "This book is better than that one.",
            'Choose: "My car is ____ (faster / more faster) than yours."',
            "faster",
        ),
        (
            r"\b(information|advice|furniture|homework|luggage|equipment|knowledge)s\b",
            r"\1",
            "uncountable noun: no -s",
            "countable_nouns",
            {
                "fr": "Ce nom est indénombrable en anglais : il ne prend jamais de « -s ».",
                "en": 'This noun is uncountable in English: it never takes "-s".',
            },
            "She gave me some good advice.",
            'Choose: "I need some ____ (information / informations)."',
            "information",
        ),
        (
            r"\b(childs|mans|womans|foots|tooths)\b",
            lambda m: {
                "childs": "children",
                "mans": "men",
                "womans": "women",
                "foots": "feet",
                "tooths": "teeth",
            }[m.group(1).lower()],
            "irregular plural",
            "plurals",
            {
                "fr": "Ce nom a un pluriel irrégulier.",
                "en": "This noun has an irregular plural.",
            },
            "The children are playing.",
            'Complete: "Two ____ (woman) are waiting."',
            "women",
        ),
        (
            r"\b(interested)\s+by\b",
            r"\1 in",
            "interested by → interested in",
            "prepositions",
            {"fr": "On dit « interested in ».", "en": 'Say "interested in".'},
            "I am interested in history.",
            'Complete: "She is interested ____ art."',
            "in",
        ),
        (
            r"\b(depends?)\s+of\b",
            r"\1 on",
            "depend of → depend on",
            "prepositions",
            {"fr": "On dit « depend on ».", "en": 'Say "depend on".'},
            "It depends on the weather.",
            'Complete: "It depends ____ you."',
            "on",
        ),
        (
            r"\b(listen(?:s|ed|ing)?)\s+(music|the radio|songs?|podcasts?|me|him|her)\b",
            r"\1 to \2",
            "listen → listen to",
            "prepositions",
            {
                "fr": "« Listen » est toujours suivi de « to » avant un complément.",
                "en": '"Listen" always needs "to" before its object.',
            },
            "I listen to music every day.",
            'Complete: "We listen ____ the radio."',
            "to",
        ),
        (
            r"\b(explain(?:ed|s)?)\s+(me|him|her|us|them)\b(?!\s+to\b)",
            r"\1 to \2",
            "explain me → explain to me",
            "prepositions",
            {
                "fr": "On dit « explain something to someone ».",
                "en": 'Say "explain something to someone".',
            },
            "Can you explain this rule to me?",
            'Complete: "He explained the lesson ____ us."',
            "to",
        ),
        (
            r"\b(discuss(?:ed|es|ing)?)\s+about\b",
            r"\1",
            "discuss about → discuss",
            "prepositions",
            {
                "fr": "« Discuss » s'emploie sans préposition.",
                "en": '"Discuss" takes no preposition.',
            },
            "We discussed the project.",
            'Choose: "Let\'s ____ (discuss / discuss about) the plan."',
            "discuss",
        ),
        (
            r"\b(can|must|should|could|might|will)\s+to\s+(" + _alt(_EN_VERBS) + r")\b",
            r"\1 \2",
            "modal + to → modal + verb",
            "modals",
            {
                "fr": "Après un modal (can, must, should…), on met le verbe sans « to ».",
                "en": 'After a modal (can, must, should…), use the verb without "to".',
            },
            "You should see a doctor.",
            'Choose: "I can ____ (swim / to swim)."',
            "swim",
        ),
        (
            r"\b(wants?|needs?|would like)\s+("
            + _alt(
                set(_ACTION)
                - {
                    "work",
                    "play",
                    "drink",
                    "sleep",
                    "run",
                    "walk",
                    "talk",
                    "call",
                    "drive",
                    "visit",
                    "study",
                    "cook",
                }
            )
            + r"|learn|become|know)\b",
            r"\1 to \2",
            "want + verb → want to + verb",
            "infinitives",
            {
                "fr": "« want / need / would like » sont suivis de « to + verbe ».",
                "en": '"want / need / would like" are followed by "to + verb".',
            },
            "I want to learn English.",
            'Complete: "She wants ____ (go) home."',
            "to go",
        ),
        (
            r"\ba\s+(apple|orange|egg|hour|engineer|umbrella|idea|animal|old|interesting|important|easy|english|excellent|actor|artist|office)\b",
            r"an \1",
            "a → an",
            "articles",
            {
                "fr": "Devant un son voyelle, « a » devient « an ».",
                "en": 'Before a vowel sound, "a" becomes "an".',
            },
            "She is an engineer.",
            'Complete: "I ate ____ (a / an) orange."',
            "an",
        ),
    ],
    "fr": [
        (
            r"\bje\s+suis\s+(\w+)\s+ans\b",
            r"j'ai \1 ans",
            "je suis X ans → j'ai X ans",
            "avoir_expressions",
            {
                "fr": "Pour exprimer l'âge en français, on utilise « avoir ».",
                "en": 'French uses "avoir" (to have) to express age.',
            },
            "Elle a vingt ans.",
            "Complétez : « Mon frère ____ 18 ans. »",
            "a",
        ),
        (
            r"\bje\s+suis\s+(faim|soif|froid|chaud|peur|sommeil)\b",
            r"j'ai \1",
            "je suis faim → j'ai faim",
            "avoir_expressions",
            {
                "fr": "On dit « avoir faim / soif / froid / chaud / peur / sommeil ».",
                "en": 'Say "avoir faim / soif / froid / chaud / peur / sommeil".',
            },
            "J'ai très faim ce matin.",
            "Complétez : « Nous ____ (avoir) soif. »",
            "avons",
        ),
        (
            r"\bj'?ai\s+(all|arriv|rest|tomb|n)é(e?)\b|\bj'?ai\s+(venu|parti)(e?)\b",
            lambda m: "je suis "
            + (
                (m.group(1) + "é" + m.group(2))
                if m.group(1)
                else m.group(3) + m.group(4)
            )
            + ("" if (m.group(2) or m.group(4)) else "(e)"),
            "j'ai allé → je suis allé(e)",
            "passe_compose",
            {
                "fr": "Aller, venir, arriver, partir, rester, tomber, naître se conjuguent avec « être » au passé composé.",
                "en": 'Aller, venir, arriver, partir, rester, tomber, naître take "être" in the passé composé.',
            },
            "Je suis allé(e) au cinéma hier.",
            "Complétez : « Hier, elle ____ (aller) à l'école. »",
            "est allée",
        ),
        (
            r"\bnous\s+avons\s+(allé|arrivé|resté|venu|parti)s?\b",
            r"nous sommes \1s",
            "nous avons allé → nous sommes allés",
            "passe_compose",
            {
                "fr": "Ces verbes utilisent « être » au passé composé et le participe s'accorde.",
                "en": 'These verbs take "être", and the participle agrees with the subject.',
            },
            "Nous sommes partis tôt.",
            "Complétez : « Nous ____ (arriver) hier. »",
            "sommes arrivés",
        ),
        (
            r"\bje\s+(va|veut|peut|fait|est|a)\b(?!-)",
            lambda m: {
                "va": "je vais",
                "veut": "je veux",
                "peut": "je peux",
                "fait": "je fais",
                "est": "je suis",
                "a": "j'ai",
            }[m.group(1).lower()],
            "conjugaison avec « je »",
            "present",
            {
                "fr": "Avec « je » : je vais, je veux, je peux, je fais, je suis, j'ai.",
                "en": 'With "je": je vais, je veux, je peux, je fais, je suis, j\'ai.',
            },
            "Je vais au travail en bus.",
            "Complétez : « Je ____ (vouloir) un café. »",
            "veux",
        ),
        (
            r"\btu\s+est\b",
            "tu es",
            "tu est → tu es",
            "present",
            {
                "fr": "Le verbe « être » avec « tu » s'écrit « es ».",
                "en": '"Être" with "tu" is written "es".',
            },
            "Tu es en avance.",
            "Complétez : « Tu ____ (être) gentil. »",
            "es",
        ),
        (
            r"\bbeaucoup\s+des\b",
            "beaucoup de",
            "beaucoup des → beaucoup de",
            "articles",
            {
                "fr": "Après une quantité (beaucoup, peu, trop), on utilise « de ».",
                "en": 'After a quantity word (beaucoup, peu, trop), use "de".',
            },
            "J'ai beaucoup de travail.",
            "Complétez : « Il y a trop ____ bruit. »",
            "de",
        ),
        (
            r"\bplus\s+bon(ne)?\b",
            lambda m: "meilleur" + ("e" if m.group(1) else ""),
            "plus bon → meilleur",
            "comparatifs",
            {
                "fr": "Le comparatif de « bon » est « meilleur ».",
                "en": 'The comparative of "bon" is "meilleur".',
            },
            "Ce gâteau est meilleur que l'autre.",
            "Complétez : « Cette pizza est ____ (bon) que celle d'hier. »",
            "meilleure",
        ),
        (
            r"\bà\s+le\s+(marché|cinéma|restaurant|travail|parc|bureau|supermarché|musée|lycée|stade)\b",
            r"au \1",
            "à le → au",
            "articles",
            {
                "fr": "« à + le » se contracte en « au ».",
                "en": '"à + le" contracts to "au".',
            },
            "Je vais au marché.",
            "Complétez : « Nous allons ____ cinéma. »",
            "au",
        ),
        (
            r"\bla\s+(problème|travail|cinéma|restaurant|marché|garçon|soleil|train)\b",
            r"le \1",
            "la → le",
            "genre",
            {"fr": "Ce nom est masculin.", "en": "This noun is masculine."},
            "Le problème est résolu.",
            "Complétez : « ____ (Le / La) train est en retard. »",
            "le",
        ),
        (
            r"\ble\s+(voiture|maison|fille|ville|rue|musique|table|semaine|nourriture)\b",
            r"la \1",
            "le → la",
            "genre",
            {"fr": "Ce nom est féminin.", "en": "This noun is feminine."},
            "La maison est grande.",
            "Complétez : « ____ (Le / La) voiture est rouge. »",
            "la",
        ),
    ],
    "es": [
        (
            r"\b(?:yo\s+)?soy\s+(\w+)\s+años\b",
            r"tengo \1 años",
            "soy X años → tengo X años",
            "tener_expresiones",
            {
                "fr": "En espagnol, l'âge s'exprime avec « tener ».",
                "en": 'Spanish uses "tener" to express age.',
            },
            "Mi hermana tiene veinte años.",
            'Completa: "Yo ____ (tener) 18 años."',
            "tengo",
        ),
        (
            r"\b(?:soy|estoy)\s+(hambre|sed|frío|calor|sueño|miedo)\b",
            r"tengo \1",
            "estoy hambre → tengo hambre",
            "tener_expresiones",
            {
                "fr": "On dit « tener hambre / sed / frío / calor / sueño / miedo ».",
                "en": 'Say "tener hambre / sed / frío / calor / sueño / miedo".',
            },
            "Tengo mucha sed.",
            'Completa: "Nosotros ____ (tener) hambre."',
            "tenemos",
        ),
        (
            r"\byo\s+(tiene|quiere|puede|va|hace|está)\b",
            lambda m: "yo "
            + {
                "tiene": "tengo",
                "quiere": "quiero",
                "puede": "puedo",
                "va": "voy",
                "hace": "hago",
                "está": "estoy",
            }[m.group(1).lower()],
            "conjugación con «yo»",
            "presente",
            {
                "fr": "Avec « yo » : tengo, quiero, puedo, voy, hago, estoy.",
                "en": 'With "yo": tengo, quiero, puedo, voy, hago, estoy.',
            },
            "Yo voy al trabajo.",
            'Completa: "Yo ____ (querer) un café."',
            "quiero",
        ),
        (
            r"\b(me|te|le|nos)\s+gusta\s+(los|las)\b",
            r"\1 gustan \2",
            "gusta los → gustan los",
            "gustar",
            {
                "fr": "« Gustar » s'accorde avec la chose aimée : pluriel → « gustan ».",
                "en": '"Gustar" agrees with the thing liked: plural → "gustan".',
            },
            "Me gustan los libros.",
            'Completa: "Me ____ (gustar) las películas."',
            "gustan",
        ),
        (
            r"\bla\s+(problema|tema|sistema|programa|idioma|mapa|día)\b",
            r"el \1",
            "la problema → el problema",
            "género",
            {
                "fr": "Ce nom est masculin malgré sa terminaison en -a.",
                "en": "This noun is masculine despite ending in -a.",
            },
            "El problema es difícil.",
            'Completa: "____ (El / La) idioma es bonito."',
            "el",
        ),
        (
            r"\bmucho\s+gente\b",
            "mucha gente",
            "mucho gente → mucha gente",
            "género",
            {
                "fr": "« Gente » est féminin singulier.",
                "en": '"Gente" is feminine singular.',
            },
            "Hay mucha gente.",
            'Completa: "Hay ____ (mucho) gente en la calle."',
            "mucha",
        ),
    ],
    "it": [
        (
            r"\b(?:io\s+)?sono\s+(\w+)\s+anni\b(?!\s+(?:che|di|da)\b)",
            r"ho \1 anni",
            "sono X anni → ho X anni",
            "avere_espressioni",
            {
                "fr": "En italien, l'âge s'exprime avec « avere ».",
                "en": 'Italian uses "avere" to express age.',
            },
            "Mia sorella ha vent'anni.",
            'Completa: "Io ____ (avere) 18 anni."',
            "ho",
        ),
        (
            r"\bsono\s+(fame|sete|freddo|caldo|sonno|paura)\b",
            r"ho \1",
            "sono fame → ho fame",
            "avere_espressioni",
            {
                "fr": "On dit « avere fame / sete / freddo / caldo / sonno / paura ».",
                "en": 'Say "avere fame / sete / freddo / caldo / sonno / paura".',
            },
            "Ho molta fame.",
            'Completa: "Noi ____ (avere) sete."',
            "abbiamo",
        ),
        (
            r"\bho\s+(andat|venut|partit|arrivat|uscit|tornat|stat)o\b",
            r"sono \1o/a",
            "ho andato → sono andato/a",
            "ausiliari",
            {
                "fr": "Les verbes de mouvement et d'état utilisent « essere » au passato prossimo.",
                "en": 'Verbs of movement and state take "essere" in the passato prossimo.',
            },
            "Ieri sono andato al mare.",
            'Completa: "Maria ____ (andare) a Roma."',
            "è andata",
        ),
        (
            r"\bio\s+(ha|va|vuole|può|fa)\b",
            lambda m: "io "
            + {
                "ha": "ho",
                "va": "vado",
                "vuole": "voglio",
                "può": "posso",
                "fa": "faccio",
            }[m.group(1).lower()],
            "coniugazione con «io»",
            "presente",
            {
                "fr": "Avec « io » : ho, vado, voglio, posso, faccio.",
                "en": 'With "io": ho, vado, voglio, posso, faccio.',
            },
            "Io vado a scuola.",
            'Completa: "Io ____ (volere) un caffè."',
            "voglio",
        ),
        (
            r"\b(mi|ti|gli|le)\s+piace\s+(i|gli|le)\b",
            r"\1 piacciono \2",
            "piace i → piacciono i",
            "piacere",
            {
                "fr": "« Piacere » s'accorde avec la chose aimée : pluriel → « piacciono ».",
                "en": '"Piacere" agrees with the thing liked: plural → "piacciono".',
            },
            "Mi piacciono i film italiani.",
            'Completa: "Mi ____ (piacere) le mele."',
            "piacciono",
        ),
        (
            r"\bla\s+(problema|sistema|programma|tema)\b",
            r"il \1",
            "la problema → il problema",
            "genere",
            {
                "fr": "Ce nom est masculin malgré sa terminaison en -a.",
                "en": "This noun is masculine despite ending in -a.",
            },
            "Il problema è risolto.",
            'Completa: "____ (Il / La) programma è interessante."',
            "il",
        ),
    ],
    "pt": [
        (
            r"\b(?:eu\s+)?(?:sou|estou)\s+(\w+)\s+anos\b",
            r"tenho \1 anos",
            "sou X anos → tenho X anos",
            "ter_expressoes",
            {
                "fr": "En portugais, l'âge s'exprime avec « ter ».",
                "en": 'Portuguese uses "ter" to express age.',
            },
            "A minha irmã tem vinte anos.",
            'Completa: "Eu ____ (ter) 18 anos."',
            "tenho",
        ),
        (
            r"\bestou\s+(fome|sede|frio|calor|sono|medo)\b",
            r"estou com \1",
            "estou fome → estou com fome",
            "ter_expressoes",
            {
                "fr": "On dit « estar com fome » ou « ter fome ».",
                "en": 'Say "estar com fome" or "ter fome".',
            },
            "Estou com muita sede.",
            'Completa: "Estou ____ fome."',
            "com",
        ),
        (
            r"\beu\s+(tem|vai|quer|pode|faz|está)\b(?!\s+um\s+dia)",
            lambda m: "eu "
            + {
                "tem": "tenho",
                "vai": "vou",
                "quer": "quero",
                "pode": "posso",
                "faz": "faço",
                "está": "estou",
            }[m.group(1).lower()],
            "conjugação com «eu»",
            "presente",
            {
                "fr": "Avec « eu » : tenho, vou, quero, posso, faço, estou.",
                "en": 'With "eu": tenho, vou, quero, posso, faço, estou.',
            },
            "Eu vou à escola.",
            'Completa: "Eu ____ (querer) um café."',
            "quero",
        ),
        (
            r"\bgosto\s+(música|futebol|café|ler|viajar|estudar|comer|dançar|cozinhar|jogar)\b",
            r"gosto de \1",
            "gosto + nome → gosto de",
            "preposicoes",
            {
                "fr": "Le verbe « gostar » exige la préposition « de ».",
                "en": 'The verb "gostar" requires the preposition "de".',
            },
            "Eu gosto de viajar.",
            'Completa: "Nós gostamos ____ estudar."',
            "de",
        ),
        (
            r"\ba\s+(problema|sistema|programa|tema|idioma)\b",
            r"o \1",
            "a problema → o problema",
            "genero",
            {
                "fr": "Ce nom est masculin malgré sa terminaison en -a.",
                "en": "This noun is masculine despite ending in -a.",
            },
            "O problema é difícil.",
            'Completa: "____ (O / A) programa é bom."',
            "o",
        ),
    ],
    "ar": [],
}


# ---------------------------------------------------------------------------
# More frequent learner mistakes. Same tuple format as CORRECTION_RULES.
# _FIRST rules must run before the general ones, _MORE rules run after them.
# ---------------------------------------------------------------------------
def en_ing(v: str) -> str:
    if v.endswith("e") and not v.endswith("ee"):
        return v[:-1] + "ing"
    if v in {"begin", "forget"} or re.fullmatch(r"[^aeiou]*[aeiou][bdgklmnprt]", v):
        return v + v[-1] + "ing"
    return v + "ing"


def _is_past(text: str) -> bool:
    return bool(re.search(_PAST_MARK, text, re.I)) and not re.search(
        _NOT_PAST, text, re.I
    )


def _map(table: dict):
    """Replacement callable: look the whole (lower-cased) match up in a table."""
    return lambda m: table.get(re.sub(r"\s+", " ", m.group(0).lower()), m.group(0))


def _subject(table: dict, before: str):
    """(regex, callable) for 'subject + wrong verb form', skipped after the words in `before` (« entre nosotros es »)."""
    regex = r"(?P<pre>[\w']+\s+)?\b(?<!-)(?P<bad>" + _alt(table) + r")\b(?!-)"

    def _sub(m):
        if (m.group("pre") or "").strip().lower() in before.split():
            return m.group(0)
        return (m.group("pre") or "") + table[m.group("bad").lower()]

    return regex, _sub


def _and_past_sub(m):
    """'Yesterday I ... and she have / and I eat': the second verb is in the past too."""
    before = m.string[: m.start()]
    if not re.search(
        r"\b(I|you|he|she|it|we|they|was|were)\s+\w", before, re.I
    ) or re.search(
        r"(\b(I|you|he|she|it|we|they|"
        + _alt(_ONE)
        + r")\s*$)|\b(do|does|did|can|could|will|would|should|must|may|might|let|make|see|saw|if|suggest)\b",
        before,
        re.I,
    ):
        return m.group(0)
    if not _is_past(m.string) or m.group("v").lower() in {
        "like",
        "love",
        "want",
        "need",
        "live",
    }:
        return (
            f"and {m.group('s')} {en_third(m.group('v').lower())}"
            if m.group("s").lower() in ("he", "she")
            else m.group(0)
        )
    return f"and {m.group('s')} {en_past(m.group('v').lower())}"


_CHANGING = {v for v in _EN_VERBS if en_past(v) != v}
_ONE = (
    "brother sister mother father friend son daughter wife husband boss teacher dog cat uncle aunt cousin boy girl man "
    "woman child baby neighbour neighbor grandmother grandfather mum mom dad"
).split()
_MANY = "parents friends brothers sisters children people students teachers sons daughters cousins neighbours dogs cats".split()
_START = r"(?P<pre>^|[.,;!?]\s*|\b(?:because|yesterday|today|every day|last week|last year|but|so|when|if|think|think that|know that|says that)\s+)"
_BE = {"i": "am", "he": "is", "she": "is"}
_OBJ = {"you": "you", "he": "him", "she": "her", "we": "us", "they": "them"}
_ER = {
    "tall": "taller",
    "old": "older",
    "young": "younger",
    "big": "bigger",
    "small": "smaller",
    "fast": "faster",
    "cheap": "cheaper",
    "easy": "easier",
    "happy": "happier",
    "strong": "stronger",
    "good": "better",
    "bad": "worse",
    "long": "longer",
    "short": "shorter",
    "nice": "nicer",
    "hot": "hotter",
    "cold": "colder",
}
_PLACES = (
    "paris london rabat casablanca marrakech madrid rome lisbon morocco france spain italy portugal england canada "
    "germany brazil america"
).split()
_JOBS = "doctor teacher student engineer nurse lawyer journalist waiter driver developer cook artist actor".split()
_PP = {
    en_past(v): p
    for v, (_, p) in EN_IRREGULAR.items()
    if v not in {"be", "rise"} and en_past(v) != p
}


def _agree(m):
    v = m.group("v").lower()
    return f"{m.group('pre')}{m.group('s')} {en_past(v) if _is_past(m.string) else en_third(v)}"


def _question(m):
    w, s, v = m.group("w"), m.group("s"), m.group("v").lower()
    if re.search(r"\b(is|are|was|were)\b", m.string, re.I):
        return m.group(0)
    aux = (
        "did"
        if _is_past(m.string)
        else "does" if s.lower() in ("he", "she", "it") else "do"
    )
    return f"{w} {aux} {s} {_THIRD_TO_BASE.get(v, v)}"


_END = r"(?=\s*(?:[.,!?;]|$|and\b|but\b))"

_FIRST = {
    "en": [
        (
            r"\band\s+(?P<s>I|he|she|we|they)\s+(?P<v>"
            + _alt(
                (
                    set(_ACTION)
                    | {
                        "have",
                        "do",
                        "give",
                        "find",
                        "like",
                        "love",
                        "want",
                        "need",
                        "live",
                    }
                )
                & _CHANGING
            )
            + r")\b",
            _and_past_sub,
            "second verb after « and »",
            "verb_forms",
            {
                "fr": "Chaque verbe s'accorde, même après « and » : au passé si l'histoire est au passé, avec « -s » après he/she au présent.",
                "en": 'Every verb must agree, even after "and": past tense in a past story, "-s" after he/she in the present.',
            },
            "Yesterday I went out and she stayed home.",
            'Complete: "Yesterday I got up and I ____ (have) breakfast."',
            "had",
        ),
        (
            r"\b(I|he|she|we|they|you)(?:\s+(?:am|is|are)|'m|'s|'re)\s+(here|married|sick|ill|in\s+\w+|a\s+\w+)\s+since\b",
            lambda m: f"{m.group(1)} {'has' if m.group(1).lower() in ('he', 'she') else 'have'} been {m.group(2)} since",
            "I am … since → I have been …",
            "present_perfect",
            {
                "fr": "Pour une situation commencée dans le passé et toujours vraie, l'anglais utilise le present perfect.",
                "en": "For a situation that started in the past and is still true, use the present perfect.",
            },
            "I have been here since Monday.",
            'Complete: "She ____ (be) here since 2020."',
            "has been",
        ),
        (
            r"\b(many|a|an)\s+(?:informations?|advices?)"
            + r"(?=\s*(?:[.,!?;]|$|and\b|but\b|about\b|for\b|on\b))",
            lambda m: ("a lot of " if m.group(1).lower() == "many" else "some ")
            + ("advice" if "advice" in m.group(0).lower() else "information"),
            "an / many + uncountable → some / a lot of",
            "countable_nouns",
            {
                "fr": "« Information » et « advice » sont indénombrables : some information, a lot of advice.",
                "en": '"Information" and "advice" are uncountable: some information, a lot of advice.',
            },
            "She gave me a lot of information.",
            'Choose: "I need ____ (an / some) information."',
            "some",
        ),
    ],
    "fr": [
        (
            r"\bmalgré\s+qu(?:e\s+|')(ils?|elles?|on)\b(\s+pleut\b)?",
            lambda m: f"bien qu'{m.group(1)}{' pleuve' if m.group(2) else ''}",
            "malgré que → bien que",
            "connecteurs",
            {
                "fr": "On utilise « malgré + nom » ou « bien que + subjonctif ».",
                "en": 'Use "malgré + noun" or "bien que + subjunctive".',
            },
            "Bien qu'il pleuve, je sors.",
            "Choisissez : « ____ (Malgré / Bien que) le froid, je sors. »",
            "malgré",
        ),
    ],
}

_FR_ELISION = _alt(
    "aime aimes adore habite étudie écoute écris apprends attends arrive essaie achète étais aimerais espère oublie utilise ai".split()
)
_FR_FEM = {
    "beau": "belle",
    "grand": "grande",
    "petit": "petite",
    "content": "contente",
    "gentil": "gentille",
    "heureux": "heureuse",
    "fatigué": "fatiguée",
    "nouveau": "nouvelle",
    "intelligent": "intelligente",
    "français": "française",
    "marocain": "marocaine",
    "allé": "allée",
    "venu": "venue",
    "parti": "partie",
    "arrivé": "arrivée",
    "né": "née",
    "resté": "restée",
    "tombé": "tombée",
}
_FR_NOUNS = _alt(
    "enfant ami amie chat chien fille garçon personne étudiant étudiante voiture maison femme homme pomme élève".split()
)
_FR_PLURAL = {
    "est": "sont",
    "a": "ont",
    "va": "vont",
    "fait": "font",
    "veut": "veulent",
    "peut": "peuvent",
    "joue": "jouent",
    "mange": "mangent",
    "parle": "parlent",
    "aime": "aiment",
    "travaille": "travaillent",
    "regarde": "regardent",
    "étudie": "étudient",
}
_FR_SUBJ = {
    "viens": "vienne",
    "vient": "vienne",
    "vas": "aille",
    "va": "aille",
    "fais": "fasse",
    "fait": "fasse",
    "peux": "puisse",
    "peut": "puisse",
    "sais": "sache",
    "sait": "sache",
    "prends": "prenne",
    "prend": "prenne",
    "pars": "parte",
    "part": "parte",
    "finis": "finisse",
    "finit": "finisse",
    "es": "soi",
    "est": "soit",
    "as": "aie",
    "a": "ait",
}
_FR_SUJ = {
    f"{s} {a}": f"{s} {b}"
    for s, t in {
        "tu": {"a": "as", "va": "vas", "veut": "veux", "peut": "peux", "fait": "fais"},
        "ils": _FR_PLURAL,
        "elles": _FR_PLURAL,
    }.items()
    for a, b in t.items()
}
_FR_SUJ.update(
    {
        f"{s} {v}": f"{s}s {v}"
        for s in ("il", "elle")
        for v in ("sont", "ont", "vont", "font")
    }
)
_FR_SUJ.update(
    {"on sont": "on est", "on ont": "on a", "on vont": "on va", "on font": "on fait"}
)
_FR_SI = {
    "si je serais": "si j'étais",
    "si tu aurais": "si tu avais",
    "si tu serais": "si tu étais",
    "si elle aurait": "si elle avait",
    "si elle serait": "si elle était",
    "si on aurait": "si on avait",
    "si on serait": "si on était",
    "si nous aurions": "si nous avions",
    "si nous serions": "si nous étions",
    "si vous auriez": "si vous aviez",
    "si vous seriez": "si vous étiez",
    "s'il aurait": "s'il avait",
    "s'il serait": "s'il était",
    "si il aurait": "s'il avait",
    "si il serait": "s'il était",
}


def _fr_participle(m):
    if re.search(
        r"\b(que|combien|quels?|quelles?)\b|\bqu'|\b(les|l'|nous|vous)\s*$",
        m.string[: m.start()],
        re.I,
    ):
        return m.group(0)
    return f"{m.group(1)} {m.group(2)}"


def _yesterday(word: str, pronoun: str, table: dict):
    """(regex, callable) for 'ayer voy' → 'ayer fui'."""
    return (
        rf"\b({word},?\s+(?:{pronoun}\s+)?)({_alt(table)})\b(?!\s+(?:siempre|sempre|todos|tutti|sabes|sai)\b)",
        lambda m: m.group(1) + table[m.group(2).lower()],
    )


_ES_YO = _yesterday(
    "ayer",
    "yo",
    {
        "voy": "fui",
        "como": "comí",
        "veo": "vi",
        "hago": "hice",
        "compro": "compré",
        "trabajo": "trabajé",
        "estudio": "estudié",
        "hablo": "hablé",
        "tengo": "tuve",
        "salgo": "salí",
        "bebo": "bebí",
        "juego": "jugué",
        "estoy": "estuve",
    },
)
_IT_IO = _yesterday(
    "ieri",
    "io",
    {
        "vado": "sono andato/a",
        "mangio": "ho mangiato",
        "vedo": "ho visto",
        "compro": "ho comprato",
        "faccio": "ho fatto",
        "studio": "ho studiato",
        "lavoro": "ho lavorato",
        "bevo": "ho bevuto",
        "parlo": "ho parlato",
        "esco": "sono uscito/a",
    },
)
_PT_EU = _yesterday(
    "ontem",
    "eu",
    {
        "vou": "fui",
        "como": "comi",
        "vejo": "vi",
        "faço": "fiz",
        "compro": "comprei",
        "trabalho": "trabalhei",
        "estudo": "estudei",
        "tenho": "tive",
        "estou": "estive",
        "falo": "falei",
        "bebo": "bebi",
        "saio": "saí",
    },
)


def _persons(spec: str) -> dict:
    """'nosotros es:somos está:estamos|...' → {'nosotros es': 'nosotros somos', ...}"""
    out = {}
    for part in spec.split("|"):
        subject, *pairs = part.split()
        for pair in pairs:
            bad, good = pair.split(":")
            out[f"{subject} {bad}"] = f"{subject} {good}"
    return out


_ES_SUJ = _subject(
    _persons(
        "nosotros es:somos está:estamos tiene:tenemos va:vamos quiere:queremos puede:podemos|ellos es:son está:están tiene:tienen "
        "va:van quiere:quieren|ellas es:son está:están tiene:tienen va:van|tú es:eres está:estás tiene:tienes va:vas"
    ),
    "entre con para de a sin por",
)
_IT_SUJ = _subject(
    _persons(
        "noi è:siamo ha:abbiamo va:andiamo|tu è:sei ha:hai va:vai|voi è:siete ha:avete"
    ),
    "per di con tra fra da a",
)
_PT_SUJ = _subject(
    _persons(
        "nós é:somos está:estamos tem:temos vai:vamos quer:queremos|eles é:são está:estão tem:têm vai:vão|elas é:são está:estão "
        "tem:têm vai:vão"
    ),
    "para de entre com a sem por",
)
_FR_SUJ_RULE = _subject(_FR_SUJ, "avec pour comme chez et sur sans que qu")
_IT_PREP = {
    f"{a} il": b
    for a, b in {"a": "al", "di": "del", "in": "nel", "da": "dal", "su": "sul"}.items()
}

_AR_PREFIX = {"أنا": "أ", "نحن": "ن", "هو": "ي", "هي": "ت", "أنت": "ت"}


def _ar_prefix(m):
    return f"{m.group(1)}{m.group(2)}{_AR_PREFIX[m.group(1)]}{m.group(4)}"


_MORE = {
    "en": [
        (
            _START
            + r"(?P<s>(?:my|your|his|her|our|their|the)\s+(?:"
            + _alt(_ONE)
            + r")|it|everybody|everyone|nobody|somebody|someone)\s+(?P<v>"
            + _alt(_CHANGING)
            + r")\b",
            _agree,
            "verb form after a singular subject",
            "subject_verb_agreement",
            {
                "fr": "« My brother », « it », « everybody » = 3ᵉ personne du singulier : le verbe prend « -s » au présent (have → has). Si l'action est passée (yesterday…), on met le verbe au passé (had).",
                "en": '"My brother", "it", "everybody" are third person singular: the verb takes "-s" in the present (have → has). For a past action (yesterday…), use the past (had).',
            },
            "My brother has a car.",
            'Complete: "My sister ____ (work) in a bank."',
            "works",
        ),
        (
            r"\b(everybody|everyone|nobody|somebody|someone)\s+are\b",
            r"\1 is",
            "everybody are → everybody is",
            "subject_verb_agreement",
            {
                "fr": "« Everybody / nobody » est singulier en anglais.",
                "en": '"Everybody / nobody" is singular.',
            },
            "Everybody is ready.",
            'Choose: "Everyone ____ (is / are) here."',
            "is",
        ),
        (
            _START
            + r"(?P<s>(?:my|your|his|her|our|their|the)\s+(?:"
            + _alt(_MANY)
            + r"))\s+(?P<v>is|was|has)\b",
            lambda m: f"{m.group('pre')}{m.group('s')} "
            + {"is": "are", "was": "were", "has": "have"}[m.group("v").lower()],
            "plural subject: is → are, has → have",
            "subject_verb_agreement",
            {
                "fr": "Avec un sujet pluriel, on utilise « are / were / have ».",
                "en": 'With a plural subject, use "are / were / have".',
            },
            "My parents are very kind.",
            'Complete: "My friends ____ (be) funny."',
            "are",
        ),
        (
            r"(?<!the )(?<!a )\b(can|must|should|could|will|would|might)\s+("
            + _alt(_THIRD_TO_BASE)
            + r")\b",
            lambda m: f"{m.group(1)} {_THIRD_TO_BASE[m.group(2).lower()]}",
            "modal + verb without -s",
            "modals",
            {
                "fr": "Après un modal (can, must, should…), le verbe reste à la forme de base, sans « -s ».",
                "en": 'After a modal (can, must, should…), the verb stays in the base form, without "-s".',
            },
            "He can speak English.",
            'Choose: "She can ____ (sing / sings)."',
            "sing",
        ),
        (
            r"\b(have|has|had|I've|we've|they've|you've)\s+((?:already|never|ever|just|not|also)\s+)?("
            + _alt(_PP)
            + r")\b",
            lambda m: f"{m.group(1)} {m.group(2) or ''}{_PP[m.group(3).lower()]}",
            "have + past participle",
            "present_perfect",
            {
                "fr": "Après « have / has », on utilise le participe passé (gone, seen, eaten), pas le prétérit.",
                "en": 'After "have / has", use the past participle (gone, seen, eaten), not the past simple.',
            },
            "I have seen this film.",
            'Complete: "She has ____ (go) to Paris."',
            "gone",
        ),
        (
            r"\b(did|does|do)\s+(I|you|he|she|it|we|they)\s+("
            + _alt(set(_PAST_TO_BASE) | set(_THIRD_TO_BASE))
            + r")\b",
            lambda m: f"{m.group(1)} {m.group(2)} {_PAST_TO_BASE.get(m.group(3).lower()) or _THIRD_TO_BASE[m.group(3).lower()]}",
            "did / does + base verb",
            "questions",
            {
                "fr": "Dans une question avec « do / does / did », le verbe reste à la forme de base.",
                "en": 'In a question with "do / does / did", the verb stays in the base form.',
            },
            "Did you go there?",
            'Complete: "Did she ____ (see) you?"',
            "see",
        ),
        (
            r"\b(didn'?t|doesn'?t)\s+(saw|felt|found|left)\b",
            lambda m: f"{m.group(1)} {_PAST_TO_BASE[m.group(2).lower()]}",
            "didn't + base verb",
            "negation",
            {
                "fr": "Après « didn't », le verbe reste à la forme de base.",
                "en": 'After "didn\'t", the verb stays in the base form.',
            },
            "I didn't see him.",
            'Complete: "We didn\'t ____ (find) the keys."',
            "find",
        ),
        (
            r"^(?P<w>where|what|how|why|when|who)\s+(?P<s>I|you|he|she|it|we|they)\s+(?P<v>"
            + _alt(set(_EN_VERBS) | set(_THIRD_TO_BASE))
            + r")\b(?=[^?]*\?\s*$)",
            _question,
            "question: do / does + subject + verb",
            "questions",
            {
                "fr": "Pour poser une question, on ajoute « do / does / did » avant le sujet : Where do you live?",
                "en": 'To ask a question, add "do / does / did" before the subject: Where do you live?',
            },
            "Where do you live?",
            'Complete: "What ____ you want?"',
            "do",
        ),
        (
            r"\bmore\s+(" + _alt(_ER) + r")(?=\s+(?:than|that)\b)",
            lambda m: _ER[m.group(1).lower()],
            "more + short adjective → -er",
            "comparatives",
            {
                "fr": "Les adjectifs courts forment leur comparatif avec « -er » (taller) ; good → better, bad → worse.",
                "en": 'Short adjectives take "-er" (taller); good → better, bad → worse.',
            },
            "She is taller than me.",
            'Complete: "My bag is ____ (big) than yours."',
            "bigger",
        ),
        (
            r"\b((?:I\s+am|I'm|he\s+is|she\s+is|we\s+are|they\s+are|you\s+are)(?:\s+very)?)\s+interesting\s+in\b(?!\s+(?:winter|summer|many|the)\b)",
            r"\1 interested in",
            "interesting in → interested in",
            "adjectives_ed_ing",
            {
                "fr": "« Interested » décrit ce que l'on ressent ; « interesting » décrit la chose.",
                "en": '"Interested" describes how you feel; "interesting" describes the thing.',
            },
            "I am interested in music.",
            'Choose: "I am ____ (interested / interesting) in art."',
            "interested",
        ),
        (
            r"\bthere\s+(?:is|'s)\s+(many|several|two|three|four|five|a\s+lot\s+of\s+(?:people|children|things|students|cars))\b",
            r"there are \1",
            "there is → there are",
            "there_is",
            {
                "fr": "« There is » + singulier, « there are » + pluriel.",
                "en": '"There is" + singular, "there are" + plural.',
            },
            "There are many people here.",
            'Complete: "There ____ two cats."',
            "are",
        ),
        (
            r"(?<!they )(?<!you )(?<!we )\b(wants?)\s+that\s+(you|he|she|we|they)\s+("
            + _alt(set(_EN_VERBS) | set(_THIRD_TO_BASE))
            + r")\b",
            lambda m: f"{m.group(1)} {_OBJ[m.group(2).lower()]} to {_THIRD_TO_BASE.get(m.group(3).lower(), m.group(3))}",
            "want that you → want you to",
            "infinitives",
            {
                "fr": "On dit « want + personne + to + verbe » : I want you to help me.",
                "en": 'Say "want + person + to + verb": I want you to help me.',
            },
            "I want you to help me.",
            'Complete: "She wants me ____ (come)."',
            "to come",
        ),
        (
            r"\b(go|goes|went|going|gone|come|came|coming|get|got)\s+to\s+home(?=\s*(?:[.,!?;]|$|and\b|at\b|after\b|early\b|late\b|now\b|yesterday\b))",
            r"\1 home",
            "go to home → go home",
            "prepositions",
            {
                "fr": "Avec un verbe de mouvement, « home » s'emploie sans « to ».",
                "en": 'After a verb of movement, "home" takes no "to".',
            },
            "I went home early.",
            'Choose: "Let\'s go ____ (home / to home)."',
            "home",
        ),
        (
            r"\ban\s+(car|book|dog|cat|house|teacher|student|friend|doctor|university|european|job|phone|computer|table|big|new|small|good|beautiful)\b",
            r"a \1",
            "an → a",
            "articles",
            {
                "fr": "Devant un son consonne, on utilise « a » (a car, a university).",
                "en": 'Before a consonant sound, use "a" (a car, a university).',
            },
            "I have a car.",
            'Choose: "She has ____ (a / an) dog."',
            "a",
        ),
        (
            r"\b(look(?:s|ing)?\s+forward\s+to)\s+(" + _alt(_EN_VERBS) + r")\b",
            lambda m: f"{m.group(1)} {en_ing(m.group(2).lower())}",
            "look forward to + -ing",
            "gerund",
            {
                "fr": "Après « look forward to », le verbe prend « -ing ».",
                "en": 'After "look forward to", the verb takes "-ing".',
            },
            "I look forward to seeing you.",
            'Complete: "I look forward to ____ (meet) you."',
            "meeting",
        ),
        (
            r"\b((?:enjoy|avoid|finish)(?:s|es|ed)?)\s+to\s+("
            + _alt(_EN_VERBS)
            + r")\b",
            lambda m: f"{m.group(1)} {en_ing(m.group(2).lower())}",
            "enjoy to + verb → enjoy + -ing",
            "gerund",
            {
                "fr": "« Enjoy, avoid, finish » sont suivis d'un verbe en « -ing ».",
                "en": '"Enjoy, avoid, finish" are followed by a verb in "-ing".',
            },
            "I enjoy reading.",
            'Complete: "He enjoys ____ (cook)."',
            "cooking",
        ),
        (
            r"^(I|you|he|she|we|they)\s+("
            + _alt(en_ing(v) for v in _EN_VERBS)
            + r")\b",
            lambda m: f"{m.group(1)} {_BE.get(m.group(1).lower(), 'are')} {m.group(2)}",
            "missing be: I am + -ing",
            "present_continuous",
            {
                "fr": "Le présent continu se forme avec « am / is / are + verbe en -ing ».",
                "en": 'The present continuous needs "am / is / are + verb-ing".',
            },
            "I am making a cake.",
            'Complete: "She ____ reading a book."',
            "is",
        ),
        (
            r"\b(he\s+is|she\s+is|we\s+are|they\s+are|you\s+are)\s+(go|eat|see|buy|play|watch|study|sleep|meet|take|make|write|speak|talk)\b",
            lambda m: f"{m.group(1)} {en_ing(m.group(2).lower())}",
            "is + verb → is + -ing",
            "present_continuous",
            {
                "fr": "Après « is / are », le verbe prend « -ing » (she is going), ou bien on enlève « is » (she goes).",
                "en": 'After "is / are", the verb takes "-ing" (she is going), or drop "is" (she goes).',
            },
            "She is going to school.",
            'Complete: "They are ____ (play) outside."',
            "playing",
        ),
        (
            r"\b(much|less)\s+(books|friends|people|cars|things|problems|children|students|houses|languages|countries)\b",
            lambda m: ("many " if m.group(1).lower() == "much" else "fewer ")
            + m.group(2),
            "much / less → many / fewer",
            "countable_nouns",
            {
                "fr": "Devant un nom pluriel dénombrable : « many » et « fewer ». « Much » et « less » vont avec l'indénombrable.",
                "en": 'Before a plural countable noun use "many" and "fewer"; "much" and "less" go with uncountable nouns.',
            },
            "I have many books.",
            'Choose: "How ____ (much / many) friends do you have?"',
            "many",
        ),
        (
            r"\b(I\s+am|I'm|he\s+is|she\s+is|he's|she's)\s+("
            + _alt(_JOBS)
            + r")(?=\s*(?:[.,!?;]|$|and\b|but\b|in\b|at\b))",
            lambda m: f"{m.group(1)} {'an' if m.group(2)[0].lower() in 'aeiou' else 'a'} {m.group(2)}",
            "be + job → be + a / an + job",
            "articles",
            {
                "fr": "Devant un métier, l'anglais met toujours « a / an ».",
                "en": 'English always uses "a / an" before a job.',
            },
            "He is a doctor.",
            'Complete: "She is ____ (a / an) engineer."',
            "an",
        ),
        (
            r"\b(go|goes|going|went)\s+in\s+(" + _alt(_PLACES) + r")\b",
            r"\1 to \2",
            "go in → go to",
            "prepositions",
            {
                "fr": "Pour un déplacement vers un lieu, on dit « go to ».",
                "en": 'For movement towards a place, say "go to".',
            },
            "I am going to Paris.",
            'Complete: "We went ____ Spain."',
            "to",
        ),
        (
            r"\b(explain(?:ed|s)?)\s+you\b(?!\s+to\b)",
            r"\1 to you",
            "explain you → explain to you",
            "prepositions",
            {
                "fr": "On dit « explain something to someone ».",
                "en": 'Say "explain something to someone".',
            },
            "I will explain it to you.",
            'Complete: "Let me explain this ____ you."',
            "to",
        ),
        (
            r"\bpeoples\b(?!\s+of\b)",
            "people",
            "peoples → people",
            "plurals",
            {"fr": "« People » est déjà pluriel.", "en": '"People" is already plural.'},
            "The people are nice.",
            'Choose: "Many ____ (people / peoples) came."',
            "people",
        ),
        (
            r"\b(I|you|we|they|he|she)\s+no\s+(" + _alt(_EN_VERBS) + r")\b",
            lambda m: f"{m.group(1)} {'doesn' if m.group(1).lower() in ('he', 'she') else 'don'}'t {m.group(2)}",
            "no + verb → don't + verb",
            "negation",
            {
                "fr": "La négation d'un verbe se fait avec « don't / doesn't ».",
                "en": "Make a verb negative with \"don't / doesn't\".",
            },
            "I don't like fish.",
            'Complete: "They ____ (not / want) to go."',
            "don't want",
        ),
        (
            r"^(yesterday),?\s+was\s+(raining|snowing)\b",
            r"\1 it was \2",
            "missing subject: it",
            "word_order",
            {
                "fr": "En anglais, le verbe a toujours un sujet : « it was raining ».",
                "en": 'An English verb always needs a subject: "it was raining".',
            },
            "Yesterday it was raining.",
            'Complete: "____ is cold today."',
            "it",
        ),
        (
            r"\b(I|he|she)(?:\s+(?:am|is)|'m|'s)\s+born(?=\s+(?:in|on)\b)",
            r"\1 was born",
            "am born → was born",
            "past_simple",
            {
                "fr": "On dit « I was born » : la naissance est un fait passé.",
                "en": 'Say "I was born": birth is a past event.',
            },
            "I was born in 2000.",
            'Complete: "She ____ born in May."',
            "was",
        ),
        (
            r"\b((?:speaks?|sings?|plays?|cooks?|drives?|dances?|swims?|works?|writes?)(?:\s+(?:english|french|spanish|arabic|football|tennis))?\s+(?:very|so|really))\s+good"
            + _END,
            r"\1 well",
            "verb + good → verb + well",
            "adverbs",
            {
                "fr": "Pour décrire un verbe, on utilise l'adverbe « well », pas l'adjectif « good ».",
                "en": 'Use the adverb "well", not the adjective "good", to describe a verb.',
            },
            "She speaks English very well.",
            'Choose: "He sings very ____ (good / well)."',
            "well",
        ),
        (
            r"\b(I|he|she|we|they)\s+(?:have|has)\s+(hungry|thirsty|afraid|sleepy|tired)\b",
            lambda m: f"{m.group(1)} {_BE.get(m.group(1).lower(), 'are')} {m.group(2)}",
            "have hungry → be hungry",
            "verb_to_be",
            {
                "fr": "Faim, soif, peur, sommeil s'expriment avec « be » en anglais.",
                "en": 'Use "be" with hungry, thirsty, afraid, sleepy.',
            },
            "I am hungry.",
            'Complete: "We ____ thirsty."',
            "are",
        ),
        (
            r"\bmake(s?)\s+sports?\b",
            lambda m: ("does" if m.group(1) else "do") + " sport",
            "make sport → do sport",
            "make_do",
            {
                "fr": "On dit « do sport », « do homework », mais « make a mistake ».",
                "en": 'Say "do sport", "do homework", but "make a mistake".',
            },
            "I do sport every week.",
            'Choose: "I ____ (do / make) my homework."',
            "do",
        ),
        (
            r"\b(do|did|does)\s+(a\s+|many\s+|some\s+)?(mistakes?)\b",
            lambda m: {"do": "make", "did": "made", "does": "makes"}[m.group(1).lower()]
            + f" {m.group(2) or ''}{m.group(3)}",
            "do a mistake → make a mistake",
            "make_do",
            {"fr": "On dit « make a mistake ».", "en": 'Say "make a mistake".'},
            "I made a mistake.",
            'Choose: "Don\'t ____ (do / make) a mistake!"',
            "make",
        ),
        (
            r"\b(wait(?:s|ed|ing)?)\s+(me|you|him|her|us|them)\b",
            r"\1 for \2",
            "wait me → wait for me",
            "prepositions",
            {
                "fr": "« Wait » est suivi de « for » avant un complément.",
                "en": '"Wait" needs "for" before its object.',
            },
            "Wait for me!",
            'Complete: "I am waiting ____ the bus."',
            "for",
        ),
        (
            r"\bin\s+((?:mon|tues|wednes|thurs|fri|satur|sun)day)\b",
            r"on \1",
            "in Monday → on Monday",
            "prepositions",
            {"fr": "Avec les jours, on utilise « on ».", "en": 'Use "on" with days.'},
            "See you on Monday.",
            'Complete: "The class is ____ Friday."',
            "on",
        ),
        (
            r"\bgood\s+in\s+(english|french|spanish|maths?|sports?)\b",
            r"good at \1",
            "good in → good at",
            "prepositions",
            {"fr": "On dit « good at ».", "en": 'Say "good at".'},
            "He is good at maths.",
            'Complete: "I am good ____ English."',
            "at",
        ),
        (
            r"\bmarried\s+with\b(?!\s+(?:\w+\s+)?(?:children|kids))",
            "married to",
            "married with → married to",
            "prepositions",
            {"fr": "On dit « married to ».", "en": 'Say "married to".'},
            "She is married to a doctor.",
            'Complete: "He is married ____ Anna."',
            "to",
        ),
        (
            r"\bhow\s+many\s+years\s+(?:do\s+you\s+have|have\s+you|you\s+have)(?=\s*(?:\?|$))",
            "how old are you",
            "how many years → how old",
            "questions",
            {
                "fr": "Pour demander l'âge, on dit « How old are you? ».",
                "en": 'To ask someone\'s age, say "How old are you?".',
            },
            "How old are you?",
            'Complete: "How ____ is your brother?"',
            "old",
        ),
    ],
    "fr": [
        (
            r"\b(je|me|te|se|ne|de|que)\s+("
            + _FR_ELISION
            + r"|appelle|appelles|est|es|as|a|était|il|ils|elle|elles|on)\b(?!-)",
            lambda m: (
                m.group(1)[:-1] + "'" + m.group(2)
                if (m.group(1).lower(), m.group(2).lower()) in _FR_OK_ELISION
                else m.group(0)
            ),
            "élision : je / ne / que + voyelle → j' / n' / qu'",
            "elision",
            {
                "fr": "Devant une voyelle ou un h muet, « je, me, ne, que… » deviennent « j', m', n', qu'… ».",
                "en": "Before a vowel or silent h, \"je, me, ne, que…\" become \"j', m', n', qu'…\".",
            },
            "J'aime le chocolat.",
            "Choisissez : « ____ (Je / J') habite à Rabat. »",
            "j'",
        ),
        (
            r"\bau\s+le\b",
            "au",
            "au le → au",
            "articles",
            {
                "fr": "« au » contient déjà « à + le ».",
                "en": '"au" already means "à + le".',
            },
            "Je vais au marché.",
            "Choisissez : « Je suis ____ (au / au le) bureau. »",
            "au",
        ),
        (
            r"\b(?:du|de)\s+les\s+(?!\w+(?:er|ir|re)\b)",
            "des ",
            "de + les → des",
            "articles",
            {
                "fr": "« de + les » se contracte en « des ».",
                "en": '"de + les" contracts to "des".',
            },
            "Je mange des pommes.",
            "Complétez : « La chambre ____ (de + les) enfants. »",
            "des",
        ),
        (
            r"\bde\s+le\s+(?!\w+(?:er|ir|re)\b)(?=[^aeiouhéèêâî\W])",
            "du ",
            "de + le → du",
            "articles",
            {
                "fr": "« de + le » se contracte en « du ».",
                "en": '"de + le" contracts to "du".',
            },
            "Le chat du voisin.",
            "Complétez : « Je viens ____ (de + le) marché. »",
            "du",
        ),
        (
            *_FR_SUJ_RULE,
            "accord sujet-verbe",
            "present",
            {
                "fr": "Le verbe s'accorde avec le sujet : tu as, tu vas, il est, ils sont, ils ont.",
                "en": "The verb agrees with its subject: tu as, tu vas, il est, ils sont, ils ont.",
            },
            "Ils ont mangé et tu as raison.",
            "Complétez : « Ils ____ (avoir) faim. »",
            "ont",
        ),
        (
            r"\b((?:j'ai|tu\s+as|il\s+a|elle\s+a|on\s+a|nous\s+avons|vous\s+avez|ils\s+ont|elles\s+ont)(?:\s+(?:déjà|bien|pas))?)\s+(?!congés|marchés|procédés)(\w+é)e?s\b",
            _fr_participle,
            "avoir + participe : pas d'accord",
            "passe_compose",
            {
                "fr": "Avec « avoir », le participe passé ne s'accorde pas avec le sujet.",
                "en": 'With "avoir", the past participle does not agree with the subject.',
            },
            "Nous avons mangé.",
            "Choisissez : « Nous avons ____ (travaillé / travaillés). »",
            "travaillé",
        ),
        (
            r"\b(elle\s+est(?:\s+(?:très|trop|si|vraiment))?)\s+("
            + _alt(_FR_FEM)
            + r")(?=\s*(?:[.,!?;]|$)|\s+(?:et|mais|car|parce|à(?!\s+petit)|au|en|hier)\b)",
            lambda m: f"{m.group(1)} {_FR_FEM[m.group(2).lower()]}",
            "elle est + féminin",
            "accord",
            {
                "fr": "Après « elle est », l'adjectif ou le participe se met au féminin.",
                "en": 'After "elle est", the adjective or participle is feminine.',
            },
            "Elle est belle et contente.",
            "Complétez : « Elle est ____ (heureux). »",
            "heureuse",
        ),
        (
            r"\b(les|mes|tes|ses|nos|vos|des|deux|trois)\s+(" + _FR_NOUNS + r")\b",
            r"\1 \2s",
            "nom au pluriel : + s",
            "pluriel",
            {
                "fr": "Après « les, mes, des, deux… », le nom prend la marque du pluriel.",
                "en": 'After "les, mes, des, deux…", the noun is plural.',
            },
            "Les enfants jouent.",
            "Complétez : « J'ai deux ____ (ami). »",
            "amis",
        ),
        (
            r"\b((?:les|mes|tes|ses|nos|vos)\s+(?:"
            + _FR_NOUNS
            + r")s)\s+("
            + _alt(_FR_PLURAL)
            + r")\b",
            lambda m: f"{m.group(1)} {_FR_PLURAL[m.group(2).lower()]}",
            "sujet pluriel → verbe au pluriel",
            "accord",
            {
                "fr": "Avec un sujet pluriel, le verbe se met au pluriel (-ent).",
                "en": "With a plural subject, the verb is plural (-ent).",
            },
            "Mes amis parlent français.",
            "Complétez : « Les enfants ____ (jouer). »",
            "jouent",
        ),
        (
            r"\b((?:veux|veut|voudrais|voudrait|faut|souhaite|aimerais)\s+)(que\s+(?:je|tu)|qu'(?:il|elle|on))\s+("
            + _alt(_FR_SUBJ)
            + r")\b",
            lambda m: f"{m.group(1)}{m.group(2)} {_FR_SUBJ[m.group(3).lower()]}{'s' if m.group(2).lower().endswith('tu') else ''}",
            "vouloir / falloir que + subjonctif",
            "subjonctif",
            {
                "fr": "Après « vouloir que, il faut que… », on utilise le subjonctif.",
                "en": 'After "vouloir que, il faut que…", use the subjunctive.',
            },
            "Je veux que tu viennes.",
            "Complétez : « Il faut que tu ____ (faire) tes devoirs. »",
            "fasses",
        ),
        (
            r"(?<!sais )(?<!sait )(?<!saurais )(?<!demande )(?<!savoir )(?<!pas )\b(?:"
            + _alt(_FR_SI)
            + r")\b",
            _map(_FR_SI),
            "si + conditionnel → si + imparfait",
            "conditionnel",
            {
                "fr": "Après « si », on met l'imparfait, pas le conditionnel.",
                "en": 'After "si", use the imparfait, not the conditional.',
            },
            "Si tu avais le temps, tu viendrais.",
            "Complétez : « Si tu ____ (être) là, je serais content. »",
            "étais",
        ),
        (
            r"\bplus\s+(meilleure?s?|mieux|pires?)\b",
            r"\1",
            "plus meilleur → meilleur",
            "comparatifs",
            {
                "fr": "« Meilleur, mieux, pire » sont déjà des comparatifs.",
                "en": '"Meilleur, mieux, pire" are already comparatives.',
            },
            "C'est mieux comme ça.",
            "Choisissez : « C'est ____ (mieux / plus mieux). »",
            "mieux",
        ),
        (
            r"\b(?:en|à)\s+(maroc|portugal|canada|japon|brésil|sénégal|mali)\b",
            r"au \1",
            "en Maroc → au Maroc",
            "prepositions",
            {
                "fr": "Devant un pays masculin, on utilise « au ».",
                "en": 'Use "au" before a masculine country.',
            },
            "J'habite au Maroc.",
            "Complétez : « Il vit ____ Canada. »",
            "au",
        ),
        (
            r"\b(?:à|au)\s+(la\s+)?(france|espagne|italie|allemagne|belgique|algérie|tunisie|angleterre)\b",
            r"en \2",
            "à France → en France",
            "prepositions",
            {
                "fr": "Devant un pays féminin, on utilise « en ».",
                "en": 'Use "en" before a feminine country.',
            },
            "Je vais en France.",
            "Complétez : « Elle habite ____ Italie. »",
            "en",
        ),
    ],
    "es": [
        (
            r"\bsoy\s+(cansad[oa]|enferm[oa]|ocupad[oa]|preocupad[oa]|enojad[oa])\b",
            r"estoy \1",
            "soy cansado → estoy cansado",
            "ser_estar",
            {
                "fr": "Un état passager s'exprime avec « estar ».",
                "en": 'Use "estar" for a temporary state.',
            },
            "Estoy cansado.",
            'Completa: "Ella ____ (es / está) enferma hoy."',
            "está",
        ),
        (
            r"\b(tengo|tiene|tienes)\s+(\w+)\s+anos\b",
            r"\1 \2 años",
            "anos → años",
            "ortografía",
            {
                "fr": "Attention au « ñ » : « años » (ans) et « anos » sont deux mots très différents !",
                "en": 'Mind the "ñ": "años" (years) and "anos" are very different words!',
            },
            "Tengo veinte años.",
            'Elige: "Tiene diez ____ (anos / años)."',
            "años",
        ),
        (
            r"\b(a|de)\s+(?-i:el)\b(?!\s+(?:le|les|me)\b)(?=\s+\w)",
            lambda m: {"a": "al", "de": "del"}[m.group(1).lower()],
            "a el → al, de el → del",
            "contracciones",
            {
                "fr": "« a + el » → « al » et « de + el » → « del ».",
                "en": '"a + el" → "al" and "de + el" → "del".',
            },
            "Voy al cine.",
            'Completa: "Vamos ____ (a + el) parque."',
            "al",
        ),
        (
            r"\byo\s+gusta(n?)\b",
            r"me gusta\1",
            "yo gusta → me gusta",
            "gustar",
            {
                "fr": "« Gustar » se construit avec « me, te, le… » : me gusta.",
                "en": '"Gustar" is used with "me, te, le…": me gusta.',
            },
            "Me gusta el café.",
            'Completa: "____ gusta el té. (yo)"',
            "me",
        ),
        (
            *_ES_YO,
            "ayer + presente → pretérito",
            "pretérito",
            {
                "fr": "Avec « ayer », on utilise le pretérito indefinido.",
                "en": 'With "ayer", use the preterite.',
            },
            "Ayer fui al cine.",
            'Completa: "Ayer yo ____ (comer) paella."',
            "comí",
        ),
        (
            r"\bmuy\s+(much[oa]s?)\b",
            r"\1",
            "muy mucho → mucho",
            "cuantificadores",
            {
                "fr": "« Mucho » s'emploie sans « muy ».",
                "en": '"Mucho" is used without "muy".',
            },
            "Me gusta mucho.",
            'Elige: "Trabajo ____ (mucho / muy mucho)."',
            "mucho",
        ),
        (
            r"\bm[áa]s\s+(buen[oa])\b(?!\s+que\s+el\s+pan)",
            "mejor",
            "más bueno → mejor",
            "comparativos",
            {"fr": "Bueno → mejor, malo → peor.", "en": "Bueno → mejor, malo → peor."},
            "Este libro es mejor.",
            'Completa: "Tu idea es ____ (bueno) que la mía."',
            "mejor",
        ),
        (
            *_ES_SUJ,
            "concordancia sujeto-verbo",
            "presente",
            {
                "fr": "Le verbe s'accorde avec le sujet : nosotros somos, ellos son, tú eres.",
                "en": "The verb agrees with the subject: nosotros somos, ellos son, tú eres.",
            },
            "Nosotros somos amigos.",
            'Completa: "Ellos ____ (ser) simpáticos."',
            "son",
        ),
        (
            r"\b(pienso|creo|digo|piensa|cree)\s+de\s+que\b",
            r"\1 que",
            "pienso de que → pienso que",
            "conectores",
            {
                "fr": "« Pensar, creer, decir » + « que », sans « de ».",
                "en": '"Pensar, creer, decir" + "que", without "de".',
            },
            "Pienso que sí.",
            'Elige: "Creo ____ (que / de que) tienes razón."',
            "que",
        ),
        (
            r"\b(la\s+gente)\s+(son|están|tienen|van|quieren)\b",
            lambda m: f"{m.group(1)} "
            + {
                "son": "es",
                "están": "está",
                "tienen": "tiene",
                "van": "va",
                "quieren": "quiere",
            }[m.group(2).lower()],
            "la gente + singular",
            "concordancia",
            {
                "fr": "« La gente » est singulier en espagnol.",
                "en": '"La gente" is singular in Spanish.',
            },
            "La gente es amable.",
            'Completa: "La gente ____ (estar) contenta."',
            "está",
        ),
        (
            r"\bel\s+mano\b|\bla\s+agua\b",
            lambda m: "la mano" if "mano" in m.group(0).lower() else "el agua",
            "la mano / el agua",
            "género",
            {
                "fr": "On dit « la mano » et « el agua » (mais « el agua fría »).",
                "en": 'Say "la mano" and "el agua" (but "el agua fría").',
            },
            "El agua está fría.",
            'Completa: "____ (El / La) mano derecha."',
            "la",
        ),
    ],
    "it": [
        (
            r"\b(?:" + _alt(_IT_PREP) + r")\b(?=\s+\w)",
            _map(_IT_PREP),
            "a + il → al, di + il → del…",
            "preposizioni_articolate",
            {
                "fr": "La préposition se contracte avec l'article : al, del, nel, dal, sul.",
                "en": "The preposition merges with the article: al, del, nel, dal, sul.",
            },
            "Vado al cinema.",
            'Completa: "Il libro è ____ (su + il) tavolo."',
            "sul",
        ),
        (
            *_IT_IO,
            "ieri + presente → passato prossimo",
            "passato_prossimo",
            {
                "fr": "Avec « ieri », on utilise le passato prossimo.",
                "en": 'With "ieri", use the passato prossimo.',
            },
            "Ieri ho mangiato la pizza.",
            'Completa: "Ieri io ____ (vedere) un film."',
            "ho visto",
        ),
        (
            r"\bsono\s+(mangiato|visto|comprato|fatto|bevuto|studiato|letto|scritto)(?=\s+(?:la|il|lo|una?|i|le|gli)\b|\s+l')",
            r"ho \1",
            "sono mangiato → ho mangiato",
            "ausiliari",
            {
                "fr": "Avec un complément d'objet, l'auxiliaire est « avere ».",
                "en": 'With a direct object, the auxiliary is "avere".',
            },
            "Ho mangiato la pizza.",
            'Completa: "Io ____ letto un libro."',
            "ho",
        ),
        (
            *_IT_SUJ,
            "accordo soggetto-verbo",
            "presente",
            {
                "fr": "Le verbe s'accorde avec le sujet : tu sei, noi siamo, voi siete.",
                "en": "The verb agrees with the subject: tu sei, noi siamo, voi siete.",
            },
            "Noi siamo amici.",
            'Completa: "Noi ____ (essere) studenti."',
            "siamo",
        ),
        (
            r"\bmolto\s+(fame|sete|gente|paura)\b",
            r"molta \1",
            "molto fame → molta fame",
            "genere",
            {
                "fr": "Devant un nom féminin, « molto » devient « molta ».",
                "en": 'Before a feminine noun, "molto" becomes "molta".',
            },
            "Ho molta fame.",
            'Completa: "C\'è ____ (molto) gente."',
            "molta",
        ),
        (
            r"\b(la\s+gente)\s+(sono|hanno|vanno)\b",
            lambda m: f"{m.group(1)} "
            + {"sono": "è", "hanno": "ha", "vanno": "va"}[m.group(2).lower()],
            "la gente + singolare",
            "accordo",
            {
                "fr": "« La gente » est singulier en italien.",
                "en": '"La gente" is singular in Italian.',
            },
            "La gente è simpatica.",
            'Completa: "La gente ____ (essere) gentile."',
            "è",
        ),
        (
            r"\bpiù\s+(meglio|migliore|peggio|peggiore)\b",
            r"\1",
            "più meglio → meglio",
            "comparativi",
            {
                "fr": "« Meglio, migliore, peggio » sont déjà des comparatifs.",
                "en": '"Meglio, migliore, peggio" are already comparatives.',
            },
            "È meglio così.",
            'Scegli: "Oggi sto ____ (meglio / più meglio)."',
            "meglio",
        ),
    ],
    "pt": [
        (
            r"\bsou\s+(cansad[oa]|doente|ocupad[oa]|preocupad[oa])\b",
            r"estou \1",
            "sou cansado → estou cansado",
            "ser_estar",
            {
                "fr": "Un état passager s'exprime avec « estar ».",
                "en": 'Use "estar" for a temporary state.',
            },
            "Estou cansado.",
            'Completa: "Ela ____ (é / está) doente hoje."',
            "está",
        ),
        (
            r"\b(vou|vai|vamos|fui|foi)\s+em\s+([oa])\b",
            lambda m: f"{m.group(1)} " + ("ao" if m.group(2).lower() == "o" else "à"),
            "ir em o → ir ao",
            "preposicoes",
            {
                "fr": "« Ir » + « a » : vou ao cinema, vou à praia.",
                "en": '"Ir" + "a": vou ao cinema, vou à praia.',
            },
            "Vou ao cinema.",
            'Completa: "Vamos ____ (a + o) mercado."',
            "ao",
        ),
        (
            r"\b(em|de)\s+([oa])\s+(?!\w+[aei]r\b)(?=\w)",
            lambda m: ("n" if m.group(1).lower() == "em" else "d") + m.group(2) + " ",
            "em + o → no, de + o → do",
            "contracoes",
            {
                "fr": "Les prépositions se contractent : no, na, do, da.",
                "en": "Prepositions contract: no, na, do, da.",
            },
            "Estou no trabalho.",
            'Completa: "O livro está ____ (em + a) mesa."',
            "na",
        ),
        (
            r"\bmuito\s+(fome|sede|gente|coisa)\b",
            r"muita \1",
            "muito fome → muita fome",
            "genero",
            {
                "fr": "Devant un nom féminin, « muito » devient « muita ».",
                "en": 'Before a feminine noun, "muito" becomes "muita".',
            },
            "Tenho muita fome.",
            'Completa: "Há ____ (muito) gente aqui."',
            "muita",
        ),
        (
            *_PT_SUJ,
            "concordância sujeito-verbo",
            "presente",
            {
                "fr": "Le verbe s'accorde avec le sujet : nós somos, nós vamos, eles são.",
                "en": "The verb agrees with the subject: nós somos, nós vamos, eles são.",
            },
            "Nós vamos à praia.",
            'Completa: "Nós ____ (ser) amigos."',
            "somos",
        ),
        (
            r"\bmais\s+(bom|boa|mau|má)\b",
            lambda m: "melhor" if m.group(1).lower().startswith("b") else "pior",
            "mais bom → melhor",
            "comparativos",
            {"fr": "Bom → melhor, mau → pior.", "en": "Bom → melhor, mau → pior."},
            "Este livro é melhor.",
            'Completa: "A tua ideia é ____ (bom) do que a minha."',
            "melhor",
        ),
        (
            *_PT_EU,
            "ontem + presente → pretérito",
            "preterito",
            {
                "fr": "Avec « ontem », on utilise le pretérito perfeito.",
                "en": 'With "ontem", use the preterite.',
            },
            "Ontem fui à praia.",
            'Completa: "Ontem eu ____ (comer) peixe."',
            "comi",
        ),
    ],
    "ar": [
        (
            r"\b(أنا|نحن|هو|هي|أنت)(\s+(?:لا\s+)?)([أنيت])(ذهب|كتب|قرأ|حب|شرب|درس|لعب|عمل|سكن|تكلم|فهم|ريد|شاهد|سمع|عيش)\b",
            _ar_prefix,
            "تصريف الفعل المضارع مع الضمير",
            "المضارع",
            {
                "fr": "Au présent, le préfixe du verbe suit le pronom : أنا أذهب، نحن نذهب، هو يذهب، هي تذهب، أنت تذهب.",
                "en": "In the present, the verb prefix follows the pronoun: أنا أذهب، نحن نذهب، هو يذهب، هي تذهب، أنت تذهب.",
                "ar": "يتغير حرف المضارعة حسب الضمير: أنا أذهب، نحن نذهب، هو يذهب، هي تذهب، أنت تذهب.",
            },
            "هي تذهب إلى السوق.",
            "أكمل: «هي ____ (كتب) الرسالة.»",
            "تكتب",
        ),
        (
            r"\bهذا\s+(?!خليفة|حمزة|أسامة)(\w{2,}ة)\b",
            r"هذه \1",
            "هذا ← هذه",
            "المذكر والمؤنث",
            {
                "fr": "Un nom qui finit par « ة » est en général féminin : on dit « هذه ».",
                "en": 'A noun ending in "ة" is usually feminine: use "هذه".',
                "ar": "الاسم المنتهي بتاء مربوطة مؤنث غالبًا: نقول «هذه».",
            },
            "هذه سيارة جديدة.",
            "اختر: «____ (هذا / هذه) مدرسة.»",
            "هذه",
        ),
        (
            r"\bهذه\s+((?:ال)?(?:كتاب|قلم|بيت|باب|رجل|ولد|درس|مطعم|شارع))\b",
            r"هذا \1",
            "هذه ← هذا",
            "المذكر والمؤنث",
            {
                "fr": "Ce nom est masculin : on dit « هذا ».",
                "en": 'This noun is masculine: use "هذا".',
                "ar": "هذا الاسم مذكر: نقول «هذا».",
            },
            "هذا كتاب مفيد.",
            "اختر: «____ (هذا / هذه) بيت.»",
            "هذا",
        ),
    ],
}
_V = set(_FR_ELISION.split("|"))
_PRON = {"il", "ils", "elle", "elles", "on"}
_FR_OK_ELISION = (
    {("je", v) for v in _V}
    | {("ne", v) for v in _V | {"est", "es", "as", "a", "était"}}
    | {("que", v) for v in _PRON}
    | {(p, v) for p in ("me", "te", "se") for v in ("appelle", "appelles")}
)

for _lang, _rules in _FIRST.items():
    CORRECTION_RULES[_lang][:0] = _rules
for _lang, _rules in _MORE.items():
    CORRECTION_RULES[_lang] += _rules


# Answers to the mini exercises attached to the original ERROR_PATTERNS rules
LEGACY_MINI_ANSWERS = {
    "Complétez : « ____ (Malgré / Bien que) la pluie, nous marchons. »": "malgré",
    "Complétez : « Si tu ____ (venir), nous serions contents. »": "venais",
    'Completa: "Yo ____ (ser) de Madrid."': "soy",
    'Elige: "Mi hermano ____ (es / está) ingeniero."': "es",
    'Completa: "El libro ____ (estar) en la mesa."': "está",
    'Completa: "Io ____ (essere) italiano."': "sono",
    'Completa: "Eu ____ (ser) do Brasil."': "sou",
    "أكمل: «أنا ____ (كتب) الدرس.»": "أكتب",
    "أكمل: «نحن ____ (قرأ) الكتاب.»": "نقرأ",
}

MINI_EXERCISES = [
    {
        "type": "fill_blank",
        "concept": r[3],
        "question": r[6],
        "answer": r[7],
        "explanation": r[4]["fr"],
        "explanations": r[4],
        "example": r[5],
        "options": [],
        "hint": "",
    }
    for rules in CORRECTION_RULES.values()
    for r in rules
] + [
    {
        "type": "fill_blank",
        "concept": "general",
        "question": q,
        "answer": a,
        "explanation": "",
        "example": "",
        "options": [],
        "hint": "",
    }
    for q, a in LEGACY_MINI_ANSWERS.items()
]


# ---------------------------------------------------------------------------
# Grammar lessons. The first line of each explanation is the simplest version.
# (lang, key, level, regex, title, fr, en, examples, exercise question, answer)
# Regexes run on lower-cased, accent-stripped text.
# ---------------------------------------------------------------------------
_L = [
    (
        "en",
        "since_for",
        "A2",
        r"\bsince\b.*\bfor\b|\bfor\b.*\bsince\b",
        "Since vs For",
        "**For** + une durée, **since** + un point de départ.\nOn les utilise souvent avec le present perfect pour une action qui continue encore.",
        "**For** + a duration, **since** + a starting point.\nThey are often used with the present perfect for something that is still true.",
        [
            "I have lived here **for** five years.",
            "I have lived here **since** 2020.",
            "She has been ill **since** Monday.",
            "We waited **for** two hours.",
        ],
        'Complete: "I have known her ____ (since / for) ten years."',
        "for",
    ),
    (
        "en",
        "present_perfect",
        "B1",
        r"present perfect|\bpast simple\b.*perfect",
        "Present Perfect",
        "**have / has + participe passé** : un lien entre le passé et maintenant.\n- Moment précis et terminé (yesterday, in 2010) → **past simple**.\n- Expérience, résultat actuel ou action qui dure (ever, never, already, yet, since, for) → **present perfect**.",
        "**have / has + past participle**: a link between the past and now.\n- Finished, precise time (yesterday, in 2010) → **past simple**.\n- Experience, present result or continuing action (ever, never, already, yet, since, for) → **present perfect**.",
        [
            "I **have lost** my keys. (je ne les ai toujours pas)",
            "I **lost** my keys yesterday.",
            "**Have** you ever **been** to London?",
            "She **has** already **eaten**.",
        ],
        'Complete in the present perfect: "She ____ (see) this film twice."',
        "has seen",
    ),
    (
        "en",
        "past_simple",
        "A2",
        r"past simple|simple past|preterit(?! perf)",
        "Past Simple",
        "Action **terminée** à un moment précis du passé.\n- Réguliers : verbe + **-ed** (worked). Irréguliers : à mémoriser (go → went).\n- Négation / question : **didn't / did** + verbe de base.",
        "A **finished** action at a precise time in the past.\n- Regular: verb + **-ed** (worked). Irregular: to memorise (go → went).\n- Negative / question: **didn't / did** + base verb.",
        [
            "I **watched** a film last night.",
            "She **didn't call** me.",
            "**Did** you **see** him?",
            "They **bought** a house in 2019.",
        ],
        'Complete: "We ____ (buy) a new car last month."',
        "bought",
    ),
    (
        "en",
        "present_continuous",
        "A1",
        r"present (simple|continu|progress)|be \+ ?-?ing|present en ing",
        "Present Simple vs Present Continuous",
        "Habitude → **present simple** ; en ce moment → **be + -ing**.\nLes verbes d'état (know, like, want) ne prennent normalement pas -ing.",
        "Habit → **present simple**; happening now → **be + -ing**.\nState verbs (know, like, want) normally do not take -ing.",
        [
            "I **work** in a bank.",
            "I **am working** from home today.",
            "She usually **drinks** tea.",
            "Look! It **is raining**.",
        ],
        'Complete: "Be quiet! The baby ____ (sleep)."',
        "is sleeping",
    ),
    (
        "en",
        "future",
        "A2",
        r"\bwill\b.*going to|going to.*\bwill\b|futur.*(anglais|english)|(english|anglais).*futur|\bfutur(e)?\b",
        "Will vs Going to",
        "**will** = décision immédiate ou prédiction ; **be going to** = projet déjà prévu.\nLe present continuous s'utilise aussi pour un rendez-vous fixé.",
        "**will** = instant decision or prediction; **be going to** = existing plan.\nThe present continuous is also used for fixed arrangements.",
        [
            "The phone is ringing: I**'ll** answer it!",
            "We**'re going to** visit Rome in May.",
            "I think it **will** rain.",
            "She**'s meeting** her boss at 3.",
        ],
        'Choose: "I\'m cold. I ____ (will close / am going to close) the window."',
        "will close",
    ),
    (
        "en",
        "comparatives",
        "A2",
        r"comparat|superlat",
        "Comparatives & Superlatives",
        "Adjectif court : **-er / the -est** ; adjectif long : **more / the most**.\n- Irréguliers : good → better → the best ; bad → worse → the worst.\n- On compare avec **than**.",
        "Short adjective: **-er / the -est**; long adjective: **more / the most**.\n- Irregular: good → better → the best; bad → worse → the worst.\n- Compare with **than**.",
        [
            "He is **taller than** me.",
            "This film is **more interesting**.",
            "It's **the best** day of my life.",
            "She is **the most** talented.",
        ],
        'Complete: "Today is ____ (hot) than yesterday."',
        "hotter",
    ),
    (
        "en",
        "conditionals",
        "B1",
        r"condition|if clause|\bsi\b.*\bwould\b",
        "Conditionals (If…)",
        "On ne met jamais **will / would** juste après **if**.\n- Réel : **If + présent, will** + verbe.\n- Imaginaire : **If + past simple, would** + verbe.\n- Regret : **If + had + participe, would have** + participe.",
        "Never put **will / would** right after **if**.\n- Real: **If + present, will** + verb.\n- Imaginary: **If + past simple, would** + verb.\n- Regret: **If + had + participle, would have** + participle.",
        [
            "If it **rains**, I **will stay** home.",
            "If I **had** money, I **would travel**.",
            "If you **had called**, I **would have come**.",
            "If I **were** you, I **would accept**.",
        ],
        'Complete: "If I ____ (have) more time, I would read more."',
        "had",
    ),
    (
        "en",
        "modals",
        "A2",
        r"\bmodal|\bmust\b.*\b(have to|should)|\bcan\b.*\bcould\b",
        "Modal verbs",
        "Modal + **verbe de base**, sans « to » ni « -s ».\n- **can** : capacité ; **must / have to** : obligation ; **should** : conseil ; **may / might** : possibilité.\n- **mustn't** = interdit ; **don't have to** = pas obligatoire.",
        'Modal + **base verb**, with no "to" and no "-s".\n- **can**: ability; **must / have to**: obligation; **should**: advice; **may / might**: possibility.\n- **mustn\'t** = forbidden; **don\'t have to** = not necessary.',
        [
            "She **can** swim.",
            "You **should** rest.",
            "You **mustn't** smoke here.",
            "You **don't have to** come.",
        ],
        "Choose: \"It's a secret: you ____ (mustn't / don't have to) tell anyone.\"",
        "mustn't",
    ),
    (
        "en",
        "quantifiers",
        "A2",
        r"\bmuch\b.*\bmany\b|\bsome\b.*\bany\b|quantif",
        "Much / Many, Some / Any",
        "**many** + dénombrable, **much** + indénombrable ; **some** en affirmatif, **any** en négatif et question.\n« a lot of » marche avec les deux.",
        '**many** + countable, **much** + uncountable; **some** in affirmatives, **any** in negatives and questions.\n"a lot of" works with both.',
        [
            "How **many** books do you have?",
            "I don't have **much** time.",
            "There is **some** milk.",
            "Do you have **any** questions?",
        ],
        'Choose: "How ____ (much / many) water do you drink?"',
        "much",
    ),
    (
        "en",
        "prepositions",
        "A1",
        r"preposition|\bin\b.*\bon\b.*\bat\b",
        "In / On / At",
        "Du plus large au plus précis : **in** → **on** → **at**.\n- **in** : mois, année, ville ; **on** : jour, surface ; **at** : heure, point précis.",
        "From general to precise: **in** → **on** → **at**.\n- **in**: month, year, city; **on**: day, surface; **at**: time, exact point.",
        [
            "**in** July, **in** Paris",
            "**on** Monday, **on** the table",
            "**at** 8 o'clock, **at** the door",
            "I was born **in** 2001 **on** a Sunday.",
        ],
        'Complete: "The meeting is ____ (in / on / at) Friday."',
        "on",
    ),
    (
        "en",
        "articles",
        "A1",
        r"\barticles?\b|\ba\b.*\ban\b.*\bthe\b",
        "Articles a / an / the",
        "**a / an** = un élément non précisé, **the** = un élément connu.\n- **an** devant un son voyelle (an hour, an apple).\n- Pas d'article pour les généralités : *I love music*.",
        "**a / an** = something not specified, **the** = something already known.\n- **an** before a vowel sound (an hour, an apple).\n- No article for general statements: *I love music*.",
        [
            "I saw **a** dog. **The** dog was black.",
            "She is **an** engineer.",
            "Life is beautiful.",
            "**The** sun is hot.",
        ],
        'Complete: "He waited for ____ (a / an) hour."',
        "an",
    ),
    (
        "en",
        "phrasal_verbs",
        "B1",
        r"phrasal",
        "Phrasal verbs",
        "**Verbe + particule** = un nouveau sens à apprendre en bloc.\nAvec un pronom, il se place au milieu : *turn it off*.",
        "**Verb + particle** = a new meaning to learn as one unit.\nA pronoun goes in the middle: *turn it off*.",
        [
            "**give up** = abandonner / stop trying",
            "**look for** = chercher / search",
            "**find out** = découvrir / discover",
            "**put off** = reporter / postpone",
        ],
        "Complete: \"I'm looking ____ my keys. I can't find them.\"",
        "for",
    ),
    (
        "en",
        "passive",
        "B1",
        r"passi(f|ve|va|vo)",
        "Passive voice",
        "**be + participe passé** : on insiste sur l'action, pas sur son auteur.\nLe temps est porté par « be » ; l'auteur s'introduit avec **by**.",
        '**be + past participle**: the focus is on the action, not on who did it.\n"Be" carries the tense; the agent is introduced with **by**.',
        [
            "The house **was built** in 1900.",
            "English **is spoken** here.",
            "The report **will be sent** tomorrow.",
            "This song **was written by** Adele.",
        ],
        'Complete in the passive (past): "The letter ____ (write) by Tom."',
        "was written",
    ),
    (
        "fr",
        "passe_compose",
        "A2",
        r"passe compose|\bimparfait\b",
        "Passé composé vs Imparfait",
        "**Passé composé** = action terminée ; **imparfait** = décor, habitude, description.\n- Passé composé : avoir / être + participe passé. **Être** pour aller, venir, partir, arriver… et les verbes pronominaux.\n- Imparfait : radical de « nous » au présent + -ais, -ais, -ait, -ions, -iez, -aient.",
        '**Passé composé** = completed action; **imparfait** = background, habit, description.\n- Passé composé: avoir / être + past participle. Use **être** with aller, venir, partir, arriver… and reflexive verbs.\n- Imparfait: "nous" present stem + -ais, -ais, -ait, -ions, -iez, -aient.',
        [
            "Je **dormais** quand tu **as appelé**.",
            "Hier, elle **est allée** au marché.",
            "Quand j'**étais** petit, je **jouais** dehors.",
            "Nous nous **sommes levés** tôt.",
        ],
        "Complétez : « Il ____ (pleuvoir) quand nous sommes sortis. »",
        "pleuvait",
    ),
    (
        "fr",
        "passe_simple",
        "B2",
        r"passe simple",
        "Passé simple vs Imparfait",
        "Le **passé simple** raconte une action soudaine et terminée, surtout à l'écrit.\nL'**imparfait** décrit le décor ou une habitude. À l'oral, le passé composé remplace le passé simple.",
        "The **passé simple** tells a sudden, completed action, mostly in writing.\nThe **imparfait** describes the background or a habit. In speech, the passé composé replaces the passé simple.",
        [
            "Il **ouvrit** la porte.",
            "La nuit **tombait** quand il **arriva**.",
            "Elle **fut** surprise.",
            "Ils **partirent** à l'aube.",
        ],
        "Complétez au passé simple : « Soudain, elle ____ (entrer) dans la pièce. »",
        "entra",
    ),
    (
        "fr",
        "subjonctif",
        "B1",
        r"subjonctif|subjunctive.*(french|francais)",
        "Le subjonctif",
        "**que + subjonctif** après une volonté, une émotion, une nécessité ou un doute.\n- Formation : radical de « ils » au présent + -e, -es, -e, -ions, -iez, -ent.\n- Irréguliers : que je sois, que j'aie, que j'aille, que je fasse, que je puisse.\n- Pas de subjonctif après « je pense que » ni « j'espère que ».",
        '**que + subjunctive** after will, emotion, necessity or doubt.\n- Formation: "ils" present stem + -e, -es, -e, -ions, -iez, -ent.\n- Irregular: que je sois, que j\'aie, que j\'aille, que je fasse, que je puisse.\n- No subjunctive after "je pense que" or "j\'espère que".',
        [
            "Il faut que tu **viennes**.",
            "Je veux qu'il **soit** à l'heure.",
            "Bien qu'il **pleuve**, je sors.",
            "Je suis content que tu **ailles** mieux.",
        ],
        "Complétez : « Il faut que nous ____ (partir) maintenant. »",
        "partions",
    ),
    (
        "fr",
        "conditionnel",
        "B1",
        r"conditionnel|conditional",
        "Le conditionnel",
        "Jamais de conditionnel juste après **si**.\n- Si + présent → futur ; **si + imparfait → conditionnel présent**.\n- Formation : radical du futur + -ais, -ais, -ait, -ions, -iez, -aient. Sert aussi à la politesse.",
        "Never use the conditional right after **si**.\n- Si + present → future; **si + imparfait → present conditional**.\n- Formation: future stem + -ais, -ais, -ait, -ions, -iez, -aient. Also used for politeness.",
        [
            "Si j'**avais** le temps, je **voyagerais**.",
            "Je **voudrais** un café.",
            "S'il pleut, je resterai ici.",
            "**Pourriez**-vous m'aider ?",
        ],
        "Complétez : « Si j'étais riche, j'____ (acheter) une maison. »",
        "achèterais",
    ),
    (
        "fr",
        "pronoms",
        "B1",
        r"\bcod\b|\bcoi\b|pronoms?\b|\by\b.*\ben\b.*(pronom|difference)",
        "Les pronoms compléments",
        "**le, la, les** remplacent un COD ; **lui, leur** remplacent « à + personne ».\n- **y** = à + chose ou lieu ; **en** = de + chose ou quantité.\n- Le pronom se place avant le verbe.",
        '**le, la, les** replace a direct object; **lui, leur** replace "à + person".\n- **y** = à + thing or place; **en** = de + thing or quantity.\n- The pronoun goes before the verb.',
        [
            "Je vois Marie → je **la** vois.",
            "Je parle à Paul → je **lui** parle.",
            "Je vais à Paris → j'**y** vais.",
            "Je veux du pain → j'**en** veux.",
        ],
        "Complétez : « Tu téléphones à ta mère ? — Oui, je ____ téléphone. »",
        "lui",
    ),
    (
        "fr",
        "articles",
        "A1",
        r"partitif|\barticles?\b|\bdu\b.*\bde la\b",
        "Les articles",
        "**le/la/les** = précis ou général, **un/une/des** = non précisé, **du/de la/de l'** = une partie.\nÀ la forme négative, un/une/des/du deviennent **de** : *je n'ai pas de pain*.",
        "**le/la/les** = specific or general, **un/une/des** = unspecified, **du/de la/de l'** = some of.\nIn the negative, un/une/des/du become **de**: *je n'ai pas de pain*.",
        [
            "J'aime **le** chocolat.",
            "Je mange **du** pain.",
            "Il y a **un** chat.",
            "Je ne bois pas **de** café.",
        ],
        "Complétez : « Je ne mange pas ____ viande. »",
        "de",
    ),
    (
        "es",
        "ser_estar",
        "A1",
        r"\bser\b.*\bestar\b|\bestar\b.*\bser\b",
        "Ser vs Estar",
        "**ser** = ce que c'est ; **estar** = où c'est et comment ça va.\n- SER : identité, origine, profession, heure.\n- ESTAR : lieu, état, émotion, action en cours.",
        "**ser** = what something is; **estar** = where it is and how it is.\n- SER: identity, origin, profession, time.\n- ESTAR: location, state, emotion, ongoing action.",
        [
            "**Soy** estudiante.",
            "**Estoy** cansado.",
            "**Son** las tres.",
            "Madrid **está** en España.",
        ],
        'Completa: "Mi madre ____ (es / está) enferma hoy."',
        "está",
    ),
    (
        "es",
        "por_para",
        "A2",
        r"\bpor\b.*\bpara\b|\bpara\b.*\bpor\b",
        "Por vs Para",
        "**por** = cause ou moyen ; **para** = but ou destinataire.\n- POR : raison, durée, échange, passage.\n- PARA : objectif, destination, délai.",
        "**por** = cause or means; **para** = purpose or recipient.\n- POR: reason, duration, exchange, passing through.\n- PARA: goal, destination, deadline.",
        [
            "Gracias **por** tu ayuda.",
            "Este regalo es **para** ti.",
            "Paseo **por** el parque.",
            "Estudio **para** aprender.",
        ],
        'Completa: "Trabajo ____ (por / para) ganar dinero."',
        "para",
    ),
    (
        "es",
        "preterito",
        "A2",
        r"indefinido|imperfecto|preterito|passe.*(espagnol)|past.*spanish",
        "Pretérito indefinido vs imperfecto",
        "**Indefinido** = action terminée ; **imperfecto** = habitude ou description.\n- Indefinido avec ayer, la semana pasada ; imperfecto avec siempre, cuando era niño.",
        "**Indefinido** = completed action; **imperfecto** = habit or description.\n- Indefinido with ayer, la semana pasada; imperfecto with siempre, cuando era niño.",
        [
            "Ayer **comí** paella.",
            "De niño **jugaba** al fútbol.",
            "**Llovía** cuando **salí**.",
            "El año pasado **viajé** a Perú.",
        ],
        'Completa: "Ayer yo ____ (hablar) con Ana."',
        "hablé",
    ),
    (
        "es",
        "subjuntivo",
        "B1",
        r"subjuntivo|subjonctif.*espagnol|subjunctive",
        "El subjuntivo",
        "**que + subjuntivo** après un souhait, une émotion ou un doute.\n- -ar → -e (hable) ; -er / -ir → -a (coma, viva).\n- Irréguliers : sea, vaya, tenga, haga.",
        "**que + subjunctive** after a wish, an emotion or a doubt.\n- -ar → -e (hable); -er / -ir → -a (coma, viva).\n- Irregular: sea, vaya, tenga, haga.",
        [
            "Quiero que **vengas**.",
            "Ojalá **llueva**.",
            "Es importante que **estudies**.",
            "No creo que **sea** verdad.",
        ],
        'Completa: "Quiero que tú ____ (hablar) más despacio."',
        "hables",
    ),
    (
        "it",
        "passato_prossimo",
        "A2",
        r"passato prossimo|imperfetto|passe.*italien|past.*italian|ausiliar",
        "Passato prossimo vs Imperfetto",
        "**Passato prossimo** = action terminée ; **imperfetto** = habitude ou description.\n- avere / essere + participe. **Essere** pour les verbes de mouvement et pronominaux, avec accord.",
        "**Passato prossimo** = completed action; **imperfetto** = habit or description.\n- avere / essere + participle. Use **essere** with movement and reflexive verbs, with agreement.",
        [
            "Ieri **ho mangiato** la pizza.",
            "Maria **è andata** a Roma.",
            "Da bambino **giocavo** a calcio.",
            "**Pioveva** quando **sono uscito**.",
        ],
        'Completa: "Ieri noi ____ (mangiare) al ristorante."',
        "abbiamo mangiato",
    ),
    (
        "it",
        "articoli",
        "A1",
        r"articol|\barticles?\b",
        "Gli articoli",
        "Masculin : **il / lo / l'** (pluriel **i / gli**) ; féminin : **la / l'** (pluriel **le**).\n**lo / gli** devant s + consonne, z, gn, ps, y.",
        "Masculine: **il / lo / l'** (plural **i / gli**); feminine: **la / l'** (plural **le**).\nUse **lo / gli** before s + consonant, z, gn, ps, y.",
        [
            "**il** libro → **i** libri",
            "**lo** studente → **gli** studenti",
            "**la** casa → **le** case",
            "**l'**amico → **gli** amici",
        ],
        'Completa: "____ (Il / Lo) zaino è rosso."',
        "lo",
    ),
    (
        "pt",
        "ser_estar",
        "A1",
        r"\bser\b.*\bestar\b|\bestar\b.*\bser\b",
        "Ser vs Estar (português)",
        "**ser** = permanent ; **estar** = temporaire.\nPour une ville ou un bâtiment, on utilise souvent **ficar** ou **ser**.",
        "**ser** = permanent; **estar** = temporary.\nFor cities and buildings, **ficar** or **ser** is common.",
        [
            "Eu **sou** professor.",
            "Eu **estou** cansado.",
            "O hotel **fica** no centro.",
            "Hoje **está** frio.",
        ],
        'Completa: "Ela ____ (é / está) brasileira."',
        "é",
    ),
    (
        "pt",
        "preterito",
        "A2",
        r"preterito|imperfeito|perfeito",
        "Pretérito perfeito vs imperfeito",
        "**Perfeito** = action terminée ; **imperfeito** = habitude ou description.",
        "**Perfeito** = completed action; **imperfeito** = habit or description.",
        [
            "Ontem **comi** peixe.",
            "Quando era criança, **brincava** na rua.",
            "**Chovia** quando **saí**.",
            "Ela **falou** comigo.",
        ],
        'Completa: "Ontem eu ____ (falar) com a Ana."',
        "falei",
    ),
    (
        "ar",
        "jumla",
        "A1",
        r"الجملة الاسمية|الجملة الفعلية|المبتدأ|الخبر|phrase nominale|nominal sentence",
        "الجملة الاسمية والفعلية",
        "La phrase nominale commence par un **nom** (مبتدأ + خبر), la phrase verbale par un **verbe** (فعل + فاعل).\nLe présent du verbe « être » ne s'exprime pas en arabe.",
        'A nominal sentence starts with a **noun** (مبتدأ + خبر); a verbal one starts with a **verb** (فعل + فاعل).\nArabic does not express "to be" in the present.',
        [
            "الطالبُ مجتهدٌ.",
            "كتبَ الطالبُ الدرسَ.",
            "الجوُّ جميلٌ.",
            "ذهبَ الولدُ إلى المدرسة.",
        ],
        "ما نوع هذه الجملة (اسمية / فعلية): «البيتُ كبيرٌ»؟",
        "اسمية",
    ),
    (
        "ar",
        "idafa",
        "A2",
        r"الاضافة|الإضافة|المضاف|\bidafa\b|annexion",
        "الإضافة",
        "Deux noms côte à côte expriment la possession ; le premier ne prend ni **ال** ni tanwin.\nLe second (المضاف إليه) est toujours au cas **مجرور**.",
        "Two nouns side by side express possession; the first takes neither **ال** nor tanwin.\nThe second (المضاف إليه) is always **مجرور**.",
        ["كتابُ الطالبِ", "بابُ البيتِ", "مدينةُ الرباطِ", "سيارةُ المديرِ"],
        "اختر الصحيح (كتاب الولد / الكتاب الولد): ____ جديد.",
        "كتاب الولد",
    ),
]

_L += [
    (
        "en",
        "a_an",
        "A1",
        r"\ba\s*(?:et|and|or|ou|/|y|e|vs)\s*an\b",
        "A vs An",
        "**a** devant un son consonne, **an** devant un son voyelle.\nC'est le **son** qui compte, pas la lettre : *an hour* (h muet), *a university* (son « you »).",
        '**a** before a consonant sound, **an** before a vowel sound.\nThe **sound** matters, not the letter: *an hour* (silent h), *a university* ("you" sound).',
        [
            "**a** book, **a** car",
            "**an** apple, **an** egg",
            "**an** hour",
            "**a** university",
        ],
        'Complete: "I waited for ____ (a / an) hour."',
        "an",
    ),
    (
        "en",
        "make_do",
        "A2",
        r"\b(?:make|do)\b\s*(?:et|and|or|ou|/|y|e|vs)\s*\b(?:make|do)\b",
        "Make vs Do",
        "**make** = créer ou produire ; **do** = faire une activité ou une tâche.\nÀ mémoriser : make a mistake, make a decision / do homework, do sport.",
        "**make** = create or produce; **do** = carry out an activity or task.\nTo memorise: make a mistake, make a decision / do homework, do sport.",
        [
            "I **made** a cake.",
            "I **do** my homework every evening.",
            "Don't **make** a noise.",
            "She **does** sport on Sundays.",
        ],
        'Complete: "He ____ (makes / does) many mistakes."',
        "makes",
    ),
    (
        "en",
        "say_tell",
        "A2",
        r"\b(?:say|tell)\b\s*(?:et|and|or|ou|/|y|e|vs)\s*\b(?:say|tell)\b",
        "Say vs Tell",
        "**tell** + personne, **say** + ce qui est dit.\nOn dit *tell me*, mais *say something* ou *say to me*.",
        "**tell** + person, **say** + the words.\nUse *tell me*, but *say something* or *say to me*.",
        [
            "She **told** me the truth.",
            "He **said** that he was tired.",
            "**Tell** us a story.",
            "What did you **say**?",
        ],
        'Complete: "Can you ____ (say / tell) me the time?"',
        "tell",
    ),
    (
        "en",
        "adjectives_ed_ing",
        "A2",
        r"\b\w+(?:ed)\b\s*(?:et|and|or|ou|/|y|e|vs)\s*\b\w+ing\b|\b\w+ing\b\s*(?:et|and|or|ou|/|y|e|vs)\s*\b\w+ed\b|-ed\b.*-ing\b",
        "Adjectives in -ed / -ing",
        "**-ed** = ce que je ressens ; **-ing** = ce qui provoque ce sentiment.\nI am *bored* (je m'ennuie) / The film is *boring* (ennuyeux).",
        "**-ed** = how someone feels; **-ing** = what causes the feeling.\nI am *bored* / The film is *boring*.",
        [
            "I am **interested** in art.",
            "This book is **interesting**.",
            "She was **tired**.",
            "The trip was **tiring**.",
        ],
        'Complete: "The lesson was ____ (bored / boring)."',
        "boring",
    ),
]

LESSONS = [
    {
        "lang": l[0],
        "key": l[1],
        "level": l[2],
        "re": re.compile(l[3]),
        "title": l[4],
        "fr": l[5],
        "en": l[6],
        "examples": l[7],
        "exercise": {
            "type": "fill_blank",
            "concept": l[1],
            "level": l[2],
            "question": l[8],
            "options": [],
            "answer": l[9],
            "hint": l[4],
            "explanation": l[5].split("\n")[0].replace("**", ""),
            "explanations": {"fr": l[5].split("\n")[0], "en": l[6].split("\n")[0]},
            "example": l[7][0].replace("**", ""),
        },
    }
    for l in _L
]


# ---------------------------------------------------------------------------
# Conversation themes: regex over all 6 languages + one question per language
# ---------------------------------------------------------------------------
THEMES = {
    "food": (
        r"\b(eat|ate|food|pizza|cook|breakfast|lunch|dinner|restaurant|mang\w+|cuisin\w+|repas|plat|com(?:er|o|í|ida)|cocin\w+|paella|cibo|cucin\w+|pasta|cozinh\w+|comida|tajine|couscous)\b|طعام|أكل|مطعم|طبخ",
        {
            "en": "That sounds delicious! How is it prepared, and who usually cooks at your place?",
            "fr": "Ça a l'air délicieux ! Comment est-ce préparé, et qui cuisine d'habitude chez toi ?",
            "es": "¡Qué rico! ¿Cómo se prepara y quién cocina normalmente en tu casa?",
            "it": "Che buono! Come si prepara e chi cucina di solito a casa tua?",
            "pt": "Que delícia! Como se prepara e quem costuma cozinhar em tua casa?",
            "ar": "يبدو لذيذاً! كيف يُحضَّر، ومن يطبخ عادةً في بيتك؟",
        },
    ),
    "travel": (
        r"\b(travel\w*|trip|holidays?|vacation|beach|hotel|plane|voyag\w+|vacances|plage|viaj\w+|vacaciones|playa|viagg\w+|vacanz\w+|spiaggia|viag\w+|férias|praia)\b|سفر|سافر|عطلة|رحلة",
        {
            "en": "Nice! Who did you go with, or who would you like to go with, and what is the best place to visit there?",
            "fr": "Super ! Avec qui y es-tu allé(e) ou aimerais-tu y aller, et quel est le meilleur endroit à visiter ?",
            "es": "¡Genial! ¿Con quién fuiste o te gustaría ir, y cuál es el mejor lugar para visitar?",
            "it": "Bello! Con chi ci sei andato/a o vorresti andarci, e qual è il posto migliore da visitare?",
            "pt": "Que bom! Com quem foste ou gostarias de ir, e qual é o melhor lugar para visitar?",
            "ar": "رائع! مع من سافرت أو تود أن تسافر، وما أفضل مكان للزيارة هناك؟",
        },
    ),
    "work": (
        r"\b(work\w*|job|office|boss|colleagues?|travail\w*|boulot|bureau|collègues?|trabaj\w+|oficina|jefe|lavor\w+|ufficio|trabalh\w+|escritório|emprego)\b|عمل|وظيفة|مكتب",
        {
            "en": "Interesting! What do you like most about your job, and what is the hardest part?",
            "fr": "Intéressant ! Qu'est-ce que tu préfères dans ton travail, et qu'est-ce qui est le plus difficile ?",
            "es": "¡Interesante! ¿Qué es lo que más te gusta de tu trabajo y qué es lo más difícil?",
            "it": "Interessante! Cosa ti piace di più del tuo lavoro e cosa è più difficile?",
            "pt": "Interessante! O que mais gostas no teu trabalho e o que é mais difícil?",
            "ar": "مثير للاهتمام! ما أكثر شيء تحبه في عملك، وما أصعب شيء فيه؟",
        },
    ),
    "study": (
        r"\b(school|university|student|study\w*|learn\w*|exam|école|université|étudi\w+|apprend\w*|examen|escuela|universidad|estudi\w+|aprend\w+|scuola|università|studi\w+|impar\w+|escola|universidade|estud\w+)\b|مدرسة|جامعة|أدرس|دراسة|أتعلم",
        {
            "en": "Good for you! Which subject do you find the most useful, and why?",
            "fr": "Bravo ! Quelle matière trouves-tu la plus utile, et pourquoi ?",
            "es": "¡Muy bien! ¿Qué asignatura te parece más útil y por qué?",
            "it": "Bravo/a! Quale materia trovi più utile e perché?",
            "pt": "Muito bem! Que disciplina achas mais útil e porquê?",
            "ar": "أحسنت! ما المادة التي تجدها أكثر فائدة، ولماذا؟",
        },
    ),
    "family": (
        r"\b(family|mother|father|brother|sister|parents|children|friends?|famille|mère|père|frère|sœur|amis?|amies?|familia|madre|padre|hermano|hermana|amigos?|amigas?|famiglia|fratello|sorella|amic\w+|família|mãe|pai|irmão|irmã)\b|عائلة|أمي|أبي|أخي|أختي|صديق",
        {
            "en": "How nice! What do you usually do together, and what are they like?",
            "fr": "C'est chouette ! Que faites-vous d'habitude ensemble, et comment sont-ils ?",
            "es": "¡Qué bonito! ¿Qué suelen hacer juntos y cómo son?",
            "it": "Che bello! Cosa fate di solito insieme e come sono?",
            "pt": "Que bom! O que costumam fazer juntos e como são eles?",
            "ar": "جميل! ماذا تفعلون معاً عادةً، وكيف هي شخصياتهم؟",
        },
    ),
    "sport": (
        r"\b(sports?|football|soccer|tennis|basketball|gym|swim\w*|running|foot|nat(?:ation|er)|courir|fútbol|gimnasio|nadar|correr|calcio|palestra|nuoto|futebol|ginásio)\b|رياضة|كرة|سباحة",
        {
            "en": "Great! How often do you practise, and which team or athlete do you support?",
            "fr": "Super ! Tu t'entraînes combien de fois par semaine, et quelle équipe soutiens-tu ?",
            "es": "¡Genial! ¿Con qué frecuencia practicas y a qué equipo apoyas?",
            "it": "Ottimo! Quante volte ti alleni e per quale squadra tifi?",
            "pt": "Ótimo! Com que frequência treinas e que equipa apoias?",
            "ar": "رائع! كم مرة تتدرب في الأسبوع، وأي فريق تشجع؟",
        },
    ),
    "culture": (
        r"\b(music|songs?|films?|movies?|cinema|books?|series|read(?:ing)?|musique|chanson|cinéma|livres?|lire|música|cancion\w*|película|cine|libros?|leer|musica|canzon\w+|libri|leggere|filmes?|livros?|ler)\b|موسيقى|فيلم|كتاب|سينما",
        {
            "en": "Good taste! What is it about, and would you recommend it to a friend?",
            "fr": "Bon choix ! De quoi ça parle, et le recommanderais-tu à un ami ?",
            "es": "¡Buen gusto! ¿De qué trata y se lo recomendarías a un amigo?",
            "it": "Ottimi gusti! Di cosa parla e lo consiglieresti a un amico?",
            "pt": "Bom gosto! De que se trata e recomendarias a um amigo?",
            "ar": "ذوق جميل! عمَّ يتحدث، وهل تنصح به صديقاً؟",
        },
    ),
    "weather": (
        r"\b(weather|rain\w*|sunny|snow|temps|pluie|pleut|soleil|neige|tiempo|llueve|lluvia|nieve|tempo|piove|pioggia|neve|chuva|chove)\b|الطقس|الجو|مطر",
        {
            "en": "I see! What do you like doing in this kind of weather, and what is your favourite season?",
            "fr": "Je vois ! Qu'aimes-tu faire par ce temps, et quelle est ta saison préférée ?",
            "es": "¡Ya veo! ¿Qué te gusta hacer con este tiempo y cuál es tu estación favorita?",
            "it": "Capisco! Cosa ti piace fare con questo tempo e qual è la tua stagione preferita?",
            "pt": "Percebo! O que gostas de fazer com este tempo e qual é a tua estação preferida?",
            "ar": "فهمت! ماذا تحب أن تفعل في هذا الجو، وما فصلك المفضل؟",
        },
    ),
}

SOCIAL = [
    (
        "mood",
        r"\b(i'?m|i am|i feel|je suis|je me sens|j'suis|estoy|sono|mi sento|estou|me siento)\s+(?:so |very |really |a bit |très |un peu |muy |molto |muito )?"
        r"(bored|sad|tired|stressed|exhausted|triste|fatiguée?|stressée?|épuisée?|cansad[oa]|aburrid[oa]|estresad[oa]|stanc[oa]|annoiat[oa]|stressat[oa]|entediad[oa])\b[\s.!]*$|^أنا (متعب|حزين)",
        {
            "en": "I'm sorry to hear that. What happened? You can tell me in two or three simple sentences, for example: \"I'm … because …\".",
            "fr": "Je suis désolé de l'apprendre. Que s'est-il passé ? Raconte-moi en deux ou trois phrases simples, par exemple : « Je suis … parce que … ».",
            "es": "Lo siento. ¿Qué ha pasado? Cuéntame en dos o tres frases sencillas, por ejemplo: «Estoy … porque …».",
            "it": "Mi dispiace. Che cosa è successo? Raccontami in due o tre frasi semplici, per esempio: «Sono … perché …».",
            "pt": "Lamento. O que aconteceu? Conta-me em duas ou três frases simples, por exemplo: «Estou … porque …».",
            "ar": "يؤسفني ذلك. ماذا حدث؟ احكِ لي في جملتين أو ثلاث، مثلًا: «أنا … لأن …».",
        },
    ),
    (
        "name",
        r"\b(my name is|i'm called|je m'appelle|me llamo|mi nombre es|mi chiamo|me chamo|chamo-me|meu nome é)\s+\w+|^(ciao|hola|hello|hi|bonjour|olá)?\W*(i'm|i am|je suis|soy|sono|sou)\s+(?-i:[A-ZÀ-Ý])\w+\W*$|اسمي",
        {
            "en": "Nice to meet you! I'm your LinguaAI teacher. Where are you from, and why are you learning English?",
            "fr": "Enchanté ! Je suis ton professeur LinguaAI. D'où viens-tu, et pourquoi apprends-tu le français ?",
            "es": "¡Encantado! Soy tu profesor de LinguaAI. ¿De dónde eres y por qué aprendes español?",
            "it": "Piacere! Sono il tuo insegnante LinguaAI. Di dove sei e perché impari l'italiano?",
            "pt": "Muito prazer! Sou o teu professor LinguaAI. De onde és e porque aprendes português?",
            "ar": "تشرفت بمعرفتك! أنا معلمك في LinguaAI. من أين أنت، ولماذا تتعلم العربية؟",
        },
    ),
    (
        "who",
        r"\b(what('s| is) your name|who are you|(qui es-tu|qui êtes-vous)|comment (tu t'appelles|t'appelles-tu)|c[oó]mo te llamas|quién eres|come ti chiami|chi sei|como te chamas|quem és)\b|ما اسمك|من أنت",
        {
            "en": "I'm your LinguaAI teacher! I can talk with you, correct your sentences, explain grammar and give you exercises. And you, what's your name?",
            "fr": "Je suis ton professeur LinguaAI ! Je peux discuter avec toi, corriger tes phrases, expliquer la grammaire et te donner des exercices. Et toi, comment t'appelles-tu ?",
            "es": "¡Soy tu profesor de LinguaAI! Puedo conversar contigo, corregir tus frases, explicar gramática y darte ejercicios. ¿Y tú, cómo te llamas?",
            "it": "Sono il tuo insegnante LinguaAI! Posso parlare con te, correggere le tue frasi, spiegare la grammatica e darti esercizi. E tu, come ti chiami?",
            "pt": "Sou o teu professor LinguaAI! Posso conversar contigo, corrigir as tuas frases, explicar gramática e dar-te exercícios. E tu, como te chamas?",
            "ar": "أنا معلمك في LinguaAI! يمكنني التحدث معك وتصحيح جملك وشرح القواعد وإعطاؤك تمارين. وأنت، ما اسمك؟",
        },
    ),
    (
        "how",
        r"^(?:\W|hello|hi|hey|bonjour|salut|hola|ciao|olá|ola|مرحبا)*(how are you( today| doing)?|how('s| is) it going|(comment )?(ça|ca) va|comment (vas-tu|allez-vous|tu vas)|c[oó]mo est[aá]s|qu[eé] tal|come (stai|va)|como (est[aá]s|vai)|tudo bem|كيف حالك|كيف الحال)( bien)?\W*$",
        {
            "en": "I'm very well, thank you! And you, how are you feeling today, and why?",
            "fr": "Je vais très bien, merci ! Et toi, comment te sens-tu aujourd'hui, et pourquoi ?",
            "es": "¡Estoy muy bien, gracias! ¿Y tú, cómo te sientes hoy y por qué?",
            "it": "Sto molto bene, grazie! E tu, come ti senti oggi e perché?",
            "pt": "Estou muito bem, obrigado! E tu, como te sentes hoje e porquê?",
            "ar": "أنا بخير، شكراً لك! وأنت، كيف تشعر اليوم ولماذا؟",
        },
    ),
    (
        "hello",
        r"^\W*(hello|hi|hey|good (morning|afternoon|evening)|bonjour|salut|bonsoir|coucou|hola|buen[oa]s (d[ií]as|tardes|noches)|ciao|buongiorno|buonasera|ol[aá]|bom dia|boa (tarde|noite)|salam|السلام عليكم|مرحبا|أهلا|اهلا)( (teacher|prof|professeur|there|everyone))?\W*$",
        {
            "en": "Hello! Nice to see you. What would you like to talk about today: your day, food, travel or something else?",
            "fr": "Bonjour ! Content de te voir. De quoi veux-tu parler aujourd'hui : ta journée, la cuisine, les voyages ou autre chose ?",
            "es": "¡Hola! Me alegro de verte. ¿De qué quieres hablar hoy: de tu día, la comida, los viajes u otra cosa?",
            "it": "Ciao! Che piacere vederti. Di cosa vuoi parlare oggi: della tua giornata, del cibo, dei viaggi o di altro?",
            "pt": "Olá! Que bom ver-te. De que queres falar hoje: do teu dia, de comida, de viagens ou de outra coisa?",
            "ar": "أهلاً بك! عمَّ تريد أن نتحدث اليوم: يومك، الطعام، السفر أم موضوع آخر؟",
        },
    ),
    (
        "thanks",
        r"^\W*(thanks?( you)?|thx|merci|gracias|muchas gracias|grazie( mille)?|obrigad[oa]|شكرا|شكراً)( (a lot|so much|very much|beaucoup|bien))?\W*$",
        {
            "en": "You're welcome! Shall we continue? Tell me one thing you did today.",
            "fr": "Avec plaisir ! On continue ? Raconte-moi une chose que tu as faite aujourd'hui.",
            "es": "¡De nada! ¿Seguimos? Cuéntame una cosa que hiciste hoy.",
            "it": "Prego! Continuiamo? Raccontami una cosa che hai fatto oggi.",
            "pt": "De nada! Continuamos? Conta-me uma coisa que fizeste hoje.",
            "ar": "على الرحب والسعة! هل نواصل؟ أخبرني بشيء واحد فعلته اليوم.",
        },
    ),
    (
        "bye",
        r"^\W*(bye|goodbye|see you( later| soon)?|au revoir|à (bientôt|demain|plus)|adi[oó]s|hasta (luego|mañana)|arrivederci|tchau|até logo|مع السلامة|إلى اللقاء)\W*$",
        {
            "en": "Goodbye! You did well today. See you soon!",
            "fr": "Au revoir ! Tu as bien travaillé aujourd'hui. À bientôt !",
            "es": "¡Adiós! Hoy has trabajado muy bien. ¡Hasta pronto!",
            "it": "Arrivederci! Oggi hai lavorato bene. A presto!",
            "pt": "Adeus! Hoje trabalhaste muito bem. Até breve!",
            "ar": "مع السلامة! أحسنت العمل اليوم. إلى اللقاء!",
        },
    ),
]

ROLEPLAY_NEXT = {
    "en": [
        "Of course. Could you give me a few more details, please?",
        "I understand. Is there anything else I can help you with?",
        "Perfect, everything is arranged. Do you have a last question before we finish?",
    ],
    "fr": [
        "Bien sûr. Pourriez-vous me donner un peu plus de détails ?",
        "Je comprends. Puis-je vous aider pour autre chose ?",
        "Parfait, tout est réglé. Avez-vous une dernière question avant de terminer ?",
    ],
    "es": [
        "Por supuesto. ¿Podría darme más detalles, por favor?",
        "Entiendo. ¿Puedo ayudarle en algo más?",
        "Perfecto, todo está listo. ¿Tiene una última pregunta antes de terminar?",
    ],
    "it": [
        "Certo. Potrebbe darmi qualche dettaglio in più?",
        "Capisco. Posso aiutarla in altro?",
        "Perfetto, è tutto a posto. Ha un'ultima domanda prima di finire?",
    ],
    "pt": [
        "Claro. Poderia dar-me mais detalhes, por favor?",
        "Compreendo. Posso ajudar em mais alguma coisa?",
        "Perfeito, está tudo tratado. Tem uma última pergunta antes de terminarmos?",
    ],
    "ar": [
        "بالطبع. هل يمكنك إعطائي مزيداً من التفاصيل من فضلك؟",
        "أفهم ذلك. هل يمكنني مساعدتك في شيء آخر؟",
        "ممتاز، كل شيء جاهز. هل لديك سؤال أخير قبل أن ننتهي؟",
    ],
}

# Vocabulary rows: (fr, en, es, it, pt, ar)
VOCAB_ORDER = ("fr", "en", "es", "it", "pt", "ar")
VOCAB = {
    "food": [
        ("le pain", "bread", "el pan", "il pane", "o pão", "الخبز"),
        ("l'eau", "water", "el agua", "l'acqua", "a água", "الماء"),
        ("la viande", "meat", "la carne", "la carne", "a carne", "اللحم"),
        (
            "les légumes",
            "vegetables",
            "las verduras",
            "le verdure",
            "os legumes",
            "الخضروات",
        ),
        ("l'addition", "the bill", "la cuenta", "il conto", "a conta", "الحساب"),
        ("sucré", "sweet", "dulce", "dolce", "doce", "حلو"),
    ],
    "travel": [
        ("le billet", "ticket", "el billete", "il biglietto", "o bilhete", "التذكرة"),
        ("la valise", "suitcase", "la maleta", "la valigia", "a mala", "الحقيبة"),
        (
            "la gare",
            "train station",
            "la estación",
            "la stazione",
            "a estação",
            "المحطة",
        ),
        ("l'avion", "plane", "el avión", "l'aereo", "o avião", "الطائرة"),
        ("la plage", "beach", "la playa", "la spiaggia", "a praia", "الشاطئ"),
        ("réserver", "to book", "reservar", "prenotare", "reservar", "حجز"),
    ],
    "work": [
        ("le travail", "work", "el trabajo", "il lavoro", "o trabalho", "العمل"),
        ("la réunion", "meeting", "la reunión", "la riunione", "a reunião", "الاجتماع"),
        (
            "le collègue",
            "colleague",
            "el compañero",
            "il collega",
            "o colega",
            "الزميل",
        ),
        ("le salaire", "salary", "el sueldo", "lo stipendio", "o salário", "الراتب"),
        ("l'entreprise", "company", "la empresa", "l'azienda", "a empresa", "الشركة"),
        ("embaucher", "to hire", "contratar", "assumere", "contratar", "وظّف"),
    ],
    "family": [
        ("la mère", "mother", "la madre", "la madre", "a mãe", "الأم"),
        ("le père", "father", "el padre", "il padre", "o pai", "الأب"),
        ("le frère", "brother", "el hermano", "il fratello", "o irmão", "الأخ"),
        ("la sœur", "sister", "la hermana", "la sorella", "a irmã", "الأخت"),
        ("le fils", "son", "el hijo", "il figlio", "o filho", "الابن"),
        ("la fille", "daughter", "la hija", "la figlia", "a filha", "الابنة"),
    ],
    "study": [
        ("le livre", "book", "el libro", "il libro", "o livro", "الكتاب"),
        ("le stylo", "pen", "el bolígrafo", "la penna", "a caneta", "القلم"),
        ("l'examen", "exam", "el examen", "l'esame", "o exame", "الامتحان"),
        (
            "le professeur",
            "teacher",
            "el profesor",
            "il professore",
            "o professor",
            "الأستاذ",
        ),
        ("apprendre", "to learn", "aprender", "imparare", "aprender", "تعلّم"),
        ("réussir", "to pass / succeed", "aprobar", "superare", "passar", "نجح"),
    ],
}

# Interface phrases, by explanation language
# Advice on how to learn (regex on lower-cased, accent-stripped text)
ADVICE = [
    (
        r"prononciation|pronunciation|pronunciacion|pronuncia|mon accent|my accent|نطق",
        {
            "fr": "Pour la prononciation :\n1. Écoute une phrase courte, puis répète-la aussitôt en imitant le rythme.\n2. Enregistre-toi et compare avec l'original.\n3. Travaille un seul son difficile par semaine.\n\n🎯 Commence maintenant : écris une phrase de 6 mots, puis lis-la trois fois à voix haute.",
            "en": "For pronunciation:\n1. Listen to a short sentence, then repeat it at once, copying the rhythm.\n2. Record yourself and compare with the original.\n3. Work on one difficult sound per week.\n\n🎯 Start now: write a 6-word sentence and read it aloud three times.",
        },
    ),
    (
        r"(memoris|retenir|remember|memori[sz]e|apprendre)\w*.*(mots?|vocabulaire|words?|vocabulary)|memorizar|حفظ الكلمات",
        {
            "fr": "Pour retenir le vocabulaire :\n1. Apprends 5 à 10 mots par jour, pas 50.\n2. Mets chaque mot dans une phrase sur **ta** vie.\n3. Révise après 1 jour, 3 jours, puis 1 semaine.\n\n🎯 Écris « vocabulaire voyage » (ou famille, travail, études, nourriture) pour commencer une liste.",
            "en": 'To remember vocabulary:\n1. Learn 5 to 10 words a day, not 50.\n2. Put each word in a sentence about **your** life.\n3. Review after 1 day, 3 days, then 1 week.\n\n🎯 Write "vocabulary travel" (or family, work, study, food) to start a list.',
        },
    ),
    (
        r"(ecoute|comprehension orale|listening|comprendre.*(natifs|films?)|understand.*(natives?|movies?|films?))",
        {
            "fr": "Pour mieux comprendre à l'oral :\n1. Choisis un audio court (1 à 2 minutes) de ton niveau.\n2. Écoute une fois sans texte, une fois avec, puis encore une fois sans.\n3. Note 3 expressions et réutilise-les ici avec moi.",
            "en": "To understand spoken language better:\n1. Pick a short audio (1–2 minutes) at your level.\n2. Listen once without the text, once with it, then once more without.\n3. Note 3 expressions and use them here with me.",
        },
    ),
    (
        r"(ameliorer|progresser|apprendre (plus vite|rapidement|l'|le )|improve|get better|learn .*(fast|quick|better)|mejorar|migliorare|melhorar|parler couramment|fluent)|أتحسن|تحسين",
        {
            "fr": "Pour progresser vite, 15 minutes par jour suffisent :\n1. **5 min** : écris-moi 3 phrases sur ta journée, je les corrige.\n2. **5 min** : un exercice sur la faute que tu fais le plus.\n3. **5 min** : 5 mots nouveaux, chacun dans une phrase.\n\n🎯 Commençons : qu'as-tu fait hier ? Réponds en 3 phrases.",
            "en": "To improve fast, 15 minutes a day is enough:\n1. **5 min**: write me 3 sentences about your day and I'll correct them.\n2. **5 min**: one exercise on your most frequent mistake.\n3. **5 min**: 5 new words, each in a sentence.\n\n🎯 Let's start: what did you do yesterday? Answer in 3 sentences.",
        },
    ),
    (
        r"(aide|help|ayuda|aiuta|ajuda)\w*\b.*(devoirs?|homework|deberes|tarea|compiti|exam|examen|esame)|ساعدني",
        {
            "fr": "Avec plaisir ! Envoie-moi la consigne ou ton texte. Je peux :\n- corriger tes phrases (« Corrige : … ») ;\n- expliquer une règle (« Explique … ») ;\n- te préparer des exercices.\n\nQuel est le sujet ?",
            "en": 'With pleasure! Send me the instructions or your text. I can:\n- correct your sentences ("Correct: …");\n- explain a rule ("Explain …");\n- prepare exercises for you.\n\nWhat is it about?',
        },
    ),
]
ADVICE = [(re.compile(p), t) for p, t in ADVICE]
NO_IDEA = {
    "fr": "Pas de souci, je t'aide ! Choisis une piste :\n- complète : « Today I… » / « Aujourd'hui, je… » dans la langue que tu apprends ;\n- écris « exercice » pour t'entraîner ;\n- écris « vocabulaire voyage » pour apprendre des mots.",
    "en": 'No problem, I\'ll help! Pick one:\n- finish this in the language you\'re learning: "Today I…";\n- write "exercise" to practise;\n- write "vocabulary travel" to learn words.',
}
DONT_KNOW = re.compile(
    r"^\W*(je (ne )?sais pas|j'?en sais rien|aucune idee|la reponse|donne(-moi)? la reponse|i (don'?t|do not) know|no idea|idk|(tell me )?the answer|"
    r"no (lo )?se|non (lo )?so|nao sei)\W*$|^\W*(لا أعرف|لا أدري)\W*$"
)

UI = {
    "examples": {
        "fr": "Exemples",
        "en": "Examples",
        "es": "Ejemplos",
        "it": "Esempi",
        "pt": "Exemplos",
        "ar": "أمثلة",
    },
    "simple": {
        "fr": "En plus simple",
        "en": "In simpler words",
        "es": "Más simple",
        "it": "Più semplicemente",
        "pt": "De forma mais simples",
        "ar": "بشكل أبسط",
    },
    "try": {
        "fr": "À toi",
        "en": "Your turn",
        "es": "Tu turno",
        "it": "Tocca a te",
        "pt": "A tua vez",
        "ar": "دورك",
    },
    "correct": {
        "fr": "Correct, bravo !",
        "en": "Correct, well done!",
        "es": "¡Correcto, muy bien!",
        "it": "Corretto, bravo/a!",
        "pt": "Correto, muito bem!",
        "ar": "إجابة صحيحة، أحسنت!",
    },
    "wrong": {
        "fr": "Pas tout à fait. La bonne réponse est",
        "en": "Not quite. The right answer is",
        "es": "No exactamente. La respuesta correcta es",
        "it": "Non proprio. La risposta corretta è",
        "pt": "Não exatamente. A resposta correta é",
        "ar": "ليس تماماً. الإجابة الصحيحة هي",
    },
    "next": {
        "fr": "Veux-tu un autre exercice ?",
        "en": "Would you like another exercise?",
        "es": "¿Quieres otro ejercicio?",
        "it": "Vuoi un altro esercizio?",
        "pt": "Queres outro exercício?",
        "ar": "هل تريد تمريناً آخر؟",
    },
    "which": {
        "fr": "Sur quel point ? Par exemple : « explique le present perfect », « différence entre since et for ».",
        "en": 'About which point? For example: "explain the present perfect", "difference between since and for".',
        "es": "¿Sobre qué punto? Por ejemplo: «explica ser y estar».",
        "it": "Su quale punto? Per esempio: «spiega il passato prossimo».",
        "pt": "Sobre que ponto? Por exemplo: «explica ser e estar».",
        "ar": "حول أي نقطة؟ مثلاً: «اشرح الجملة الاسمية».",
    },
    "no_error": {
        "fr": "Je n'ai repéré aucune erreur courante dans cette phrase. Je fonctionne en mode hors ligne : une faute plus rare peut m'échapper.",
        "en": "I found no common mistake in this sentence. I am in offline mode, so a rarer mistake may escape me.",
        "es": "No he encontrado errores comunes en esta frase. Estoy en modo sin conexión: un error menos frecuente puede escaparse.",
        "it": "Non ho trovato errori comuni in questa frase. Sono in modalità offline: un errore più raro può sfuggirmi.",
        "pt": "Não encontrei erros comuns nesta frase. Estou em modo offline: um erro mais raro pode escapar-me.",
        "ar": "لم أجد خطأً شائعاً في هذه الجملة. أعمل الآن دون اتصال، وقد يفوتني خطأ أقل شيوعاً.",
    },
    "offline": {
        "fr": "Je ne peux pas répondre avec certitude à cette question en mode hors ligne. Je peux par contre t'aider avec : une règle de grammaire, une conjugaison, une traduction, une correction ou un exercice.",
        "en": "I can't answer that question reliably in offline mode. I can help with a grammar rule, a conjugation, a translation, a correction or an exercise.",
        "es": "No puedo responder con certeza a esa pregunta sin conexión. Puedo ayudarte con gramática, conjugación, traducción, corrección o ejercicios.",
        "it": "Non posso rispondere con certezza a questa domanda offline. Posso aiutarti con grammatica, coniugazione, traduzione, correzione o esercizi.",
        "pt": "Não posso responder com certeza a essa pergunta offline. Posso ajudar com gramática, conjugação, tradução, correção ou exercícios.",
        "ar": "لا أستطيع الإجابة عن هذا السؤال بشكل مؤكد دون اتصال. يمكنني مساعدتك في قاعدة نحوية أو تصريف أو ترجمة أو تصحيح أو تمرين.",
    },
    "say_it": {
        "fr": "Tu peux le dire ainsi",
        "en": "You can say it like this",
        "es": "Puedes decirlo así",
        "it": "Puoi dirlo così",
        "pt": "Podes dizê-lo assim",
        "ar": "يمكنك قولها هكذا",
    },
    "vocab": {
        "fr": "Vocabulaire",
        "en": "Vocabulary",
        "es": "Vocabulario",
        "it": "Vocabolario",
        "pt": "Vocabulário",
        "ar": "مفردات",
    },
    "use_word": {
        "fr": "Écris une phrase avec un de ces mots et je la corrige.",
        "en": "Write a sentence with one of these words and I will correct it.",
        "es": "Escribe una frase con una de estas palabras y la corrijo.",
        "it": "Scrivi una frase con una di queste parole e la correggo.",
        "pt": "Escreve uma frase com uma destas palavras e eu corrijo.",
        "ar": "اكتب جملة بإحدى هذه الكلمات وسأصححها.",
    },
}


def ui(key: str, lang: str) -> str:
    return UI[key].get(lang) or UI[key]["fr"]


def pick_expl(table, lang: str) -> str:
    """Explanation in the requested language, falling back to French then English."""
    if isinstance(table, str):
        return table
    return table.get(lang) or table.get("fr") or table.get("en") or ""

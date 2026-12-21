/* ============================================================
   LinguaAI — Data Layer (data.js)
   All curriculum content, vocabulary, quiz questions, etc.
   ============================================================ */

window.LinguaData = {

  /* ---- Languages ----------------------------------------- */
  languages: [
    { id: 'en', names: {fr:'Anglais',   en:'English',    es:'Inglés'},    nativeName: 'English',    flag: '🇬🇧', color: '#1B365D',          levels: ['A1','A2','B1','B2'] },
    { id: 'es', names: {fr:'Espagnol',  en:'Spanish',    es:'Español'},   nativeName: 'Español',    flag: '🇪🇸', color: '#e74c3c',           levels: ['A1','A2','B1'] },
    { id: 'fr', names: {fr:'Français',  en:'French',     es:'Francés'},   nativeName: 'Français',   flag: '🇫🇷', color: '#E8967B',          levels: ['A1','A2'] },
    { id: 'de', names: {fr:'Allemand',  en:'German',     es:'Alemán'},    nativeName: 'Deutsch',    flag: '🇩🇪', color: 'hsl(78,20%,32%)',  levels: ['A1','A2'] },
    { id: 'it', names: {fr:'Italien',   en:'Italian',    es:'Italiano'},  nativeName: 'Italiano',   flag: '🇮🇹', color: '#16a34a',           levels: ['A1','A2'] },
    { id: 'pt', names: {fr:'Portugais', en:'Portuguese', es:'Portugués'}, nativeName: 'Português',  flag: '🇵🇹', color: '#dc2626',           levels: ['A1'] },
    { id: 'ja', names: {fr:'Japonais',  en:'Japanese',   es:'Japonés'},  nativeName: '日本語',      flag: '🇯🇵', color: '#db2777',           levels: ['A1'] },
    { id: 'ar', names: {fr:'Arabe',     en:'Arabic',     es:'Árabe'},     nativeName: 'العربية',    flag: '🇸🇦', color: '#d97706',           levels: ['A1'] },
    { id: 'zh', names: {fr:'Mandarin',  en:'Mandarin',   es:'Mandarín'}, nativeName: '中文',        flag: '🇨🇳', color: '#dc2626',           levels: ['A1'] }
  ],

  /* ---- Curriculum ---------------------------------------- */
  curriculum: {
    en: [
      /* ===== A1 ===== */
      {
        id:'en_a1_g1', title:'The Verb "To Be"', level:'A1', module:'grammar',
        duration:15, xpReward:50, icon:'📖',
        theory:`<h3>Introduction to "To Be"</h3>
<p>The verb <strong>to be</strong> is the most important verb in English. It is used to describe identity, states, and conditions. Here are its present tense forms:</p>
<table><tr><th>Pronoun</th><th>Form</th><th>Example</th></tr>
<tr><td>I</td><td><strong>am</strong></td><td>I <em>am</em> a student.</td></tr>
<tr><td>You</td><td><strong>are</strong></td><td>You <em>are</em> happy.</td></tr>
<tr><td>He/She/It</td><td><strong>is</strong></td><td>She <em>is</em> a doctor.</td></tr>
<tr><td>We</td><td><strong>are</strong></td><td>We <em>are</em> friends.</td></tr>
<tr><td>They</td><td><strong>are</strong></td><td>They <em>are</em> at home.</td></tr></table>
<h3>Negatives</h3>
<p>To make a negative sentence, add <strong>not</strong> after the verb: <em>I am not tired. / She is not here.</em></p>
<h3>Questions</h3>
<p>To form a question, place the verb <strong>before</strong> the subject: <em>Are you a teacher? / Is he French?</em></p>
<h3>Common Mistakes</h3>
<ul><li>❌ He are a student → ✅ He <strong>is</strong> a student</li><li>❌ I is happy → ✅ I <strong>am</strong> happy</li></ul>`,
        examples:[
          {source:'I am a student.',translation:'Je suis étudiant(e).',pronunciation:'aɪ æm ə ˈstjuːdənt'},
          {source:'She is a doctor.',translation:'Elle est médecin.',pronunciation:'ʃiː ɪz ə ˈdɒktər'},
          {source:'We are happy.',translation:'Nous sommes heureux.',pronunciation:'wiː ɑː ˈhæpi'},
          {source:'They are at home.',translation:'Ils sont à la maison.',pronunciation:'ðeɪ ɑː æt hoʊm'},
          {source:'Is he French?',translation:'Est-il français ?',pronunciation:'ɪz hiː frentʃ'},
          {source:'I am not tired.',translation:'Je ne suis pas fatigué.',pronunciation:'aɪ æm nɒt ˈtaɪərd'},
          {source:'Are you a teacher?',translation:'Êtes-vous professeur ?',pronunciation:'ɑː juː ə ˈtiːtʃər'},
          {source:'It is cold today.',translation:"Il fait froid aujourd'hui.",pronunciation:'ɪt ɪz koʊld təˈdeɪ'}
        ],
        exercises:[
          {type:'fill-blank',question:'She ___ a nurse.',answer:'is',explanation:'Third person singular (she/he/it) uses "is".'},
          {type:'choose',question:'Which is correct? "We ___ students."',options:['am','is','are','be'],answer:'are',explanation:'"We" is plural, so we use "are".'},
          {type:'translate',question:'Translate: "They are my friends."',answer:'Ils sont mes amis.',explanation:'Use "are" for "they" (plural).'}
        ]
      },
      {
        id:'en_a1_g2', title:'Articles: a, an, the', level:'A1', module:'grammar',
        duration:12, xpReward:45, icon:'📝',
        theory:`<h3>Indefinite Articles: a / an</h3>
<p>Use <strong>a</strong> before words starting with a consonant sound: <em>a cat, a book, a university</em></p>
<p>Use <strong>an</strong> before words starting with a vowel sound: <em>an apple, an hour, an umbrella</em></p>
<h3>Definite Article: the</h3>
<p>Use <strong>the</strong> when referring to something specific or already mentioned:</p>
<ul><li><em>I saw a dog. <strong>The</strong> dog was friendly.</em></li><li><em>Close <strong>the</strong> door, please.</em></li></ul>
<h3>When NOT to use an article</h3>
<ul><li>Proper nouns: <em>I live in France.</em></li><li>Abstract nouns in general: <em>Love is beautiful.</em></li><li>Plural general nouns: <em>Dogs are loyal.</em></li></ul>`,
        examples:[
          {source:'I have a cat.',translation:"J'ai un chat.",pronunciation:'aɪ hæv ə kæt'},
          {source:'She is an engineer.',translation:'Elle est ingénieure.',pronunciation:'ʃiː ɪz æn ˌendʒɪˈnɪər'},
          {source:'Close the window.',translation:'Fermez la fenêtre.',pronunciation:'kloʊz ðə ˈwɪndoʊ'},
          {source:'I need an umbrella.',translation:"J'ai besoin d'un parapluie.",pronunciation:'aɪ niːd æn ʌmˈbrelə'},
          {source:'The sun is bright.',translation:'Le soleil est brillant.',pronunciation:'ðə sʌn ɪz braɪt'},
          {source:'He has a university degree.',translation:"Il a un diplôme universitaire.",pronunciation:'hiː hæz ə ˌjuːnɪˈvɜːrsɪti dɪˈɡriː'},
          {source:'I love music.',translation:"J'aime la musique.",pronunciation:'aɪ lʌv ˈmjuːzɪk'},
          {source:'Can I have an apple?',translation:'Puis-je avoir une pomme ?',pronunciation:'kæn aɪ hæv æn ˈæpəl'}
        ],
        exercises:[
          {type:'choose',question:'I want ___ orange.',options:['a','an','the','—'],answer:'an',explanation:'"orange" starts with a vowel sound, so use "an".'},
          {type:'fill-blank',question:'___ Eiffel Tower is in Paris.',answer:'The',explanation:'We use "the" for specific well-known nouns.'},
          {type:'choose',question:'"He is ___ honest man."',options:['a','an','the','none'],answer:'an',explanation:'"honest" starts with a vowel sound (the h is silent).'}
        ]
      },
      {
        id:'en_a1_v1', title:'Greetings & Introductions', level:'A1', module:'vocabulary',
        duration:10, xpReward:40, icon:'👋',
        theory:`<h3>Essential Greetings</h3>
<p>Greetings are the first words you need in any language. In English, they vary by time of day and level of formality.</p>
<table><tr><th>English</th><th>Usage</th></tr>
<tr><td><strong>Hello</strong></td><td>Universal greeting</td></tr>
<tr><td><strong>Hi</strong></td><td>Informal, friendly</td></tr>
<tr><td><strong>Good morning</strong></td><td>Until noon</td></tr>
<tr><td><strong>Good afternoon</strong></td><td>Noon to 6pm</td></tr>
<tr><td><strong>Good evening</strong></td><td>After 6pm</td></tr>
<tr><td><strong>Good night</strong></td><td>When going to sleep</td></tr></table>
<h3>Introductions</h3>
<p>To introduce yourself: <em>"My name is [name]" or "I am [name]"</em></p>
<p>To ask someone's name: <em>"What is your name?" or "What's your name?"</em></p>
<h3>Common Phrases</h3>
<ul><li><em>Nice to meet you!</em> — Enchanté(e) !</li><li><em>How are you?</em> — Comment allez-vous ?</li><li><em>I'm fine, thank you.</em> — Je vais bien, merci.</li></ul>`,
        examples:[
          {source:'Hello! My name is Marie.',translation:'Bonjour ! Je m\'appelle Marie.',pronunciation:'həˈloʊ maɪ neɪm ɪz məˈriː'},
          {source:'Nice to meet you!',translation:'Enchanté(e) !',pronunciation:'naɪs tə miːt juː'},
          {source:'How are you?',translation:'Comment allez-vous ?',pronunciation:'haʊ ɑː juː'},
          {source:'I\'m fine, thank you.',translation:'Je vais bien, merci.',pronunciation:'aɪm faɪn θæŋk juː'},
          {source:'Good morning, everyone!',translation:'Bonjour tout le monde !',pronunciation:'ɡʊd ˈmɔːrnɪŋ ˈevrɪwʌn'},
          {source:'See you later!',translation:'À plus tard !',pronunciation:'siː juː ˈleɪtər'},
          {source:'Goodbye!',translation:'Au revoir !',pronunciation:'ɡʊdˈbaɪ'},
          {source:'What\'s your name?',translation:'Comment vous appelez-vous ?',pronunciation:'wɒts jɔːr neɪm'}
        ],
        exercises:[
          {type:'choose',question:'You meet someone in the morning. What do you say?',options:['Good night','Good morning','Good evening','See you later'],answer:'Good morning',explanation:'Use "Good morning" until noon.'},
          {type:'translate',question:'Translate: "Je m\'appelle Thomas."',answer:'My name is Thomas.',explanation:'"Mon nom est" or "My name is" for introductions.'},
          {type:'fill-blank',question:'Nice to ___ you!',answer:'meet',explanation:'"Nice to meet you" is the standard greeting when meeting someone.'}
        ]
      },
      {
        id:'en_a1_v2', title:'Numbers 1–100', level:'A1', module:'vocabulary',
        duration:15, xpReward:40, icon:'🔢',
        theory:`<h3>Cardinal Numbers</h3>
<p>Learn these essential numbers to count, tell time, give your age, and shop!</p>
<table><tr><th>Number</th><th>English</th><th>Pronunciation</th></tr>
<tr><td>1</td><td>one</td><td>/wʌn/</td></tr>
<tr><td>2</td><td>two</td><td>/tuː/</td></tr>
<tr><td>3</td><td>three</td><td>/θriː/</td></tr>
<tr><td>5</td><td>five</td><td>/faɪv/</td></tr>
<tr><td>10</td><td>ten</td><td>/ten/</td></tr>
<tr><td>11</td><td>eleven</td><td>/ɪˈlevən/</td></tr>
<tr><td>12</td><td>twelve</td><td>/twelv/</td></tr>
<tr><td>13</td><td>thirteen</td><td>/ˌθɜːˈtiːn/</td></tr>
<tr><td>20</td><td>twenty</td><td>/ˈtwenti/</td></tr>
<tr><td>21</td><td>twenty-one</td><td>/ˈtwenti wʌn/</td></tr>
<tr><td>100</td><td>one hundred</td><td>/wʌn ˈhʌndrəd/</td></tr></table>
<h3>Pattern: Tens</h3>
<ul><li>30 = thirty, 40 = forty, 50 = fifty, 60 = sixty, 70 = seventy, 80 = eighty, 90 = ninety</li></ul>
<h3>Useful Phrases</h3>
<ul><li><em>I am 25 years old.</em> — J'ai 25 ans.</li><li><em>It costs 15 pounds.</em> — Ça coûte 15 livres.</li></ul>`,
        examples:[
          {source:'I am twenty-three years old.',translation:'J\'ai vingt-trois ans.',pronunciation:'aɪ æm ˈtwentɪˈθriː jɪərz oʊld'},
          {source:'There are twelve students.',translation:'Il y a douze étudiants.',pronunciation:'ðɛər ɑː twelv ˈstjuːdənts'},
          {source:'It costs forty-five dollars.',translation:'Ça coûte quarante-cinq dollars.',pronunciation:'ɪt kɒsts ˈfɔːrtɪˈfaɪv ˈdɒlərz'},
          {source:'My phone number is 07 100 200.',translation:'Mon numéro est le 07 100 200.',pronunciation:'maɪ foʊn ˈnʌmbər'},
          {source:'One hundred people attended.',translation:'Cent personnes ont assisté.',pronunciation:'wʌn ˈhʌndrəd ˈpiːpəl'},
          {source:'Take the number eleven bus.',translation:'Prenez le bus numéro onze.',pronunciation:'teɪk ðə ˈnʌmbər ɪˈlevən bʌs'},
          {source:'Floor fifty-two is at the top.',translation:'Le cinquante-deuxième étage est en haut.',pronunciation:'flɔːr ˈfɪftɪˈtuː'},
          {source:'She has thirty friends.',translation:'Elle a trente amis.',pronunciation:'ʃiː hæz ˈθɜːrtɪ frendz'}
        ],
        exercises:[
          {type:'choose',question:'How do you say "75" in English?',options:['Seventy-five','Fifty-seven','Sixty-five','Eighty-five'],answer:'Seventy-five',explanation:'70 = seventy, so 75 = seventy-five.'},
          {type:'fill-blank',question:'I have ___ (13) books.',answer:'thirteen',explanation:'13 = thirteen.'},
          {type:'choose',question:'Which is correct for 100?',options:['hundred','one hundred','a hundred','both b and c'],answer:'both b and c',explanation:'Both "one hundred" and "a hundred" are correct.'}
        ]
      },
      {
        id:'en_a1_c1', title:'Introducing Yourself', level:'A1', module:'conversation',
        duration:20, xpReward:60, icon:'🤝',
        theory:`<h3>How to Introduce Yourself in English</h3>
<p>A good self-introduction includes: your <strong>name</strong>, your <strong>nationality/origin</strong>, your <strong>age</strong>, and your <strong>occupation</strong>.</p>
<h3>Standard Formula</h3>
<p><em>"Hi, my name is [name]. I am from [country/city]. I am [age] years old. I am a [job]."</em></p>
<h3>Key Vocabulary</h3>
<ul>
<li><strong>I'm from</strong> = Je viens de</li>
<li><strong>I live in</strong> = J'habite à</li>
<li><strong>I work as</strong> = Je travaille comme</li>
<li><strong>I study</strong> = J'étudie</li>
<li><strong>I am interested in</strong> = Je m'intéresse à</li>
</ul>
<h3>Responding to Introductions</h3>
<ul><li><em>Nice to meet you! / Pleased to meet you!</em></li><li><em>Me too! / Likewise!</em></li><li><em>Welcome!</em></li></ul>`,
        examples:[
          {source:'Hi, I\'m Sarah. I\'m from London.',translation:'Salut, je suis Sarah. Je viens de Londres.',pronunciation:'haɪ aɪm ˈsærə aɪm frɒm ˈlʌndən'},
          {source:'I am a software engineer.',translation:'Je suis ingénieure en logiciel.',pronunciation:'aɪ æm ə ˈsɒftweər ˌendʒɪˈnɪər'},
          {source:'I live in Paris, but I\'m British.',translation:'J\'habite à Paris, mais je suis britannique.',pronunciation:'aɪ lɪv ɪn ˈpærɪs bʌt aɪm ˈbrɪtɪʃ'},
          {source:'I study at the university.',translation:'J\'étudie à l\'université.',pronunciation:'aɪ ˈstʌdi æt ðə ˌjuːnɪˈvɜːrsɪti'},
          {source:'I am interested in languages.',translation:'Je m\'intéresse aux langues.',pronunciation:'aɪ æm ˈɪntrəstɪd ɪn ˈlæŋɡwɪdʒɪz'},
          {source:'It\'s a pleasure to meet you.',translation:"C'est un plaisir de vous rencontrer.",pronunciation:'ɪts ə ˈpleʒər tə miːt juː'},
          {source:'Let me introduce myself.',translation:'Permettez-moi de me présenter.',pronunciation:'let miː ˌɪntrəˈdjuːs maɪˈself'},
          {source:'What do you do for a living?',translation:'Que faites-vous dans la vie ?',pronunciation:'wɒt duː juː duː fɔːr ə ˈlɪvɪŋ'}
        ],
        exercises:[
          {type:'translate',question:'Translate: "Je m\'appelle Lucas et j\'ai 28 ans."',answer:'My name is Lucas and I am 28 years old.',explanation:'Use "My name is" and "I am [age] years old".'},
          {type:'choose',question:'You want to say where you live. You say:',options:['I am from Paris','I live in Paris','I work in Paris','I study Paris'],answer:'I live in Paris',explanation:'"I live in" = j\'habite à'},
          {type:'fill-blank',question:'I ___ a teacher at a school.',answer:'am',explanation:'Use "am" with "I" (first person singular).'}
        ]
      },
      /* ===== A2 ===== */
      {
        id:'en_a2_g1', title:'Simple Past Tense', level:'A2', module:'grammar',
        duration:20, xpReward:65, icon:'⏰',
        theory:`<h3>What is the Simple Past?</h3>
<p>The simple past describes actions that <strong>started and finished</strong> in the past. We use it with time expressions like: <em>yesterday, last week, in 2020, ago.</em></p>
<h3>Regular Verbs: add -ed</h3>
<table><tr><th>Infinitive</th><th>Past</th></tr>
<tr><td>walk</td><td>walk<strong>ed</strong></td></tr>
<tr><td>play</td><td>play<strong>ed</strong></td></tr>
<tr><td>work</td><td>work<strong>ed</strong></td></tr>
<tr><td>study</td><td>studi<strong>ed</strong></td></tr>
<tr><td>stop</td><td>stopp<strong>ed</strong></td></tr></table>
<h3>Irregular Verbs (must be memorized!)</h3>
<table><tr><th>Infinitive</th><th>Past</th></tr>
<tr><td>go</td><td>went</td></tr>
<tr><td>eat</td><td>ate</td></tr>
<tr><td>see</td><td>saw</td></tr>
<tr><td>have</td><td>had</td></tr>
<tr><td>make</td><td>made</td></tr>
<tr><td>come</td><td>came</td></tr>
<tr><td>take</td><td>took</td></tr></table>
<h3>Negatives and Questions</h3>
<ul><li>Negative: <em>I did not (didn't) go.</em></li><li>Question: <em>Did you go? / What did you eat?</em></li></ul>`,
        examples:[
          {source:'I walked to school yesterday.',translation:'J\'ai marché jusqu\'à l\'école hier.',pronunciation:'aɪ wɔːkt tə skuːl ˈjestərdeɪ'},
          {source:'She went to Paris last summer.',translation:'Elle est allée à Paris l\'été dernier.',pronunciation:'ʃiː went tə ˈpærɪs lɑːst ˈsʌmər'},
          {source:'Did you see the movie?',translation:'As-tu vu le film ?',pronunciation:'dɪd juː siː ðə ˈmuːvi'},
          {source:'They didn\'t come to the party.',translation:'Ils ne sont pas venus à la fête.',pronunciation:'ðeɪ ˈdɪdnt kʌm tə ðə ˈpɑːrti'},
          {source:'We had dinner at 7pm.',translation:'Nous avons dîné à 19h.',pronunciation:'wiː hæd ˈdɪnər æt ˌsevən ˈpiːˈem'},
          {source:'He made a big mistake.',translation:'Il a commis une grosse erreur.',pronunciation:'hiː meɪd ə bɪɡ mɪˈsteɪk'},
          {source:'What did you do last weekend?',translation:'Qu\'as-tu fait le week-end dernier ?',pronunciation:'wɒt dɪd juː duː lɑːst ˈwiːkend'},
          {source:'I studied all night.',translation:'J\'ai étudié toute la nuit.',pronunciation:'aɪ ˈstʌdid ɔːl naɪt'}
        ],
        exercises:[
          {type:'fill-blank',question:'She ___ (go) to the market yesterday.',answer:'went',explanation:'"go" is irregular. Past = "went".'},
          {type:'choose',question:'"I ___ not eat breakfast this morning."',options:['am','did','do','was'],answer:'did',explanation:'For negatives in simple past, use "did not" (didn\'t).'},
          {type:'translate',question:'Translate: "Il n\'a pas travaillé hier."',answer:"He didn't work yesterday.",explanation:'Negative simple past: subject + did not + base verb.'}
        ]
      },
      {
        id:'en_a2_v1', title:'Daily Routine', level:'A2', module:'vocabulary',
        duration:15, xpReward:50, icon:'🌅',
        theory:`<h3>Talking About Your Daily Routine</h3>
<p>Use the <strong>Simple Present</strong> tense to describe habitual actions (things you do every day).</p>
<table><tr><th>English</th><th>Français</th></tr>
<tr><td>wake up</td><td>se réveiller</td></tr>
<tr><td>get dressed</td><td>s'habiller</td></tr>
<tr><td>have breakfast</td><td>prendre le petit-déjeuner</td></tr>
<tr><td>go to work/school</td><td>aller au travail/à l'école</td></tr>
<tr><td>have lunch</td><td>déjeuner</td></tr>
<tr><td>take a nap</td><td>faire une sieste</td></tr>
<tr><td>have dinner</td><td>dîner</td></tr>
<tr><td>go to bed</td><td>se coucher</td></tr></table>
<h3>Time Expressions</h3>
<ul><li><em>in the morning / afternoon / evening</em></li><li><em>at [time] o'clock</em></li><li><em>every day / always / usually / sometimes / never</em></li></ul>`,
        examples:[
          {source:'I wake up at 7 o\'clock every day.',translation:'Je me réveille à 7h tous les jours.',pronunciation:'aɪ weɪk ʌp æt ˈsevən əˈklɒk ˈevrɪdeɪ'},
          {source:'She usually has coffee for breakfast.',translation:'Elle prend habituellement du café au petit-déjeuner.',pronunciation:'ʃiː ˈjuːʒuəli hæz ˈkɒfi fɔːr ˈbrekfəst'},
          {source:'He goes to work by bus.',translation:'Il va au travail en bus.',pronunciation:'hiː ɡoʊz tə wɜːrk baɪ bʌs'},
          {source:'We always have lunch at noon.',translation:'Nous déjeunons toujours à midi.',pronunciation:'wiː ɔːlweɪz hæv lʌntʃ æt nuːn'},
          {source:'I often take a nap on weekends.',translation:'Je fais souvent une sieste le week-end.',pronunciation:'aɪ ˈɒfən teɪk ə næp ɒn ˈwiːkendz'},
          {source:'They never go to bed before midnight.',translation:'Ils ne se couchent jamais avant minuit.',pronunciation:'ðeɪ ˈnevər ɡoʊ tə bed bɪˈfɔːr ˈmɪdnaɪt'},
          {source:'What time do you usually get up?',translation:'À quelle heure vous levez-vous habituellement ?',pronunciation:'wɒt taɪm duː juː ˈjuːʒuəli ɡet ʌp'},
          {source:'I get dressed and then have breakfast.',translation:'Je m\'habille puis je prends mon petit-déjeuner.',pronunciation:'aɪ ɡet drest ænd ðen hæv ˈbrekfəst'}
        ],
        exercises:[
          {type:'choose',question:'I ___ (wake/woke) up at 6am every day.',options:['wake','woke','waking','awake'],answer:'wake',explanation:'For daily habits, use Simple Present: "wake up".'},
          {type:'fill-blank',question:'She ___ (have) lunch at the office.',answer:'has',explanation:'Third person singular: "has" not "have".'},
          {type:'translate',question:'Translate: "Je me couche toujours avant 23h."',answer:'I always go to bed before 11pm.',explanation:'"always" is a frequency adverb placed before the main verb.'}
        ]
      },
      /* ===== B1 ===== */
      {
        id:'en_b1_g1', title:'Present Perfect', level:'B1', module:'grammar',
        duration:25, xpReward:80, icon:'🎯',
        theory:`<h3>What is the Present Perfect?</h3>
<p>The Present Perfect connects the <strong>past to the present</strong>. It describes actions that happened at an unspecified time, or that have ongoing relevance now.</p>
<p><strong>Structure:</strong> Subject + <em>have/has</em> + past participle</p>
<h3>When to Use It</h3>
<ul>
<li><strong>Life experiences</strong>: <em>I have visited Japan.</em> (at some point in my life)</li>
<li><strong>Recent news</strong>: <em>She has just arrived.</em></li>
<li><strong>Unfinished time period</strong>: <em>I have worked here for 5 years.</em></li>
<li><strong>Result in present</strong>: <em>He has lost his keys.</em> (He can't find them now)</li>
</ul>
<h3>Key Signal Words</h3>
<ul><li><em>already, yet, just, ever, never, since, for, recently</em></li></ul>
<h3>Present Perfect vs Simple Past</h3>
<table><tr><th>Present Perfect</th><th>Simple Past</th></tr>
<tr><td>I have seen that movie. (at some point)</td><td>I saw that movie last week. (specific time)</td></tr>
<tr><td>She has lived in Paris. (experience)</td><td>She lived in Paris from 2010 to 2015.</td></tr></table>`,
        examples:[
          {source:'I have never eaten sushi.',translation:'Je n\'ai jamais mangé de sushi.',pronunciation:'aɪ hæv ˈnevər ˈiːtən ˈsuːʃi'},
          {source:'She has just finished the report.',translation:'Elle vient de terminer le rapport.',pronunciation:'ʃiː hæz dʒʌst ˈfɪnɪʃt ðə rɪˈpɔːrt'},
          {source:'Have you ever been to Australia?',translation:'Êtes-vous déjà allé(e) en Australie ?',pronunciation:'hæv juː ˈevər bɪn tə ɒˈstreɪliə'},
          {source:'I have worked here for ten years.',translation:'Je travaille ici depuis dix ans.',pronunciation:'aɪ hæv wɜːrkt hɪər fɔːr ten jɪərz'},
          {source:'They haven\'t decided yet.',translation:'Ils n\'ont pas encore décidé.',pronunciation:'ðeɪ ˈhævnt dɪˈsaɪdɪd jet'},
          {source:'He has already left the office.',translation:'Il a déjà quitté le bureau.',pronunciation:'hiː hæz ɔːlˈredi left ðə ˈɒfɪs'},
          {source:'We have lived here since 2015.',translation:'Nous vivons ici depuis 2015.',pronunciation:'wiː hæv lɪvd hɪər sɪns'},
          {source:'I have recently started learning French.',translation:'J\'ai récemment commencé à apprendre le français.',pronunciation:'aɪ hæv ˈriːsəntli ˈstɑːrtɪd ˈlɜːrnɪŋ frentʃ'}
        ],
        exercises:[
          {type:'fill-blank',question:'She ___ already finished her homework.',answer:'has',explanation:'Third person singular (she) + "has" + past participle.'},
          {type:'choose',question:'Which is correct? "I ___ never eaten caviar."',options:['have','has','did','am'],answer:'have',explanation:'"I" takes "have" in present perfect.'},
          {type:'translate',question:'Translate: "Avez-vous déjà visité le Japon ?"',answer:'Have you ever visited Japan?',explanation:'Present perfect question: "Have you ever + past participle?"'}
        ]
      },
      /* ===== B2 ===== */
      {
        id:'en_b2_g1', title:'Passive Voice', level:'B2', module:'grammar',
        duration:30, xpReward:100, icon:'🔄',
        theory:`<h3>What is the Passive Voice?</h3>
<p>In the <strong>active voice</strong>, the subject performs the action. In the <strong>passive voice</strong>, the subject receives the action. We use passive when: the agent is unknown, unimportant, or we want to emphasize the action/object.</p>
<p><strong>Structure:</strong> Subject + <em>to be</em> (conjugated) + past participle + (by + agent)</p>
<h3>Passive Forms by Tense</h3>
<table><tr><th>Tense</th><th>Active</th><th>Passive</th></tr>
<tr><td>Present Simple</td><td>They make wine here.</td><td>Wine is made here.</td></tr>
<tr><td>Past Simple</td><td>Someone stole my bag.</td><td>My bag was stolen.</td></tr>
<tr><td>Present Perfect</td><td>They have built a new bridge.</td><td>A new bridge has been built.</td></tr>
<tr><td>Future</td><td>They will announce the results.</td><td>The results will be announced.</td></tr></table>
<h3>When NOT to Use Passive</h3>
<p>Avoid overusing passive in informal speech. Active voice is more natural in everyday conversation.</p>`,
        examples:[
          {source:'The letter was written by Marie Curie.',translation:'La lettre a été écrite par Marie Curie.',pronunciation:'ðə ˈletər wɒz ˈrɪtən baɪ məˈriː ˈkjʊəri'},
          {source:'The building was designed by a famous architect.',translation:'Le bâtiment a été conçu par un architecte célèbre.',pronunciation:'ðə ˈbɪldɪŋ wɒz dɪˈzaɪnd baɪ ə ˈfeɪməs ˈɑːrkɪtekt'},
          {source:'English is spoken all over the world.',translation:'L\'anglais est parlé partout dans le monde.',pronunciation:'ˈɪŋɡlɪʃ ɪz ˈspoʊkən ɔːl ˈoʊvər ðə wɜːrld'},
          {source:'The results will be announced tomorrow.',translation:'Les résultats seront annoncés demain.',pronunciation:'ðə rɪˈzʌlts wɪl biː əˈnaʊnst təˈmɒroʊ'},
          {source:'A new law has been passed by parliament.',translation:'Une nouvelle loi a été adoptée par le parlement.',pronunciation:'ə njuː lɔː hæz bɪn pɑːst baɪ ˈpɑːrləmənt'},
          {source:'The book is being translated into French.',translation:'Le livre est en train d\'être traduit en français.',pronunciation:'ðə bʊk ɪz biːɪŋ trænsˈleɪtɪd ˈɪntə frentʃ'},
          {source:'Mistakes were made.',translation:'Des erreurs ont été commises.',pronunciation:'mɪˈsteɪks wɜːr meɪd'},
          {source:'The package should be delivered by Friday.',translation:'Le colis devrait être livré avant vendredi.',pronunciation:'ðə ˈpækɪdʒ ʃʊd biː dɪˈlɪvərd baɪ ˈfraɪdeɪ'}
        ],
        exercises:[
          {type:'choose',question:'Transform to passive: "They built this house in 1950."',options:['This house is built in 1950.','This house was built in 1950.','This house has built in 1950.','This house will be built in 1950.'],answer:'This house was built in 1950.',explanation:'Past simple passive: was/were + past participle.'},
          {type:'fill-blank',question:'The report ___ written by the CEO.',answer:'was',explanation:'Past simple passive: "was" + past participle.'},
          {type:'translate',question:'Translate: "L\'anglais est parlé dans 67 pays."',answer:'English is spoken in 67 countries.',explanation:'Present simple passive: is/are + past participle.'}
        ]
      }
    ],

    es: [
      {
        id:'es_a1_g1', title:'El Verbo "Ser" y "Estar"', level:'A1', module:'grammar',
        duration:20, xpReward:60, icon:'📖',
        theory:`<h3>Dos verbos para "être" en espagnol</h3>
<p>L'espagnol a deux verbes pour traduire le verbe français "être" : <strong>ser</strong> et <strong>estar</strong>. La distinction est fondamentale !</p>
<h3>SER — Caractéristiques permanentes</h3>
<table><tr><th>Pronom</th><th>Ser</th></tr>
<tr><td>yo</td><td>soy</td></tr>
<tr><td>tú</td><td>eres</td></tr>
<tr><td>él/ella</td><td>es</td></tr>
<tr><td>nosotros</td><td>somos</td></tr>
<tr><td>ellos</td><td>son</td></tr></table>
<p>Utilisez SER pour : nationalité, profession, origine, identité, heure</p>
<h3>ESTAR — États temporaires et localisation</h3>
<table><tr><th>Pronom</th><th>Estar</th></tr>
<tr><td>yo</td><td>estoy</td></tr>
<tr><td>tú</td><td>estás</td></tr>
<tr><td>él/ella</td><td>está</td></tr>
<tr><td>nosotros</td><td>estamos</td></tr>
<tr><td>ellos</td><td>están</td></tr></table>
<p>Utilisez ESTAR pour : état temporaire, localisation, humeur, résultat d'une action</p>`,
        examples:[
          {source:'Soy francés.',translation:'Je suis français.',pronunciation:'soy fran-THES'},
          {source:'Estoy cansado.',translation:'Je suis fatigué.',pronunciation:'es-TOY kan-SA-do'},
          {source:'¿Dónde estás?',translation:'Où es-tu ?',pronunciation:'DON-de es-TAS'},
          {source:'Ella es médica.',translation:'Elle est médecin.',pronunciation:'EL-ya es ME-di-ka'},
          {source:'Estamos en Madrid.',translation:'Nous sommes à Madrid.',pronunciation:'es-TA-mos en ma-DRID'},
          {source:'Son las tres.',translation:'Il est trois heures.',pronunciation:'son las tres'},
          {source:'Estoy muy bien, gracias.',translation:'Je vais très bien, merci.',pronunciation:'es-TOY mwee BJEN GRA-thyas'},
          {source:'¿Eres estudiante?',translation:'Es-tu étudiant ?',pronunciation:'E-res es-tu-DJAN-te'}
        ],
        exercises:[
          {type:'choose',question:'Choisissez le bon verbe: "Yo ___ español."',options:['soy','estoy','es','está'],answer:'soy',explanation:'Nationalité → SER. "Yo" + soy = Je suis.'},
          {type:'choose',question:'"La tienda ___ cerrada." (Le magasin est fermé)',options:['es','está','son','estoy'],answer:'está',explanation:'État temporaire → ESTAR.'},
          {type:'fill-blank',question:'Nosotros ___ en Barcelona.',answer:'estamos',explanation:'Localisation → ESTAR. Nosotros → estamos.'}
        ]
      },
      {
        id:'es_a1_v1', title:'Saludos y Presentaciones', level:'A1', module:'vocabulary',
        duration:10, xpReward:40, icon:'👋',
        theory:`<h3>Saludos esenciales</h3>
<p>Les salutations sont la clé de toute conversation ! En espagnol, on adapte le salut selon le moment de la journée.</p>
<table><tr><th>Espagnol</th><th>Français</th><th>Usage</th></tr>
<tr><td>¡Hola!</td><td>Salut / Bonjour</td><td>Universel</td></tr>
<tr><td>Buenos días</td><td>Bonjour</td><td>Matin</td></tr>
<tr><td>Buenas tardes</td><td>Bon après-midi</td><td>Après-midi</td></tr>
<tr><td>Buenas noches</td><td>Bonsoir / Bonne nuit</td><td>Soir</td></tr>
<tr><td>¿Cómo estás?</td><td>Comment vas-tu ?</td><td>Informel</td></tr>
<tr><td>¿Cómo está usted?</td><td>Comment allez-vous ?</td><td>Formel</td></tr></table>
<h3>Presentarse</h3>
<ul><li><em>Me llamo [nombre].</em> — Je m'appelle [prénom].</li><li><em>Soy de [país/ciudad].</em> — Je suis de [pays/ville].</li><li><em>Encantado/a.</em> — Enchanté(e).</li><li><em>Mucho gusto.</em> — Ravi(e) de vous rencontrer.</li></ul>`,
        examples:[
          {source:'¡Hola! Me llamo Carlos.',translation:'Salut ! Je m\'appelle Carlos.',pronunciation:'O-la me YA-mo KAR-los'},
          {source:'Buenos días, señora García.',translation:'Bonjour, madame García.',pronunciation:'BWE-nos DJI-as se-NYO-ra gar-THI-a'},
          {source:'¿Cómo te llamas?',translation:'Comment t\'appelles-tu ?',pronunciation:'KO-mo te YA-mas'},
          {source:'Encantado de conocerte.',translation:'Enchanté de te rencontrer.',pronunciation:'en-kan-TA-do de ko-no-THER-te'},
          {source:'Soy de Francia.',translation:'Je suis de France.',pronunciation:'soy de FRAN-thya'},
          {source:'Hasta luego.',translation:'À bientôt.',pronunciation:'AS-ta LWE-go'},
          {source:'¡Hasta mañana!',translation:'À demain !',pronunciation:'AS-ta ma-NYA-na'},
          {source:'Mucho gusto.',translation:'Ravi de vous rencontrer.',pronunciation:'MU-tcho GUS-to'}
        ],
        exercises:[
          {type:'choose',question:'Il est 9h du matin. Que dites-vous ?',options:['Buenas noches','Buenas tardes','Buenos días','Hasta luego'],answer:'Buenos días',explanation:'"Buenos días" = bonjour (le matin, jusqu\'à midi).'},
          {type:'fill-blank',question:'Me ___ María.',answer:'llamo',explanation:'"Me llamo" = "Je m\'appelle". C\'est la formule standard.'},
          {type:'translate',question:'Translate: "Je suis enchanté de vous rencontrer."',answer:'Encantado de conocerle. / Mucho gusto.',explanation:'"Encantado/a" or "Mucho gusto" = Enchanté(e)'}
        ]
      },
      {
        id:'es_a2_g1', title:'Pretérito Indefinido', level:'A2', module:'grammar',
        duration:25, xpReward:70, icon:'⏰',
        theory:`<h3>Le passé simple espagnol</h3>
<p>Le <strong>pretérito indefinido</strong> (passé simple) s'utilise pour des actions passées et terminées, à un moment précis.</p>
<h3>Verbes réguliers en -AR</h3>
<table><tr><th>Pronom</th><th>Hablar (parler)</th></tr>
<tr><td>yo</td><td>hablé</td></tr>
<tr><td>tú</td><td>hablaste</td></tr>
<tr><td>él/ella</td><td>habló</td></tr>
<tr><td>nosotros</td><td>hablamos</td></tr>
<tr><td>ellos</td><td>hablaron</td></tr></table>
<h3>Verbes irréguliers fréquents</h3>
<table><tr><th>Infinitif</th><th>Yo</th><th>Él/Ella</th></tr>
<tr><td>ser/ir</td><td>fui</td><td>fue</td></tr>
<tr><td>tener</td><td>tuve</td><td>tuvo</td></tr>
<tr><td>hacer</td><td>hice</td><td>hizo</td></tr>
<tr><td>poder</td><td>pude</td><td>pudo</td></tr>
<tr><td>venir</td><td>vine</td><td>vino</td></tr></table>`,
        examples:[
          {source:'Ayer comí en un restaurante italiano.',translation:'Hier j\'ai mangé dans un restaurant italien.',pronunciation:'a-YER ko-MI en un res-tau-RAN-te'},
          {source:'Ella fue al médico la semana pasada.',translation:'Elle est allée chez le médecin la semaine dernière.',pronunciation:'EL-ya fwe al ME-di-ko'},
          {source:'¿Dónde fuiste de vacaciones?',translation:'Où es-tu allé(e) en vacances ?',pronunciation:'DON-de FWIS-te de ba-ka-THYO-nes'},
          {source:'Hicieron un viaje a México.',translation:'Ils ont fait un voyage au Mexique.',pronunciation:'i-THYE-ron un BYA-he a MEK-si-ko'},
          {source:'No pude dormir anoche.',translation:'Je n\'ai pas pu dormir la nuit dernière.',pronunciation:'no PU-de dor-MIR a-NO-tche'},
          {source:'Llegué muy tarde al trabajo.',translation:'Je suis arrivé très en retard au travail.',pronunciation:'ye-GE mwee TAR-de'},
          {source:'¿Cuándo llegaste?',translation:'Quand es-tu arrivé(e) ?',pronunciation:'KWAN-do ye-GAS-te'},
          {source:'El año pasado aprendí inglés.',translation:'L\'année dernière j\'ai appris l\'anglais.',pronunciation:'el A-nyo pa-SA-do a-pren-DI'}
        ],
        exercises:[
          {type:'fill-blank',question:'Ella ___ (ir) a la tienda ayer.',answer:'fue',explanation:'"ir" est irrégulier au passé : fue (él/ella).'},
          {type:'choose',question:'Conjuguez "hablar" à la 1ère personne du singulier.',options:['hablé','hablaste','habló','hablé'],answer:'hablé',explanation:'Yo + verbe en -AR → terminaison -é : "hablé".'},
          {type:'translate',question:'Translate: "Nous avons fait un voyage à Paris."',answer:'Hicimos un viaje a París.',explanation:'"hacer" irrégulier : nosotros → hicimos.'}
        ]
      }
    ],

    de: [
      {
        id:'de_a1_g1', title:'Das Verb "sein"', level:'A1', module:'grammar',
        duration:15, xpReward:50, icon:'📖',
        theory:`<h3>Das Verb "sein" (to be / être)</h3>
<p>Das Verb <strong>sein</strong> ist das wichtigste Verb im Deutschen. Hier sind seine Formen im Präsens:</p>
<table><tr><th>Pronomen</th><th>Sein</th></tr>
<tr><td>ich</td><td>bin</td></tr>
<tr><td>du</td><td>bist</td></tr>
<tr><td>er/sie/es</td><td>ist</td></tr>
<tr><td>wir</td><td>sind</td></tr>
<tr><td>ihr</td><td>seid</td></tr>
<tr><td>sie/Sie</td><td>sind</td></tr></table>
<h3>Verneinung (Negative)</h3>
<p>Füge <strong>nicht</strong> hinzu: <em>Ich bin nicht müde.</em> (Je ne suis pas fatigué)</p>
<h3>Fragen (Questions)</h3>
<p>Stelle das Verb an den Anfang: <em>Bist du Student?</em> (Es-tu étudiant ?)</p>`,
        examples:[
          {source:'Ich bin Student.',translation:'Je suis étudiant.',pronunciation:'ɪç bɪn ʃtuˈdɛnt'},
          {source:'Sie ist Ärztin.',translation:'Elle est médecin.',pronunciation:'ziː ɪst ˈɛrtstɪn'},
          {source:'Wir sind Freunde.',translation:'Nous sommes amis.',pronunciation:'viːr zɪnt ˈfrɔʏndə'},
          {source:'Bist du müde?',translation:'Es-tu fatigué ?',pronunciation:'bɪst duː ˈmyːdə'},
          {source:'Das ist mein Buch.',translation:'C\'est mon livre.',pronunciation:'das ɪst maɪn buːx'},
          {source:'Ich bin nicht zu Hause.',translation:'Je ne suis pas à la maison.',pronunciation:'ɪç bɪn nɪçt tsuː ˈhaʊzə'},
          {source:'Er ist sehr nett.',translation:'Il est très gentil.',pronunciation:'eːr ɪst zeːr nɛt'},
          {source:'Sind Sie Arzt?',translation:'Êtes-vous médecin ?',pronunciation:'zɪnt ziː aːrtst'}
        ],
        exercises:[
          {type:'choose',question:'"Er ___ Lehrer." (Il est professeur)',options:['bin','bist','ist','sind'],answer:'ist',explanation:'"er" (il) → ist. 3ème personne singulier.'},
          {type:'fill-blank',question:'Wir ___ Studenten.',answer:'sind',explanation:'"wir" (nous) → sind.'},
          {type:'translate',question:'Translate: "Je ne suis pas français."',answer:'Ich bin nicht Franzose.',explanation:'Négation: "nicht" après le verbe.'}
        ]
      },
      {
        id:'de_a1_v1', title:'Begrüßungen', level:'A1', module:'vocabulary',
        duration:10, xpReward:40, icon:'👋',
        theory:`<h3>Wichtige Begrüßungen (Salutations essentielles)</h3>
<table><tr><th>Deutsch</th><th>Français</th><th>Niveau</th></tr>
<tr><td>Hallo!</td><td>Salut / Bonjour</td><td>Informel</td></tr>
<tr><td>Guten Morgen!</td><td>Bonjour (matin)</td><td>Formel/Informel</td></tr>
<tr><td>Guten Tag!</td><td>Bonjour (journée)</td><td>Formel</td></tr>
<tr><td>Guten Abend!</td><td>Bonsoir</td><td>Formel</td></tr>
<tr><td>Gute Nacht!</td><td>Bonne nuit</td><td>Formel/Informel</td></tr>
<tr><td>Auf Wiedersehen!</td><td>Au revoir</td><td>Formel</td></tr>
<tr><td>Tschüss!</td><td>Salut / Tchao</td><td>Informel</td></tr>
<tr><td>Wie geht es Ihnen?</td><td>Comment allez-vous ?</td><td>Formel</td></tr>
<tr><td>Wie geht's?</td><td>Comment ça va ?</td><td>Informel</td></tr></table>`,
        examples:[
          {source:'Hallo! Ich heiße Anna.',translation:'Salut ! Je m\'appelle Anna.',pronunciation:'ˈhalo ɪç ˈhaɪsə ˈana'},
          {source:'Guten Morgen, Herr Müller!',translation:'Bonjour, Monsieur Müller !',pronunciation:'ˈɡuːtən ˈmɔrɡən hɛr ˈmʏlər'},
          {source:'Wie heißt du?',translation:'Comment t\'appelles-tu ?',pronunciation:'viː haɪst duː'},
          {source:'Freut mich!',translation:'Enchanté(e) !',pronunciation:'frɔʏt mɪç'},
          {source:'Ich komme aus Frankreich.',translation:'Je viens de France.',pronunciation:'ɪç ˈkɔmə aʊs ˈfraŋkraɪç'},
          {source:'Auf Wiedersehen!',translation:'Au revoir !',pronunciation:'aʊf ˈviːdərˌzeːən'},
          {source:'Bis morgen!',translation:'À demain !',pronunciation:'bɪs ˈmɔrɡən'},
          {source:'Es geht mir gut, danke.',translation:'Je vais bien, merci.',pronunciation:'ɛs ɡeːt miːr ɡuːt ˈdaŋkə'}
        ],
        exercises:[
          {type:'choose',question:'Il est 8h du matin. Que dites-vous ?',options:['Guten Abend','Guten Morgen','Gute Nacht','Auf Wiedersehen'],answer:'Guten Morgen',explanation:'"Guten Morgen" = Bonjour (le matin, avant midi).'},
          {type:'fill-blank',question:'Wie ___ du?',answer:'heißt',explanation:'"Wie heißt du?" = Comment t\'appelles-tu ?'},
          {type:'translate',question:'Translate: "Au revoir !" (informel)',answer:'Tschüss!',explanation:'"Tschüss!" est la façon informelle de dire au revoir.'}
        ]
      }
    ],

    it: [
      {
        id:'it_a1_g1', title:'Il Verbo "Essere"', level:'A1', module:'grammar',
        duration:15, xpReward:50, icon:'📖',
        theory:`<h3>Il Verbo "Essere" (être / to be)</h3>
<p>Le verbe <strong>essere</strong> est fondamental en italien. Voici ses formes au présent :</p>
<table><tr><th>Pronome</th><th>Essere</th></tr>
<tr><td>io</td><td>sono</td></tr>
<tr><td>tu</td><td>sei</td></tr>
<tr><td>lui/lei</td><td>è</td></tr>
<tr><td>noi</td><td>siamo</td></tr>
<tr><td>voi</td><td>siete</td></tr>
<tr><td>loro</td><td>sono</td></tr></table>
<h3>Negazione (Négation)</h3>
<p>Ajoutez <strong>non</strong> avant le verbe : <em>Io non sono stanco.</em></p>
<h3>Domande (Questions)</h3>
<p>En italien, les questions se forment souvent par intonation : <em>Sei italiano?</em></p>`,
        examples:[
          {source:'Io sono italiano.',translation:'Je suis italien.',pronunciation:'ˈiː.o ˈso.no i.taˈlja.no'},
          {source:'Lei è una studentessa.',translation:'Elle est étudiante.',pronunciation:'ˈlɛi ˈɛ ˈu.na stu.denˈtes.sa'},
          {source:'Siamo amici.',translation:'Nous sommes amis.',pronunciation:'ˈsja.mo aˈmi.tʃi'},
          {source:'Sei stanco?',translation:'Es-tu fatigué ?',pronunciation:'ˈsei ˈstan.ko'},
          {source:'Non sono qui.',translation:'Je ne suis pas ici.',pronunciation:'non ˈso.no ˈkwi'},
          {source:'Dov\'è il bagno?',translation:'Où sont les toilettes ?',pronunciation:'doˈvɛ il ˈbaɲ.ɲo'},
          {source:'Sono le tre.',translation:'Il est trois heures.',pronunciation:'ˈso.no le ˈtre'},
          {source:'È molto bello!',translation:'C\'est très beau !',pronunciation:'ˈɛ ˈmol.to ˈbɛl.lo'}
        ],
        exercises:[
          {type:'choose',question:'"Lui ___ un avvocato." (Il est avocat)',options:['sono','sei','è','siamo'],answer:'è',explanation:'"lui" (il) → è. 3ème personne singulier.'},
          {type:'fill-blank',question:'Noi ___ studenti.',answer:'siamo',explanation:'"noi" (nous) → siamo.'},
          {type:'translate',question:'Translate: "Je ne suis pas fatigué."',answer:'Io non sono stanco.',explanation:'Négation : "non" devant le verbe.'}
        ]
      },
      {
        id:'it_a1_v1', title:'Saluti e Presentazioni', level:'A1', module:'vocabulary',
        duration:10, xpReward:40, icon:'👋',
        theory:`<h3>Saluti essenziali (Salutations essentielles)</h3>
<table><tr><th>Italiano</th><th>Français</th></tr>
<tr><td>Ciao!</td><td>Salut ! / Tchao !</td></tr>
<tr><td>Buongiorno!</td><td>Bonjour (matin/après-midi)</td></tr>
<tr><td>Buonasera!</td><td>Bonsoir</td></tr>
<tr><td>Buonanotte!</td><td>Bonne nuit</td></tr>
<tr><td>Arrivederci!</td><td>Au revoir (formel)</td></tr>
<tr><td>Come stai?</td><td>Comment vas-tu ? (informel)</td></tr>
<tr><td>Come sta?</td><td>Comment allez-vous ? (formel)</td></tr>
<tr><td>Sto bene, grazie!</td><td>Je vais bien, merci !</td></tr>
<tr><td>Piacere!</td><td>Enchanté(e) !</td></tr></table>`,
        examples:[
          {source:'Ciao! Mi chiamo Marco.',translation:'Salut ! Je m\'appelle Marco.',pronunciation:'ˈtʃao mi ˈkja.mo ˈmar.ko'},
          {source:'Buongiorno, signora!',translation:'Bonjour, madame !',pronunciation:'bwonˈdʒor.no siɲˈɲo.ra'},
          {source:'Come ti chiami?',translation:'Comment t\'appelles-tu ?',pronunciation:'ˈko.me ti ˈkja.mi'},
          {source:'Piacere di conoscerti!',translation:'Enchanté de te rencontrer !',pronunciation:'pjaˈtʃe.re di koˈnoʃ.ʃer.ti'},
          {source:'Sono di Parigi.',translation:'Je suis de Paris.',pronunciation:'ˈso.no di paˈri.ʒi'},
          {source:'A presto!',translation:'À bientôt !',pronunciation:'a ˈpres.to'},
          {source:'Arrivederci!',translation:'Au revoir !',pronunciation:'arri.veˈder.tʃi'},
          {source:'Sto bene, e tu?',translation:'Je vais bien, et toi ?',pronunciation:'sto ˈbe.ne e tu'}
        ],
        exercises:[
          {type:'choose',question:'Comment dit-on "Au revoir" formellement en italien ?',options:['Ciao','Arrivederci','Piacere','Presto'],answer:'Arrivederci',explanation:'"Arrivederci" est la forme formelle. "Ciao" est informel.'},
          {type:'fill-blank',question:'Mi ___ Giulia.',answer:'chiamo',explanation:'"Mi chiamo" = "Je m\'appelle".'},
          {type:'translate',question:'Translate: "Bonjour ! Comment allez-vous ?"',answer:'Buongiorno! Come sta?',explanation:'"Buongiorno" = Bonjour. "Come sta?" = formel pour "comment allez-vous?"'}
        ]
      }
    ],

    ja: [
      {
        id:'ja_a1_g1', title:'ひらがな入門 — Hiragana Basics', level:'A1', module:'grammar',
        duration:30, xpReward:80, icon:'🎌',
        theory:`<h3>Le système d'écriture japonais</h3>
<p>Le japonais utilise trois systèmes d'écriture :</p>
<ul><li><strong>Hiragana</strong> (ひらがな) — 46 caractères de base, pour les mots japonais natifs</li><li><strong>Katakana</strong> (カタカナ) — pour les mots étrangers</li><li><strong>Kanji</strong> (漢字) — caractères chinois adaptés</li></ul>
<h3>Hiragana essentiels</h3>
<table><tr><th>Caractère</th><th>Romaji</th><th>Son</th></tr>
<tr><td>あ</td><td>a</td><td>comme "a" dans "chat"</td></tr>
<tr><td>い</td><td>i</td><td>comme "i" dans "vie"</td></tr>
<tr><td>う</td><td>u</td><td>court, comme "u" en français</td></tr>
<tr><td>え</td><td>e</td><td>comme "é" dans "été"</td></tr>
<tr><td>お</td><td>o</td><td>comme "o" dans "mot"</td></tr>
<tr><td>か</td><td>ka</td><td>comme "ka"</td></tr>
<tr><td>さ</td><td>sa</td><td>comme "sa"</td></tr>
<tr><td>た</td><td>ta</td><td>comme "ta"</td></tr>
<tr><td>な</td><td>na</td><td>comme "na"</td></tr>
<tr><td>は</td><td>ha/wa</td><td>"wa" quand particule</td></tr></table>
<h3>Phrases essentielles</h3>
<ul><li><strong>こんにちは</strong> (Konnichiwa) — Bonjour</li><li><strong>ありがとう</strong> (Arigatō) — Merci</li><li><strong>すみません</strong> (Sumimasen) — Excusez-moi</li></ul>`,
        examples:[
          {source:'こんにちは！',translation:'Bonjour !',pronunciation:'Konnichiwa'},
          {source:'ありがとうございます。',translation:'Merci beaucoup.',pronunciation:'Arigatō gozaimasu'},
          {source:'はじめまして。',translation:'Enchanté(e). (première rencontre)',pronunciation:'Hajimemashite'},
          {source:'わたしは マリーです。',translation:'Je suis Marie.',pronunciation:'Watashi wa Marī desu'},
          {source:'フランスじんです。',translation:'Je suis français(e).',pronunciation:'Furansu-jin desu'},
          {source:'よろしくおねがいします。',translation:'S\'il vous plaît. / Ravi de vous rencontrer.',pronunciation:'Yoroshiku onegaishimasu'},
          {source:'すみません！',translation:'Excusez-moi !',pronunciation:'Sumimasen'},
          {source:'さようなら。',translation:'Au revoir.',pronunciation:'Sayōnara'}
        ],
        exercises:[
          {type:'choose',question:'Comment dit-on "Bonjour" en japonais ?',options:['さようなら','ありがとう','こんにちは','すみません'],answer:'こんにちは',explanation:'"こんにちは" (Konnichiwa) = Bonjour.'},
          {type:'choose',question:'Que signifie "ありがとう" ?',options:['Au revoir','Bonjour','Merci','S\'il vous plaît'],answer:'Merci',explanation:'"ありがとう" (Arigatō) = Merci.'},
          {type:'fill-blank',question:'わたしは マルコ ___。(Je suis Marco)',answer:'です',explanation:'"です" (desu) équivaut à "suis/est/êtes" (verbe "être" poli).'}
        ]
      }
    ],

    ar: [
      {
        id:'ar_a1_g1', title:'الحروف العربية — L\'alphabet arabe', level:'A1', module:'grammar',
        duration:35, xpReward:90, icon:'🌙',
        theory:`<h3>L'alphabet arabe</h3>
<p>L'arabe s'écrit <strong>de droite à gauche</strong>. L'alphabet comporte <strong>28 lettres</strong>, toutes des consonnes. Les voyelles courtes sont indiquées par des signes diacritiques.</p>
<h3>Lettres de base</h3>
<table><tr><th>Lettre</th><th>Nom</th><th>Son</th></tr>
<tr><td>ا</td><td>Alif</td><td>/a/, /ā/</td></tr>
<tr><td>ب</td><td>Ba</td><td>/b/</td></tr>
<tr><td>ت</td><td>Ta</td><td>/t/</td></tr>
<tr><td>ث</td><td>Tha</td><td>/θ/ (comme "th" anglais)</td></tr>
<tr><td>ج</td><td>Jim</td><td>/dʒ/</td></tr>
<tr><td>د</td><td>Dal</td><td>/d/</td></tr>
<tr><td>ر</td><td>Ra</td><td>/r/ roulé</td></tr>
<tr><td>س</td><td>Sin</td><td>/s/</td></tr>
<tr><td>م</td><td>Mim</td><td>/m/</td></tr>
<tr><td>ن</td><td>Nun</td><td>/n/</td></tr></table>
<h3>Phrases essentielles</h3>
<ul><li><strong>مرحباً</strong> (Marhaban) — Bonjour</li><li><strong>شكراً</strong> (Shukran) — Merci</li><li><strong>من فضلك</strong> (Min fadlak) — S\'il vous plaît</li></ul>`,
        examples:[
          {source:'مرحباً!',translation:'Bonjour !',pronunciation:'Marhaban'},
          {source:'شكراً جزيلاً.',translation:'Merci beaucoup.',pronunciation:'Shukran jazīlan'},
          {source:'أنا اسمي ماري.',translation:'Je m\'appelle Marie.',pronunciation:'Ana ismī Māri'},
          {source:'أنا من فرنسا.',translation:'Je suis de France.',pronunciation:'Ana min Faransā'},
          {source:'كيف حالك؟',translation:'Comment vas-tu ?',pronunciation:'Kayfa hālak?'},
          {source:'بخير، شكراً.',translation:'Bien, merci.',pronunciation:'Bikhair, shukran'},
          {source:'من فضلك!',translation:'S\'il vous plaît !',pronunciation:'Min fadlak'},
          {source:'مع السلامة.',translation:'Au revoir.',pronunciation:'Ma\'a as-salāma'}
        ],
        exercises:[
          {type:'choose',question:'Comment dit-on "Merci" en arabe ?',options:['مرحباً','شكراً','من فضلك','مع السلامة'],answer:'شكراً',explanation:'"شكراً" (Shukran) = Merci.'},
          {type:'choose',question:'Que signifie "مرحباً" ?',options:['Au revoir','Merci','Bonjour','S\'il vous plaît'],answer:'Bonjour',explanation:'"مرحباً" (Marhaban) = Bonjour.'},
          {type:'translate',question:'Translate: "Je suis de France."',answer:'أنا من فرنسا.',explanation:'"Ana min Faransā" = Je suis de France.'}
        ]
      }
    ]
  },

  /* ---- Vocabulary ----------------------------------------- */
  vocabulary: {
    en: [
      {id:'en_v001',word:'hello',translation:'bonjour',pronunciation:'/həˈloʊ/',example:'Hello, how are you?',exampleTranslation:'Bonjour, comment vas-tu ?',level:'A1',category:'greetings',difficulty:1},
      {id:'en_v002',word:'goodbye',translation:'au revoir',pronunciation:'/ˌɡʊdˈbaɪ/',example:'Goodbye! See you tomorrow.',exampleTranslation:'Au revoir ! À demain.',level:'A1',category:'greetings',difficulty:1},
      {id:'en_v003',word:'thank you',translation:'merci',pronunciation:'/ˈθæŋk juː/',example:'Thank you very much!',exampleTranslation:'Merci beaucoup !',level:'A1',category:'greetings',difficulty:1},
      {id:'en_v004',word:'please',translation:'s\'il vous plaît',pronunciation:'/pliːz/',example:'Could you help me, please?',exampleTranslation:'Pourriez-vous m\'aider, s\'il vous plaît ?',level:'A1',category:'greetings',difficulty:1},
      {id:'en_v005',word:'yes',translation:'oui',pronunciation:'/jɛs/',example:'Yes, I agree.',exampleTranslation:'Oui, je suis d\'accord.',level:'A1',category:'basics',difficulty:1},
      {id:'en_v006',word:'no',translation:'non',pronunciation:'/noʊ/',example:'No, that\'s not right.',exampleTranslation:'Non, ce n\'est pas correct.',level:'A1',category:'basics',difficulty:1},
      {id:'en_v007',word:'house',translation:'maison',pronunciation:'/haʊs/',example:'I live in a big house.',exampleTranslation:'J\'habite dans une grande maison.',level:'A1',category:'home',difficulty:1},
      {id:'en_v008',word:'book',translation:'livre',pronunciation:'/bʊk/',example:'This book is very interesting.',exampleTranslation:'Ce livre est très intéressant.',level:'A1',category:'education',difficulty:1},
      {id:'en_v009',word:'water',translation:'eau',pronunciation:'/ˈwɔːtər/',example:'Can I have a glass of water?',exampleTranslation:'Puis-je avoir un verre d\'eau ?',level:'A1',category:'food',difficulty:1},
      {id:'en_v010',word:'food',translation:'nourriture',pronunciation:'/fuːd/',example:'The food here is delicious.',exampleTranslation:'La nourriture ici est délicieuse.',level:'A1',category:'food',difficulty:1},
      {id:'en_v011',word:'family',translation:'famille',pronunciation:'/ˈfæmɪli/',example:'I love my family.',exampleTranslation:'J\'aime ma famille.',level:'A1',category:'family',difficulty:1},
      {id:'en_v012',word:'friend',translation:'ami(e)',pronunciation:'/frend/',example:'She is my best friend.',exampleTranslation:'Elle est ma meilleure amie.',level:'A1',category:'people',difficulty:1},
      {id:'en_v013',word:'work',translation:'travail',pronunciation:'/wɜːrk/',example:'I go to work every day.',exampleTranslation:'Je vais au travail tous les jours.',level:'A1',category:'work',difficulty:1},
      {id:'en_v014',word:'school',translation:'école',pronunciation:'/skuːl/',example:'Children go to school.',exampleTranslation:'Les enfants vont à l\'école.',level:'A1',category:'education',difficulty:1},
      {id:'en_v015',word:'car',translation:'voiture',pronunciation:'/kɑːr/',example:'I drive to work by car.',exampleTranslation:'Je vais au travail en voiture.',level:'A1',category:'transport',difficulty:1},
      {id:'en_v016',word:'beautiful',translation:'beau/belle',pronunciation:'/ˈbjuːtɪfəl/',example:'What a beautiful sunset!',exampleTranslation:'Quel beau coucher de soleil !',level:'A1',category:'adjectives',difficulty:2},
      {id:'en_v017',word:'big',translation:'grand(e)',pronunciation:'/bɪɡ/',example:'That\'s a very big dog!',exampleTranslation:'C\'est un très grand chien !',level:'A1',category:'adjectives',difficulty:1},
      {id:'en_v018',word:'small',translation:'petit(e)',pronunciation:'/smɔːl/',example:'My apartment is quite small.',exampleTranslation:'Mon appartement est assez petit.',level:'A1',category:'adjectives',difficulty:1},
      {id:'en_v019',word:'happy',translation:'heureux/heureuse',pronunciation:'/ˈhæpi/',example:'I am very happy today.',exampleTranslation:'Je suis très heureux aujourd\'hui.',level:'A1',category:'emotions',difficulty:1},
      {id:'en_v020',word:'tired',translation:'fatigué(e)',pronunciation:'/ˈtaɪərd/',example:'I\'m so tired after work.',exampleTranslation:'Je suis tellement fatigué après le travail.',level:'A1',category:'emotions',difficulty:2},
      {id:'en_v021',word:'doctor',translation:'médecin',pronunciation:'/ˈdɒktər/',example:'My sister is a doctor.',exampleTranslation:'Ma sœur est médecin.',level:'A1',category:'professions',difficulty:2},
      {id:'en_v022',word:'teacher',translation:'professeur',pronunciation:'/ˈtiːtʃər/',example:'Our teacher is very kind.',exampleTranslation:'Notre professeur est très gentil.',level:'A1',category:'professions',difficulty:1},
      {id:'en_v023',word:'morning',translation:'matin',pronunciation:'/ˈmɔːrnɪŋ/',example:'I love mornings.',exampleTranslation:'J\'aime les matins.',level:'A1',category:'time',difficulty:1},
      {id:'en_v024',word:'evening',translation:'soir',pronunciation:'/ˈiːvnɪŋ/',example:'Let\'s meet in the evening.',exampleTranslation:'Retrouvons-nous le soir.',level:'A1',category:'time',difficulty:1},
      {id:'en_v025',word:'week',translation:'semaine',pronunciation:'/wiːk/',example:'I work five days a week.',exampleTranslation:'Je travaille cinq jours par semaine.',level:'A1',category:'time',difficulty:1},
      {id:'en_v026',word:'money',translation:'argent',pronunciation:'/ˈmʌni/',example:'I need some money.',exampleTranslation:'J\'ai besoin d\'argent.',level:'A1',category:'shopping',difficulty:1},
      {id:'en_v027',word:'street',translation:'rue',pronunciation:'/striːt/',example:'I live on a quiet street.',exampleTranslation:'J\'habite dans une rue calme.',level:'A1',category:'places',difficulty:1},
      {id:'en_v028',word:'city',translation:'ville',pronunciation:'/ˈsɪti/',example:'Paris is a beautiful city.',exampleTranslation:'Paris est une belle ville.',level:'A1',category:'places',difficulty:1},
      {id:'en_v029',word:'country',translation:'pays',pronunciation:'/ˈkʌntri/',example:'I love my country.',exampleTranslation:'J\'aime mon pays.',level:'A1',category:'places',difficulty:1},
      {id:'en_v030',word:'language',translation:'langue',pronunciation:'/ˈlæŋɡwɪdʒ/',example:'Learning a new language is exciting.',exampleTranslation:'Apprendre une nouvelle langue est passionnant.',level:'A1',category:'education',difficulty:2},
      {id:'en_v031',word:'understand',translation:'comprendre',pronunciation:'/ˌʌndəˈstænd/',example:'I don\'t understand this word.',exampleTranslation:'Je ne comprends pas ce mot.',level:'A2',category:'education',difficulty:2},
      {id:'en_v032',word:'important',translation:'important(e)',pronunciation:'/ɪmˈpɔːrtənt/',example:'It is important to study every day.',exampleTranslation:'Il est important d\'étudier chaque jour.',level:'A2',category:'adjectives',difficulty:2},
      {id:'en_v033',word:'different',translation:'différent(e)',pronunciation:'/ˈdɪfrənt/',example:'These two books are very different.',exampleTranslation:'Ces deux livres sont très différents.',level:'A2',category:'adjectives',difficulty:2},
      {id:'en_v034',word:'together',translation:'ensemble',pronunciation:'/təˈɡeðər/',example:'Let\'s work together.',exampleTranslation:'Travaillons ensemble.',level:'A2',category:'basics',difficulty:2},
      {id:'en_v035',word:'problem',translation:'problème',pronunciation:'/ˈprɒbləm/',example:'I have a problem with my computer.',exampleTranslation:'J\'ai un problème avec mon ordinateur.',level:'A2',category:'basics',difficulty:2},
      {id:'en_v036',word:'experience',translation:'expérience',pronunciation:'/ɪkˈspɪəriəns/',example:'I have five years of experience.',exampleTranslation:'J\'ai cinq ans d\'expérience.',level:'B1',category:'work',difficulty:3},
      {id:'en_v037',word:'opportunity',translation:'opportunité',pronunciation:'/ˌɒpəˈtjuːnɪti/',example:'This is a great opportunity.',exampleTranslation:'C\'est une excellente opportunité.',level:'B1',category:'work',difficulty:3},
      {id:'en_v038',word:'responsibility',translation:'responsabilité',pronunciation:'/rɪˌspɒnsəˈbɪlɪti/',example:'Taking responsibility is important.',exampleTranslation:'Prendre ses responsabilités est important.',level:'B1',category:'work',difficulty:4},
      {id:'en_v039',word:'achievement',translation:'réussite',pronunciation:'/əˈtʃiːvmənt/',example:'Winning the award was a great achievement.',exampleTranslation:'Remporter le prix fut une grande réussite.',level:'B1',category:'work',difficulty:3},
      {id:'en_v040',word:'negotiation',translation:'négociation',pronunciation:'/nɪˌɡoʊʃiˈeɪʃən/',example:'The negotiation took three hours.',exampleTranslation:'La négociation a duré trois heures.',level:'B2',category:'business',difficulty:4},
      {id:'en_v041',word:'nevertheless',translation:'néanmoins',pronunciation:'/ˌnevəðəˈles/',example:'It was difficult. Nevertheless, we succeeded.',exampleTranslation:'C\'était difficile. Néanmoins, nous avons réussi.',level:'B2',category:'connectors',difficulty:5},
      {id:'en_v042',word:'furthermore',translation:'de plus / en outre',pronunciation:'/ˈfɜːðəmɔːr/',example:'Furthermore, the evidence is clear.',exampleTranslation:'De plus, les preuves sont claires.',level:'B2',category:'connectors',difficulty:4},
      {id:'en_v043',word:'however',translation:'cependant',pronunciation:'/haʊˈevər/',example:'I wanted to go. However, it rained.',exampleTranslation:'Je voulais y aller. Cependant, il a plu.',level:'A2',category:'connectors',difficulty:2},
      {id:'en_v044',word:'although',translation:'bien que / quoique',pronunciation:'/ɔːlˈðoʊ/',example:'Although it was cold, we went out.',exampleTranslation:'Bien qu\'il fasse froid, nous sommes sortis.',level:'B1',category:'connectors',difficulty:3},
      {id:'en_v045',word:'suggest',translation:'suggérer / proposer',pronunciation:'/səˈdʒest/',example:'I suggest we meet tomorrow.',exampleTranslation:'Je suggère que nous nous retrouvions demain.',level:'B1',category:'communication',difficulty:3}
    ],
    es: [
      {id:'es_v001',word:'hola',translation:'bonjour/salut',pronunciation:'/ˈo.la/',example:'¡Hola! ¿Cómo estás?',exampleTranslation:'Salut ! Comment vas-tu ?',level:'A1',category:'greetings',difficulty:1},
      {id:'es_v002',word:'gracias',translation:'merci',pronunciation:'/ˈɡɾa.θjas/',example:'Muchas gracias por tu ayuda.',exampleTranslation:'Merci beaucoup pour ton aide.',level:'A1',category:'greetings',difficulty:1},
      {id:'es_v003',word:'por favor',translation:'s\'il vous plaît',pronunciation:'/poɾ faˈβoɾ/',example:'¿Me puedes ayudar, por favor?',exampleTranslation:'Peux-tu m\'aider, s\'il te plaît ?',level:'A1',category:'greetings',difficulty:1},
      {id:'es_v004',word:'casa',translation:'maison',pronunciation:'/ˈka.sa/',example:'Mi casa es muy grande.',exampleTranslation:'Ma maison est très grande.',level:'A1',category:'home',difficulty:1},
      {id:'es_v005',word:'libro',translation:'livre',pronunciation:'/ˈli.βɾo/',example:'Este libro es muy interesante.',exampleTranslation:'Ce livre est très intéressant.',level:'A1',category:'education',difficulty:1},
      {id:'es_v006',word:'agua',translation:'eau',pronunciation:'/ˈa.ɣwa/',example:'Necesito agua, por favor.',exampleTranslation:'J\'ai besoin d\'eau, s\'il vous plaît.',level:'A1',category:'food',difficulty:1},
      {id:'es_v007',word:'familia',translation:'famille',pronunciation:'/faˈmi.lja/',example:'Mi familia vive en Madrid.',exampleTranslation:'Ma famille vit à Madrid.',level:'A1',category:'family',difficulty:1},
      {id:'es_v008',word:'amigo/a',translation:'ami(e)',pronunciation:'/aˈmi.ɣo/',example:'Ella es mi mejor amiga.',exampleTranslation:'Elle est ma meilleure amie.',level:'A1',category:'people',difficulty:1},
      {id:'es_v009',word:'trabajo',translation:'travail',pronunciation:'/tɾaˈβa.xo/',example:'Voy al trabajo en metro.',exampleTranslation:'Je vais au travail en métro.',level:'A1',category:'work',difficulty:1},
      {id:'es_v010',word:'escuela',translation:'école',pronunciation:'/esˈkwe.la/',example:'Los niños van a la escuela.',exampleTranslation:'Les enfants vont à l\'école.',level:'A1',category:'education',difficulty:1},
      {id:'es_v011',word:'bonito/a',translation:'beau/belle / joli(e)',pronunciation:'/boˈni.to/',example:'¡Qué ciudad tan bonita!',exampleTranslation:'Quelle belle ville !',level:'A1',category:'adjectives',difficulty:1},
      {id:'es_v012',word:'grande',translation:'grand(e)',pronunciation:'/ˈɡɾan.de/',example:'Tengo una casa muy grande.',exampleTranslation:'J\'ai une très grande maison.',level:'A1',category:'adjectives',difficulty:1},
      {id:'es_v013',word:'pequeño/a',translation:'petit(e)',pronunciation:'/peˈke.ɲo/',example:'Mi apartamento es muy pequeño.',exampleTranslation:'Mon appartement est très petit.',level:'A1',category:'adjectives',difficulty:2},
      {id:'es_v014',word:'feliz',translation:'heureux/heureuse',pronunciation:'/feˈliθ/',example:'Estoy muy feliz hoy.',exampleTranslation:'Je suis très heureux aujourd\'hui.',level:'A1',category:'emotions',difficulty:1},
      {id:'es_v015',word:'cansado/a',translation:'fatigué(e)',pronunciation:'/kanˈsa.ðo/',example:'Estoy muy cansado después del trabajo.',exampleTranslation:'Je suis très fatigué après le travail.',level:'A1',category:'emotions',difficulty:2},
      {id:'es_v016',word:'ciudad',translation:'ville',pronunciation:'/θjuˈðað/',example:'Madrid es una ciudad maravillosa.',exampleTranslation:'Madrid est une ville merveilleuse.',level:'A1',category:'places',difficulty:2},
      {id:'es_v017',word:'dinero',translation:'argent',pronunciation:'/diˈne.ɾo/',example:'No tengo mucho dinero.',exampleTranslation:'Je n\'ai pas beaucoup d\'argent.',level:'A1',category:'shopping',difficulty:1},
      {id:'es_v018',word:'comida',translation:'nourriture / repas',pronunciation:'/koˈmi.ða/',example:'La comida española es deliciosa.',exampleTranslation:'La nourriture espagnole est délicieuse.',level:'A1',category:'food',difficulty:1},
      {id:'es_v019',word:'tiempo',translation:'temps / météo',pronunciation:'/ˈtjem.po/',example:'¿Qué tiempo hace hoy?',exampleTranslation:'Quel temps fait-il aujourd\'hui ?',level:'A1',category:'weather',difficulty:2},
      {id:'es_v020',word:'importante',translation:'important(e)',pronunciation:'/imporˈtan.te/',example:'Es muy importante estudiar.',exampleTranslation:'Il est très important d\'étudier.',level:'A2',category:'adjectives',difficulty:2}
    ]
  },

  /* ---- Quiz Questions ------------------------------------ */
  quizQuestions: {
    en: [
      {id:'q_en_001',type:'multiple-choice',level:'A1',skill:'grammar',question:'Which form of "to be" is correct? "She ___ a student."',options:['am','is','are','be'],correct:'is',explanation:'"She" is third person singular, so we use "is".'},
      {id:'q_en_002',type:'multiple-choice',level:'A1',skill:'grammar',question:'"___ you a teacher?" — Complete the question.',options:['Am','Is','Are','Be'],correct:'Are',explanation:'For "you" (second person), we use "are".'},
      {id:'q_en_003',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'What does "beautiful" mean?',options:['fatigué','beau/belle','petit','heureux'],correct:'beau/belle',explanation:'"Beautiful" means "beau/belle" in French.'},
      {id:'q_en_004',type:'multiple-choice',level:'A1',skill:'grammar',question:'Choose the correct article: "___ umbrella."',options:['A','An','The','—'],correct:'An',explanation:'"umbrella" starts with a vowel sound, so we use "an".'},
      {id:'q_en_005',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'What is the plural of "child"?',options:['Childs','Childes','Children','Childrens'],correct:'Children',explanation:'"Child" has an irregular plural: "children".'},
      {id:'q_en_006',type:'multiple-choice',level:'A2',skill:'grammar',question:'What is the past tense of "go"?',options:['Goed','Went','Gone','Going'],correct:'Went',explanation:'"go" is an irregular verb. Its simple past form is "went".'},
      {id:'q_en_007',type:'multiple-choice',level:'A2',skill:'grammar',question:'Which is correct? "She ___ to the market yesterday."',options:['go','goes','went','going'],correct:'went',explanation:'Simple past = "went" (irregular form of "go").'},
      {id:'q_en_008',type:'multiple-choice',level:'A2',skill:'grammar',question:'Choose the correct form: "I ___ breakfast every morning."',options:['has','have','having','had'],correct:'have',explanation:'For habits in present simple with "I", use "have".'},
      {id:'q_en_009',type:'multiple-choice',level:'A2',skill:'vocabulary',question:'"However" is used to...',options:['Add information','Show contrast','Give an example','Show result'],correct:'Show contrast',explanation:'"However" = cependant. It introduces a contrasting idea.'},
      {id:'q_en_010',type:'multiple-choice',level:'A2',skill:'grammar',question:'"Did you ___ the movie last night?" — Complete.',options:['see','saw','seen','seeing'],correct:'see',explanation:'After "did", always use the base form of the verb: "see".'},
      {id:'q_en_011',type:'multiple-choice',level:'B1',skill:'grammar',question:'Which sentence uses the Present Perfect correctly?',options:['I have went to Paris last year.','I went to Paris last year.','I have gone to Paris last year.','I have visited Paris last year.'],correct:'I have visited Paris last year.',explanation:'Present Perfect: have/has + past participle. "visited" is the past participle of "visit".'},
      {id:'q_en_012',type:'multiple-choice',level:'B1',skill:'grammar',question:'"I have lived here ___ five years."',options:['since','for','during','ago'],correct:'for',explanation:'Use "for" with a duration of time (5 years, 3 months...).'},
      {id:'q_en_013',type:'multiple-choice',level:'B1',skill:'grammar',question:'Choose the correct modal: "You ___ see a doctor. You look very pale."',options:['should','would','might','could'],correct:'should',explanation:'"Should" expresses advice or recommendation.'},
      {id:'q_en_014',type:'multiple-choice',level:'B1',skill:'vocabulary',question:'What does "nevertheless" mean?',options:['by the way','however/nonetheless','for example','in addition'],correct:'however/nonetheless',explanation:'"Nevertheless" = néanmoins / cependant. It shows contrast.'},
      {id:'q_en_015',type:'multiple-choice',level:'B2',skill:'grammar',question:'Transform to passive: "They produce wine in France."',options:['Wine is produced in France.','Wine was produced in France.','Wine has been produced in France.','Wine produces in France.'],correct:'Wine is produced in France.',explanation:'Present simple passive: subject + is/are + past participle.'},
      {id:'q_en_016',type:'multiple-choice',level:'B2',skill:'grammar',question:'"The report ___ written by the CEO last week."',options:['is','was','has been','will be'],correct:'was',explanation:'Last week = specific past time → Past simple passive: "was written".'},
      {id:'q_en_017',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'What does "water" mean in French?',options:['feu','eau','air','terre'],correct:'eau',explanation:'"Water" = "eau" en français.'},
      {id:'q_en_018',type:'multiple-choice',level:'A1',skill:'grammar',question:'"They ___ my friends." Choose the correct form.',options:['am','is','are','be'],correct:'are',explanation:'"They" is plural third person → "are".'},
      {id:'q_en_019',type:'multiple-choice',level:'A2',skill:'vocabulary',question:'What is the opposite of "happy"?',options:['Sad','Angry','Tired','Bored'],correct:'Sad',explanation:'"Happy" (heureux) ↔ "sad" (triste).'},
      {id:'q_en_020',type:'multiple-choice',level:'B1',skill:'reading',question:'Read: "Although it was raining, we went for a walk." "Although" is used to...',options:['show result','show contrast','add information','give a reason'],correct:'show contrast',explanation:'"Although" (bien que) introduces a contrasting clause.'},
      {id:'q_en_021',type:'multiple-choice',level:'A1',skill:'grammar',question:'What is the correct question form? "He is a doctor."',options:['Is he a doctor?','He is a doctor?','Does he a doctor?','He doctor is?'],correct:'Is he a doctor?',explanation:'For "to be" questions: verb + subject.'},
      {id:'q_en_022',type:'multiple-choice',level:'A2',skill:'grammar',question:'"She studies ___ Mondays." Choose the correct preposition.',options:['in','at','on','for'],correct:'on',explanation:'Use "on" with days of the week: on Monday, on Tuesday...'},
      {id:'q_en_023',type:'multiple-choice',level:'B1',skill:'grammar',question:'Which sentence is in the Present Perfect?',options:['I go to school.','I went to school.','I have been to school.','I will go to school.'],correct:'I have been to school.',explanation:'Present Perfect: have/has + past participle.'},
      {id:'q_en_024',type:'multiple-choice',level:'B2',skill:'grammar',question:'"If I ___ rich, I would travel the world." (Type 2 conditional)',options:['was/were','am','will be','had been'],correct:'was/were',explanation:'Type 2 conditional (hypothetical): If + past simple (was/were), would + infinitive.'},
      {id:'q_en_025',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'What is the translation of "family"?',options:['ami','famille','école','travail'],correct:'famille',explanation:'"Family" = "famille" en français.'},
      {id:'q_en_026',type:'multiple-choice',level:'A2',skill:'vocabulary',question:'"I need to buy some ___." You are thirsty.',options:['food','water','money','books'],correct:'water',explanation:'If you\'re thirsty, you need "water".'},
      {id:'q_en_027',type:'multiple-choice',level:'B1',skill:'grammar',question:'Choose the correct gerund or infinitive: "I enjoy ___ tennis."',options:['play','to play','playing','played'],correct:'playing',explanation:'"Enjoy" is always followed by a gerund (-ing form).'},
      {id:'q_en_028',type:'multiple-choice',level:'B2',skill:'grammar',question:'"She told me that she ___ a new job." (Reported Speech)',options:['has found','had found','finds','will find'],correct:'had found',explanation:'In reported speech, present perfect → past perfect: "has found" → "had found".'},
      {id:'q_en_029',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'What does "teacher" mean?',options:['médecin','étudiant','professeur','directeur'],correct:'professeur',explanation:'"Teacher" = "professeur / enseignant" en français.'},
      {id:'q_en_030',type:'multiple-choice',level:'A2',skill:'grammar',question:'"I ___ my homework yet." (Choose the correct option)',options:["haven't finished","don't finish","didn't finish","wasn't finishing"],correct:"haven't finished",explanation:'"Yet" with present perfect: "haven\'t finished yet" = pas encore fini.'}
    ],
    es: [
      {id:'q_es_001',type:'multiple-choice',level:'A1',skill:'grammar',question:'Choisissez le bon verbe: "Yo ___ español."',options:['soy','estoy','es','están'],correct:'soy',explanation:'Nationalité → SER. Yo → soy.'},
      {id:'q_es_002',type:'multiple-choice',level:'A1',skill:'grammar',question:'"La tienda ___ cerrada." (Le magasin est fermé)',options:['es','está','son','estoy'],correct:'está',explanation:'État temporaire → ESTAR. Ella/La tienda → está.'},
      {id:'q_es_003',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'Que signifie "gracias" ?',options:['bonjour','merci','au revoir','s\'il vous plaît'],correct:'merci',explanation:'"Gracias" = merci en français.'},
      {id:'q_es_004',type:'multiple-choice',level:'A1',skill:'grammar',question:'"¿Cómo ___ tú?" — Utilisez ESTAR (état)',options:['eres','es','estás','está'],correct:'estás',explanation:'État → ESTAR. Tú → estás.'},
      {id:'q_es_005',type:'multiple-choice',level:'A2',skill:'grammar',question:'"Ella ___ al médico ayer." (passé)',options:['va','fue','iba','vaya'],correct:'fue',explanation:'"ir" est irrégulier au passé simple. Ella → fue.'},
      {id:'q_es_006',type:'multiple-choice',level:'A2',skill:'vocabulary',question:'Que signifie "tiempo" ?',options:['temps/météo','argent','nourriture','travail'],correct:'temps/météo',explanation:'"Tiempo" = temps (durée) ET météo en espagnol.'},
      {id:'q_es_007',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'Que signifie "pequeño" ?',options:['grand','joli','petit','fatigué'],correct:'petit',explanation:'"Pequeño/a" = petit(e) en français.'},
      {id:'q_es_008',type:'multiple-choice',level:'A2',skill:'grammar',question:'"Nosotros ___ en Madrid." (localisation)',options:['somos','estamos','son','están'],correct:'estamos',explanation:'Localisation → ESTAR. Nosotros → estamos.'},
      {id:'q_es_009',type:'multiple-choice',level:'B1',skill:'grammar',question:'Comment dit-on "Je viens de finir" (action récente) ?',options:['Acabo de terminar','Termino ahora','He terminado','Terminé'],correct:'Acabo de terminar',explanation:'"Acabar de + infinitif" = venir de + infinitif. Action qui vient de se terminer.'},
      {id:'q_es_010',type:'multiple-choice',level:'A1',skill:'vocabulary',question:'"¡Hola!" signifie ?',options:['Au revoir','Merci','Bonjour / Salut','S\'il vous plaît'],correct:'Bonjour / Salut',explanation:'"¡Hola!" = Bonjour / Salut (salutation universelle).'}
    ]
  },

  /* ---- Placement Tests ------------------------------------ */
  placementTests: {
    en: [
      {id:'pt_en_01',difficulty:1,level:'A1',question:'Which is correct? "___ are you?" (Greeting)',options:['What','How','Who','Where'],correct:'How',explanation:'"How are you?" = Comment vas-tu ?'},
      {id:'pt_en_02',difficulty:1,level:'A1',question:'"I ___ a student." Complete.',options:['am','is','are','be'],correct:'am',explanation:'"I" always takes "am".'},
      {id:'pt_en_03',difficulty:2,level:'A1',question:'What is the plural of "child"?',options:['Childs','Children','Childes','Childrens'],correct:'Children',explanation:'Irregular plural: child → children.'},
      {id:'pt_en_04',difficulty:2,level:'A2',question:'What is the past tense of "see"?',options:['Seed','Sawed','Saw','Seen'],correct:'Saw',explanation:'"see" is irregular: see → saw (past).'},
      {id:'pt_en_05',difficulty:3,level:'A2',question:'"I ___ never eaten sushi." Choose the right form.',options:['have','has','did','am'],correct:'have',explanation:'Present Perfect: "I have never eaten".'},
      {id:'pt_en_06',difficulty:3,level:'B1',question:'"She told me that she ___ tired." (Reported speech)',options:['is','was','has been','will be'],correct:'was',explanation:'In reported speech, is → was (backshift).'},
      {id:'pt_en_07',difficulty:4,level:'B1',question:'Which use of Present Perfect is WRONG?',options:['I have visited Japan twice.','I have lived here since 2015.','I have seen him yesterday.','She has just left.'],correct:'I have seen him yesterday.',explanation:'"Yesterday" is a specific past time → use Simple Past, not Present Perfect.'},
      {id:'pt_en_08',difficulty:4,level:'B2',question:'"The contract ___ signed before the meeting." (Passive)',options:['was','is','had been','will be'],correct:'had been',explanation:'Action completed before another past event → Past Perfect Passive.'},
      {id:'pt_en_09',difficulty:5,level:'B2',question:'Which word is a synonym of "ubiquitous"?',options:['Rare','Everywhere','Large','Important'],correct:'Everywhere',explanation:'"Ubiquitous" = omnipresent, found everywhere.'},
      {id:'pt_en_10',difficulty:5,level:'C1',question:'"Had I known about the problem, I ___ earlier." (Type 3 conditional)',options:['would have come','would come','will come','had come'],correct:'would have come',explanation:'Type 3 conditional: If + past perfect → would have + past participle.'},
      {id:'pt_en_11',difficulty:1,level:'A1',question:'What does "goodbye" mean in French?',options:['Bonjour','Merci','Au revoir','S\'il vous plaît'],correct:'Au revoir',explanation:'"Goodbye" = "Au revoir".'},
      {id:'pt_en_12',difficulty:2,level:'A1',question:'Choose the correct article: "___ honest man"',options:['A','An','The','—'],correct:'An',explanation:'"honest" starts with a vowel sound (h is silent), so "an".'},
      {id:'pt_en_13',difficulty:3,level:'A2',question:'"She goes to school ___ bus." Choose the preposition.',options:['with','in','by','on'],correct:'by',explanation:'"By bus/car/train" = en bus/voiture/train.'},
      {id:'pt_en_14',difficulty:3,level:'B1',question:'"I enjoy ___ music." Choose the correct form.',options:['listen','to listen','listening','listened'],correct:'listening',explanation:'"Enjoy" is followed by gerund (-ing).'},
      {id:'pt_en_15',difficulty:4,level:'B1',question:'Which word means "néanmoins" in English?',options:['Although','Furthermore','Nevertheless','Therefore'],correct:'Nevertheless',explanation:'"Nevertheless" = néanmoins (shows contrast).'},
      {id:'pt_en_16',difficulty:1,level:'A1',question:'Which of these is a greeting?',options:['Goodbye','Thank you','Good morning','Sorry'],correct:'Good morning',explanation:'"Good morning" is a morning greeting.'},
      {id:'pt_en_17',difficulty:2,level:'A2',question:'"We went to Paris ___ 2022." Choose the correct word.',options:['in','on','at','by'],correct:'in',explanation:'Use "in" with years: in 2022.'},
      {id:'pt_en_18',difficulty:4,level:'B2',question:'Which sentence is in the passive voice?',options:['She wrote the report.','The report was written.','She was writing the report.','They wrote the report.'],correct:'The report was written.',explanation:'Passive: "be + past participle". Subject receives the action.'},
      {id:'pt_en_19',difficulty:3,level:'B1',question:'"You ___ exercise more. It\'s good for your health." (Advice)',options:['must','should','will','can'],correct:'should',explanation:'"Should" = devrais. Used for advice.'},
      {id:'pt_en_20',difficulty:5,level:'C1',question:'"The company\'s profits have soared despite the economic _____." Choose the best word.',options:['downturn','improvement','expansion','stability'],correct:'downturn',explanation:'"Downturn" = récession/ralentissement. The sentence means profits grew despite a bad economy.'},
      {id:'pt_en_21',difficulty:1,level:'A1',question:'"They ___ from Spain." Complete.',options:['is','am','are','be'],correct:'are',explanation:'"They" takes "are".'},
      {id:'pt_en_22',difficulty:1,level:'A1',question:'What is the opposite of "big"?',options:['Tall','Small','Fast','New'],correct:'Small',explanation:'"Big" (grand) ↔ "Small" (petit).'},
      {id:'pt_en_23',difficulty:2,level:'A1',question:'"___ you like coffee?" Complete the question.',options:['Does','Do','Are','Is'],correct:'Do',explanation:'Present simple questions with "you" use "Do".'},
      {id:'pt_en_24',difficulty:2,level:'A2',question:'"Yesterday, I ___ to the cinema." Complete.',options:['go','went','gone','going'],correct:'went',explanation:'Past simple of "go" is "went".'},
      {id:'pt_en_25',difficulty:2,level:'A2',question:'"This book is ___ than that one." (Comparative)',options:['interesting','more interesting','most interesting','interestinger'],correct:'more interesting',explanation:'Long adjectives form comparatives with "more + adjective".'},
      {id:'pt_en_26',difficulty:3,level:'A2',question:'"There isn\'t ___ milk left in the fridge."',options:['many','some','any','a few'],correct:'any',explanation:'Use "any" in negative sentences with uncountable nouns.'},
      {id:'pt_en_27',difficulty:3,level:'B1',question:'"If it rains tomorrow, we ___ at home."',options:['stay','stayed','will stay','would stay'],correct:'will stay',explanation:'First conditional: If + present simple → will + verb.'},
      {id:'pt_en_28',difficulty:3,level:'B1',question:'"I\'ve been working here ___ three years."',options:['since','for','during','ago'],correct:'for',explanation:'Use "for" with a duration (three years).'},
      {id:'pt_en_29',difficulty:4,level:'B2',question:'"I wish I ___ speak Japanese fluently."',options:['can','could','will','may'],correct:'could',explanation:'"Wish + past simple/could" expresses an unreal present desire.'},
      {id:'pt_en_30',difficulty:5,level:'C1',question:'"Scarcely ___ the door when the phone rang."',options:['I had opened','had I opened','I opened','did I opened'],correct:'had I opened',explanation:'Negative/restrictive adverb at the start ("Scarcely") triggers subject-auxiliary inversion.'}
    ],
    es: [
      {id:'pt_es_01',difficulty:1,level:'A1',question:'"Yo ___ español." (nationalité)',options:['estoy','soy','es','está'],correct:'soy',explanation:'Nationalité → SER. Yo → soy.'},
      {id:'pt_es_02',difficulty:1,level:'A1',question:'Que signifie "gracias" ?',options:['bonjour','au revoir','merci','s\'il vous plaît'],correct:'merci',explanation:'"Gracias" = merci.'},
      {id:'pt_es_03',difficulty:2,level:'A1',question:'"La tienda ___ cerrada." (état temporaire)',options:['es','son','estoy','está'],correct:'está',explanation:'État temporaire → ESTAR. Ella → está.'},
      {id:'pt_es_04',difficulty:2,level:'A2',question:'"Ayer ella ___ al mercado." (passé)',options:['va','fue','iba','vaya'],correct:'fue',explanation:'"ir" irrégulier au passé : fue.'},
      {id:'pt_es_05',difficulty:3,level:'A2',question:'Comment conjugue-t-on "hablar" à la 1ère personne du passé ?',options:['hablé','hablaste','habló','hablaba'],correct:'hablé',explanation:'Passé simple, yo : terminaison -é pour les verbes en -AR.'},
      {id:'pt_es_06',difficulty:3,level:'B1',question:'"Si tuviera dinero, ___ un viaje." (conditionnel)',options:['haría','hago','haré','hice'],correct:'haría',explanation:'Conditionnel présent (si + imparfait du subjonctif → conditionnel).'},
      {id:'pt_es_07',difficulty:1,level:'A1',question:'Comment dit-on "Au revoir" en espagnol ?',options:['Hola','Gracias','Hasta luego','Por favor'],correct:'Hasta luego',explanation:'"Hasta luego" = À bientôt / Au revoir.'},
      {id:'pt_es_08',difficulty:4,level:'B1',question:'Que signifie "sin embargo" ?',options:['de plus','cependant','par exemple','en résumé'],correct:'cependant',explanation:'"Sin embargo" = cependant / néanmoins.'},
      {id:'pt_es_09',difficulty:2,level:'A1',question:'"¿Cómo ___ tú?" (demander comment quelqu\'un va)',options:['eres','es','estás','está'],correct:'estás',explanation:'État → ESTAR. Tú → estás.'},
      {id:'pt_es_10',difficulty:4,level:'B2',question:'"La carta ___ escrita por el director." (passif)',options:['es','fue','ha sido','será'],correct:'fue',explanation:'Passé passif en espagnol : fue + participe passé.'},
      {id:'pt_es_11',difficulty:1,level:'A1',question:'"Nosotros ___ estudiantes." (identité)',options:['estamos','somos','son','sois'],correct:'somos',explanation:'Identité → SER. Nosotros → somos.'},
      {id:'pt_es_12',difficulty:1,level:'A1',question:'Que signifie "por favor" ?',options:['merci','pardon','s\'il vous plaît','de rien'],correct:'s\'il vous plaît',explanation:'"Por favor" = s\'il vous plaît.'},
      {id:'pt_es_13',difficulty:2,level:'A2',question:'"Me ___ mucho la música." (gustar)',options:['gusta','gustan','gusto','gustas'],correct:'gusta',explanation:'"La música" est singulier → me gusta.'},
      {id:'pt_es_14',difficulty:2,level:'A2',question:'"Mañana ___ a Madrid." (futur proche)',options:['voy','fui','iba','iré'],correct:'voy',explanation:'Présent ou "ir a + infinitif" : Mañana voy a Madrid.'},
      {id:'pt_es_15',difficulty:3,level:'B1',question:'"Espero que tú ___ un buen día." (subjonctif)',options:['tienes','tengas','tendrás','tenías'],correct:'tengas',explanation:'Après "espero que", on utilise le subjonctif présent : tengas.'},
      {id:'pt_es_16',difficulty:3,level:'B1',question:'"Llevo dos años ___ español."',options:['estudiar','estudiando','estudiado','estudio'],correct:'estudiando',explanation:'"Llevar + durée + gérondif" exprime une action continue.'},
      {id:'pt_es_17',difficulty:4,level:'B2',question:'"No creo que él ___ la verdad."',options:['dice','diga','dirá','decía'],correct:'diga',explanation:'Opinion négative ("No creo que") → subjonctif : diga.'},
      {id:'pt_es_18',difficulty:4,level:'B2',question:'Que signifie l\'expression "tomar el pelo" ?',options:['se coiffer','plaisanter / se moquer','se dépêcher','perdre patience'],correct:'plaisanter / se moquer',explanation:'"Tomar el pelo a alguien" = faire marcher quelqu\'un / plaisanter.'}
    ],
    fr: [
      {id:'pt_fr_01',difficulty:1,level:'A1',question:'"Je ___ étudiant." Complétez.',options:['es','est','suis','sommes'],correct:'suis',explanation:'Avec "je", le verbe être se conjugue "suis".'},
      {id:'pt_fr_02',difficulty:1,level:'A1',question:'Quel est le contraire de "grand" ?',options:['gros','petit','long','haut'],correct:'petit',explanation:'"Grand" ↔ "Petit".'},
      {id:'pt_fr_03',difficulty:1,level:'A1',question:'"Nous ___ à Paris." (verbe avoir ou être ?)',options:['avons','sommes','êtes','sont'],correct:'sommes',explanation:'Localisation → verbe être : "Nous sommes à Paris".'},
      {id:'pt_fr_04',difficulty:2,level:'A1',question:'Choisissez l\'article correct : "___ pomme rouge"',options:['Le','La','Les','Un'],correct:'La',explanation:'"Pomme" est féminin singulier → "La pomme".'},
      {id:'pt_fr_05',difficulty:2,level:'A2',question:'"Hier, il ___ au cinéma." (passé composé)',options:['est allé','a allé','va','ira'],correct:'est allé',explanation:'Le verbe "aller" utilise l\'auxiliaire "être" au passé composé.'},
      {id:'pt_fr_06',difficulty:2,level:'A2',question:'"Elle parle ___ français que son frère." (comparatif)',options:['plus bien','meilleur','mieux','bon'],correct:'mieux',explanation:'Le comparatif de l\'adverbe "bien" est "mieux".'},
      {id:'pt_fr_07',difficulty:3,level:'A2',question:'"Tu veux du café ? — Oui, j\'___ veux bien."',options:['y','en','le','lui'],correct:'en',explanation:'On remplace "du + nom" par le pronom "en".'},
      {id:'pt_fr_08',difficulty:3,level:'B1',question:'"Si j\'avais le temps, je ___ un livre."',options:['lis','lirai','lirais','ai lu'],correct:'lirais',explanation:'Si + imparfait → conditionnel présent : "je lirais".'},
      {id:'pt_fr_09',difficulty:3,level:'B1',question:'"Il faut que tu ___ tes devoirs." (subjonctif)',options:['fais','fasses','feras','as fait'],correct:'fasses',explanation:'Après "il faut que", on emploie le subjonctif : "fasses".'},
      {id:'pt_fr_10',difficulty:4,level:'B1',question:'Que signifie "cependant" ?',options:['pourtant / néanmoins','par conséquent','en premier lieu','en résumé'],correct:'pourtant / néanmoins',explanation:'"Cependant" exprime l\'opposition, comme "néanmoins".'},
      {id:'pt_fr_11',difficulty:4,level:'B2',question:'"Bien qu\'il ___ fatigué, il a continué."',options:['est','était','soit','sera'],correct:'soit',explanation:'"Bien que" est toujours suivi du subjonctif : "soit".'},
      {id:'pt_fr_12',difficulty:4,level:'B2',question:'Quelle phrase est à la voix passive ?',options:['Le chef prépare le repas.','Le repas est préparé par le chef.','Le chef a préparé le repas.','Le chef va préparer le repas.'],correct:'Le repas est préparé par le chef.',explanation:'Voix passive : sujet subissant l\'action + "être" + participe passé.'},
      {id:'pt_fr_13',difficulty:1,level:'A1',question:'"Vous ___ français ?" Complétez.',options:['es','êtes','sont','sommes'],correct:'êtes',explanation:'Avec "vous", le verbe être se conjugue "êtes".'},
      {id:'pt_fr_14',difficulty:2,level:'A2',question:'"Demain, nous ___ nos amis." (futur simple)',options:['voyons','avons vu','verrons','voyions'],correct:'verrons',explanation:'Futur simple irrégulier de "voir" : nous verrons.'},
      {id:'pt_fr_15',difficulty:3,level:'B1',question:'"C\'est la ville ___ je suis né."',options:['que','qui','où','dont'],correct:'où',explanation:'Pour un lieu, on utilise le pronom relatif "où".'},
      {id:'pt_fr_16',difficulty:5,level:'C1',question:'"Quoique vous ___, je ne changerai pas d\'avis."',options:['dites','disiez','direz','avez dit'],correct:'disiez',explanation:'"Quoique" (concession) demande le subjonctif : "disiez".'}
    ]
  },

  /* ---- Badges ------------------------------------------- */
  badges: [
    {id:'first_lesson',    name:'Premier Pas',          icon:'🎓', description:'Compléter votre première leçon',                xp:50},
    {id:'first_quiz',      name:'Premier Test',         icon:'✏️', description:'Passer votre premier quiz',                     xp:50},
    {id:'streak_3',        name:'En Feu',               icon:'🔥', description:'3 jours consécutifs d\'étude',                  xp:100},
    {id:'streak_7',        name:'Semaine Parfaite',     icon:'⚡', description:'7 jours consécutifs',                           xp:200},
    {id:'streak_30',       name:'Mois de Fer',          icon:'💎', description:'30 jours consécutifs',                          xp:500},
    {id:'words_10',        name:'Vocabulaire Naissant', icon:'🌱', description:'10 mots appris',                                xp:50},
    {id:'words_50',        name:'Collecteur de Mots',  icon:'📚', description:'50 mots appris',                                xp:150},
    {id:'words_100',       name:'Lexique Expert',       icon:'🏆', description:'100 mots appris',                               xp:300},
    {id:'words_500',       name:'Dictionnaire Vivant',  icon:'📖', description:'500 mots appris',                               xp:1000},
    {id:'quiz_perfect',    name:'Score Parfait',        icon:'⭐', description:'Réussir un quiz à 100%',                        xp:200},
    {id:'quiz_5',          name:'Sériophile',           icon:'🎯', description:'Compléter 5 quiz',                              xp:150},
    {id:'level_a2',        name:'Niveau A2',            icon:'🎖️', description:'Atteindre le niveau A2',                        xp:300},
    {id:'level_b1',        name:'Niveau B1',            icon:'🚀', description:'Atteindre le niveau B1',                        xp:500},
    {id:'level_b2',        name:'Niveau B2',            icon:'💫', description:'Atteindre le niveau B2',                        xp:800},
    {id:'polyglot',        name:'Polyglotte',           icon:'🌍', description:'Étudier 3 langues différentes',                 xp:500},
    {id:'conversation_10', name:'Bavard',               icon:'💬', description:'10 conversations avec le Professeur IA',        xp:150},
    {id:'voice_first',     name:'Première Voix',        icon:'🎙️', description:'Premier exercice de reconnaissance vocale',     xp:100},
    {id:'early_bird',      name:'Lève-tôt',             icon:'🌅', description:'Étudier avant 8h du matin',                    xp:100},
    {id:'night_owl',       name:'Noctambule',           icon:'🦉', description:'Étudier après 22h',                            xp:100},
    {id:'perfectionist',   name:'Perfectionniste',      icon:'💯', description:'5 quiz parfaits consécutifs',                   xp:400},
    {id:'lessons_10',      name:'Assidu',               icon:'📅', description:'10 leçons complétées',                         xp:200},
    {id:'marathon',        name:'Marathon',             icon:'🏃', description:'Étudier 60 minutes en une journée',             xp:300}
  ],

  /* ---- Daily Challenges Pool ----------------------------- */
  dailyChallenges: [
    {id:'dc_01',title:'Sprint Vocabulaire', description:'Apprendre 5 nouveaux mots',      type:'vocabulary',target:5,  xpReward:30,icon:'📝'},
    {id:'dc_02',title:'Quiz Express',       description:'Réussir un quiz avec 80%+',      type:'quiz',       target:80, xpReward:50,icon:'✏️'},
    {id:'dc_03',title:'Leçon du Jour',      description:'Compléter une leçon',            type:'lesson',     target:1,  xpReward:60,icon:'📚'},
    {id:'dc_04',title:'Révision Éclairs',   description:'Réviser 10 flashcards',          type:'flashcard',  target:10, xpReward:40,icon:'🃏'},
    {id:'dc_05',title:'Conversation',       description:'5 échanges avec le Professeur IA',type:'chat',      target:5,  xpReward:45,icon:'💬'},
    {id:'dc_06',title:'Prononciation',      description:'Faire 3 exercices vocaux',       type:'voice',      target:3,  xpReward:50,icon:'🎙️'},
    {id:'dc_07',title:'Perfectionniste',    description:'Réussir un quiz à 100%',         type:'quiz_perfect',target:100,xpReward:100,icon:'⭐'},
    {id:'dc_08',title:'Grammairien',        description:'Compléter un exercice de grammaire',type:'grammar',target:1,xpReward:40,icon:'📐'}
  ],

  /* ---- Leaderboard (simulated) --------------------------- */
  leaderboard: [
    {name:'Marie D.',  avatar:'MD', xp:15420, level:'Expert',      streak:42, lang:'🇬🇧 🇩🇪'},
    {name:'Carlos R.', avatar:'CR', xp:12800, level:'Avancé',      streak:28, lang:'🇫🇷 🇮🇹'},
    {name:'Yuki T.',   avatar:'YT', xp:11200, level:'Avancé',      streak:15, lang:'🇬🇧 🇯🇵'},
    {name:'Ahmed B.',  avatar:'AB', xp:9500,  level:'Intermédiaire',streak:7,  lang:'🇫🇷 🇬🇧'},
    {name:'Sofia L.',  avatar:'SL', xp:8900,  level:'Intermédiaire',streak:21, lang:'🇩🇪 🇪🇸'},
    {name:'Pierre M.', avatar:'PM', xp:7200,  level:'Intermédiaire',streak:5,  lang:'🇬🇧'},
    {name:'Emma W.',   avatar:'EW', xp:6100,  level:'Apprenti',    streak:12, lang:'🇪🇸 🇮🇹'},
    {name:'Liu W.',    avatar:'LW', xp:5400,  level:'Apprenti',    streak:3,  lang:'🇫🇷'}
  ],

  /* ---- Chat Scenarios ------------------------------------ */
  chatScenarios: [
    {id:'restaurant',  title:'Au Restaurant',       icon:'🍽️', description:'Commander un repas, demander l\'addition'},
    {id:'airport',     title:'À l\'Aéroport',       icon:'✈️', description:'Enregistrement, contrôle de sécurité'},
    {id:'shopping',    title:'Faire du Shopping',   icon:'🛍️', description:'Demander une taille, négocier un prix'},
    {id:'job_interview',title:'Entretien d\'Embauche',icon:'💼',description:'Parler de son expérience professionnelle'},
    {id:'doctor',      title:'Chez le Médecin',     icon:'🏥', description:'Décrire des symptômes, prendre un rendez-vous'},
    {id:'hotel',       title:'À l\'Hôtel',          icon:'🏨', description:'Faire une réservation, se plaindre d\'un problème'},
    {id:'phone_call',  title:'Appel Téléphonique',  icon:'📞', description:'Passer un appel professionnel formel'},
    {id:'weather',     title:'Parler de la Météo',  icon:'🌤️', description:'Décrire le temps, faire des prévisions'},
    {id:'directions',  title:'Demander son Chemin', icon:'🗺️', description:'Naviguer dans une ville inconnue'},
    {id:'family',      title:'Parler de sa Famille',icon:'👨‍👩‍👧', description:'Décrire les membres de sa famille'}
  ],

  /* ---- AI Teacher Knowledge Base ------------------------- */
  teacherResponses: {
    grammar: {
      'to be': 'Le verbe "to be" se conjugue ainsi : I am, You are, He/She/It is, We are, They are. Pour les négations, ajoutez "not" : I am not, You are not...',
      'past simple': 'Le passé simple anglais s\'utilise pour des actions terminées dans le passé. Les verbes réguliers prennent "-ed" (walked, played). Les verbes irréguliers ont des formes à mémoriser (go→went, eat→ate).',
      'present perfect': 'Le present perfect se forme avec have/has + participe passé. Il relie le passé au présent : "I have visited London" (j\'ai visité Londres, à un moment de ma vie).',
      'passive voice': 'La voix passive se forme avec "to be" + participe passé. Ex: "The book was written by Hemingway." On l\'utilise quand l\'agent est inconnu ou sans importance.',
    },
    vocabulary: {
      default: 'Excellent ! Continuez à pratiquer votre vocabulaire. La répétition espacée est la clé de la mémorisation à long terme.'
    },
    conversation: {
      restaurant: {
        en: [
          {user: 'Hello, I\'d like a table for two, please.', ai: 'Of course! Right this way. Here is your menu. Can I get you something to drink to start?'},
          {user: 'Yes, two glasses of water, please.', ai: 'Certainly. Are you ready to order, or do you need a few more minutes?'},
          {user: 'I\'ll have the salmon and my friend will have the pasta.', ai: 'Excellent choices! And would you like any starters or dessert?'},
          {user: 'Could we have the bill, please?', ai: 'Of course! That will be €45. Would you like to pay by card or cash?'}
        ]
      }
    }
  }
};


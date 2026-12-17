// Marathi translations.
// Long-form per-square commentary and deep loka content are sourced from
// descriptions.mr.html and lokas.mr.html via the prebuild scripts. Any
// square not yet translated falls back to its English entry on a
// per-key basis.

import en from './en.js';
import { squareDetails as squareDetailsMr } from '../squareDetails.mr.js';
import { squareDetailsMore as squareDetailsMrMore } from '../squareDetails.mr.more.js';
import { lokaDetails as lokaDetailsMr } from '../lokaDetails.mr.js';

// Squares 37–72 come from squareDetails.mr.more.js until descriptions.mr.html covers them.
const mergedSquareDetails = { ...en.squareDetails, ...squareDetailsMrMore, ...squareDetailsMr };
const mergedLokaDetails = { ...en.lokaDetails, ...lokaDetailsMr };

export default {
  code: 'mr',
  name: 'MR',
  label: 'मराठी',

  ui: {
    title: 'मोक्षपट',
    rollDice: '',
    movementKarma: 'गती हेच कर्म आहे',
    roll: 'खेळा',
    learnAboutRealms: 'लोकांविषयी जाणून घ्या',
    spiritualRealms: 'आठ आध्यात्मिक लोक',
    cells: 'घरे',
    more: 'अधिक',
    moreAbout: 'अधिक माहिती',
    close: 'बंद करा',
    ok: 'ठीक',
    forFeedback: 'अभिप्रायासाठी संपर्क',
    authorLine: 'लेखक: नितीन टी. देशमुख →',

    essence: 'सार',
    theme: 'विषय',
    keyCells: 'महत्त्वाची घरे',
    wayOut: 'मुक्तीचा मार्ग',
    square: 'घर',
    moreDetails: 'अधिक माहिती',
    continueJourney: 'प्रवास सुरू ठेवा',
    noCommentary: 'या घरासाठी विस्तृत भाष्य उपलब्ध नाही.',

    aLadderAppears: 'शिडी प्रकटली',
    youHaveClimbed: 'तुम्ही चढलात',
    lifted: 'उचलले',
    riseContinue: 'उठा व पुढे जा',

    serpentStrikes: 'सर्पदंश',
    bittenBy: 'दंश झाला',
    pulledDown: 'खाली ओढले',
    endureContinue: 'सहन करा व पुढे जा',

    youHaveReached: 'तुम्ही पोहोचलात',
    lokaOf: (n) => `लोक ${n} / ८`,
    movingTo: 'पुढे जात आहात',

    ultimateLiberation: 'अंतिम मुक्ती',
    youHaveAttained: 'तुम्ही प्राप्त केलात',
    soulMerged: 'आत्मा मूळ स्रोतात विलीन झाला',
    playAgain: 'पुन्हा खेळा',
    brahmanLokaCaption: 'ब्रह्म-लोक • लोक ८/८',
    mokshaTagline: 'मोक्ष',
    backTo: (name) => `पुन्हा ${name}ात`,
    consoleMsg: 'प्रत्येक पतन एक धडा आहे. पुन्हा उभे राहा.',
    rollToContinue: 'पुढे जाण्यासाठी फासा टाका',
  },

  squaresData: {
    1:  { name: 'जन्म',         translation: 'जन्म',             meaning: 'तुमच्या प्रवासाचा प्रारंभ.' },
    2:  { name: 'माया',         translation: 'भ्रम',             meaning: 'सत्य लपवणारी शक्ती.' },
    3:  { name: 'क्रोध',        translation: 'राग',              meaning: 'अपेक्षाभंगातून उद्भवणारी भावनिक उष्णता.' },
    4:  { name: 'लोभ',         translation: 'लोभ',              meaning: 'गरजेपेक्षा अधिकाची तृष्णा.' },
    5:  { name: 'भू-लोक',       translation: 'भौतिक तल',         meaning: 'पाच इंद्रियांचे जग.' },
    6:  { name: 'मोह',          translation: 'मोह',              meaning: 'सांसारिक वस्तूंमध्ये गुंतणे.' },
    7:  { name: 'मद',           translation: 'गर्व',             meaning: 'इतरांपेक्षा श्रेष्ठतेची भावना.' },
    8:  { name: 'काम',          translation: 'काम',              meaning: 'इच्छा व प्राप्तीचे चक्र.' },
    9:  { name: 'तप',           translation: 'तप',               meaning: 'मन व देहावर अनुशासन.' },
    10: { name: 'गंधर्व',         translation: 'सुसंवाद',           meaning: 'आकर्षणे पार केल्यावरचा आनंद.' },
    11: { name: 'ईर्ष्या',       translation: 'मत्सर',            meaning: 'दुसऱ्यांच्या यशामुळे होणारे दु:ख.' },
    12: { name: 'अंतरिक्ष',      translation: 'सूक्ष्म तल',         meaning: 'संक्रमणाची अवस्था.' },
    13: { name: 'भुवलोक',       translation: 'मनोलोक',           meaning: 'अंतर्गत वाढीचे क्षेत्र.' },
    14: { name: 'नागलोक',       translation: 'कल्पनालोक',         meaning: 'अवास्तव स्वप्नांमध्ये हरवणे.' },
    15: { name: 'मत्सर्य',       translation: 'द्वेष',             meaning: 'दुसऱ्यांच्या प्रतिष्ठेचा द्वेष.' },
    16: { name: 'दया',          translation: 'करुणा',             meaning: 'सर्व जीवांप्रती दयाळूपणा.' },
    17: { name: 'हर्ष',          translation: 'आनंद',             meaning: 'तारुण्यातील उल्हास.' },
    18: { name: 'दाना',         translation: 'दान',               meaning: 'निःस्वार्थ देणे.' },
    19: { name: 'कर्म-योग',     translation: 'निष्काम कर्म',       meaning: 'फलाची अपेक्षा न ठेवता कर्तव्य.' },
    20: { name: 'सुसंगती',       translation: 'सुसंगत',            meaning: 'सत्संगाचे प्रभाव.' },
    21: { name: 'प्रायश्चित्त',   translation: 'प्रायश्चित्त',       meaning: 'भूतकाळातील चुका सुधारणे.' },
    22: { name: 'धर्म',          translation: 'धर्म',              meaning: 'नैतिक नियमांनुसार जगणे.' },
    23: { name: 'स्वर्ग',        translation: 'स्वर्ग',             meaning: 'सत्कर्मांचे फल.' },
    24: { name: 'कुसंगती',       translation: 'कुसंगत',            meaning: 'अनिष्ट प्रभाव.' },
    25: { name: 'यक्ष',         translation: 'रक्षक',             meaning: 'अंतर्गत संपत्तीचे रक्षण.' },
    26: { name: 'दुःख',         translation: 'दु:ख',              meaning: 'आसक्तीतून येणारी पीडा.' },
    27: { name: 'परमार्थ',      translation: 'परमार्थ',            meaning: 'इतरांना प्राधान्य देणे.' },
    28: { name: 'सुधर्म',        translation: 'स्वधर्म',            meaning: 'आपल्या खऱ्या सामर्थ्यानुसार आचरण.' },
    29: { name: 'अधर्म',        translation: 'अधर्म',             meaning: 'हानिकारक कृती.' },
    30: { name: 'उत्तमगती',     translation: 'उन्नती',            meaning: 'सकारात्मक सवयी रुजवणे.' },
    31: { name: 'यक्ष',         translation: 'दिव्य ऊर्जा',         meaning: 'दिव्य शक्तीशी संपर्क.' },
    32: { name: 'महालौक',       translation: 'ऋषी लोक',           meaning: 'मन व बुद्धीचा समतोल.' },
    33: { name: 'गंध',          translation: 'गंध',               meaning: 'पृथ्वीचे मूळ तत्त्व.' },
    34: { name: 'रस',           translation: 'रस',                meaning: 'संतुलित आस्वाद.' },
    35: { name: 'नरक',          translation: 'नरक',              meaning: 'सत्य नाकारल्याचे दु:ख.' },
    36: { name: 'स्वच्छ',        translation: 'पवित्रता',          meaning: 'प्रामाणिकपणा व पारदर्शकता.' },
    37: { name: 'ज्ञान',         translation: 'ज्ञान',             meaning: 'खऱ्या स्वरूपाची ओळख.' },
    38: { name: 'प्राण',         translation: 'प्राण',             meaning: 'प्राणशक्ती.' },
    39: { name: 'अपान',         translation: 'विसर्जन',           meaning: 'जुने सोडून देणे.' },
    40: { name: 'व्यान',         translation: 'अभिसरण',          meaning: 'प्राणशक्तीचे वहन.' },
    41: { name: 'जनलोक',       translation: 'मनुष्यता',          meaning: 'स्वच्छ, निरपेक्ष दृष्टी.' },
    42: { name: 'अग्नी',         translation: 'अग्नी',             meaning: 'रूपांतर.' },
    43: { name: 'मनुष्य',        translation: 'मानवता',            meaning: 'जाणीवपूर्ण मानव.' },
    44: { name: 'अविद्या',       translation: 'अज्ञान',            meaning: 'सत्याचे न-जाणणे.' },
    45: { name: 'सुविद्या',      translation: 'श्रेष्ठ विद्या',      meaning: 'मुक्तीकडे नेणारा मार्ग.' },
    46: { name: 'विवेक',        translation: 'विवेक',             meaning: 'सत्य व भ्रमातील भेद ओळखणे.' },
    47: { name: 'सरस्वती',       translation: 'विद्या',             meaning: 'समतोल ज्ञान.' },
    48: { name: 'यमुना',         translation: 'कृती',              meaning: 'सूर्यनाडीची ऊर्जा.' },
    49: { name: 'गंगा',          translation: 'शांती',             meaning: 'चंद्रनाडीची ऊर्जा.' },
    50: { name: 'तपोलोक',       translation: 'तपोलोक',           meaning: 'अनुशासनातून शुद्धी.' },
    51: { name: 'पृथ्वी',         translation: 'पृथ्वी',            meaning: 'भौतिक कर्तव्ये.' },
    52: { name: 'हिंसा',         translation: 'हिंसा',             meaning: 'हानिकारक कृती.' },
    53: { name: 'जल',           translation: 'जल',                meaning: 'जीवनाचा प्रवाह.' },
    54: { name: 'भक्ती',         translation: 'भक्ती',             meaning: 'संपूर्ण प्रेम व समर्पण.' },
    55: { name: 'अहंकार',       translation: 'अहंकार',            meaning: '"मी"पणाचा खोटा भाव.' },
    56: { name: 'ॐ',            translation: 'ॐकार',             meaning: 'आदिनाद.' },
    57: { name: 'वायु',          translation: 'वायू',              meaning: 'सूक्ष्म ऊर्जेची हालचाल.' },
    58: { name: 'तेज',           translation: 'तेज',               meaning: 'अंतर्गत प्रकाश.' },
    59: { name: 'सत्यलोक',      translation: 'सत्यलोक',           meaning: 'विचारांवर पूर्ण नियंत्रण.' },
    60: { name: 'सुबुद्धी',       translation: 'सद्बुद्धी',          meaning: 'चांगल्यासाठी वापरलेली बुद्धी.' },
    61: { name: 'दुर्बुद्धी',      translation: 'दुर्बुद्धी',         meaning: 'हानी करणारी चलाखी.' },
    62: { name: 'सुख',           translation: 'सुख',              meaning: 'स्थिर अंतःशांती.' },
    63: { name: 'तामस',         translation: 'जडता',              meaning: 'आळस व स्थैर्य.' },
    64: { name: 'प्रकृती',        translation: 'प्रकृती',           meaning: 'भौतिक ऊर्जा.' },
    65: { name: 'उरंत',          translation: 'अंतराकाश',         meaning: 'विस्तारित जाणीव.' },
    66: { name: 'आनंद',         translation: 'आनंद',             meaning: 'शुद्ध, स्वतंत्र हर्ष.' },
    67: { name: 'शिव',           translation: 'शुद्ध जाणीव',       meaning: 'अज्ञानमुक्त.' },
    68: { name: 'ईश्वर',         translation: 'परमेश्वर',          meaning: 'परम चैतन्य.' },
    69: { name: 'ब्रह्मा',         translation: 'सृष्टीकर्ता',        meaning: 'सृष्टीच्या रचनेचा भाग.' },
    70: { name: 'सत्त्व',         translation: 'सत्त्वगुण',         meaning: 'प्रकाश व समता.' },
    71: { name: 'रजस',         translation: 'रजोगुण',            meaning: 'कृती व इच्छा.' },
    72: { name: 'तमस',         translation: 'तमोगुण',            meaning: 'पूर्ण अज्ञान.' },
  },

  lokasData: [
    { level: 8, name: 'ब्रह्म-लोक',  sanskrit: 'ब्रह्म-लोक',  cells: '६४–७२', description: 'सर्वोच्च लोक. एकमेव परम सत्य सर्व बाजूंनी पाहिले जाते.' },
    { level: 7, name: 'सत्य-लोक',   sanskrit: 'सत्य-लोक',   cells: '५५–६३', description: 'सत्याचा लोक. अहंकाराचे परीक्षण व विलय.' },
    { level: 6, name: 'तप-लोक',    sanskrit: 'तप-लोक',    cells: '४६–५४', description: 'शुद्धीचा लोक. भक्तीच्या मार्गाने ज्ञान कृतीत येते.' },
    { level: 5, name: 'जनलोक',    sanskrit: 'जनलोक',    cells: '३७–४५', description: 'ज्ञानाचा लोक. आत्मज्ञानाची सुरूवात.' },
    { level: 4, name: 'महलोक',    sanskrit: 'महलोक',    cells: '२८–३६', description: 'समतोलाचा लोक. स्वधर्माची ओळख होते.' },
    { level: 3, name: 'स्वर्ग-लोक',  sanskrit: 'स्वर्ग-लोक',  cells: '१९–२७', description: 'कर्माचा स्वर्ग. कर्मयोगाने जगात स्थान सापडते.' },
    { level: 2, name: 'भुव-लोक',   sanskrit: 'भुव-लोक',   cells: '१०–१८', description: 'सूक्ष्म लोक. अनुशासन सुरू होते; मन स्वतःकडे पाहू लागते.' },
    { level: 1, name: 'भू-लोक',    sanskrit: 'भू-लोक',    cells: '१–९',   description: 'भौतिक लोक. कामना व कर्माच्या बंधनात; मूळ प्रेरणा प्रबळ.' },
  ],

  ladders: {
    9:  { to: 23, sanskrit: 'तप',       name: 'तप',             signifies: 'आत्मसंयम व अंतर्गत अग्नी आत्म्याला थेट स्वर्गीय फलाकडे नेतो.' },
    17: { to: 69, sanskrit: 'दया',       name: 'करुणा',           signifies: 'सर्व जीवांप्रती शुद्ध करुणा साधकाला थेट ईश्वराकडे पोहोचवते.' },
    27: { to: 41, sanskrit: 'परमार्थ',   name: 'परमार्थ',          signifies: 'निःस्वार्थ सेवा जाणिवेला मानवतेच्या लोकात उंचावते.' },
    28: { to: 50, sanskrit: 'सुधर्म',     name: 'स्वधर्म',          signifies: 'खऱ्या कर्तव्याशी एकरूप जगणे आध्यात्मिक प्रवासाला गती देते.' },
    37: { to: 66, sanskrit: 'ज्ञान',     name: 'ज्ञान',            signifies: 'खऱ्या आत्म्याचे ज्ञान शाश्वत आनंदाकडे नेते.' },
    46: { to: 62, sanskrit: 'विवेक',     name: 'विवेक',           signifies: 'भ्रमावर सत्याची सतत निवड खरे व शाश्वत सुख आणते.' },
    54: { to: 68, sanskrit: 'भक्ती',     name: 'भक्ती',           signifies: 'संपूर्ण प्रेम व समर्पण साधकाला थेट परमेश्वराशी जोडते.' },
    60: { to: 67, sanskrit: 'सुबुद्धी',   name: 'सद्बुद्धी',         signifies: 'चांगल्यासाठी वापरलेली शुद्ध बुद्धी क्षणार्धात शुद्ध जाणिवेकडे नेते.' },
  },

  snakes: {
    15: { to: 4,  sanskrit: 'मत्सर्य',    name: 'मत्सर',            color: '#b91c1c', signifies: 'दुसऱ्याच्या आनंदाचा द्वेष तुमचीच प्रगती विषमय करतो व लोभात ओढतो.' },
    24: { to: 7,  sanskrit: 'कुसंगती',   name: 'कुसंगत',          color: '#6d28d9', signifies: 'नकारात्मक संगत सद्गुण कमी करते आणि अहंकार व गर्वात ओढते.' },
    29: { to: 6,  sanskrit: 'अधर्म',     name: 'अधर्म',           color: '#c2410c', signifies: 'सत्य व धर्माविरुद्ध कृती आत्म्याला खोल भ्रमात ढकलते.' },
    44: { to: 22, sanskrit: 'अविद्या',   name: 'अज्ञान',           color: '#0369a1', signifies: 'सत्याकडे डोळेझाक धर्माच्या धड्यांकडे परत नेते.' },
    52: { to: 35, sanskrit: 'हिंसा',     name: 'हिंसा',            color: '#047857', signifies: 'इतरांना केलेली हानी तुमच्याच दु:खाच्या रूपात परतते — नरकात पतन.' },
    55: { to: 3,  sanskrit: 'अहंकार',   name: 'अहंकार',          color: '#be185d', signifies: '"मी"पणाचा खोटा भाव आत्म्याला क्रोधाच्या भडक्यात फेकतो.' },
    61: { to: 13, sanskrit: 'दुर्बुद्धी', name: 'दुर्बुद्धी',          color: '#4338ca', signifies: 'हानी करणारी चलाखी मन परत निरर्थक स्वप्नांमध्ये विखुरते.' },
    63: { to: 2,  sanskrit: 'तामस',     name: 'जडता',             color: '#7e22ce', signifies: 'आळस व स्थैर्य आत्म्याला परत भ्रमाच्या पकडीत ओढते.' },
    72: { to: 51, sanskrit: 'तमस',     name: 'अंधकार',           color: '#111827', signifies: 'पूर्ण अज्ञान हा सर्वात मोठा पतन — थेट भौतिक अस्तित्वापर्यंत.' },
  },

  // Long-form per-loka detail sourced from lokas.mr.html.
  lokaDetails: mergedLokaDetails,
  // Per-square long commentary sourced from descriptions.mr.html, with
  // per-key fallback to English for any squares not yet translated.
  squareDetails: mergedSquareDetails,
};

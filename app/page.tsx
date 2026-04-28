"use client";

import Image from "next/image";
import {
  BarChart3,
  Bell,
  Bot,
  CloudSun,
  Download,
  FileText,
  IndianRupee,
  Landmark,
  Languages,
  LocateFixed,
  MessageCircle,
  ShieldAlert,
  Sprout,
  TestTube2,
  X
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { getRecommendation, type CropRecommendation, type SoilInput } from "@/lib/agri-engine";
import { useAgriStore } from "@/lib/store";
import { soilRanges, validateSoilInput } from "@/lib/validation";

type SoilFormState = {
  [K in keyof SoilInput]: string;
};

type WeatherSnapshot = {
  location: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  forecast: string;
  alert: string;
  irrigation: string;
};

const initialSoil: SoilFormState = {
  nitrogen: "82",
  phosphorus: "48",
  potassium: "52",
  ph: "6.7",
  temperature: "28",
  humidity: "78",
  rainfall: "145",
  location: "Nashik, Maharashtra"
};

const languages = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi - हिन्दी" },
  { value: "mr", label: "Marathi - मराठी" },
  { value: "ta", label: "Tamil - தமிழ்" },
  { value: "te", label: "Telugu - తెలుగు" },
  { value: "bn", label: "Bengali - বাংলা" },
  { value: "gu", label: "Gujarati - ગુજરાતી" },
  { value: "kn", label: "Kannada - ಕನ್ನಡ" },
  { value: "ml", label: "Malayalam - മലയാളം" },
  { value: "pa", label: "Punjabi - ਪੰਜਾਬੀ" },
  { value: "or", label: "Odia - ଓଡ଼ିଆ" }
];

const copy = {
  en: {
    title: "Soil data",
    subtitle: "Enter soil conditions to get a crop recommendation, earning signal, fertilizer plan, and weather advisory.",
    button: "Get recommendation",
    empty: "Fill every soil and location field before generating a recommendation.",
    detect: "Auto detect weather",
    best: "Best match",
    ask: "Ask AgriSmart",
    report: "Farm record",
    schemes: "Subsidy and loan reminders"
  },
  hi: {
    title: "मिट्टी की जानकारी",
    subtitle: "फसल, कमाई, खाद और मौसम सलाह के लिए मिट्टी की जानकारी भरें।",
    button: "सिफारिश देखें",
    empty: "सिफारिश से पहले सभी मिट्टी और स्थान फ़ील्ड भरें।",
    detect: "मौसम अपने आप लें",
    best: "सबसे अच्छा विकल्प",
    ask: "AgriSmart से पूछें",
    report: "खेत रिकॉर्ड",
    schemes: "सब्सिडी और ऋण सूचना"
  },
  mr: {
    title: "मातीची माहिती",
    subtitle: "पीक, उत्पन्न, खत आणि हवामान सल्ल्यासाठी मातीची माहिती भरा.",
    button: "शिफारस मिळवा",
    empty: "शिफारस करण्यापूर्वी सर्व माहिती भरा.",
    detect: "हवामान आपोआप घ्या",
    best: "सर्वोत्तम पर्याय",
    ask: "AgriSmart ला विचारा",
    report: "शेत नोंद",
    schemes: "अनुदान आणि कर्ज सूचना"
  },
  ta: {
    title: "மண் விவரம்",
    subtitle: "பயிர், வருமானம், உரம், வானிலை ஆலோசனைக்கு மண் விவரங்களை உள்ளிடவும்.",
    button: "பரிந்துரை பெற",
    empty: "பரிந்துரைக்கு முன் எல்லா புலங்களையும் நிரப்பவும்.",
    detect: "வானிலையை தானாக அறி",
    best: "சிறந்த தேர்வு",
    ask: "AgriSmart-ஐ கேள்",
    report: "பண்ணை பதிவு",
    schemes: "உதவி மற்றும் கடன் நினைவூட்டல்"
  },
  te: {
    title: "మట్టి వివరాలు",
    subtitle: "పంట, ఆదాయం, ఎరువు, వాతావరణ సూచన కోసం వివరాలు నమోదు చేయండి.",
    button: "సిఫార్సు పొందండి",
    empty: "సిఫార్సుకు ముందు అన్ని ఫీల్డ్లు నింపండి.",
    detect: "వాతావరణాన్ని ఆటో గుర్తించండి",
    best: "ఉత్తమ ఎంపిక",
    ask: "AgriSmart ని అడగండి",
    report: "వ్యవసాయ రికార్డు",
    schemes: "సబ్సిడీ మరియు రుణ సూచనలు"
  },
  bn: {
    title: "মাটির তথ্য",
    subtitle: "ফসল, আয়, সার এবং আবহাওয়ার পরামর্শ পেতে মাটির তথ্য দিন।",
    button: "সুপারিশ দেখুন",
    empty: "সুপারিশের আগে সব ঘর পূরণ করুন।",
    detect: "আবহাওয়া নিজে নিন",
    best: "সেরা মিল",
    ask: "AgriSmart-কে জিজ্ঞাসা করুন",
    report: "খামারের রেকর্ড",
    schemes: "ভর্তুকি ও ঋণ স্মরণ"
  },
  gu: {
    title: "માટી માહિતી",
    subtitle: "પાક, આવક, ખાતર અને હવામાન સલાહ માટે માહિતી भरो.",
    button: "ભલામણ મેળવો",
    empty: "ભલામણ પહેલાં બધા ક્ષેત્રો भरो.",
    detect: "હવામાન આપમેળે મેળવો",
    best: "શ્રેષ્ઠ પસંદગી",
    ask: "AgriSmart ને પૂછો",
    report: "ખેતર રેકોર્ડ",
    schemes: "સબસિડી અને લોન યાદ"
  },
  kn: {
    title: "ಮಣ್ಣು ಮಾಹಿತಿ",
    subtitle: "ಬೆಳೆ, ಆದಾಯ, ಗೊಬ್ಬರ ಮತ್ತು ಹವಾಮಾನ ಸಲಹೆಗೆ ಮಾಹಿತಿ ನಮೂದಿಸಿ.",
    button: "ಶಿಫಾರಸು ಪಡೆಯಿರಿ",
    empty: "ಶಿಫಾರಸಿಗೆ ಮೊದಲು ಎಲ್ಲ ಕ್ಷೇತ್ರಗಳನ್ನು ತುಂಬಿ.",
    detect: "ಹವಾಮಾನವನ್ನು ಸ್ವಯಂ ಪತ್ತೆ ಮಾಡಿ",
    best: "ಉತ್ತಮ ಆಯ್ಕೆ",
    ask: "AgriSmart ಅನ್ನು ಕೇಳಿ",
    report: "ಕೃಷಿ ದಾಖಲೆ",
    schemes: "ಸಬ್ಸಿಡಿ ಮತ್ತು ಸಾಲ ನೆನಪು"
  },
  ml: {
    title: "മണ്ണ് വിവരങ്ങൾ",
    subtitle: "വിള, വരുമാനം, വളം, കാലാവസ്ഥാ നിർദ്ദേശങ്ങൾക്കായി വിവരങ്ങൾ നൽകുക.",
    button: "ശുപാർശ നേടുക",
    empty: "ശുപാർശയ്ക്കു മുമ്പ് എല്ലാ ഫീൽഡുകളും പൂരിപ്പിക്കുക.",
    detect: "കാലാവസ്ഥ സ്വയം കണ്ടെത്തുക",
    best: "മികച്ച തിരഞ്ഞെടുപ്പ്",
    ask: "AgriSmart-നോട് ചോദിക്കുക",
    report: "ഫാം രേഖ",
    schemes: "സബ്സിഡി, വായ്പ ഓർമ്മപ്പെടുത്തൽ"
  },
  pa: {
    title: "ਮਿੱਟੀ ਜਾਣਕਾਰੀ",
    subtitle: "ਫਸਲ, ਆਮਦਨ, ਖਾਦ ਅਤੇ ਮੌਸਮ ਸਲਾਹ ਲਈ ਜਾਣਕਾਰੀ ਭਰੋ।",
    button: "ਸਿਫਾਰਸ਼ ਲਵੋ",
    empty: "ਸਿਫਾਰਸ਼ ਤੋਂ ਪਹਿਲਾਂ ਸਾਰੇ ਖੇਤਰ ਭਰੋ।",
    detect: "ਮੌਸਮ ਆਪਣੇ ਆਪ ਲਵੋ",
    best: "ਸਭ ਤੋਂ ਵਧੀਆ ਚੋਣ",
    ask: "AgriSmart ਨੂੰ ਪੁੱਛੋ",
    report: "ਫਾਰਮ ਰਿਕਾਰਡ",
    schemes: "ਸਬਸਿਡੀ ਅਤੇ ਕਰਜ਼ਾ ਯਾਦ"
  },
  or: {
    title: "ମାଟି ସୂଚନା",
    subtitle: "ଫସଲ, ଆୟ, ସାର ଓ ପାଣିପାଗ ପରାମର୍ଶ ପାଇଁ ସୂଚନା ଦିଅନ୍ତୁ।",
    button: "ସୁପାରିଶ ପାଆନ୍ତୁ",
    empty: "ସୁପାରିଶ ପୂର୍ବରୁ ସମସ୍ତ ଘର ଭରନ୍ତୁ।",
    detect: "ପାଣିପାଗ ସ୍ୱୟଂ ଚିହ୍ନଟ",
    best: "ଶ୍ରେଷ୍ଠ ମେଳ",
    ask: "AgriSmart କୁ ପଚାରନ୍ତୁ",
    report: "ଫାର୍ମ ରେକର୍ଡ",
    schemes: "ସହାୟତା ଓ ଋଣ ସ୍ମରଣ"
  }
} as const;

const fields: Array<{ key: keyof SoilInput; label: string; step?: string; type?: string; wide?: boolean }> = [
  { key: "nitrogen", label: "Nitrogen (N)" },
  { key: "phosphorus", label: "Phosphorus (P)" },
  { key: "potassium", label: "Potassium (K)" },
  { key: "ph", label: "pH", step: "0.1" },
  { key: "temperature", label: "Temperature (C)" },
  { key: "humidity", label: "Humidity (%)" },
  { key: "rainfall", label: "Rainfall (mm)" },
  { key: "location", label: "Location", type: "text", wide: true }
];

const uiCopy = {
  en: {
    heroStart: "Start soil check",
    heroReport: "View report",
    heroSchemes: "Find schemes",
    farmSetup: "Farm setup",
    workspace: "Decision workspace",
    liveWeather: "Use live weather and rainfall",
    confidence: "Confidence score",
    yield: "Yield estimate",
    profitability: "Profitability",
    noOutput: "No output yet",
    market: "Market",
    fertilizer: "Fertilizer",
    weather: "Weather",
    waitingSoil: "Waiting for soil data",
    completeForm: "Complete the form to estimate profitability.",
    locationRequired: "Location is required.",
    waitingRecommendation: "Waiting for recommendation",
    nutrientTiming: "Nutrient timing appears after a valid result.",
    organicHere: "Organic alternatives will be shown here.",
    useAutoDetect: "Use auto detect",
    weatherAfter: "Weather advisory appears after detection.",
    locationImproves: "Location permission improves this advice.",
    reports: "Reports & Insights",
    soilHealth: "Soil health",
    cropHistory: "Crop history",
    profitSignal: "Profit signal",
    incomplete: "Incomplete",
    none: "None",
    pending: "Pending",
    downloadPdf: "Download PDF report",
    govtSchemes: "Government Schemes",
    schemeIntro: "View likely scheme categories for subsidy, insurance, and farm credit planning.",
    showSchemes: "Show schemes",
    hideSchemes: "Hide schemes",
    chatbot: "Chatbot Assistant",
    chatPlaceholder: "Ask crop, soil, rain, fertilizer...",
    chatGuard: "Farm and crop guidance only.",
    detectLocation: "Detecting location...",
    locationUnsupported: "Location detection is not supported in this browser.",
    fetchingWeather: "Fetching WeatherAPI forecast...",
    weatherFailed: "Weather lookup failed.",
    allowLocation: "Allow location permission to auto detect weather.",
    weatherLoaded: "Weather loaded",
    clearFarmQuestion: "Ask a clear farm or crop question, such as crop choice, fertilizer, rainfall, irrigation, market price, or yield.",
    needRecommendation: "Generate a complete recommendation first so I can answer from your soil and weather data.",
    onlyFarm: "I can help only with farm, crop recommendation, fertilizer, rainfall, irrigation, market, and yield questions.",
    initialAnswer: "Ask why a crop was suggested, when to fertilize, or how to read the market signal.",
    preparingPdf: "Preparing PDF...",
    pdfFailed: "Unable to create PDF report.",
    pdfDownloaded: "PDF report downloaded.",
    fields: {
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)",
      potassium: "Potassium (K)",
      ph: "pH",
      temperature: "Temperature (C)",
      humidity: "Humidity (%)",
      rainfall: "Rainfall (mm)",
      location: "Location"
    },
    schemesList: [
      ["PM-KISAN", "Income support for eligible farmer families.", "Useful for small and medium farms maintaining basic land records."],
      ["Pradhan Mantri Fasal Bima Yojana", "Crop insurance support against weather and yield risk.", "Recommended when rainfall or market risk is high for the selected season."],
      ["Kisan Credit Card", "Short-term credit access for crop and input expenses.", "Helpful before buying seed, fertilizer, irrigation, or crop protection inputs."]
    ]
  },
  hi: {
    heroStart: "मिट्टी जांच शुरू करें", heroReport: "रिपोर्ट देखें", heroSchemes: "योजनाएं देखें", farmSetup: "खेत सेटअप", workspace: "निर्णय कार्यक्षेत्र", liveWeather: "लाइव मौसम और वर्षा लें", confidence: "भरोसा स्कोर", yield: "उपज अनुमान", profitability: "लाभ", noOutput: "अभी कोई परिणाम नहीं", market: "बाजार", fertilizer: "खाद", weather: "मौसम", waitingSoil: "मिट्टी डेटा की प्रतीक्षा", completeForm: "लाभ अनुमान के लिए फॉर्म पूरा करें।", locationRequired: "स्थान जरूरी है।", waitingRecommendation: "सिफारिश की प्रतीक्षा", nutrientTiming: "सही परिणाम के बाद पोषण समय दिखेगा।", organicHere: "जैविक विकल्प यहां दिखेंगे।", useAutoDetect: "ऑटो डिटेक्ट करें", weatherAfter: "डिटेक्शन के बाद मौसम सलाह दिखेगी।", locationImproves: "स्थान अनुमति से सलाह बेहतर होगी।", reports: "रिपोर्ट और जानकारी", soilHealth: "मिट्टी स्वास्थ्य", cropHistory: "फसल इतिहास", profitSignal: "लाभ संकेत", incomplete: "अधूरा", none: "कोई नहीं", pending: "बाकी", downloadPdf: "PDF रिपोर्ट डाउनलोड करें", govtSchemes: "सरकारी योजनाएं", schemeIntro: "सब्सिडी, बीमा और कृषि ऋण की संभावित योजनाएं देखें।", showSchemes: "योजनाएं दिखाएं", hideSchemes: "योजनाएं छिपाएं", chatbot: "चैट सहायक", chatPlaceholder: "फसल, मिट्टी, बारिश, खाद पूछें...", chatGuard: "केवल खेती और फसल सलाह।", detectLocation: "स्थान खोजा जा रहा है...", locationUnsupported: "इस ब्राउजर में स्थान डिटेक्शन समर्थित नहीं है।", fetchingWeather: "WeatherAPI से मौसम लाया जा रहा है...", weatherFailed: "मौसम जानकारी नहीं मिली।", allowLocation: "मौसम के लिए स्थान अनुमति दें।", weatherLoaded: "मौसम लोड हुआ", clearFarmQuestion: "फसल, खाद, वर्षा, सिंचाई, बाजार या उपज पर साफ सवाल पूछें।", needRecommendation: "पहले पूरी सिफारिश बनाएं ताकि मैं आपके डेटा से जवाब दे सकूं।", onlyFarm: "मैं केवल खेती, फसल, खाद, वर्षा, सिंचाई, बाजार और उपज पर मदद कर सकता हूं।", initialAnswer: "पूछें कि फसल क्यों सुझाई गई, खाद कब दें, या बाजार संकेत कैसे पढ़ें।", preparingPdf: "PDF तैयार हो रही है...", pdfFailed: "PDF रिपोर्ट नहीं बन सकी।", pdfDownloaded: "PDF रिपोर्ट डाउनलोड हो गई।",
    fields: { nitrogen: "नाइट्रोजन (N)", phosphorus: "फॉस्फोरस (P)", potassium: "पोटैशियम (K)", ph: "pH", temperature: "तापमान (C)", humidity: "नमी (%)", rainfall: "वर्षा (mm)", location: "स्थान" },
    schemesList: [["PM-KISAN", "पात्र किसान परिवारों के लिए आय सहायता।", "छोटे और मध्यम खेतों के लिए उपयोगी।"], ["प्रधानमंत्री फसल बीमा योजना", "मौसम और उपज जोखिम के लिए फसल बीमा।", "वर्षा या बाजार जोखिम अधिक हो तो उपयोगी।"], ["किसान क्रेडिट कार्ड", "फसल और इनपुट खर्च के लिए अल्पकालिक ऋण।", "बीज, खाद, सिंचाई या सुरक्षा इनपुट से पहले सहायक।"]]
  },
  mr: {
    heroStart: "माती तपासणी सुरू करा", heroReport: "अहवाल पाहा", heroSchemes: "योजना शोधा", farmSetup: "शेत सेटअप", workspace: "निर्णय कार्यक्षेत्र", liveWeather: "थेट हवामान आणि पाऊस घ्या", confidence: "विश्वास गुण", yield: "उत्पन्न अंदाज", profitability: "नफा", noOutput: "अजून निकाल नाही", market: "बाजार", fertilizer: "खत", weather: "हवामान", waitingSoil: "माती डेटाची प्रतीक्षा", completeForm: "नफा अंदाजासाठी फॉर्म पूर्ण करा.", locationRequired: "स्थान आवश्यक आहे.", waitingRecommendation: "शिफारशीची प्रतीक्षा", nutrientTiming: "योग्य निकालानंतर पोषण वेळ दिसेल.", organicHere: "सेंद्रिय पर्याय येथे दिसतील.", useAutoDetect: "ऑटो डिटेक्ट वापरा", weatherAfter: "डिटेक्शननंतर हवामान सल्ला दिसेल.", locationImproves: "स्थान परवानगी सल्ला सुधारते.", reports: "अहवाल आणि माहिती", soilHealth: "माती आरोग्य", cropHistory: "पीक इतिहास", profitSignal: "नफा संकेत", incomplete: "अपूर्ण", none: "काही नाही", pending: "प्रलंबित", downloadPdf: "PDF अहवाल डाउनलोड करा", govtSchemes: "सरकारी योजना", schemeIntro: "अनुदान, विमा आणि कृषी कर्जासाठी योजना पहा.", showSchemes: "योजना दाखवा", hideSchemes: "योजना लपवा", chatbot: "चॅट सहाय्यक", chatPlaceholder: "पीक, माती, पाऊस, खत विचारा...", chatGuard: "फक्त शेती आणि पीक सल्ला.", detectLocation: "स्थान शोधत आहे...", locationUnsupported: "या ब्राउजरमध्ये स्थान डिटेक्शन नाही.", fetchingWeather: "WeatherAPI कडून हवामान येत आहे...", weatherFailed: "हवामान मिळाले नाही.", allowLocation: "हवामानासाठी स्थान परवानगी द्या.", weatherLoaded: "हवामान लोड झाले", clearFarmQuestion: "पीक, खत, पाऊस, सिंचन, बाजार किंवा उत्पन्नावर स्पष्ट प्रश्न विचारा.", needRecommendation: "आधी पूर्ण शिफारस तयार करा.", onlyFarm: "मी फक्त शेती, पीक, खत, पाऊस, सिंचन, बाजार आणि उत्पन्नावर मदत करू शकतो.", initialAnswer: "पीक का सुचवले, खत कधी द्यावे किंवा बाजार संकेत कसा वाचावा ते विचारा.", preparingPdf: "PDF तयार होत आहे...", pdfFailed: "PDF अहवाल तयार झाला नाही.", pdfDownloaded: "PDF अहवाल डाउनलोड झाला.",
    fields: { nitrogen: "नायट्रोजन (N)", phosphorus: "फॉस्फरस (P)", potassium: "पोटॅशियम (K)", ph: "pH", temperature: "तापमान (C)", humidity: "आर्द्रता (%)", rainfall: "पाऊस (mm)", location: "स्थान" }, schemesList: [["PM-KISAN", "पात्र शेतकरी कुटुंबांसाठी उत्पन्न मदत.", "लहान-मध्यम शेतांसाठी उपयुक्त."], ["प्रधानमंत्री फसल बीमा योजना", "हवामान आणि उत्पन्न जोखमीसाठी पीक विमा.", "पाऊस किंवा बाजार जोखीम जास्त असेल तेव्हा उपयुक्त."], ["किसान क्रेडिट कार्ड", "पीक आणि इनपुट खर्चासाठी अल्पकालीन कर्ज.", "बियाणे, खत, सिंचनासाठी उपयुक्त."]]
  }
} as const;

type UiCopy = {
  [K in keyof Omit<typeof uiCopy.en, "fields" | "schemesList">]: string;
} & {
  fields: Record<keyof typeof uiCopy.en.fields, string>;
  schemesList: ReadonlyArray<ReadonlyArray<string>>;
};

const mainTextCopy = {
  en: {
    title: "Soil data",
    subtitle: "Enter soil conditions to get a crop recommendation, earning signal, fertilizer plan, and weather advisory.",
    button: "Get recommendation",
    empty: "Fill every soil and location field before generating a recommendation.",
    best: "Best match",
    report: "Farm record",
    schemes: "Subsidy and loan reminders",
    ask: "Ask AgriSmart"
  },
  hi: { title: "Mitti ki jankari", subtitle: "Fasal, kamai, khad aur mausam salah ke liye mitti ki jankari bharen.", button: "Sifarish dekhen", empty: "Sifarish se pehle sabhi field bharen.", best: "Sabse achha milan", report: "Khet record", schemes: "Subsidy aur loan yaad-dihani", ask: "AgriSmart se poochhen" },
  mr: { title: "Matichi mahiti", subtitle: "Pik, utpanna, khat ani havaman sallyasathi matichi mahiti bhara.", button: "Shifaras milava", empty: "Shifaras purvi sarva field bhara.", best: "Sarvottam milan", report: "Shet nond", schemes: "Anudan ani karj suchana", ask: "AgriSmart la vichara" },
  ta: { title: "Mann vivaram", subtitle: "Payir, varumanam, uram, vanilai aalosanai pera mann vivarangalai podungal.", button: "Parinthurai peru", empty: "Parinthurai mun ellaa field-ai nirappungal.", best: "Sirandha porutham", report: "Pannai record", schemes: "Udhavi matrum loan ninaivu", ask: "AgriSmart-ai kelungal" },
  te: { title: "Matti vivaralu", subtitle: "Panta, aadayam, eruvu, vathavarana salaha kosam vivaralu ivvandi.", button: "Sifarasu pondandi", empty: "Sifarasu mundu anni fields nimpandi.", best: "Uttama saripolika", report: "Vyavasaya record", schemes: "Subsidy mariyu loan suchanalu", ask: "AgriSmart ni adagandi" },
  bn: { title: "Matir tothyo", subtitle: "Foshol, ay, sar o abohawa poramorsher jonno matir tothyo din.", button: "Suparish dekhun", empty: "Suparisher age shob field puron korun.", best: "Sera mil", report: "Khamar record", schemes: "Subsidy o loan smaran", ask: "AgriSmart-ke jigyasha korun" },
  gu: { title: "Mati mahiti", subtitle: "Pak, aavak, khatar ane havaman salah mate mahiti bharo.", button: "Bhalaman melavo", empty: "Bhalaman pela badha field bharo.", best: "Shreshth mel", report: "Khetar record", schemes: "Subsidy ane loan yaad", ask: "AgriSmart ne poochho" },
  kn: { title: "Mannu mahiti", subtitle: "Bele, aadaya, gobbara mattu havamana salahage mahiti nidi.", button: "Shifarasu padeyiri", empty: "Shifarasige modalu ella fields tumbisi.", best: "Uttama hondike", report: "Krishi dakhale", schemes: "Subsidy mattu sala nenapu", ask: "AgriSmart annu keli" },
  ml: { title: "Mannu vivaram", subtitle: "Vila, varumanam, valam, kalavastha nirdeshangalkayi vivaram nalkuka.", button: "Suparsha neduka", empty: "Suparshaykku mumpu ella fields poorippikkuka.", best: "Mikacha chercha", report: "Farm rekha", schemes: "Subsidy, vaypa ormappeṭuttal", ask: "AgriSmart-nodu chodikkuka" },
  pa: { title: "Mitti jankari", subtitle: "Fasal, aamdani, khad te mausam salah layi jankari bharo.", button: "Sifarish lavo", empty: "Sifarish ton pehla sare fields bharo.", best: "Sab ton vadhia mel", report: "Farm record", schemes: "Subsidy te loan yaad", ask: "AgriSmart nu puchho" },
  or: { title: "Mati suchana", subtitle: "Fasala, aya, sara o panipaga paramarsha pain suchana diantu.", button: "Suparisha paantu", empty: "Suparisha purbaru samasta fields bharantu.", best: "Sreshtha mela", report: "Farm record", schemes: "Sahayata o loan smarana", ask: "AgriSmart ku pacharantu" }
} as const;

const compactLanguageCopy: Record<string, Partial<UiCopy>> = {
  ta: {
    heroStart: "Mann parisu thodangu",
    heroReport: "Arikkai paar",
    heroSchemes: "Thittangal paar",
    farmSetup: "Pannai amaippu",
    workspace: "Mudivu paniyidam",
    liveWeather: "Neradi vanilai matrum mazhai",
    confidence: "Nambikkai madhippu",
    yield: "Magasul kanippu",
    profitability: "Laabam",
    noOutput: "Innum mudivu illai",
    market: "Sandhai",
    fertilizer: "Uram",
    weather: "Vanilai",
    reports: "Arikkaigal",
    govtSchemes: "Arasu thittangal",
    showSchemes: "Thittangal kaatu",
    hideSchemes: "Thittangal mara",
    chatbot: "Udhavi uraiyadal",
    chatGuard: "Pannai matrum payir vazhikaattal mattum",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Veppam (C)", humidity: "Eerappatham (%)", rainfall: "Mazhai (mm)", location: "Idam" }
  },
  te: {
    heroStart: "Matti parishilana prarambhinchandi",
    heroReport: "Report chudandi",
    heroSchemes: "Pathakalu chudandi",
    farmSetup: "Vyavasaya setap",
    workspace: "Nirnaya pani pradesam",
    liveWeather: "Live vathavaranam mariyu varsham",
    confidence: "Nammakam score",
    yield: "Digubadi anchana",
    profitability: "Labham",
    noOutput: "Inka phalitam ledu",
    market: "Market",
    fertilizer: "Erupu",
    weather: "Vathavaranam",
    reports: "Reports",
    govtSchemes: "Prabhutva pathakalu",
    showSchemes: "Pathakalu chupinchu",
    hideSchemes: "Pathakalu dachandi",
    chatbot: "Sahayaka chat",
    chatGuard: "Vyavasayam mariyu panta margadarshanam matrame",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Ushnograta (C)", humidity: "Tema (%)", rainfall: "Varsham (mm)", location: "Sthanam" }
  },
  bn: {
    heroStart: "Mati porikkha shuru",
    heroReport: "Report dekhun",
    heroSchemes: "Scheme dekhun",
    farmSetup: "Khamar setup",
    workspace: "Siddhanto kajer jayga",
    liveWeather: "Live abohawa o brishti",
    confidence: "Bishwas score",
    yield: "Folon onuman",
    profitability: "Labher sanket",
    noOutput: "Ekhono fol nei",
    market: "Bazar",
    fertilizer: "Sar",
    weather: "Abohawa",
    reports: "Report o tothyo",
    govtSchemes: "Sarkari scheme",
    showSchemes: "Scheme dekhan",
    hideSchemes: "Scheme lukan",
    chatbot: "Chat sahayak",
    chatGuard: "Sudhu khamar o foshol poramorsho",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Tapmatra (C)", humidity: "Ardrata (%)", rainfall: "Brishti (mm)", location: "Sthan" }
  },
  gu: {
    heroStart: "Mati tapas sharu karo",
    heroReport: "Report juo",
    heroSchemes: "Yojanao juo",
    farmSetup: "Khetar setup",
    workspace: "Nirnay karyasthal",
    liveWeather: "Live havaman ane varsad",
    confidence: "Bharoso score",
    yield: "Upaj andaj",
    profitability: "Nafakarakta",
    noOutput: "Haju parinam nathi",
    market: "Bajar",
    fertilizer: "Khatar",
    weather: "Havaman",
    reports: "Reports ane mahiti",
    govtSchemes: "Sarkari yojanao",
    showSchemes: "Yojanao batao",
    hideSchemes: "Yojanao chupavo",
    chatbot: "Chat sahayak",
    chatGuard: "Fakt kheti ane pak margdarshan",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Tapman (C)", humidity: "Bhej (%)", rainfall: "Varsad (mm)", location: "Sthan" }
  },
  kn: {
    heroStart: "Mannu parikshe prarambhisi",
    heroReport: "Report nodi",
    heroSchemes: "Yojanegalu nodi",
    farmSetup: "Krishi setup",
    workspace: "Nirdhara karya sthala",
    liveWeather: "Live havamana mattu male",
    confidence: "Nambike score",
    yield: "Iluvari andaju",
    profitability: "Labha",
    noOutput: "Innu phalita illa",
    market: "Marukatte",
    fertilizer: "Gobbara",
    weather: "Havamana",
    reports: "Reports mattu mahiti",
    govtSchemes: "Sarkari yojanegalu",
    showSchemes: "Yojanegalu torisi",
    hideSchemes: "Yojanegalu mucchi",
    chatbot: "Chat sahayaka",
    chatGuard: "Krishi mattu bele margadarshana matra",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Ushnate (C)", humidity: "Ardrate (%)", rainfall: "Male (mm)", location: "Sthala" }
  },
  ml: {
    heroStart: "Mannu pariksha thudanguka",
    heroReport: "Report kanuka",
    heroSchemes: "Scheme kanuka",
    farmSetup: "Farm setup",
    workspace: "Theerumanam workspace",
    liveWeather: "Live kalavasthaum mazhayum",
    confidence: "Viswasam score",
    yield: "Vilavu kanakku",
    profitability: "Labham",
    noOutput: "Ippol phalam illa",
    market: "Market",
    fertilizer: "Valam",
    weather: "Kalavastha",
    reports: "Reports",
    govtSchemes: "Sarkar scheme",
    showSchemes: "Scheme kanikkuka",
    hideSchemes: "Scheme marakkuka",
    chatbot: "Chat sahayakan",
    chatGuard: "Farmum vilayum sambandhicha margadarshanam matram",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Thapanila (C)", humidity: "Eerppam (%)", rainfall: "Mazha (mm)", location: "Sthalam" }
  },
  pa: {
    heroStart: "Mitti janch shuru karo",
    heroReport: "Report vekho",
    heroSchemes: "Schemes vekho",
    farmSetup: "Farm setup",
    workspace: "Faisla workspace",
    liveWeather: "Live mausam te barsaat",
    confidence: "Bharosa score",
    yield: "Paidawar andaza",
    profitability: "Munafa",
    noOutput: "Hale natija nahi",
    market: "Mandi",
    fertilizer: "Khad",
    weather: "Mausam",
    reports: "Reports",
    govtSchemes: "Sarkari schemes",
    showSchemes: "Schemes dikhao",
    hideSchemes: "Schemes lukao",
    chatbot: "Chat madadgar",
    chatGuard: "Sirf kheti te fasal salah",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Taapman (C)", humidity: "Nami (%)", rainfall: "Barsaat (mm)", location: "Sthan" }
  },
  or: {
    heroStart: "Mati pariksha arambha",
    heroReport: "Report dekha",
    heroSchemes: "Yojana dekha",
    farmSetup: "Farm setup",
    workspace: "Nirnaya karya sthala",
    liveWeather: "Live panipaga ebam barsha",
    confidence: "Bharasa score",
    yield: "Amala anumana",
    profitability: "Labha",
    noOutput: "Ebe phala nahi",
    market: "Bajara",
    fertilizer: "Sara",
    weather: "Panipaga",
    reports: "Reports",
    govtSchemes: "Sarkari yojana",
    showSchemes: "Yojana dekhao",
    hideSchemes: "Yojana luchao",
    chatbot: "Chat sahayak",
    chatGuard: "Kebala chasa o fasala paramarsha",
    fields: { nitrogen: "Nitrogen (N)", phosphorus: "Phosphorus (P)", potassium: "Potassium (K)", ph: "pH", temperature: "Tapamatra (C)", humidity: "Ardrata (%)", rainfall: "Barsha (mm)", location: "Sthana" }
  }
};

function getUiCopy(language: string): UiCopy {
  const base = uiCopy[(language as keyof typeof uiCopy) in uiCopy ? (language as keyof typeof uiCopy) : "en"] ?? uiCopy.en;
  const compact = compactLanguageCopy[language];

  if (!compact) return base;

  return {
    ...base,
    ...compact,
    fields: { ...base.fields, ...compact.fields },
    schemesList: compact.schemesList ?? base.schemesList
  };
}

const cropNames: Record<string, Record<string, string>> = {
  en: { Rice: "Rice", Wheat: "Wheat", Cotton: "Cotton", Maize: "Maize", Chickpea: "Chickpea" },
  hi: { Rice: "Dhan", Wheat: "Gehun", Cotton: "Kapas", Maize: "Makka", Chickpea: "Chana" },
  mr: { Rice: "Bhat", Wheat: "Gahu", Cotton: "Kapas", Maize: "Maka", Chickpea: "Harbhara" },
  ta: { Rice: "Nel", Wheat: "Gothumai", Cotton: "Paruthi", Maize: "Cholam", Chickpea: "Kondakadalai" },
  te: { Rice: "Vari", Wheat: "Godhuma", Cotton: "Patti", Maize: "Mokka jonna", Chickpea: "Senaga" },
  bn: { Rice: "Dhan", Wheat: "Gom", Cotton: "Tula", Maize: "Bhutta", Chickpea: "Chola" },
  gu: { Rice: "Dangar", Wheat: "Ghau", Cotton: "Kapas", Maize: "Makai", Chickpea: "Chana" },
  kn: { Rice: "Akki", Wheat: "Godhi", Cotton: "Hatti", Maize: "Mekke jola", Chickpea: "Kadale" },
  ml: { Rice: "Nellu", Wheat: "Gothambu", Cotton: "Paruthi", Maize: "Cholam", Chickpea: "Kadala" },
  pa: { Rice: "Dhan", Wheat: "Kanak", Cotton: "Kapas", Maize: "Makka", Chickpea: "Chana" },
  or: { Rice: "Dhana", Wheat: "Gahama", Cotton: "Kapa", Maize: "Maka", Chickpea: "Chana" }
};

function localCrop(crop: string, language: string) {
  return cropNames[language]?.[crop] ?? crop;
}

function localProfit(value: CropRecommendation["profitability"], language: string) {
  const labels: Record<string, Record<CropRecommendation["profitability"], string>> = {
    en: { High: "High", Medium: "Medium", Watch: "Watch" },
    hi: { High: "Uchch", Medium: "Madhyam", Watch: "Dhyan rakhen" },
    mr: { High: "Jast", Medium: "Madhyam", Watch: "Laksh theva" },
    ta: { High: "Adhigam", Medium: "Nadutharam", Watch: "Gavanam" },
    te: { High: "Ekkuva", Medium: "Madhyama", Watch: "Gamaninchandi" },
    bn: { High: "Beshi", Medium: "Majhari", Watch: "Nojor din" },
    gu: { High: "Uchch", Medium: "Madhyam", Watch: "Dhyan rakho" },
    kn: { High: "Heccu", Medium: "Madhyama", Watch: "Gamana" },
    ml: { High: "Kooduthal", Medium: "Madhyamam", Watch: "Shradhikkuka" },
    pa: { High: "Uchcha", Medium: "Darmiana", Watch: "Dhyan rakho" },
    or: { High: "Adhika", Medium: "Madhyama", Watch: "Dhyan diantu" }
  };

  return labels[language]?.[value] ?? value;
}

function localRecommendation(recommendation: CropRecommendation, language: string, ui: UiCopy, location: string) {
  const crop = localCrop(recommendation.crop, language);

  if (language === "en") {
    return {
      crop,
      explanation: recommendation.explanation,
      alternatives: recommendation.alternatives,
      fertilizerPrimary: recommendation.fertilizer.primary,
      fertilizerOrganic: recommendation.fertilizer.organic,
      fertilizerTiming: recommendation.fertilizer.timing,
      marketTrend: recommendation.market.trend,
      mandi: recommendation.market.mandi,
      weatherAlert: recommendation.weather.alert,
      irrigation: recommendation.weather.irrigation,
      profitability: recommendation.profitability
    };
  }

  return {
    crop,
    explanation: `${crop} selected hai kyunki pH, mausam aur varsha is fasal ke liye achhe hain.`,
    alternatives: recommendation.alternatives.map((item) => ({
      ...item,
      crop: localCrop(item.crop, language),
      reason: `${localCrop(item.crop, language)} bhi mitti, pH aur varsha ke hisab se upyogi vikalp hai.`
    })),
    fertilizerPrimary: `${crop} ke liye santulit NPK aur zarurat par urea/DAP prayog karein.`,
    fertilizerOrganic: "Jaivik vikalp: compost, gobar khaad aur neem cake.",
    fertilizerTiming: "Bowaai se pehle basal dose dein, phir vriddhi ke dauran split dose dein.",
    marketTrend: "Agle 7-30 din ke liye mandi bhav dekhkar bikri yojana banayein.",
    mandi: `${location || ui.locationRequired} ke paas mandi bhav compare karein.`,
    weatherAlert: "Bhari barish se pehle fertilizer na daalein.",
    irrigation: "Mitti ki nami kam ho to 24-48 ghante me halki sinchai karein.",
    profitability: localProfit(recommendation.profitability, language)
  };
}

const farmKeywords = [
  "crop",
  "farm",
  "soil",
  "fertilizer",
  "fertiliser",
  "rain",
  "rainfall",
  "weather",
  "irrigation",
  "price",
  "market",
  "mandi",
  "yield",
  "profit",
  "pest",
  "sowing",
  "harvest",
  "water",
  "ph",
  "nitrogen",
  "phosphorus",
  "potassium"
];

function toSoilInput(form: SoilFormState): { input: SoilInput | null; error: string } {
  const values = Object.values(form).map((value) => value.trim());
  if (values.some((value) => value.length === 0)) {
    return { input: null, error: "Fill every soil and location field before generating a recommendation." };
  }

  const numeric = {
    nitrogen: Number(form.nitrogen),
    phosphorus: Number(form.phosphorus),
    potassium: Number(form.potassium),
    ph: Number(form.ph),
    temperature: Number(form.temperature),
    humidity: Number(form.humidity),
    rainfall: Number(form.rainfall)
  };

  if (Object.values(numeric).some((value) => Number.isNaN(value))) {
    return { input: null, error: "Use numbers only for soil, weather, and rainfall fields." };
  }

  const input = { ...numeric, location: form.location.trim() };
  const validationError = validateSoilInput(input);

  return { input: validationError ? null : input, error: validationError };
}

function isMeaningfulFarmQuestion(value: string) {
  const normalized = value.trim().toLowerCase();
  const letters = normalized.replace(/[^a-z]/g, "");

  if (normalized.length < 4) return false;
  if (/^(.)\1{3,}$/.test(letters)) return false;
  if (!/[aeiou]/.test(letters) && letters.length > 5) return false;

  return farmKeywords.some((keyword) => normalized.includes(keyword));
}

export default function Home() {
  const [soil, setSoil] = useState<SoilFormState>(initialSoil);
  const [recommendation, setRecommendation] = useState<CropRecommendation | null>(() => {
    const parsed = toSoilInput(initialSoil).input;
    return parsed ? getRecommendation(parsed) : null;
  });
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Ask why a crop was suggested, when to fertilize, or how to read the market signal.");
  const [chatOpen, setChatOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherStatus, setWeatherStatus] = useState("");
  const [schemeOpen, setSchemeOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const { farms, language, setLanguage, saveFarmResult } = useAgriStore();

  const activeFarm = useMemo(() => farms[0], [farms]);
  const text = mainTextCopy[(language as keyof typeof mainTextCopy) in mainTextCopy ? (language as keyof typeof mainTextCopy) : "en"] ?? mainTextCopy.en;
  const ui = getUiCopy(language);
  const parsedSoil = toSoilInput(soil).input;
  const displayedAnswer = answer === uiCopy.en.initialAnswer ? ui.initialAnswer : answer;
  const recommendationText = recommendation ? localRecommendation(recommendation, language, ui, soil.location) : null;

  function updateField(field: keyof SoilInput, value: string) {
    setSoil((current) => ({ ...current, [field]: value }));
    setFormError("");
  }

  function handleRecommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { input: nextInput, error } = toSoilInput(soil);

    if (!nextInput) {
      setRecommendation(null);
      setFormError(error || text.empty);
      return;
    }

    const next = getRecommendation(nextInput);
    setRecommendation(next);
    saveFarmResult(nextInput, next);
  }

  async function detectWeather(mode: "all" | "rainfall" = "all") {
    setWeatherStatus(ui.detectLocation);
    setFormError("");

    if (!navigator.geolocation) {
      setWeatherStatus(ui.locationUnsupported);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          setWeatherStatus(ui.fetchingWeather);
          const query = `${position.coords.latitude},${position.coords.longitude}`;
          const response = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error ?? ui.weatherFailed);
          }

          const nextWeather = data as WeatherSnapshot;
          setWeather(nextWeather);
          setSoil((current) => ({
            ...current,
            location: mode === "all" ? nextWeather.location : current.location,
            temperature: mode === "all" ? String(nextWeather.temperature) : current.temperature,
            humidity: mode === "all" ? String(nextWeather.humidity) : current.humidity,
            rainfall: String(nextWeather.rainfall)
          }));
          setWeatherStatus(`${ui.weatherLoaded}: ${nextWeather.location}.`);
        } catch (error) {
          setWeatherStatus(error instanceof Error ? error.message : ui.weatherFailed);
        }
      },
      () => {
        setWeatherStatus(ui.allowLocation);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  function askAssistant() {
    if (!isMeaningfulFarmQuestion(question)) {
      setAnswer(ui.clearFarmQuestion);
      return;
    }

    if (!recommendation) {
      setAnswer(ui.needRecommendation);
      return;
    }

    const normalized = question.toLowerCase();
    const recLocal = localRecommendation(recommendation, language, ui, soil.location);
    if (normalized.includes("why")) {
      setAnswer(recLocal.explanation);
    } else if (normalized.includes("fertil")) {
      setAnswer(`${recLocal.fertilizerPrimary} ${recLocal.fertilizerOrganic}`);
    } else if (normalized.includes("price") || normalized.includes("market")) {
      setAnswer(`${recommendation.market.predictedPrice}. ${recLocal.marketTrend}.`);
    } else if (normalized.includes("water") || normalized.includes("irrigation") || normalized.includes("rain")) {
      setAnswer(`${recLocal.irrigation} ${recLocal.weatherAlert}`);
    } else if (normalized.includes("crop") || normalized.includes("yield") || normalized.includes("profit")) {
      setAnswer(`${recLocal.crop}: ${recommendation.confidence}% ${ui.confidence}, ${recommendation.yieldEstimate} ${ui.yield}.`);
    } else {
      setAnswer(ui.onlyFarm);
    }
  }

  async function downloadReport() {
    const { input: reportInput, error } = toSoilInput(soil);

    if (!reportInput) {
      setReportStatus(error || text.empty);
      return;
    }

    setReportStatus(ui.preparingPdf);
    const response = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reportInput)
    });

    if (!response.ok) {
      const data = await response.json();
      setReportStatus(data.error ?? ui.pdfFailed);
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "agrismart-report.pdf";
    link.click();
    URL.revokeObjectURL(url);
    setReportStatus(ui.pdfDownloaded);
  }

  return (
    <main className="app-shell">
      <section className="hero-band" id="home">
        <Image
          src="/farm-dashboard.png"
          alt="Farmer using a smartphone in a crop field"
          fill
          sizes="100vw"
          priority
          className="hero-image"
        />
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="eyebrow">{ui.soilHealth} - {ui.profitSignal}</p>
          <h1>AgriSmart</h1>
          <p>{text.subtitle}</p>
          <div className="hero-actions" aria-label="Quick services">
            <a href="#services" className="service-chip"><Sprout size={18} aria-hidden="true" />{ui.heroStart}</a>
            <a href="#reports" className="service-chip"><FileText size={18} aria-hidden="true" />{ui.heroReport}</a>
            <a href="#schemes" className="service-chip"><Landmark size={18} aria-hidden="true" />{ui.heroSchemes}</a>
          </div>
        </div>
      </section>

      <section className="workspace">
        <aside className="side-panel" aria-label="User panel">
          <div>
            <p className="panel-label">{ui.farmSetup}</p>
            <h2>{activeFarm.name}</h2>
            <p className="muted">{activeFarm.location}</p>
          </div>
          <label className="language-select">
            <Languages size={18} aria-hidden="true" />
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              {languages.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
          <button className="secondary-button" type="button" onClick={() => detectWeather("all")}>
            <LocateFixed size={19} aria-hidden="true" />
            {ui.liveWeather}
          </button>
          {weatherStatus ? <p className="status-text">{weatherStatus}</p> : null}
        </aside>

        <div className="main-grid" id="services">
          <section className="input-panel" aria-labelledby="soil-title">
            <div className="section-heading">
              <p className="panel-label">{ui.workspace}</p>
              <h2 id="soil-title">{text.title}</h2>
            </div>
            <form className="soil-form" onSubmit={handleRecommend} noValidate>
              {fields.map((field) => (
                <label key={field.key} className={field.wide ? "wide-field" : undefined}>
                  {ui.fields[field.key as keyof typeof ui.fields] ?? field.label}
                  <input
                    type={field.type ?? "number"}
                    step={field.step}
                    min={field.key !== "location" ? soilRanges[field.key as keyof typeof soilRanges]?.min : undefined}
                    max={field.key !== "location" ? soilRanges[field.key as keyof typeof soilRanges]?.max : undefined}
                    value={soil[field.key]}
                    required
                    onChange={(event) => updateField(field.key, event.target.value)}
                  />
                </label>
              ))}
              {formError ? <p className="form-error wide-field" role="alert">{formError}</p> : null}
              <button className="primary-button wide-field" type="submit">
                <Sprout size={20} aria-hidden="true" />
                {text.button}
              </button>
            </form>
          </section>

          <section className="result-panel" aria-labelledby="result-title">
            {recommendation ? (
              <>
                <div className="section-heading">
                  <p className="panel-label">{text.best}</p>
                  <h2 id="result-title">{recommendationText?.crop}</h2>
                </div>
                <div className="result-hero">
                  <div><span className="score">{recommendation.confidence}%</span><p>{ui.confidence}</p></div>
                  <div><span className="score">{recommendation.yieldEstimate}</span><p>{ui.yield}</p></div>
                </div>
                <p className="explanation">{recommendationText?.explanation}</p>
                <div className={`profit ${recommendation.profitability.toLowerCase()}`}>
                  {ui.profitability}: {recommendationText?.profitability}
                </div>
                <div className="alternatives">
                  {recommendationText?.alternatives.map((item) => (
                    <article key={item.crop} className="mini-card">
                      <strong>{item.crop}</strong>
                      <span>{item.score}%</span>
                      <p>{item.reason}</p>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-result">
                <Sprout size={34} aria-hidden="true" />
                <h2 id="result-title">{ui.noOutput}</h2>
                <p>{text.empty}</p>
              </div>
            )}
          </section>

          <section className="insight-strip" aria-label="Advisory insights">
            <article className="insight-card">
              <IndianRupee size={22} aria-hidden="true" />
              <h3>{ui.market}</h3>
              <strong>{recommendation?.market.predictedPrice ?? ui.waitingSoil}</strong>
              <p>{recommendationText?.marketTrend ?? ui.completeForm}</p>
              <small>{recommendationText?.mandi ?? ui.locationRequired}</small>
            </article>
            <article className="insight-card">
              <TestTube2 size={22} aria-hidden="true" />
              <h3>{ui.fertilizer}</h3>
              <strong>{recommendationText?.fertilizerPrimary ?? ui.waitingRecommendation}</strong>
              <p>{recommendationText?.fertilizerTiming ?? ui.nutrientTiming}</p>
              <small>{recommendationText?.fertilizerOrganic ?? ui.organicHere}</small>
            </article>
            <article className="insight-card">
              <CloudSun size={22} aria-hidden="true" />
              <h3>{ui.weather}</h3>
              <strong>{weather?.forecast ?? recommendation?.weather.forecast ?? ui.useAutoDetect}</strong>
              <p>{weather?.alert ?? recommendationText?.weatherAlert ?? ui.weatherAfter}</p>
              <small>{weather?.irrigation ?? recommendationText?.irrigation ?? ui.locationImproves}</small>
            </article>
          </section>

          <section className="report-panel" id="reports" aria-labelledby="reports-title">
            <div className="section-heading">
              <p className="panel-label">{ui.reports}</p>
              <h2 id="reports-title">{text.report}</h2>
            </div>
            <div className="report-grid">
              <div><span>{ui.soilHealth}</span><strong>{parsedSoil ? `pH ${parsedSoil.ph} | NPK ${parsedSoil.nitrogen}-${parsedSoil.phosphorus}-${parsedSoil.potassium}` : ui.incomplete}</strong></div>
              <div><span>{ui.cropHistory}</span><strong>{recommendationText?.crop ?? (activeFarm.recommendation ? localCrop(activeFarm.recommendation.crop, language) : ui.none)}</strong></div>
              <div><span>{ui.profitSignal}</span><strong>{recommendationText?.profitability ?? ui.pending}</strong></div>
            </div>
            <button className="secondary-button" type="button" onClick={downloadReport}>
              <Download size={19} aria-hidden="true" />
              {ui.downloadPdf}
            </button>
            {reportStatus ? <p className="status-text">{reportStatus}</p> : null}
          </section>

          <section className="scheme-band" id="schemes">
            <div>
              <p className="panel-label">{ui.govtSchemes}</p>
              <h2>{text.schemes}</h2>
              <p className="muted">{ui.schemeIntro}</p>
            </div>
            <button className="secondary-button" type="button" onClick={() => setSchemeOpen((current) => !current)}>
              <Bell size={19} aria-hidden="true" />
              {schemeOpen ? ui.hideSchemes : ui.showSchemes}
            </button>
            {schemeOpen ? (
              <div className="scheme-grid">
                {ui.schemesList.map(([name, benefit, fit]) => (
                  <article className="scheme-card" key={name}>
                    <Landmark size={20} aria-hidden="true" />
                    <strong>{name}</strong>
                    <p>{benefit}</p>
                    <small>{fit}</small>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </section>
      <section className={`floating-chat ${chatOpen ? "open" : ""}`} id="chatbot" aria-label="Chatbot Assistant">
        {chatOpen ? (
          <div className="floating-chat-panel">
            <div className="floating-chat-head">
              <div>
                <p className="panel-label">{ui.chatbot}</p>
                <h2>{text.ask}</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setChatOpen(false)} aria-label="Close chatbot">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="assistant-answer">
              <Bot size={22} aria-hidden="true" />
              <p>{displayedAnswer}</p>
            </div>
            <div className="chat-row">
              <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={ui.chatPlaceholder} aria-label={ui.chatbot} />
              <button className="primary-button icon-only" type="button" onClick={askAssistant} aria-label="Send question" title="Send">
                <BarChart3 size={20} aria-hidden="true" />
              </button>
            </div>
            <p className="chat-guard"><ShieldAlert size={16} aria-hidden="true" />{ui.chatGuard}</p>
          </div>
        ) : null}
        <button className="chat-fab" type="button" onClick={() => setChatOpen((current) => !current)} aria-label="Open chatbot">
          <MessageCircle size={26} aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}

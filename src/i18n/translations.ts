import {StoryLanguage, ThemeId} from '../types/railway';

export interface UiStrings {
  brand: string;
  navStories: string;
  navStations: string;
  navFactCheck: string;
  navTicket: string;
  navNarrate: string;
  navSources: string;
  ctaListenGhum: string;
  heroKicker: string;
  heroTitle: string;
  heroLead: string;
  heroPlayCurzon: string;
  heroBeginRide: string;
  heroExploreQr: string;
  whistleBtn: string;
  bellBtn: string;
  themeLabel: string;
  languageLabel: string;
  archiveKicker: string;
  archiveHeading: string;
  stationsKicker: string;
  stationsHeading: string;
  stationsLead: string;
  ticketKicker: string;
  ticketHeading: string;
  factCheckKicker: string;
  factCheckHeading: string;
  narrateKicker: string;
  sourcesKicker: string;
  sourcesHeading: string;
  sourcesLead: string;
  footerTitle: string;
  footerSub: string;
}

export const LANGUAGE_OPTIONS: Array<{
  id: StoryLanguage;
  nativeLabel: string;
  shortLabel: string;
}> = [
  {id: 'English', nativeLabel: 'English', shortLabel: 'EN'},
  {id: 'Nepali', nativeLabel: 'नेपाली', shortLabel: 'NE'},
  {id: 'Bengali', nativeLabel: 'বাংলা', shortLabel: 'BN'},
  {id: 'Hindi', nativeLabel: 'हिन्दी', shortLabel: 'HI'},
  {id: 'Tibetan', nativeLabel: 'བོད་སྐད', shortLabel: 'BO'},
  {id: 'Lepcha', nativeLabel: 'ᰛᰩᰵᰛᰧᰵ (Lepcha)', shortLabel: 'LEP'},
];

export const THEME_OPTIONS: Array<{
  id: ThemeId;
  label: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: 'parchment',
    label: 'Archival Parchment',
    swatchBg: '#FBF9F5',
    swatchAccent: '#1E3A8A',
  },
  {
    id: 'heritage',
    label: 'Imperial Heritage',
    swatchBg: '#F7F1E3',
    swatchAccent: '#7F1D1D',
  },
  {
    id: 'mist',
    label: 'Himalayan Mist',
    swatchBg: '#F2F6FA',
    swatchAccent: '#1D4ED8',
  },
  {
    id: 'night',
    label: 'Night Steam',
    swatchBg: '#101318',
    swatchAccent: '#D97706',
  },
];

export const UI_TRANSLATIONS: Record<StoryLanguage, UiStrings> = {
  English: {
    brand: 'Voices of the DHR',
    navStories: 'Stories',
    navStations: 'Stations & QR',
    navFactCheck: 'Fact Checker',
    navTicket: 'Ticket & Stamps',
    navNarrate: 'Ask & Narrate',
    navSources: 'Sources',
    ctaListenGhum: 'Listen to Ghum',
    heroKicker: 'Ghum Festival 2026 · Darjeeling, West Bengal',
    heroTitle: 'Voices of the Himalayan Railway',
    heroLead:
      'Oral histories from the engine drivers, station masters, trackmen, and hill families along the two-foot Darjeeling Himalayan Railway. Begin a guided 88 km audio ride, verify railway history, and stamp your own commemorative ticket from New Jalpaiguri to Darjeeling.',
    heroPlayCurzon: "Listen to Curzon's Legacy",
    heroBeginRide: 'Begin Guided Ride',
    heroExploreQr: 'Station QR Plaques',
    whistleBtn: 'Blow Steam Whistle',
    bellBtn: 'Station Bell',
    themeLabel: 'Theme',
    languageLabel: 'Language',
    archiveKicker: '01. Oral History Archive',
    archiveHeading: 'Listen to Railway Workers & Locals',
    stationsKicker: '02. QR Codes at Key Locations',
    stationsHeading: 'Station Audio Plaques Along the Line',
    stationsLead:
      'Every wayside station holds a weatherproof QR plaque linking directly to oral histories recorded at that altitude. Scan with a phone or open any stop below.',
    ticketKicker: '03. Commemorative Railway Passbook',
    ticketHeading: 'Custom Edmondson Ticket & Station Stamps',
    factCheckKicker: '04. Grounded Historical Verification',
    factCheckHeading: 'DHR Historical Fact Checker',
    narrateKicker: '05. Living Memory Studio',
    sourcesKicker: '06. Primary Provenance & Archives',
    sourcesHeading: 'Historical Sources & Institutional Records',
    sourcesLead:
      'All dates, elevations, locomotive classes, and heritage facts in this archive draw from verified UNESCO, Indian Railways, and nineteenth-century survey records.',
    footerTitle: 'Voices of the Himalayan Railway · Ghum Festival 2026',
    footerSub:
      'Darjeeling Himalayan Railway Oral History & QR Audio Showcase · Darjeeling, West Bengal',
  },
  Nepali: {
    brand: 'हिमालयन रेलवेका स्वरहरू',
    navStories: 'कथाहरू',
    navStations: 'स्टेसन र QR',
    navFactCheck: 'तथ्य जाँच',
    navTicket: 'टिकट र छाप',
    navNarrate: 'सोध्नुहोस्',
    navSources: 'स्रोतहरू',
    ctaListenGhum: 'घूम कथा सुन्नुहोस्',
    heroKicker: 'घूम महोत्सव २०२६ · दार्जिलिङ, पश्चिम बंगाल',
    heroTitle: 'हिमालयन रेलवेका जीवित स्वरहरू',
    heroLead:
      'दार्जिलिङ हिमालयन रेलवेका इन्जिन चालक, स्टेसन मास्टर, ट्र्याकम्यान र पहाडी परिवारहरूका वास्तविक अडियो कथाहरू। स्वागत उद्घोषणासहित यात्रा सुरु गर्नुहोस्, तथ्य जाँच्नुहोस् र स्टेसन छापसहितको टिकट बनाउनुहोस्।',
    heroPlayCurzon: 'कर्जनको विरासत सुन्नुहोस्',
    heroBeginRide: 'मार्गदर्शित यात्रा सुरु',
    heroExploreQr: 'स्टेसन QR पट्टिका',
    whistleBtn: 'स्टिम सिट्टी बजाउनुहोस्',
    bellBtn: 'स्टेसन घण्टी',
    themeLabel: 'थिम',
    languageLabel: 'भाषा',
    archiveKicker: '०१. मौखिक इतिहास अभिलेख',
    archiveHeading: 'रेल कर्मचारी र स्थानीयका कथाहरू',
    stationsKicker: '०२. मुख्य स्थानहरूमा QR कोड',
    stationsHeading: 'रेलमार्गका स्टेसन अडियो पट्टिकाहरू',
    stationsLead:
      'प्रत्येक प्रमुख स्टेसनमा रहेको QR पट्टिकाले त्यो उचाइमा रेकर्ड गरिएको स्थानीय कथासँग सिधै जोड्छ।',
    ticketKicker: '०३. स्मृति रेलवे पासबुक',
    ticketHeading: 'कस्टम रेलवे टिकट र स्टेसन छापहरू',
    factCheckKicker: '०४. ऐतिहासिक तथ्य प्रमाणीकरण',
    factCheckHeading: 'DHR ऐतिहासिक तथ्य जाँचकर्ता',
    narrateKicker: '०५. जीवित स्मृति स्टुडियो',
    sourcesKicker: '०६. ऐतिहासिक स्रोत र अभिलेख',
    sourcesHeading: 'प्रामाणिक ऐतिहासिक स्रोतहरू',
    sourcesLead:
      'यस अभिलेखका सबै मिति, उचाइ र लोकोमोटिभ विवरणहरू UNESCO र भारतीय रेलवेका आधिकारिक दस्तावेजहरूमा आधारित छन्।',
    footerTitle: 'हिमालयन रेलवेका स्वरहरू · घूम महोत्सव २०२६',
    footerSub: 'दार्जिलिङ हिमालयन रेलवे मौखिक इतिहास प्रदर्शनी · दार्जिलिङ',
  },
  Bengali: {
    brand: 'হিমালয়ান রেলওয়ের কণ্ঠস্বর',
    navStories: 'গল্প',
    navStations: 'স্টেশন ও QR',
    navFactCheck: 'তথ্য যাচাই',
    navTicket: 'টিকিট ও সিল',
    navNarrate: 'গল্প তৈরি',
    navSources: 'তথ্যসূত্র',
    ctaListenGhum: 'ঘুম-এর গল্প শুনুন',
    heroKicker: 'ঘুম উৎসব ২০২৬ · দার্জিলিং, পশ্চিমবঙ্গ',
    heroTitle: 'হিমালয়ান রেলওয়ের জীবন্ত কণ্ঠস্বর',
    heroLead:
      'দার্জিলিং হিমালয়ান রেলওয়ের ইঞ্জিন চালক, স্টেশন মাস্টার, ট্র্যাকম্যান ও পাহাড়ি মানুষের মৌখিক ইতিহাসের অডিও আর্কাইভ। স্বাগত বার্তাসহ সম্পূর্ণ রেলযাত্রা শুনুন, ঐতিহাসিক তথ্য যাচাই করুন এবং স্টেশনের সিলসহ নিজস্ব টিকিট তৈরি করুন।',
    heroPlayCurzon: 'কার্জনের উত্তরাধিকার শুনুন',
    heroBeginRide: 'রেলযাত্রা শুরু করুন',
    heroExploreQr: 'স্টেশন QR ফলক',
    whistleBtn: 'স্টিম হুইসেল বাজান',
    bellBtn: 'স্টেশন ঘণ্টা',
    themeLabel: 'থিম',
    languageLabel: 'ভাষা',
    archiveKicker: '০১. মৌখিক ইতিহাস আর্কাইভ',
    archiveHeading: 'রেলকর্মী ও স্থানীয় মানুষের গল্প শুনুন',
    stationsKicker: '০২. স্টেশনভিত্তিক QR কোড',
    stationsHeading: 'পাহাড়ি পথের স্টেশন অডিও ফলক',
    stationsLead:
      'প্রতিটি গুরুত্বপূর্ণ স্টেশনে রাখা QR ফলক সেই উচ্চতার মানুষের জীবন্ত গল্প ও ইতিহাসের সাথে যুক্ত।',
    ticketKicker: '০৩. স্মারক রেলওয়ে পাসবুক',
    ticketHeading: 'কাস্টম এডমন্ডসন টিকিট ও স্টেশন সিল',
    factCheckKicker: '০৪. প্রামাণিক ইতিহাস যাচাই',
    factCheckHeading: 'DHR ঐতিহাসিক ফ্যাক্ট চেকার',
    narrateKicker: '০৫. জীবন্ত স্মৃতি স্টুডিও',
    sourcesKicker: '০৬. প্রামাণিক তথ্যসূত্র ও আর্কাইভ',
    sourcesHeading: 'ঐতিহাসিক তথ্যসূত্র ও নথিপত্র',
    sourcesLead:
      'এই আর্কাইভের সমস্ত তারিখ, উচ্চতা এবং লোকোমোটিভের তথ্য UNESCO ও ভারতীয় রেলের প্রামাণিক নথি থেকে সংগৃহীত।',
    footerTitle: 'হিমালয়ান রেলওয়ের কণ্ঠস্বর · ঘুম উৎসব ২০২৬',
    footerSub: 'দার্জিলিং হিমালয়ান রেলওয়ে মৌখিক ইতিহাস ও অডিও প্রদর্শনী · দার্জিলিং',
  },
  Hindi: {
    brand: 'हिमालयन रेलवे की आवाज़ें',
    navStories: 'कहानियाँ',
    navStations: 'स्टेशन और QR',
    navFactCheck: 'तथ्य जाँच',
    navTicket: 'टिकट और मुहर',
    navNarrate: 'पूछें और सुनें',
    navSources: 'स्रोत',
    ctaListenGhum: 'घूम की कहानी सुनें',
    heroKicker: 'घूम महोत्सव 2026 · दार्जिलिंग, पश्चिम बंगाल',
    heroTitle: 'हिमालयन रेलवे की जीवंत आवाज़ें',
    heroLead:
      'दार्जिलिंग हिमालयन रेलवे के इंजन चालकों, स्टेशन मास्टरों, ट्रैक कर्मियों और पहाड़ी परिवारों की मौखिक कहानियाँ। स्वागत उद्घोषणा के साथ यात्रा शुरू करें, ऐतिहासिक तथ्य जाँचें और स्टेशन मुहरों के साथ अपना कस्टम टिकट बनाएँ।',
    heroPlayCurzon: 'कर्जन की विरासत सुनें',
    heroBeginRide: 'निर्देशित यात्रा शुरू',
    heroExploreQr: 'स्टेशन QR पट्ट',
    whistleBtn: 'भाप की सीटी बजाएँ',
    bellBtn: 'स्टेशन घंटी',
    themeLabel: 'थीम',
    languageLabel: 'भाषा',
    archiveKicker: '01. मौखिक इतिहास अभिलेख',
    archiveHeading: 'रेल कर्मियों और स्थानीय लोगों की कहानियाँ',
    stationsKicker: '02. प्रमुख स्टेशनों पर QR कोड',
    stationsHeading: 'रेलमार्ग के स्टेशन ऑडियो पट्ट',
    stationsLead:
      'प्रत्येक स्टेशन पर लगा QR पट्ट उस ऊँचाई पर दर्ज स्थानीय कहानी और विरासत से सीधे जोड़ता है।',
    ticketKicker: '03. स्मारक रेलवे पासबुक',
    ticketHeading: 'कस्टम एडमंडसन टिकट और स्टेशन मुहरें',
    factCheckKicker: '04. प्रामाणिक ऐतिहासिक सत्यापन',
    factCheckHeading: 'DHR ऐतिहासिक तथ्य जाँचकर्ता',
    narrateKicker: '05. जीवंत स्मृति स्टूडियो',
    sourcesKicker: '06. ऐतिहासिक स्रोत एवं प्रमाण',
    sourcesHeading: 'प्रामाणिक ऐतिहासिक स्रोत',
    sourcesLead:
      'इस संग्रह की सभी तिथियाँ, ऊँचाइयाँ और लोकोमोटिव तथ्य UNESCO, भारतीय रेलवे और ऐतिहासिक गजेटियर से लिए गए हैं।',
    footerTitle: 'हिमालयन रेलवे की आवाज़ें · घूम महोत्सव 2026',
    footerSub: 'दार्जिलिंग हिमालयन रेलवे मौखिक इतिहास एवं ऑडियो प्रदर्शनी · दार्जिलिंग',
  },
  Tibetan: {
    brand: 'ཧི་མ་ལ་ཡའི་མེ་འཁོར་གྱི་སྐད་སྒྲ།',
    navStories: 'གཏམ་རྒྱུད།',
    navStations: 'ས་ཚིགས་དང་QR',
    navFactCheck: 'དངོས་དོན་ཞིབ་བཤེར།',
    navTicket: 'ལག་ཁྱེར་དང་ཐེལ་ཙེ།',
    navNarrate: 'འདྲི་རྟོག་དང་གསན་པ།',
    navSources: 'ཁུངས་གཏུགས།',
    ctaListenGhum: 'གྷུམ་གཏམ་རྒྱུད་གསན་པ།',
    heroKicker: 'གྷུམ་དུས་སྟོན་ ༢༠༢༦ · རྡོ་རྗེ་གླིང་། ནུབ་བངྒལ།',
    heroTitle: 'ཧི་མ་ལ་ཡའི་ལྕགས་ལམ་གྱི་གསོན་ཉམས་ལྡན་པའི་སྐད་སྒྲ།',
    heroLead:
      'རྡོ་རྗེ་གླིང་ཧི་མ་ལ་ཡའི་ཕྲ་ལམ་མེ་འཁོར་གྱི་ཁ་ལོ་པ་དང་། ས་ཚིགས་འགན་འཛིན། ལྕགས་ལམ་བཟོ་པ་བཅས་ཀྱི་ངག་ཐོག་ལོ་རྒྱུས། དབུ་འཛུགས་གསལ་བསྒྲགས་གསན་པ་དང་། ལོ་རྒྱུས་དངོས་དོན་ཞིབ་བཤེར། ས་ཚིགས་ཐེལ་ཙེ་བཅས་བསྡུ་ལེན་གནང་རོགས།',
    heroPlayCurzon: 'ཀར་ཛོན་གྱི་ཤུལ་བཞག་གསན་པ།',
    heroBeginRide: 'མེ་འཁོར་སྐོར་སྐྱོད་འགོ་འཛུགས།',
    heroExploreQr: 'ས་ཚིགས་QRབྱང་བུ།',
    whistleBtn: 'རླངས་འཁོར་དུང་བརྡ།',
    bellBtn: 'ས་ཚིགས་དྲིལ་བུ།',
    themeLabel: 'བཀོད་པ།',
    languageLabel: 'སྐད་ཡིག',
    archiveKicker: '༠༡. ངག་ཐོག་ལོ་རྒྱུས་ཡིག་ཚགས།',
    archiveHeading: 'ལྕགས་ལམ་ལས་བཟོ་དང་ཡུལ་མིའི་སྐད་སྒྲ།',
    stationsKicker: '༠༢. གཙོ་གནད་ས་ཚིགས་ཀྱི་QRཨང་རྟགས།',
    stationsHeading: 'ལྕགས་ལམ་ལམ་ཐིག་གི་ས་ཚིགས་སྒྲ་བྱང་།',
    stationsLead:
      'ས་ཚིགས་རེ་རེའི་QRབྱང་བུས་མཐོ་ཚད་དེར་བཅར་འདྲི་བྱས་པའི་ངག་ཐོག་ལོ་རྒྱུས་ལ་ཐད་ཀར་འབྲེལ་མཐུད་བྱེད།',
    ticketKicker: '༠༣. དྲན་རྟེན་ལྕགས་ལམ་ལག་དེབ།',
    ticketHeading: 'ཨེཌ་མོན་སན་ལག་ཁྱེར་དང་ས་ཚིགས་ཐེལ་ཙེ།',
    factCheckKicker: '༠༤. ལོ་རྒྱུས་དངོས་དོན་བདེན་དཔང་།',
    factCheckHeading: 'DHR ལོ་རྒྱུས་དངོས་དོན་ཞིབ་བཤེར་པ།',
    narrateKicker: '༠༥. གསོན་ཉམས་ལྡན་པའི་དྲན་ཤེས་ཁང་།',
    sourcesKicker: '༠༦. ལོ་རྒྱུས་ཀྱི་ཁུངས་གཏུགས་དང་ཡིག་ཚགས།',
    sourcesHeading: 'གཞུང་ཕྱོགས་ལོ་རྒྱུས་ཡིག་ཆ་དང་ཁུངས་གཏུགས།',
    sourcesLead:
      'ཡིག་མཛོད་འདིའི་ལོ་ཚིགས་དང་མཐོ་ཚད། མེ་འཁོར་རིགས་རྣམས་UNESCOདང་རྒྱ་གར་ལྕགས་ལམ་གྱི་གཞུང་ཕྱོགས་ཡིག་ཆར་གཞི་བཅོལ་ཡོད།',
    footerTitle: 'ཧི་མ་ལ་ཡའི་མེ་འཁོར་གྱི་སྐད་སྒྲ། · གྷུམ་དུས་སྟོན་ ༢༠༢༦',
    footerSub:
      'རྡོ་རྗེ་གླིང་ཧི་མ་ལ་ཡའི་ལྕགས་ལམ་གྱི་ངག་ཐོག་ལོ་རྒྱུས་དང་སྒྲ་དེབ། · རྡོ་རྗེ་གླིང་།',
  },
  Lepcha: {
    brand: 'ᰛᰩᰵᰛᰧᰵ ᰜᰤᰦᰵ ᰛᰬᰜ ᰠᰪᰵ (DHR Voices)',
    navStories: 'ᰠᰪᰵ',
    navStations: 'ᰠᰋᰬᰡᰩᰵ ᰠᰦ QR',
    navFactCheck: 'ᰠᰦᰆᰤᰬ ᰆᰦᰡᰤᰬ',
    navTicket: 'ᰋᰧᰀᰬᰳ ᰠᰦ ᰕᰪᰝᰩᰛ',
    navNarrate: 'ᰝᰦᰵᰠᰪᰵ ᰉᰦᰵ',
    navSources: 'ᰆᰨᰠᰪᰵ',
    ctaListenGhum: 'ᰃᰪᰕ ᰠᰪᰵ ᰉᰦᰵ',
    heroKicker: 'Ghum Festival 2026 · Dorjeling (Darjeeling), West Bengal',
    heroTitle: 'ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰝᰧᰕᰦᰜᰤ ᰛᰬᰜ ᰠᰪᰵ (Voices of the Hill Railway)',
    heroLead:
      'ᰌᰩᰛᰈᰬᰜᰧᰵ ᰝᰧᰕᰦᰜᰤ ᰛᰬᰜ ᰛᰨᰵᰆᰨ ᰕᰪᰊᰪᰰᰆᰧ ᰠᰦ ᰠᰪᰵᰶ ᰛᰬᰜ ᰠᰪᰵ ᰉᰦᰵᰶ ᰠᰦᰆᰤᰬ ᰆᰦᰡᰤᰬ ᰠᰦ ᰠᰋᰬᰡᰩᰵ ᰕᰪᰝᰩᰛ ᰋᰧᰀᰬᰳ ᰆᰨᰶ Oral histories from the engine drivers and Lepcha/hill communities along the Darjeeling Himalayan Railway.',
    heroPlayCurzon: 'Curzon ᰠᰪᰵ ᰉᰦᰵ',
    heroBeginRide: 'ᰛᰬᰜ ᰜᰩᰵ ᰆᰫ (Begin Ride)',
    heroExploreQr: 'ᰠᰋᰬᰡᰩᰵ QR ᰑᰜᰀ',
    whistleBtn: 'ᰓᰦᰑ ᰠᰧᰳᰧ (Steam Whistle)',
    bellBtn: 'ᰠᰋᰬᰡᰩᰵ ᰃᰵᰋᰧ (Station Bell)',
    themeLabel: 'ᰋᰧᰕ',
    languageLabel: 'ᰛᰧᰵ (Language)',
    archiveKicker: 'ᰰᰲ. ᰛᰨᰵᰠᰪᰵ ᰠᰵᰃᰛᰝ (Oral History Archive)',
    archiveHeading: 'ᰛᰬᰜ ᰕᰪᰊᰪᰰᰆᰧ ᰠᰦ ᰜᰤᰦᰵ ᰕᰧ ᰠᰪᰵ',
    stationsKicker: 'ᰲᰲ. ᰠᰋᰬᰡᰩᰵ QR ᰀᰨᰌ',
    stationsHeading: 'ᰛᰬᰜ ᰜᰕ ᰠᰋᰬᰡᰩᰵ ᰠᰪᰵ ᰑᰜᰀ',
    stationsLead:
      'ᰠᰋᰬᰡᰩᰵ ᰛᰬ ᰑᰜᰀ ᰊᰪᰵᰌᰨ ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰠᰪᰵ ᰠᰦ ᰈᰩᰌᰬᰶ Every station holds a QR plaque linking directly to oral histories at that elevation.',
    ticketKicker: 'ᰳᰲ. ᰌᰛᰦᰰᰛᰬᰜ ᰋᰧᰀᰬᰳ ᰠᰦ ᰕᰪᰝᰩᰛ',
    ticketHeading: 'ᰀᰠᰋᰕ Edmondson ᰋᰧᰀᰬᰳ ᰠᰦ ᰠᰋᰬᰡᰩᰵ ᰕᰪᰝᰩᰛ',
    factCheckKicker: 'ᰴᰲ. ᰠᰦᰆᰤᰬ ᰆᰦᰡᰤᰬ (Historical Fact Checker)',
    factCheckHeading: 'DHR ᰠᰦᰆᰤᰬ ᰆᰦᰡᰤᰬ ᰠᰪᰵ',
    narrateKicker: 'ᰵᰲ. ᰛᰨᰵᰠᰪᰵ AI ᰠᰊᰪᰌᰧᰚᰨ',
    sourcesKicker: 'ᰶᰲ. ᰆᰨᰠᰪᰵ ᰠᰦ ᰠᰵᰃᰛᰝ',
    sourcesHeading: 'UNESCO ᰠᰦ ᰛᰬᰜ ᰌᰠᰊᰦᰓᰬᰈ',
    sourcesLead:
      'ᰌᰩᰛᰈᰬᰜᰧᰵ ᰛᰬᰜ ᰠᰪᰵ UNESCO ᰠᰦ ᰓᰦᰛᰊ ᰛᰬᰜ ᰌᰠᰊᰦᰓᰬᰈ ᰊᰪᰵᰌᰨ ᰛᰬᰶ Verified UNESCO and Indian Railways archival records.',
    footerTitle: 'ᰛᰩᰵᰛᰧᰵ ᰜᰤᰦᰵ ᰛᰬᰜ ᰠᰪᰵ · Ghum Festival 2026',
    footerSub:
      'Darjeeling Himalayan Railway Oral History & QR Audio Archive · Dorjeling (Darjeeling)',
  },
};

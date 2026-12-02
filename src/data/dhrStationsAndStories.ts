import {ArchivalSource, RailwayStory, StationStop} from '../types/railway';

export const HERO_IMAGE_PATH =
  '/src/assets/images/dhr_ghum_steam_hero_1796184843690.jpg';

export const DHR_STATIONS: StationStop[] = [
  {
    id: 'njp',
    slug: 'new-jalpaiguri',
    name: 'New Jalpaiguri',
    localScript:
      'न्यू जलपाईगुड़ी · নিউ জলপাইগুড়ি · ནིའུ་ཇལ་པཱའི་གུ་རཱི། · ᰏᰪ ᰈᰜᰎᰦᰦᰧᰶᰃᰪᰛᰧᰶ',
    kmMarker: 0,
    elevationMeters: 116,
    yearOpened: 1964,
    coordinates: '26.6836° N, 88.4426° E',
    plaqueTagline: 'Foothills Gauge Junction',
    summary:
      'Southern plains terminus where broad-gauge arrivals meet the two-foot narrow-gauge carriages bound for the Eastern Himalayas.',
    featuredStoryId: 'story-njp-porter',
    imagePath: '/src/assets/images/dhr_njp_junction_1796186499804.jpg',
    imageCaption:
      'Fig. 0 — Narrow-gauge blue coaches at Platform 1B, New Jalpaiguri Junction (116 m)',
  },
  {
    id: 'sukna',
    slug: 'sukna',
    name: 'Sukna',
    localScript: 'सुकना · সুকনা · སུག་ནཱ། · ᰠᰪᰀᰍᰦ',
    kmMarker: 11.3,
    elevationMeters: 162,
    yearOpened: 1881,
    coordinates: '26.7889° N, 88.3619° E',
    plaqueTagline: 'Edge of the Mahananda Forest',
    summary:
      'Where flat terai plains end and the track enters dense sal forest, climbing its first steep gradients toward Rongtong.',
    featuredStoryId: 'story-sukna-forest',
    imagePath: '/src/assets/images/dhr_sukna_forest_1796186500011.jpg',
    imageCaption:
      'Fig. 0b — Steam engine entering the Mahananda sal forest at Sukna (162 m)',
  },
  {
    id: 'rangtong',
    slug: 'rangtong',
    name: 'Rangtong',
    localScript: 'रोङटोङ · রংটং · རོང་ཏོང་། · ᰛᰩᰵᰊᰩᰵ',
    kmMarker: 18.5,
    elevationMeters: 428,
    yearOpened: 1881,
    coordinates: '26.8286° N, 88.3489° E',
    plaqueTagline: 'First Mountain Loop & Forest Crossing',
    summary:
      'Steep forested halt between Sukna and Tindharia where the narrow-gauge climb swings around Loop No. 1 above misty river gorges and tea slopes.',
    featuredStoryId: 'story-rangtong-loop',
    imagePath: '/src/assets/images/dhr_sukna_forest_1796186500011.jpg',
    imageCaption:
      'Fig. 1b — Climbing through steep sal forest grades into Rangtong (428 m)',
  },
  {
    id: 'tindharia',
    slug: 'tindharia',
    name: 'Tindharia',
    localScript: 'तिनधरिया · তিনধরিয়া · ཏིན་དྷ་རི་ཡཱ། · ᰊᰧᰵᰌᰛᰧᰚᰦ',
    kmMarker: 31.9,
    elevationMeters: 860,
    yearOpened: 1881,
    coordinates: '26.8542° N, 88.3365° E',
    plaqueTagline: 'Historic Steam Locomotive Workshops',
    summary:
      'Engineering heart of the DHR where B-Class saddle-tank boilers, brass valves, and wooden coaches have been hand-restored for over a century.',
    featuredStoryId: 'story-tindharia-workshop',
    imagePath: '/src/assets/images/dhr_tindharia_workshop_1796184844945.jpg',
    imageCaption: 'Fig. 2 — Inside Tindharia steam locomotive workshop & forge',
  },
  {
    id: 'kurseong',
    slug: 'kurseong',
    name: 'Kurseong',
    localScript:
      'खरसाङ · কার্শিয়াং · ཀུར་སིའོང་། (Kharsang) · ᰃᰪᰛᰠᰨᰵ',
    kmMarker: 51.0,
    elevationMeters: 1482,
    yearOpened: 1880,
    coordinates: '26.8821° N, 88.2789° E',
    plaqueTagline: 'Land of the White Orchid',
    summary:
      'Hill-town platform threaded right beside Hill Cart Road, where mist rolls across tea stalls and school bells mingle with steam whistles.',
    featuredStoryId: 'story-kurseong-tea',
    imagePath: '/src/assets/images/dhr_kurseong_teastall_1796184845269.jpg',
    imageCaption: 'Fig. 3 — Lineside chai stall along Hill Cart Road in Kurseong',
  },
  {
    id: 'ghum',
    slug: 'ghum',
    name: 'Ghum',
    localScript: 'घूम · ঘুম · གྷུམ། · ᰃᰪᰕ',
    kmMarker: 80.8,
    elevationMeters: 2258,
    yearOpened: 1881,
    coordinates: '27.0086° N, 88.2484° E',
    plaqueTagline: 'Highest Railway Station in India',
    summary:
      'Crest of the mountain climb at 2,258 metres, famous for its stone-and-timber station house, museum, and sweeping winter views.',
    featuredStoryId: 'story-ghum-curzon',
    imagePath: '/src/assets/images/dhr_railway_elder_1796184844672.jpg',
    imageCaption: 'Fig. 1 — Ghum Station platform (2,258 m) and heritage bell',
  },
  {
    id: 'batasia',
    slug: 'batasia-loop',
    name: 'Batasia Loop',
    localScript:
      'बतासिया लूप · বাতাসিয়া লুপ · བ་ཏ་སི་ཡཱ་འཁྱིལ་འཁོར། · ᰓᰊᰦᰠᰧᰚᰦ ᰜᰫᰎ',
    kmMarker: 82.5,
    elevationMeters: 2140,
    yearOpened: 1919,
    coordinates: '27.0169° N, 88.2464° E',
    plaqueTagline: 'The 360-Degree Spiral Descent',
    summary:
      'Iconic engineering spiral crafted to ease the steep descent from Ghum toward Darjeeling while framing Kanchenjunga on the horizon.',
    featuredStoryId: 'story-batasia-spiral',
    imagePath: '/src/assets/images/dhr_batasia_spiral_1796184844983.jpg',
    imageCaption: 'Fig. 4 — 360° spiral track at Batasia Loop beneath Kanchenjunga',
  },
  {
    id: 'darjeeling',
    slug: 'darjeeling',
    name: 'Darjeeling',
    localScript:
      'दार्जिलिङ · দার্জিলিং · རྡོ་རྗེ་གླིང་། (Dorje Ling) · ᰌᰩᰛᰈᰬᰜᰧᰵ',
    kmMarker: 87.4,
    elevationMeters: 2076,
    yearOpened: 1881,
    coordinates: '27.0445° N, 88.2626° E',
    plaqueTagline: 'Queen of the Hills Terminus',
    summary:
      'Northern terminus of the 88 km line, welcoming travelers, timber crates, and Darjeeling first-flush tea chests since 1881.',
    featuredStoryId: 'story-darjeeling-terminus',
    imagePath: HERO_IMAGE_PATH,
    imageCaption: 'Fig. 5 — B-Class steam ascent approaching Darjeeling ridge',
  },
];

export const INITIAL_STORIES: RailwayStory[] = [
  {
    id: 'story-ghum-curzon',
    accessionCode: 'DHR-GHM-1903',
    stationId: 'ghum',
    stationName: 'Ghum',
    elevationMeters: 2258,
    title: "Curzon's Legacy",
    subtitle: 'Winter mornings at 2,258 metres and the echoes of Ghum Summit',
    narratorName: 'Tenzing Sherpa',
    narratorRole: 'Retired Ghum Station Master (1984–2016)',
    perspective: 'Railway Worker',
    category: 'History',
    language: 'English',
    durationLabel: '1:18',
    voiceName: 'Charon',
    voiceStyle:
      'Measured, dignified elderly Himalayan station master speaking with warmth and historical pride',
    imagePath: '/src/assets/images/dhr_railway_elder_1796184844672.jpg',
    imageCaption:
      'Fig. 1 — Morning mist on the stone platform beside the brass bell at Ghum (2,258 m).',
    sourceCitation:
      'Indian Railways DHR Heritage Archive; L.S.S. O’Malley, Bengal District Gazetteers: Darjeeling (1907).',
    transcript:
      'Before sunrise at two thousand two hundred and fifty-eight metres, Ghum does not wake to alarm clocks. It wakes to coal smoke drifting under the timber eaves and the first sharp blast of a B-Class whistle echoing off the monastery ridge. Travelers always look up at the black-and-yellow board and read the altitude twice, as if the number itself feels colder in winter air. Back in Lord Curzon’s era, when the Viceroy rode up these two-foot rails to escape the Calcutta heat, this platform was already the threshold between the clouds and the ridge. My grandfather worked the water column here, keeping the tank thawed with embers before dawn so no locomotive stalled on the crest. Over thirty-two winters I handed brass tokens to drivers whose hands were dark with coal dust and frost. Engines change and paint fades, yet every time a blue carriage rounds the curve into Ghum, the mountain remembers every foot of iron laid up this slope.',
    historicalNote:
      'Ghum Station opened in April 1881 at 2,258 m (7,407 ft), making it the highest railway station in India.',
    translations: {
      Nepali: {
        title: 'कर्जनको विरासत',
        subtitle: '२,२५८ मिटर उचाइको हिउँदे बिहानी र घूम शिखरका प्रतिध्वनिहरू',
        narratorRole: 'अवकाशप्राप्त घूम स्टेसन मास्टर (१९८४–२०१६)',
        transcript:
          'दुई हजार दुई सय अन्ठाउन्न मिटरको उचाइमा घाम उदाउनुअघि घूम घडीको आवाजले ब्युँझँदैन। काठको छानोमुनि उड्ने कोइलाको धुवाँ र गुम्बाको डाँडामा गुन्जिने बी-क्लास इन्जिनको पहिलो तिखो सिट्टीले यहाँको बिहानी सुरु हुन्छ। यात्रीहरू सधैँ कालो र पहेंलो बोर्डमा लेखिएको उचाइ दोहोर्‍याएर पढ्छन्, मानौँ जाडोको हावामा त्यो अङ्क झनै चिसो लाग्छ। लर्ड कर्जनको पालामा कलकत्ताको गर्मी छल्न जब वाइसरोय यी दुई फिटे लिक हुँदै उक्लिए, त्यतिबेला पनि यो प्लेटफर्म बादल र पहाडी चुचुरोको संगम थियो। मेरा हजुरबुवाले बिहानै कोइलाको रापले पानी ट्याङ्की तताउनुहुन्थ्यो ताकि उकालोमा कुनै इन्जिन नरोकियोस्। बत्तीस हिउँदसम्म मैले कोइलाको धुलो र तुषारोले कालो भएका चालकका हातमा पित्तलका टोकन थमाएँ। इन्जिन बदलिन सक्छन्, रङ खुइलिन सक्छ, तर जब नीलो डिब्बा घूमको मोडमा घुम्छ, पहाडले यस भिरालोमा बिछ्याइएको हरेक फलामे लिकको सम्झना गर्छ।',
        historicalNote:
          'घूम स्टेसन सन् १८८१ को अप्रिलमा २,२५८ मिटर (७,४०७ फिट) उचाइमा खुलेको हो, जुन भारतको सबैभन्दा अग्लो रेलवे स्टेसन हो।',
      },
      Bengali: {
        title: 'কার্জনের উত্তরাধিকার',
        subtitle: '২,২৫৮ মিটার উচ্চতায় শীতের ভোর এবং ঘুম শিখরের প্রতিধ্বনি',
        narratorRole: 'অবসরপ্রাপ্ত ঘুম স্টেশন মাস্টার (১৯৮৪–২০১৬)',
        transcript:
          'দুই হাজার দুইশো আটান্ন মিটার উচ্চতায় সূর্যোদয়ের আগে ঘুম কখনো অ্যালার্ম ঘড়ির শব্দে জাগে না। কাঠের কার্নিসের নিচ দিয়ে ভেসে যাওয়া কয়লার ধোঁয়া আর মনাস্ট্রির পাহাড়ে প্রতিধ্বনিত হওয়া বি-ক্লাস ইঞ্জিনের প্রথম তীক্ষ্ণ হুইসেলে এই স্টেশনের ভোর নামে। ভ্রমণকারীরা কালো-হলুদ বোর্ডের দিকে তাকিয়ে উচ্চতা দুবার পড়েন, যেন শীতের বাতাসে সংখ্যাটা আরও ঠান্ডা লাগে। লর্ড কার্জনের আমলে কলকাতার গরম এড়াতে ভাইসরয় যখন এই দুই ফুটের রেলপথ বেয়ে উঠে আসতেন, তখনও এই প্ল্যাটফর্ম ছিল মেঘ আর পাহাড়ের সীমানা। আমার দাদু ভোরের আগেই কয়লার আঁচ দিয়ে জলের ট্যাঙ্ক গরম রাখতেন যাতে চড়াইয়ে কোনো ইঞ্জিন আটকে না যায়। বত্রিশটি শীত জুড়ে আমি কয়লার কালি আর কুয়াশায় ভেজা চালকদের হাতে পিতলের টোকেন তুলে দিয়েছি। ইঞ্জিন বদলায়, রঙ ফিকে হয়, তবুও নীল কোচ যখন ঘুমের বাঁকে ঘোরে, পাহাড় আজও মনে রাখে এই ঢালে পাতা প্রতিটি লোহার পাতের ইতিহাস।',
        historicalNote:
          '১৮৮১ সালের এপ্রিল মাসে ২,২৫৮ মিটার উচ্চতায় ঘুম স্টেশন চালু হয়, যা ভারতের সর্বোচ্চ রেলওয়ে স্টেশন।',
      },
      Hindi: {
        title: 'कर्जन की विरासत',
        subtitle: '2,258 मीटर की सर्द सुबह और घूम शिखर की गूँज',
        narratorRole: 'सेवानिवृत्त घूम स्टेशन मास्टर (1984–2016)',
        transcript:
          'दो हजार दो सौ अट्ठावन मीटर की ऊँचाई पर सूर्योदय से पहले घूम अलार्म घड़ी से नहीं जागता। वह लकड़ी की छत के नीचे उड़ते कोयले के धुएँ और मठ की पहाड़ी से टकराती बी-क्लास इंजन की पहली तीखी सीटी से जागता है। यात्री हमेशा काले-पीले बोर्ड पर लिखी ऊँचाई दो बार पढ़ते हैं, मानो सर्द हवा में वह संख्या और ठंडी लगती हो। लॉर्ड कर्जन के दौर में जब कलकत्ता की गर्मी से बचने के लिए वायसराय इन दो फुट की पटरियों पर चढ़ते थे, तब भी यह प्लेटफॉर्म बादलों और पहाड़ की चोटी के बीच की दहलीज़ था। मेरे दादाजी भोर से पहले अंगारों से पानी की टंकी गरम रखते थे ताकि चढ़ाई पर कोई इंजन न रुके। बत्तीस सर्दियों तक मैंने कोयले की कालिख और पाले से जमे चालकों के हाथों में पीतल के टोकन सौंपे। इंजन बदलते हैं, रंग फीका पड़ता है, पर जब भी नीला डिब्बा घूम के मोड़ पर मुड़ता है, पहाड़ इस ढलान पर बिछी लोहे की हर इंच को याद करता है।',
        historicalNote:
          'घूम स्टेशन अप्रैल 1881 में 2,258 मीटर (7,407 फीट) की ऊँचाई पर खुला, जो भारत का सबसे ऊँचा रेलवे स्टेशन है।',
      },
      Tibetan: {
        title: 'ཁར་ཛོན་གྱི་ཤུལ་བཞག',
        subtitle:
          'མཐོ་ཚད་མི་ཊར་ ༢,༢༥༨ སྟེང་གི་དགུན་ཁའི་ཞོགས་པ་དང་གྷུམ་རི་རྩེའི་བྲག་ཅ།',
        narratorRole: 'གྷུམ་ས་ཚིགས་འགན་འཛིན་ཟུར་པ། (༡༩༨༤–༢༠༡༦)',
        transcript:
          'མཐོ་ཚད་མི་ཊར་ཉིས་སྟོང་ཉིས་བརྒྱ་ལྔ་བཅུ་ང་བརྒྱད་སྟེང་ཉི་མ་མ་ཤར་གོང་གྷུམ་ས་ཚིགས་ནི་དྲིལ་བུའི་སྒྲས་གཉིད་སད་པ་མིན། དེ་ནི་ཤིང་ཁང་འོག་ནས་འཐུལ་བའི་རྡོ་སོལ་དུ་བ་དང་དགོན་པའི་སྒང་ནས་གྲགས་པའི་ B-Class རླངས་འགུལ་འཕྲུལ་འཁོར་གྱི་དུང་སྒྲས་གཉིད་སད་པ་ཡིན། འགྲུལ་པ་རྣམས་ཀྱིས་ནག་སེར་སྦྱར་བྱང་སྟེང་གི་མཐོ་ཚད་ལ་ཡང་ཡང་བལྟ་ཞིང་། དགུན་ཁའི་གྲང་རླུང་ཁྲོད་དུ་གྲངས་ཀ་དེས་ཀྱང་གྲང་ཤུར་ཤུར་གྱི་ཚོར་བ་སྟེར། ལོརཌ་ཁར་ཛོན་གྱི་དུས་སྐབས་སུ་དབྱིན་གཞུང་གི་སྐུ་ཚབ་རྣམས་ཀ་ལི་ཀ་ཏའི་ཚ་བ་གཡོལ་ཆེད་རྐང་པ་གཉིས་ཀྱི་ལྕགས་ལམ་འདི་བརྒྱུད་ནས་ཕེབས་སྐབས། ས་ཚིགས་འདི་ནི་སྤྲིན་ཚོགས་དང་རི་བོའི་བར་གྱི་འཇུག་སྒོ་རུ་གྱུར་ཡོད། ངའི་སྤོ་བོས་ཞོགས་པ་མ་ཤར་གོང་མེ་མདག་གིས་ཆུ་མཛོད་བཞུར་དུ་བཅུག་ནས་འཕྲུལ་འཁོར་མི་འགག་པར་བྱས། ངས་དགུན་ཁ་སོ་གཉིས་རིང་རྡོ་སོལ་དང་བ་མོས་ནག་པོར་གྱུར་བའི་ཁ་ལོ་བའི་ལག་ཏུ་ཟངས་ཀྱི་ལག་ཁྱེར་སྤྲད། འཕྲུལ་འཁོར་བརྗེ་ཞིང་ཚོན་རྩི་ཡལ་རུང་། སྔོན་པོའི་ཤིང་རྟ་གྷུམ་གྱི་གུག་ཀྱོག་ཏུ་སླེབས་ཐེངས་རེར། རི་བོས་ལྕགས་ལམ་འདིའི་གོམ་པ་རེ་རེ་དྲན་གསོ་བྱེད།',
        historicalNote:
          'གྷུམ་ས་ཚིགས་ནི་ཕྱི་ལོ་ ༡༨༨༡ ལོའི་ཟླ་ ༤ པར་མཐོ་ཚད་མི་ཊར་ ༢,༢༥༨ (ཕི་ཊི་ ༧,༤༠༧) སྟེང་སྒོ་ཕྱེས་ཤིང་། རྒྱ་གར་ནང་གི་མཐོ་ཤོས་ལྕགས་ལམ་ས་ཚིགས་ཡིན།',
      },
      Lepcha: {
        title: 'Curzon ᰠᰦ ᰠᰪᰵ (Curzon\'s Legacy)',
        subtitle:
          '2,258 m ᰠᰪᰵ ᰜᰤᰦᰵ ᰃᰪᰕ ᰊᰪᰵᰌᰨ · Echoes of Ghum Summit',
        narratorRole: 'Ghum Station Master Retired (1984–2016)',
        transcript:
          'Before sunrise at 2,258 metres, Ghum Station wakes to woodsmoke, coal embers, and the sharp mountain whistle of a B-Class locomotive echoing across the pine ridge. ᰃᰪᰕ ᰠᰋᰬᰡᰩᰵ ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰊᰪᰵᰌᰨ (Ghum Station above the clouds). In Lord Curzon\'s time when travellers escaped Bengal heat, this two-foot line climbed straight into our mountain home. My grandfather kept the water column flowing through freezing winters. For 32 years I handed brass tokens to drivers with coal dust on their hands. Engines and seasons change, yet every time the blue train climbs the mountain curve into Ghum, the hills remember every single foot of rail laid through this mist.',
        historicalNote:
          'Ghum Station (ᰃᰪᰕ ᰠᰋᰬᰡᰩᰵ) opened in April 1881 at 2,258 metres (7,407 ft), standing as the highest railway station in India.',
      },
    },
  },
  {
    id: 'story-tindharia-workshop',
    accessionCode: 'DHR-TDH-1899',
    stationId: 'tindharia',
    stationName: 'Tindharia',
    elevationMeters: 860,
    title: 'Voices on the Footplate',
    subtitle: 'Inside the 1880s boiler smithy where B-Class engines stay alive',
    narratorName: 'Bikram Rai & Ananya Sen',
    narratorRole: 'Senior Boiler Smith & Heritage Archivist',
    perspective: 'Railway Worker',
    category: 'People',
    language: 'English',
    durationLabel: '1:05',
    voiceName: 'Charon',
    voiceStyle: 'Authentic workshop oral history exchange',
    imagePath: '/src/assets/images/dhr_tindharia_workshop_1796184844945.jpg',
    imageCaption:
      'Fig. 2 — Cast-iron wheelsets, pressure gauges, and coal forge inside Tindharia Workshop.',
    sourceCitation:
      'Sharp, Stewart & Co. (Glasgow) B-Class 0-4-0ST Works Ledger (1889); DHRS Tindharia Engineering Notes.',
    transcript:
      'Ananya: Bikram-da, every bolt on Locomotive 778 looks hand-turned. How old are the patterns you still keep in this Tindharia shed?\nBikram: Some cast-iron templates date back over a hundred years. When a B-Class locomotive climbs from Sukna, every rivet feels the curve of the hillside. We test the brass pressure gauges by ear and hand—no computer tells you when a firebox breathes evenly.\nAnanya: And the apprentices still learn directly beside the forge?\nBikram: Yes. My father taught me how to balance the sandboxes for wet monsoon rails, and now younger mechanics carry that rhythm forward. Keeping steam alive on this mountain is not nostalgia—it is daily craft.',
    dialogueLines: [
      {
        speaker: 'Ananya',
        line: 'Bikram-da, every bolt on Locomotive 778 looks hand-turned. How old are the patterns you still keep in this Tindharia shed?',
        style: 'Curious, respectful heritage archivist interviewing a craftsman',
      },
      {
        speaker: 'Bikram',
        line: 'Some cast-iron templates date back over a hundred years. When a B-Class locomotive climbs from Sukna, every rivet feels the curve of the hillside. Keeping steam alive on this mountain is not nostalgia—it is daily craft.',
        style: 'Steady, seasoned boiler smith speaking with quiet pride',
      },
    ],
    historicalNote:
      'Sharp, Stewart & Co. in Glasgow built the iconic DHR B-Class 0-4-0ST locomotives starting in 1889; many are still restored at Tindharia.',
    translations: {
      Nepali: {
        title: 'फुटप्लेटका आवाजहरू',
        subtitle: 'सन् १८८० को तिनधरिया कार्यशाला जहाँ बी-क्लास बाफ इन्जिन जीवित रहन्छन्',
        narratorRole: 'वरिष्ठ बोयलर कालिगढ र सम्पदा अभिलेखकार',
        transcript:
          'अनन्या: बिक्रम दा, लोकोमोटिभ ७७८ को हरेक नट-बोल्ट हातैले बनाएको जस्तो देखिन्छ। तिनधरियाको यो सेडमा राखिएका साँचा कति पुराना हुन्?\nबिक्रम: केही ढलौट फलामका साँचा सय वर्षभन्दा पुराना छन्। जब बी-क्लास इन्जिन सुकनाबाट उकालो चढ्छ, हरेक रिभेटले पहाडको मोड महसुस गर्छ। हामी पित्तलको प्रेसर गेज कान र हातले जाँच्छौँ—भट्टीले ठीक सास फेरिरहेको छ कि छैन भन्ने कुनै कम्प्युटरले बताउँदैन।\nअनन्या: अनि नयाँ प्रशिक्षार्थीहरू अझै आरनको छेउमै सिक्छन्?\nबिक्रम: हो, मेरा बुबाले मलाई बर्खाको चिप्लो लिकमा बालुवाको सन्तुलन मिलाउन सिकाउनुभयो, र आज युवा मिस्त्रीहरूले त्यही लय अघि बढाइरहेका छन्। यस पहाडमा बाफ जोगाइराख्नु केवल सम्झना होइन—दैनिक शिल्प हो।',
        historicalNote:
          'ग्लास्गोको शार्प, स्टुअर्ट एन्ड कम्पनीले सन् १८८९ देखि डीएचआर बी-क्लास इन्जिन निर्माण गरेको थियो, जसको मर्मत आज पनि तिनधरियामा हुन्छ।',
      },
      Bengali: {
        title: 'ফুটপ্লেটের কণ্ঠস্বর',
        subtitle: '১৮৮০-এর দশকের তিনধরিয়া কারখানায় বি-ক্লাস স্টিম ইঞ্জিনের প্রাণ',
        narratorRole: 'প্রবীণ বয়লার কারিগর ও হেরিটেজ গবেষক',
        transcript:
          'অনন্যা: বিক্রমদা, ৭৭৮ নম্বর লোকোমোটিভের প্রতিটি বোল্ট যেন হাতে তৈরি। তিনধরিয়ার এই কারখানায় রাখা ছাঁচগুলো কত দিনের পুরনো?\nবিক্রম: কিছু ঢালাই লোহার নকশা একশো বছরেরও বেশি পুরনো। যখন একটি বি-ক্লাস ইঞ্জিন সুকনা থেকে চড়াই ভাঙে, প্রতিটি রিভেট পাহাড়ের বাঁক অনুভব করে। আমরা পিতলের প্রেসার গেজ হাত আর কানে পরীক্ষা করি—আগুনের চুল্লি ঠিকমতো শ্বাস নিচ্ছে কি না তা কোনো কম্পিউটার বলে দেয় না।\nঅনন্যা: আর নতুন শিক্ষানবিশরা এখনো হাপরের পাশেই কাজ শেখে?\nবিক্রম: হ্যাঁ। আমার বাবা আমাকে বর্ষার ভেজা লাইনে বালি ছড়ানোর মাপ শিখিয়েছিলেন, আর আজ তরুণ কারিগররা সেই ছন্দ ধরে রেখেছে। পাহাড়ে বাষ্পকে বাঁচিয়ে রাখা শুধু স্মৃতিকাতরতা নয়—এ আমাদের নিত্যদিনের শিল্প।',
        historicalNote:
          'গ্লাসগোর শার্প, স্টুয়ার্ট অ্যান্ড কোম্পানি ১৮৮৯ সাল থেকে ডিএইচআর বি-ক্লাস ইঞ্জিন তৈরি করেছিল, যার রক্ষণাবেক্ষণ এখনো তিনধরিয়ায় হয়।',
      },
      Hindi: {
        title: 'फुटप्लेट की आवाज़ें',
        subtitle: '1880 के दशक का तिनधरिया कारखाना जहाँ बी-क्लास भाप इंजन जीवित रहते हैं',
        narratorRole: 'वरिष्ठ बॉयलर शिल्पी एवं धरोहर शोधकर्ता',
        transcript:
          'अनन्या: बिक्रम दा, लोकोमोटिव 778 का हर बोल्ट हाथ से गढ़ा हुआ लगता है। तिनधरिया शेड में रखे ये साँचे कितने पुराने हैं?\nबिक्रम: ढलवाँ लोहे के कुछ साँचे सौ साल से भी पुराने हैं। जब बी-क्लास इंजन सुकना से चढ़ाई चढ़ता है, तो हर कील पहाड़ के मोड़ को महसूस करती है। हम पीतल के प्रेशर गेज को कान और हाथ से परखते हैं—कोई कंप्यूटर नहीं बताता कि भट्ठी सही साँस ले रही है या नहीं।\nअनन्या: और नए कारीगर आज भी भट्ठी के पास बैठकर सीखते हैं?\nबिक्रम: हाँ, मेरे पिता ने मुझे मानसून की गीली पटरियों पर रेत संतुलित करना सिखाया था, और आज युवा मिस्त्री उसी लय को आगे बढ़ा रहे हैं। इस पहाड़ पर भाप को जीवित रखना केवल याद नहीं—यह रोज़ की साधना है।',
        historicalNote:
          'ग्लासगो की शार्प, स्टुअर्ट एंड कंपनी ने 1889 से डीएचआर बी-क्लास इंजन बनाए, जिनकी मरम्मत आज भी तिनधरिया कार्यशाला में होती है।',
      },
    },
  },
  {
    id: 'story-kurseong-tea',
    accessionCode: 'DHR-KGN-1968',
    stationId: 'kurseong',
    stationName: 'Kurseong',
    elevationMeters: 1482,
    title: 'Whistles Beside the Tea Kettle',
    subtitle: 'Fifty years serving cardamom chai inches from the passing track',
    narratorName: 'Kamala Devi Pradhan',
    narratorRole: 'Third-Generation Platform Tea Vendor',
    perspective: 'Local Resident',
    category: 'People',
    language: 'English',
    durationLabel: '1:10',
    voiceName: 'Kore',
    voiceStyle:
      'Warm, expressive elder local storyteller with gentle nostalgia and rhythm',
    imagePath: '/src/assets/images/dhr_kurseong_teastall_1796184845269.jpg',
    imageCaption:
      'Fig. 3 — Traditional lineside chai stall beside the two-foot gauge rails in Kurseong.',
    sourceCitation:
      'Kurseong Oral History Collection; UNESCO Mountain Railways of India Dossier (Ref. 944, 1999).',
    transcript:
      'In Kurseong, the railway does not sit behind high fences—it shares the street with our morning market. When my mother first lit her coal stove beside the track in nineteen sixty-eight, she timed the boiling milk by the chug of the up-train climbing past Goethals bend. As soon as the steam whistle sounded near the hairpin turn, we dropped crushed ginger and first-flush leaves into the kettle. You had barely ninety seconds while the driver took water and schoolchildren waved from the wooden benches. Rain would drum on our tin roof, mist would swallow the front engine, and yet hands reached out through carriage windows for warm clay cups. Today visitors take photographs of the toy train gliding past shopfronts, but for our family that steel rail was always the clock that kept Kurseong together.',
    historicalNote:
      'Kurseong (1,482 m) sits on a narrow mountain saddle where the DHR track runs directly alongside Hill Cart Road.',
    translations: {
      Nepali: {
        title: 'चिया कित्ली छेउको सिट्टी',
        subtitle: 'गुदिरहेको रेलको छेवैमा पचास वर्षदेखि अलैँची चिया खुवाएको कथा',
        narratorRole: 'तेस्रो पुस्ताकी प्लेटफर्म चिया व्यवसायी',
        transcript:
          'खरसाङमा रेल अग्ला पर्खालभित्र लुक्दैन—यो हाम्रो बिहानी बजारसँगै सडकमा गुड्छ। सन् १९६८ मा मेरी आमाले लिकको छेउमा कोइलाको चुलो बाल्दा उहाँ उकालो चढ्ने रेलको धुकधुकी सुनेर दूध उमाल्नुहुन्थ्यो। गोएथल्स घुम्ती नजिक बाफको सिट्टी बज्नासाथ हामी कित्लीमा कुटेको अदुवा र पहिलो टिपाइको चियापत्ती खसाल्थ्यौँ। चालकले पानी भर्दा र स्कुले नानीहरूले काठको बेन्चबाट हात हल्लाउँदा हामीसँग मुस्किलले डेढ मिनेटको समय हुन्थ्यो। टिनको छानामा झरी दर्कन्थ्यो, कुहिरोले अगाडिको इन्जिन छोप्थ्यो, तर डिब्बाको झ्यालबाट तातो माटाको कपका लागि हातहरू सधैँ बाहिर निस्कन्थे। आज पर्यटकहरू पसलअगाडिबाट गुड्ने टोय ट्रेनको फोटो खिच्छन्, तर हाम्रो परिवारका लागि त्यो फलामे लिक सधैँ खरसाङलाई जोड्ने घडी थियो।',
        historicalNote:
          'खरसाङ (१,४८२ मिटर) एउटा साँघुरो पहाडी भञ्ज्याङमा अवस्थित छ जहाँ डीएचआर लिक हिल कार्ट रोडसँगै बजार हुँदै गुज्रन्छ।',
      },
      Bengali: {
        title: 'চায়ের কেটলির পাশে হুইসেল',
        subtitle: 'রেললাইনের একদম গায়ে পঞ্চাশ বছর ধরে এলাচ চা পরিবেশনের স্মৃতি',
        narratorRole: 'তৃতীয় প্রজন্মের প্ল্যাটফর্ম চা বিক্রেতা',
        transcript:
          'কার্শিয়াঙে রেলপথ কোনো উঁচু পাঁচিলের আড়ালে থাকে না—আমাদের সকালের বাজারের সাথেই রাস্তা ভাগ করে চলে। ১৯৬৮ সালে আমার মা যখন লাইনের ধারে কয়লার উনুন ধরান, তখন গোয়েথালস বাঁক পেরিয়ে ওঠা আপ-ট্রেনের শব্দ শুনে তিনি দুধ ফোটানোর সময় মাপতেন। হেয়ারপিন বাঁকে স্টিম হুইসেল বাজতেই আমরা কেটলিতে থেঁতো করা আদা আর ফার্স্ট-ফ্লাশ চা পাতা ফেলে দিতাম। চালক জল নেওয়ার সময় আর স্কুলের ছেলেমেয়েরা কাঠের বেঞ্চ থেকে হাত নাড়ার ফাঁকে হাতে থাকত মাত্র নব্বই সেকেন্ড। টিনের চালে বৃষ্টি ঝরত, কুয়াশায় সামনের ইঞ্জিন ঢেকে যেত, তবুও কামরার জানালা দিয়ে গরম মাটির ভাঁড়ের জন্য হাত বাড়িয়ে দিত যাত্রীরা। আজ পর্যটকেরা দোকানের পাশ দিয়ে যাওয়া টয় ট্রেনের ছবি তোলেন, কিন্তু আমাদের পরিবারের কাছে ওই লোহার পাতই ছিল কার্শিয়াঙের প্রাণের ঘড়ি।',
        historicalNote:
          '১,৪৮২ মিটার উচ্চতার কার্শিয়াং শহরে ডিএইচআর রেললাইন সরাসরি হিল কার্ট রোড ও বাজারের পাশ দিয়েই এগিয়ে চলে।',
      },
      Hindi: {
        title: 'चाय की केतली के पास सीटी',
        subtitle: 'गुज़रती पटरी से इंच भर दूर पचास वर्षों तक इलायची चाय पिलाने की दास्तान',
        narratorRole: 'तीसरी पीढ़ी की प्लेटफॉर्म चाय विक्रेता',
        transcript:
          'करसियांग में रेलगाड़ी ऊँची दीवारों के पीछे नहीं छिपती—वह हमारे सुबह के बाज़ार के साथ सड़क साझा करती है। 1968 में जब मेरी माँ ने पहली बार पटरी के किनारे कोयले का चूल्हा जलाया, तो वे गोएथल्स मोड़ चढ़ती ट्रेन की धक-धक सुनकर दूध उबालती थीं। मोड़ के पास भाप की सीटी बजते ही हम केतली में कुटी अदरक और पहली पत्तियों की चाय डाल देते थे। चालक के पानी भरने और स्कूली बच्चों के हाथ हिलाने के बीच हमारे पास मुश्किल से नब्बे सेकंड होते थे। टिन की छत पर बारिश गिरती, धुंध इंजन को ढक लेती, फिर भी डिब्बों की खिड़कियों से गरम कुल्हड़ के लिए हाथ बाहर निकलते। आज सैलानी दुकानों के पास से गुज़रती टॉय ट्रेन की तस्वीरें लेते हैं, पर हमारे परिवार के लिए वह लोहे की पटरी करसियांग को जोड़ने वाली घड़ी थी।',
        historicalNote:
          'करसियांग (1,482 मीटर) एक सँकरे पहाड़ी दर्रे पर बसा है जहाँ डीएचआर की पटरी हिल कार्ट रोड के ठीक साथ चलती है।',
      },
    },
  },
  {
    id: 'story-batasia-spiral',
    accessionCode: 'DHR-BTS-1919',
    stationId: 'batasia',
    stationName: 'Batasia Loop',
    elevationMeters: 2140,
    title: 'Engineering the Mountain Spiral',
    subtitle: 'How a 1919 loop tamed a forty-metre drop in a single sweep',
    narratorName: 'Dr. Soumya Chatterjee',
    narratorRole: 'Mountain Railway Historian',
    perspective: 'Archivist',
    category: 'Places',
    language: 'English',
    durationLabel: '1:12',
    voiceName: 'Fenrir',
    voiceStyle:
      'Clear, authoritative documentary narrator with measured cadence',
    imagePath: '/src/assets/images/dhr_batasia_spiral_1796184844983.jpg',
    imageCaption:
      'Fig. 4 — The 360-degree Batasia Loop framing snow-covered Kanchenjunga peaks.',
    sourceCitation:
      'UNESCO World Heritage Centre Inscription Ref. 944; DHR Civil Engineering Survey Records (1919).',
    transcript:
      'Stand inside the terraced gardens of Batasia Loop on a crisp October morning and you witness one of the cleverest civil engineering solutions in South Asia. After leaving Ghum at two thousand two hundred and fifty-eight metres, early engineers faced an unforgiving plunge toward Darjeeling without room for standard switchbacks. In nineteen nineteen, they carved a full three-hundred-and-sixty-degree spiral loop along the ridge, allowing the narrow-gauge train to descend smoothly by more than forty metres as it circles back beneath itself. On clear days, the snow crest of Kanchenjunga rises directly behind the black funnel as carriages lean gently into the curve. Passengers often fall silent right as the train completes the circle—realizing the track they just looked down upon is the very bridge they are about to cross.',
    historicalNote:
      'Completed in 1919, Batasia Loop spans roughly 50,000 sq ft and eliminates an awkward reversing zig-zag between Ghum and Darjeeling.',
    translations: {
      Nepali: {
        title: 'पहाडी चक्रपथको अभियान्त्रिकी',
        subtitle: 'सन् १९१९ को बतासिया लूपले कसरी एकै फन्कोमा चालीस मिटर ओरालो सम्हाल्यो',
        narratorRole: 'पर्वतीय रेलवे इतिहासकार',
        transcript:
          'अक्टोबरको सफा बिहानीमा बतासिया लूपको बगैँचाभित्र उभिनुहोस्, अनि तपाईंले दक्षिण एसियाकै सबैभन्दा चतुर इन्जिनियरिङमध्ये एक देख्नुहुनेछ। दुई हजार दुई सय अन्ठाउन्न मिटरको घूम छोडेपछि प्रारम्भिक इन्जिनियरहरूले दार्जिलिङतर्फको ठाडो ओरालोको सामना गर्नुपरेको थियो। सन् १९१९ मा उनीहरूले डाँडाको काखमा पूरै तीन सय साठी डिग्रीको घुमाउरो चक्रपथ बनाए, जसले गर्दा सानो रेल आफैँ मुनिबाट घुम्दै चालीस मिटरभन्दा बढी सहजै तल झर्न सक्यो। सफा मौसममा कालो चिम्नीको ठीक पछाडि कञ्चनजङ्घाको हिउँचुली टल्कन्छ र डिब्बाहरू मोडमा हल्का ढल्कन्छन्। रेलले घेरा पूरा गर्ने बित्तिकै यात्रीहरू प्रायः चुप लाग्छन्—यो देखेर कि अघि माथिबाट हेरेको लिक नै अब पार गर्न लागेको पुल हो।',
        historicalNote:
          'सन् १९१९ मा निर्मित बतासिया लूप लगभग ५०,००० वर्ग फिटमा फैलिएको छ र यसले घूम र दार्जिलिङबीचको जटिल उल्टो जिग-ज्यागलाई सहज बनायो।',
      },
      Bengali: {
        title: 'পাহাড়ি সর্পিল পথের প্রকৌশল',
        subtitle: '১৯১৯ সালের বাতাসিয়া লুপ যেভাবে এক পাক ঘুরে চল্লিশ মিটার ঢাল নামিয়েছিল',
        narratorRole: 'পার্বত্য রেল ইতিহাসবিদ',
        transcript:
          'অক্টোবরের নির্মল সকালে বাতাসিয়া লুপের ধাপ-বাগানের ভেতর দাঁড়ালে দক্ষিণ এশিয়ার অন্যতম শ্রেষ্ঠ সিভিল ইঞ্জিনিয়ারিং বিস্ময় চোখে পড়ে। দুই হাজার দুইশো আটান্ন মিটার উচ্চতার ঘুম ছাড়ার পর দার্জিলিঙের দিকে খাড়া ঢাল নামার জন্য সাধারণ সুইচব্যাকের জায়গা ছিল না। ১৯১৯ সালে প্রকৌশলীরা পাহাড়ের গায়ে পুরো তিনশো ষাট ডিগ্রির একটি সর্পিল লুপ তৈরি করেন, যাতে ন্যারো-গেজ ট্রেন নিজেরই নিচ দিয়ে ঘুরে চল্লিশ মিটারের বেশি মসৃণভাবে নামতে পারে। পরিষ্কার দিনে কালো ধোঁয়ার চিমনি ছাড়িয়ে পেছনে ভেসে ওঠে কাঞ্চনজঙ্ঘার তুষারশৃঙ্গ। বৃত্তাকার বাঁক পূর্ণ করার মুহূর্তে যাত্রীরা প্রায়ই নিস্তব্ধ হয়ে যান—যখন বুঝতে পারেন, একটু আগে ওপর থেকে দেখা লাইনটাই সেই সেতু যা তারা এখন পার হচ্ছেন।',
        historicalNote:
          '১৯১৯ সালে নির্মিত বাতাসিয়া লুপ প্রায় ৫০,০০০ বর্গফুট জুড়ে বিস্তৃত এবং এটি ঘুম ও দার্জিলিঙের মধ্যে জটিল রিভার্সিং জিগ-জ্যাগ দূর করে।',
      },
      Hindi: {
        title: 'पहाड़ी चक्रपथ की अभियांत्रिकी',
        subtitle: '1919 के बतासिया लूप ने कैसे एक ही घुमाव में चालीस मीटर की ढलान सँभाली',
        narratorRole: 'पर्वतीय रेलवे इतिहासकार',
        transcript:
          'अक्टूबर की साफ सुबह बतासिया लूप के सीढ़ीदार बगीचों के बीच खड़े हों, तो आप दक्षिण एशिया की सबसे चतुर सिविल इंजीनियरिंग में से एक को देखते हैं। दो हजार दो सौ अट्ठावन मीटर पर घूम छोड़ने के बाद शुरुआती इंजीनियरों के सामने दार्जिलिंग की सीधी ढलान की चुनौती थी। 1919 में उन्होंने पहाड़ी पर पूरा तीन सौ साठ डिग्री का सर्पिल लूप तराशा, जिससे छोटी ट्रेन अपने ही नीचे से घूमती हुई चालीस मीटर से अधिक आसानी से उतर सके। साफ दिनों में काले चिमनी के ठीक पीछे कंचनजंघा की बर्फीली चोटी चमकती है। गोलाई पूरी करते ही यात्री अक्सर मौन हो जाते हैं—यह जानकर कि जिस पटरी को वे अभी नीचे देख रहे थे, वही अब उनके आगे का पुल है।',
        historicalNote:
          '1919 में बना बतासिया लूप लगभग 50,000 वर्ग फुट में फैला है और इसने घूम तथा दार्जिलिंग के बीच जटिल रिवर्सिंग ज़िग-ज़ैग को समाप्त किया।',
      },
    },
  },
  {
    id: 'story-sukna-forest',
    accessionCode: 'DHR-SKN-1881',
    stationId: 'sukna',
    stationName: 'Sukna',
    elevationMeters: 162,
    title: 'Where the Forest Meets the Climb',
    subtitle: 'The first sharp whistle into the Mahananda foothills',
    narratorName: 'Ramesh Subba',
    narratorRole: 'Track Patrolman & Lineside Elder',
    perspective: 'Railway Worker',
    category: 'Places',
    language: 'English',
    durationLabel: '1:02',
    voiceName: 'Puck',
    voiceStyle:
      'Alert, vivid storyteller recounting early-morning mountain track patrols',
    imagePath: '/src/assets/images/dhr_sukna_forest_1796186500011.jpg',
    imageCaption:
      'Fig. 5 — Entering the forested Mahananda foothills from Sukna on the two-foot gauge.',
    sourceCitation:
      'Franklin Prestage, Prospectus for the Darjeeling Steam Tramway (1878); North-East Frontier Railway Records.',
    transcript:
      'At Sukna, the air still smells of warm plains dust and sal leaves, yet within ten minutes of pulling out of the platform the engine begins to work in earnest. Every morning at five-thirty, my partner and I walked the sleepers with lanterns and spanners, checking fishplates before the first uphill consist entered the trees. Monsoon landslides used to test every metre between Sukna and Rangtong; we knew each culvert by the sound of water rushing beneath the ballast. Even now, when the locomotive shifts into a deep, steady beat climbing past the forest boundary, you can hear the exact moment the Himalayas begin.',
    historicalNote:
      'Sukna marks the transition from the flat Bengal plains to the steep 1-in-22.5 Himalayan gradient up to Tindharia.',
    translations: {
      Nepali: {
        title: 'जहाँ जंगल र उकालोको भेट हुन्छ',
        subtitle: 'महानन्दा वनको फेदमा हिमालयतिरको पहिलो तिखो सिट्टी',
        narratorRole: 'ट्र्याक गस्ती र स्थानीय ज्येष्ठ रेलकर्मी',
        transcript:
          'सुकनाको हावामा अझै तराईको तातो धुलो र सालका पातको सुगन्ध आउँछ, तर प्लेटफर्म छोडेको दस मिनेटमै इन्जिनले साँच्चिकै उकालो तान्न थाल्छ। हरेक बिहान साढे पाँच बजे म र मेरो साथी लालटिन र पाना बोकेर पहिलो उकालो रेल पस्नुअघि फिसप्लेट जाँच्दै स्लिपरमा हिँड्थ्यौँ। बर्खाको पहिरोले सुकना र रोङटोङबीचको हरेक मिटर जाँच गर्थ्यो; गिटीमुनि बग्ने पानीको आवाजले नै हामी हरेक कल्भर्ट चिन्थ्यौँ। आज पनि जब इन्जिनले जंगलको सीमाना काट्दै गहिरो तालमा उकालो चढ्छ, ठ्याक्कै त्यही क्षण हिमालय सुरु भएको आवाज सुनिन्छ।',
        historicalNote:
          'सुकनाले समतल तराईबाट तिनधरियातर्फको ठाडो १-मा-२२.५ हिमालयन उकालोको सुरुवातलाई चिनाउँछ।',
      },
      Bengali: {
        title: 'যেখানে অরণ্য আর চড়াইয়ের মিলন',
        subtitle: 'মহানন্দা পাদদেশে পাহাড়ে ওঠার প্রথম তীক্ষ্ণ হুইসেল',
        narratorRole: 'ট্র্যাক টহলদার ও প্রবীণ রেলকর্মী',
        transcript:
          'সুকনার বাতাসে তখনো সমতলের উষ্ণ ধুলো আর শালপাতার গন্ধ লেগে থাকে, কিন্তু প্ল্যাটফর্ম ছাড়ার দশ মিনিটের মধ্যেই ইঞ্জিন পুরো দমে চড়াই ভাঙতে শুরু করে। প্রতিদিন ভোর সাড়ে পাঁচটায় আমি আর আমার সঙ্গী লণ্ঠন আর রেঞ্চ হাতে স্লিপার ধরে হাঁটতাম, প্রথম আপ-ট্রেন বনে ঢোকার আগে ফিশপ্লেট পরীক্ষা করতাম। বর্ষার ধস সুকনা থেকে রংটং পর্যন্ত প্রতিটি মিটারের পরীক্ষা নিত; পাথরের নিচ দিয়ে বয়ে যাওয়া জলের শব্দ শুনেই আমরা প্রতিটি কালভার্ট চিনতাম। আজও যখন বনের সীমানা পেরিয়ে ইঞ্জিনের ছন্দ গভীর হয়, তখনই শোনা যায় হিমালয়ের ঠিক কোন মুহূর্তে পথ শুরু হলো।',
        historicalNote:
          'সুকনা থেকে সমতল ভূমি শেষ হয়ে তিনধরিয়ার দিকে খাড়া ১:২২.৫ হিমালয়ান ঢালের সূচনা হয়।',
      },
      Hindi: {
        title: 'जहाँ जंगल और चढ़ाई का संगम होता है',
        subtitle: 'महानंदा की तलहटी में पहाड़ की पहली तीखी सीटी',
        narratorRole: 'ट्रैक गश्ती एवं वरिष्ठ रेलकर्मी',
        transcript:
          'सुकना की हवा में अब भी मैदानों की गर्म धूल और साल के पत्तों की खुशबू बसी रहती है, पर प्लेटफॉर्म से निकलने के दस मिनट के भीतर ही इंजन पूरी ताक़त से चढ़ाई शुरू कर देता है। हर सुबह साढ़े पाँच बजे मैं और मेरा साथी लालटेन और पाना लेकर पहली अप-ट्रेन आने से पहले स्लीपरों पर चलते हुए फिशप्लेट जाँचते थे। मानसून के भूस्खलन सुकना और रोंगटोंग के बीच हर मीटर की परीक्षा लेते थे; गिट्टी के नीचे बहते पानी की आवाज़ से हम हर पुलिया पहचान लेते थे। आज भी जब इंजन जंगल की सीमा पार कर गहरी लय में चढ़ता है, तो ठीक उसी पल हिमालय की शुरुआत सुनाई देती है।',
        historicalNote:
          'सुकना समतल मैदानों से तिनधरिया की ओर जाने वाली तीखी 1-इन-22.5 हिमालयी चढ़ाई की दहलीज़ है।',
      },
    },
  },
  {
    id: 'story-rangtong-loop',
    accessionCode: 'DHR-RTG-1881',
    stationId: 'rangtong',
    stationName: 'Rangtong',
    elevationMeters: 428,
    title: 'Steam Around the First Loop',
    subtitle: 'Crossing Rangtong ridge where the two-foot gauge leaves the foothills behind',
    narratorName: 'Dhan Bahadur Tamang',
    narratorRole: 'Retired Locomotive Fireman (1979–2012)',
    perspective: 'Railway Worker',
    category: 'Places',
    language: 'English',
    durationLabel: '1:04',
    voiceName: 'Puck',
    voiceStyle:
      'Vivid, proud Himalayan locomotive fireman sharing footplate memories',
    imagePath: '/src/assets/images/dhr_sukna_forest_1796186500011.jpg',
    imageCaption:
      'Fig. 1b — Ascending the steep forested curves approaching Rangtong (428 m).',
    sourceCitation:
      'North-East Frontier Railway Gradient Chart (1881); DHR Footplate Crew Oral Interviews.',
    transcript:
      'Once you clear Sukna and start climbing toward Rangtong, the plains vanish behind a wall of green sal and bamboo. On the footplate, that stretch was where a fireman earned his keep. We leaned out over the sandbox, watching the front drivers grip damp iron rails as the gradient sharpened to one-in-twenty-two. Just past Rangtong water column, the train leans into the hillside curve and whistles across the valley mist, letting every village along the ridge know the morning up-train is on schedule. When travelers stick their heads out to see the tail carriage trailing behind the locomotive, I always smile—because that moment at Rangtong is when you truly feel the mountain lifting you into the sky.',
    historicalNote:
      'Rangtong (428 m / KM 18.5) sits along one of the steepest forested climbs of the lower DHR between Sukna and Chunbhati.',
    translations: {
      Nepali: {
        title: 'पहिलो घुम्तीमा बाफको यात्रा',
        subtitle: 'रोङटोङ डाँडा पार गर्दै दुई-फिटे रेल पहाड उक्लेको कथा',
        narratorRole: 'अवकाशप्राप्त लोकोमोटिभ फायरम्यान (१९७९–२०१२)',
        transcript:
          'सुकना पार गरेर रोङटोङतिर उकालो लाग्दा हरियो साल र बाँसको पर्खालपछाडि तराई हराउँछ। इन्जिनको फुटप्लेटमा फायरम्यानको असली परीक्षा यही खण्डमा हुन्थ्यो। लिकको उकालो एक-मा-बाइस पुग्दा हामी चिप्लो फलाममा चक्का समात्न बालुवाको बाकसतिर निहुरिन्थ्यौँ। रोङटोङको पानी ट्याङ्की कटेपछि रेल पहाडको मोडमा ढल्किँदै कुहिरोमाथि सिट्टी बजाउँछ, जसले गाउँलेहरूलाई बिहानी उकालो रेल समयमै आएको संकेत दिन्छ। यात्रीहरूले झ्यालबाट पछाडिको डिब्बा हेर्दा म सधैँ मुस्कुराउँछु—किनकि रोङटोङमै पहाडले तपाईंलाई आकाशतिर उठाएको महसुस हुन्छ।',
        historicalNote:
          'रोङटोङ (४२८ मिटर / किमी १८.५) सुकना र चुनभट्टीबीचको तल्लो डीएचआर खण्डको सबैभन्दा ठाडो जङ्गली उकालोमध्ये एकमा पर्छ।',
      },
      Bengali: {
        title: 'প্রথম বাঁকে বাষ্পীয় যাত্রা',
        subtitle: 'রংটং শৈলশিরা পেরিয়ে সমতল ছেড়ে পাহাড়ে ওঠার স্মৃতি',
        narratorRole: 'অবসরপ্রাপ্ত লোকোমোটিভ ফায়ারম্যান (১৯৭৯–২০১২)',
        transcript:
          'সুকনা ছাড়িয়ে রংটংয়ের দিকে চড়াই শুরু হলেই সবুজ শাল আর বাঁশের আড়ালে সমতল হারিয়ে যায়। ফুটপ্লেটে ফায়ারম্যানের আসল পরীক্ষা হতো এই পথেই। খাড়া ঢালে চাকা যেন পিছলে না যায়, তাই আমরা স্যান্ডবক্সের ওপর ঝুঁকে থাকতাম। রংটংয়ের জল-স্তম্ভ পেরিয়ে ট্রেন যখন পাহাড়ের বাঁকে হেলে পড়ে উপত্যকার কুয়াশায় হুইসেল বাজায়, তখন পাহাড়ের প্রতিটি গ্রাম জেনে যায় সকালের আপ-ট্রেন ঠিক সময়েই আসছে। যাত্রীরা যখন জানালা দিয়ে পেছনের কামরা দেখতে থাকেন, আমি মনে মনে হাসি—কারণ রংটংয়েই প্রথম মনে হয় পাহাড় আপনাকে আকাশের দিকে তুলে নিচ্ছে।',
        historicalNote:
          'রংটং (৪২৮ মিটার / কিমি ১৮.৫) সুকনা ও চুনভাটির মাঝে নিম্ন ডিএইচআর অংশের অন্যতম খাড়া অরণ্যময় চড়াইয়ে অবস্থিত।',
      },
      Hindi: {
        title: 'पहले मोड़ पर भाप का सफ़र',
        subtitle: 'रोंगटोंग पहाड़ी पार करते हुए मैदानों से ऊँचाई की ओर चढ़ाई',
        narratorRole: 'सेवानिवृत्त लोकोमोटिव फायरमैन (1979–2012)',
        transcript:
          'सुकना से निकलकर जैसे ही आप रोंगटोंग की ओर चढ़ते हैं, हरे साल और बाँस की दीवार के पीछे मैदान ओझल हो जाते हैं। इंजन के फुटप्लेट पर फायरमैन की असली परीक्षा यहीं होती थी। तीखी चढ़ाई पर गीली पटरियों को पकड़ने के लिए हम रेत के डिब्बे के पास झुककर निगरानी करते थे। रोंगटोंग के पानी स्तंभ से आगे बढ़ते ही ट्रेन पहाड़ी मोड़ पर झुकती है और घाटी की धुंध में सीटी बजाती है, जिससे हर गाँव को पता चल जाता है कि सुबह की अप-ट्रेन समय पर आ रही है। जब यात्री पीछे मुड़कर आख़िरी डिब्बा देखते हैं, तो मैं मुस्कुरा देता हूँ—क्योंकि रोंगटोंग में ही पहाड़ आपको आसमान की ओर उठाता महसूस होता है।',
        historicalNote:
          'रोंगटोंग (428 मीटर / किमी 18.5) सुकना और चुनभटी के बीच निचले डीएचआर खंड की सबसे तीखी वनाच्छादित चढ़ाइयों में स्थित है।',
      },
      Tibetan: {
        title: 'དཀྱོགས་མཚམས་དང་པོའི་རླངས་འཁོར་བཞུད་ལམ།',
        subtitle: 'རོང་ཏོང་རི་ངོས་བརྒྱུད་དེ་ཐང་གཤོངས་ལས་མཐོ་སར་འཛེགས་པའི་གཏམ་རྒྱུད།',
        narratorRole: 'རླངས་འགུལ་འཕྲུལ་འཁོར་མེ་འདེབས་མཁན་ཟུར་པ། (༡༩༧༩–༢༠༡༢)',
        transcript:
          'སུག་ན་ལས་ཐོན་ཏེ་རོང་ཏོང་ཕྱོགས་སུ་འཛེགས་སྐབས་སྨྱུག་མ་དང་ཤིང་ནགས་སྟུག་པོའི་རྒྱབ་ཏུ་ཐང་གཤོངས་ཡལ་འགྲོ། འཕྲུལ་འཁོར་སྟེང་མེ་འདེབས་མཁན་གྱི་ལས་འགན་དངོས་ནི་ས་ཁུལ་འདིར་འགོ་འཛུགས། གཟར་ཚད་མཐོ་བའི་ལྕགས་ལམ་སྟེང་འཁོར་ལོ་མི་འདྲེད་པའི་ཆེད་ང་ཚོས་བྱེ་མ་གཏོར་ནས་གཟབ་ནན་བྱེད། རོང་ཏོང་ཆུ་མཛོད་བརྒལ་མ་ཐག་མེ་འཁོར་གྱིས་སྨུག་པའི་གསེབ་ཏུ་དུང་སྒྲ་སྒྲོག་ཅིང་། རི་ཁུལ་གྱི་གྲོང་སྡེ་ཚང་མར་ཞོགས་པའི་རི་ལི་དུས་ཐོག་ཏུ་སླེབས་པའི་བརྡ་གཏོང་། འགྲུལ་པ་ཚོས་སྒེའུ་ཁུང་ནས་རྒྱབ་ཀྱི་ཤིང་རྟར་ལྟ་སྐབས་ང་རང་འཛུམ་ཤོར་གྱི་འདུག—རོང་ཏོང་འདི་ནི་རི་བོས་ཁྱེད་ཉིད་མཁའ་དབྱིངས་སུ་འདེགས་འགོ་འཛུགས་སའི་གནས་དེ་ཡིན།',
        historicalNote:
          'རོང་ཏོང་ (མཐོ་ཚད་སྨི་ ༤༢༨ / སྤྱི་ལེ་ ༡༨.༥) ནི་སུག་ན་དང་ཏིན་དྷ་རི་ཡའི་བར་གྱི་རི་འཛེགས་ལམ་གཟར་ཤོས་ཤིག་གི་སྟེང་ཆགས་ཡོད།',
      },
      Lepcha: {
        title: 'ᰛᰩᰵᰊᰩᰵ ᰜᰩᰵ ᰛᰬᰜ ᰆᰫ (Steam Around Rangtong)',
        subtitle: '428 m Forest Climb Leaving the Foothills Behind',
        narratorRole: 'Retired Locomotive Fireman (1979–2012)',
        transcript:
          'Once the two-foot train leaves Sukna and climbs toward Rangtong (428 m), the flat plains disappear behind tall sal trees and bamboo ridges. ᰛᰩᰵᰊᰩᰵ ᰠᰋᰬᰡᰩᰵ ᰕᰤᰬᰜ ᰜᰤᰦᰵ (Rangtong in the Mayel Lyang hills). On the footplate, firemen watched the damp rails closely and spread sand so the driving wheels held the steep climb. Past Rangtong water column, the locomotive leans into the green valley and blows a bright whistle across the forest mist—that is the exact moment every traveler feels the Himalayas lifting them upward.',
        historicalNote:
          'Rangtong (428 m, KM 18.5) stands on the steep forested climb between Sukna and Tindharia.',
      },
    },
  },
  {
    id: 'story-darjeeling-terminus',
    accessionCode: 'DHR-DJ-1881',
    stationId: 'darjeeling',
    stationName: 'Darjeeling',
    elevationMeters: 2076,
    title: 'Arriving Above the Clouds',
    subtitle: 'Tea chests, timber crates, and eighty-eight kilometres home',
    narratorName: 'Meera Lama',
    narratorRole: 'Local Heritage Chronicler',
    perspective: 'Local Resident',
    category: 'History',
    language: 'English',
    durationLabel: '1:08',
    voiceName: 'Zephyr',
    voiceStyle:
      'Luminous, reflective narrator capturing the arrival at Darjeeling terminus',
    imagePath: HERO_IMAGE_PATH,
    imageCaption:
      'Fig. 6 — Steam train rounding the high Darjeeling ridge beneath morning light.',
    sourceCitation:
      'UNESCO World Heritage List (1999); Darjeeling Terminus Opening Chronicle (4 July 1881).',
    transcript:
      'When Franklin Prestage proposed laying two-foot rails from Siliguri up to Darjeeling in eighteen seventy-eight, skeptics called it impossible to haul freight up seven thousand feet of shifting hillside. Yet by July eighteen eighty-one, the first train steamed into this stone terminus carrying hope, mailbags, and mountain commerce. For generations, Darjeeling tea estates depended on those compact wagons to carry harvested chests down to the plains while bringing winter woollens, books, and medicine up to town. Listen closely at the platform today and you still hear four languages blending beside the ticket window—testament to a railway built not just through rock, but through community.',
    historicalNote:
      'The Darjeeling Himalayan Railway opened in full to Darjeeling on 4 July 1881 and was inscribed as a UNESCO World Heritage Site in 1999.',
    translations: {
      Nepali: {
        title: 'बादलमाथिको आगमन',
        subtitle: 'चियाका बाकस, काठका थुप्रा र अठासी किलोमिटरको घरफिर्ती यात्रा',
        narratorRole: 'स्थानीय सम्पदा लेखिका',
        transcript:
          'सन् १८७८ मा फ्र्याङ्कलिन प्रेस्टेजले सिलिगुडीबाट दार्जिलिङसम्म दुई फिटको रेलमार्ग बनाउने प्रस्ताव राख्दा धेरैले सात हजार फिट उचाइमा मालसामान तान्नु असम्भव भनेका थिए। तर जुलाई १८८१ मा आशा, हुलाकका झोला र पहाडी व्यापार बोकेर पहिलो रेल यस ढुङ्गे टर्मिनसमा आइपुग्यो। पुस्ताँैदेखि दार्जिलिङका चिया बगानहरूले हरिया पत्तीका बाकस तल पठाउन र माथि ऊनी लुगा, किताब र औषधि ल्याउन यिनै साना डब्बाहरूको भर परे। आज पनि टिकट झ्याल छेउमा ध्यान दिएर सुन्नुहोस्, चार भाषाको मीठो संगम सुनिन्छ—यो प्रमाण हो कि यो रेलवे ढुङ्गा फोडेर मात्र होइन, समुदायको साथले बनेको हो।',
        historicalNote:
          'दार्जिलिङ हिमालयन रेलवे ४ जुलाई १८८१ मा दार्जिलिङसम्म पूर्ण रूपमा सञ्चालनमा आयो र सन् १९९९ मा युनेस्को विश्व सम्पदा सूचीमा सूचीकृत भयो।',
      },
      Bengali: {
        title: 'মেঘের ওপরে আগমন',
        subtitle: 'চায়ের পেটি, কাঠের বাক্স এবং আটাশি কিলোমিটার পথের শেষ প্রান্ত',
        narratorRole: 'স্থানীয় ঐতিহ্য সংগ্রাহক',
        transcript:
          '১৮৭৮ সালে ফ্র্যাঙ্কলিন প্রেস্টেজ যখন শিলিগুড়ি থেকে দার্জিলিং পর্যন্ত দুই ফুটের রেলপথ পাতার প্রস্তাব দেন, তখন অনেকেই সাত হাজার ফুট পাহাড়ে মালপত্র তোলা অসম্ভব বলেছিলেন। তবুও ১৮৮১ সালের জুলাইয়ে আশা, ডাকের থলি আর পাহাড়ি বাণিজ্য নিয়ে প্রথম ট্রেন এই পাথরের স্টেশনে এসে পৌঁছোয়। প্রজন্মের পর প্রজন্ম ধরে দার্জিলিঙের চা বাগানগুলো এই ছোট ওয়াগনের ওপর নির্ভর করেছে চায়ের পেটি সমতলে পাঠাতে এবং শীতের পোশাক, বই ও ওষুধ ওপরে আনতে। আজও টিকিট কাউন্টারের পাশে কান পাতলে চারটি ভাষার মিলন শোনা যায়—যা প্রমাণ করে এই রেলপথ শুধু পাথর কেটে নয়, মানুষের সম্মিলিত প্রয়াসে গড়ে উঠেছিল।',
        historicalNote:
          '১৮৮১ সালের ৪ জুলাই দার্জিলিং পর্যন্ত পূর্ণ রেলপথ চালু হয় এবং ১৯৯৯ সালে এটি ইউনেস্কো বিশ্ব ঐতিহ্যবাহী স্থানের মর্যাদা পায়।',
      },
      Hindi: {
        title: 'बादलों के ऊपर आगमन',
        subtitle: 'चाय की पेटियाँ, लकड़ी के बक्से और अठासी किलोमीटर का सफ़र',
        narratorRole: 'स्थानीय विरासत इतिहासकार',
        transcript:
          'जब 1878 में फ्रैंकलिन प्रेस्टेज ने सिलीगुड़ी से दार्जिलिंग तक दो फुट की रेल पटरी बिछाने का प्रस्ताव रखा, तो आलोचकों ने सात हज़ार फुट ऊँची पहाड़ी पर माल ढोना असंभव बताया था। फिर भी जुलाई 1881 में उम्मीद, डाक के थैले और पहाड़ी व्यापार लेकर पहली ट्रेन इस पत्थर के टर्मिनस में दाख़िल हुई। पीढ़ियों तक दार्जिलिंग के चाय बागानों ने इन्हीं छोटे डिब्बों के सहारे चाय की पेटियाँ मैदानों तक पहुँचाईं और शहर के लिए ऊनी कपड़े, किताबें व दवाइयाँ मँगवाईं। आज भी टिकट खिड़की के पास ध्यान से सुनें तो चार भाषाओं की मिली-जुली आवाज़ सुनाई देती है—जो इस बात का प्रमाण है कि यह रेलवे केवल चट्टानों से नहीं, बल्कि लोगों के समुदाय से बनी है।',
        historicalNote:
          'दार्जिलिंग हिमालयन रेलवे 4 जुलाई 1881 को दार्जिलिंग तक पूरी तरह शुरू हुई और 1999 में यूनेस्को विश्व धरोहर बनी।',
      },
      Tibetan: {
        title: 'སྤྲིན་ཚོགས་སྟེང་དུ་སླེབས་པ།',
        subtitle:
          'ཇ་སྒམ་དང་ཤིང་སྒམ། སྤྱི་ལེ་ ༨༨ རི་ལིའི་བཞུད་ལམ་མཇུག་བསྡུའི་ས་ཚིགས།',
        narratorRole: 'ཡུལ་མིའི་གནའ་ཤུལ་ལོ་རྒྱུས་ཉར་ཚགས་པ།',
        transcript:
          'ཕྱི་ལོ་ ༡༨༧༨ ལོར་ཕྲེངྐ་ལིན་ པྲེསྚེཇ་ཡིས་སི་ལི་གུ་རི་ནས་རྡོ་རྗེ་གླིང་བར་རྐང་པ་གཉིས་ཀྱི་ལྕགས་ལམ་འདིང་རྒྱུའི་འཆར་གཞི་བཏོན་སྐབས། དོགས་སློང་བྱེད་མཁན་ཚོས་རི་ངོས་སུ་ཕི་ཊི་བདུན་སྟོང་གི་མཐོ་ཚད་དུ་དངོས་ཟོག་འདྲེན་རྒྱུ་དེ་མི་སྲིད་པ་ཞིག་རེད་ཅེས་བརྗོད། འོན་ཀྱང་ ༡༨༨༡ ལོའི་ཟླ་ ༧ པར་རེ་བ་དང་སྦྲག་ཡིག་གི་ཁུག་མ། རི་བོའི་ཚོང་ལས་འཁྱེར་བའི་ཐོག་མའི་རི་ལི་རྡོ་རྗེ་གླིང་ས་ཚིགས་སུ་སླེབས་བྱུང་། མི་རབས་མང་པོའི་རིང་རྡོ་རྗེ་གླིང་གི་ཇ་ལོ་ལྡུམ་ར་རྣམས་ཀྱིས་ཇ་སྒམ་ཐང་དུ་སྐྱེལ་བ་དང་དགུན་གོས་དང་དཔེ་དེབ། སྨན་བཅས་རི་ཁུལ་དུ་སྐྱེལ་འདྲེན་བྱེད་པར་ཤིང་རྟ་ཆུང་ངུ་འདི་དག་ལ་བརྟེན་ཡོད། དེ་རིང་ཡང་ལག་ཁྱེར་ཚོང་སྒེའུ་འགྲམ་དུ་སྐད་རིགས་མང་པོའི་འདྲེས་སྒྲ་ཐོས་ཐུབ་པ་ནི། ལྕགས་ལམ་འདི་བྲག་རྡོ་ཁོ་ན་བརྟོལ་ནས་བཟོས་པ་མིན་པར་མི་མང་གི་མཐུན་ལམ་གྱིས་བསྐྲུན་པའི་དཔང་རྟགས་ཡིན།',
        historicalNote:
          'རྡོ་རྗེ་གླིང་ཧི་མ་ལ་ཡའི་ལྕགས་ལམ་ནི་ཕྱི་ལོ་ ༡༨༨༡ ལོའི་ཟླ་ ༧ ཚེས་ ༤ ཉིན་རྡོ་རྗེ་གླིང་བར་ཡོངས་སུ་སྒོ་ཕྱེས་ཤིང་། ༡༩༩༩ ལོར་ཡུ་ནེ་སི་ཀོའི་འཛམ་གླིང་གནའ་ཤུལ་དུ་བདམས།',
      },
      Lepcha: {
        title: 'ᰠᰪᰵ ᰜᰤᰦᰵ ᰊᰪᰵᰌᰨ ᰋᰩᰵ (Arrival Above the Clouds)',
        subtitle:
          'Tea Chests and 88 Kilometre Mountain Journey to Darjeeling',
        narratorRole: 'Heritage Chronicler (ᰌᰩᰛᰈᰬᰜᰧᰵ ᰠᰪᰵ ᰠᰛᰪᰵᰕᰤᰬᰳ)',
        transcript:
          'When Franklin Prestage proposed two-foot rails from the plains up to Darjeeling in 1878, critics thought climbing 7,000 feet up Mayel Lyang mountain slopes was impossible. Yet on 4 July 1881, the first steam engine arrived at this stone terminus with mailbags and mountain tea. For generations, tea estates and hill villages relied on these wagons to bring winter woollens, medicine, and letters up the crest. Stand beside the platform today and you hear the mountain voices and songs echoing across the valley—living proof that this railway was built through enduring community craft.',
        historicalNote:
          'The Darjeeling Himalayan Railway opened to Darjeeling Terminus on 4 July 1881 and received UNESCO World Heritage inscription in 1999.',
      },
    },
  },
  {
    id: 'story-njp-porter',
    accessionCode: 'DHR-NJP-1964',
    stationId: 'njp',
    stationName: 'New Jalpaiguri',
    elevationMeters: 116,
    title: 'Two Feet Wide, Bound for the Sky',
    subtitle: 'At Platform 1B where plains travelers step into miniature history',
    narratorName: 'Harish Mondal',
    narratorRole: 'Senior Station Porter (Retd.)',
    perspective: 'Railway Worker',
    category: 'People',
    language: 'English',
    durationLabel: '0:58',
    voiceName: 'Charon',
    voiceStyle: 'Grounded, cheerful veteran railman with crisp pacing',
    imagePath: '/src/assets/images/dhr_njp_junction_1796186499804.jpg',
    imageCaption:
      'Fig. 0 — Narrow-gauge heritage coaches beside the plains terminus at New Jalpaiguri.',
    sourceCitation:
      'Northeast Frontier Railway Gauge-Transfer Timetable (1964); DHRS Plains Terminus Archive.',
    transcript:
      'Travelers stepping off overnight express trains at New Jalpaiguri always blink twice when they walk over to the narrow-gauge bay. Beside towering broad-gauge coaches, our blue carriages look almost waist-high, with rails set just two feet apart. Yet for forty years I watched those small wheels carry trunks, musical instruments, and entire families up into the cool air of Kurseong and Ghum. Before the guard waves the green flag, I always tell first-time riders the same thing: sit by the open window, leave your hurry on the plains, and let the whistle guide the day.',
    historicalNote:
      'New Jalpaiguri became the plains terminus of the DHR in 1964, connecting broad-gauge express lines to the two-foot mountain railway.',
    translations: {
      Nepali: {
        title: 'दुई फिट चौडा, आकाशतिरको यात्रा',
        subtitle: 'प्लेटफर्म १बी जहाँ तराईका यात्रीहरू सानो इतिहासमा पाइला टेक्छन्',
        narratorRole: 'अवकाशप्राप्त वरिष्ठ स्टेसन कुली',
        transcript:
          'न्यु जलपाईगुडीमा रात्रिकालीन एक्सप्रेस ट्रेनबाट ओर्लेका यात्रीहरू जब न्यारो-गेज प्लेटफर्ममा आउँछन्, एकछिन त अचम्म मान्छन्। अग्ला ब्रड-गेज डिब्बाहरूको छेउमा हाम्रा नीला बोगीहरू कम्मर जति मात्र अग्ला देखिन्छन्, जम्मा दुई फिटको लिकमा उभिएका। तर चालीस वर्षसम्म मैले यिनै साना पाङ्ग्राहरूले बाकस, बाजागाजा र पूरै परिवारलाई खरसाङ र घूमको शीतल हावामा पुर्‍याएको देखेँ। गार्डले हरियो झन्डा हल्लाउनुअघि म पहिलो पटक चढ्ने यात्रीलाई सधैँ एउटै कुरा भन्छु—खुला झ्याल छेउमा बस्नुहोस्, हतार मैदानमै छोड्नुहोस्, अनि सिट्टीको आवाजले दिन डोर्‍याउन दिनुहोस्।',
        historicalNote:
          'न्यु जलपाईगुडी सन् १९६४ मा डीएचआरको तराई टर्मिनस बन्यो, जसले ब्रड-गेज रेल सेवालाई दुई फिटे पहाडी रेलमार्गसँग जोड्यो।',
      },
      Bengali: {
        title: 'দুই ফুট চওড়া, আকাশের পথে যাত্রা',
        subtitle: '১বি প্ল্যাটফর্ম যেখানে সমতলের যাত্রীরা ক্ষুদ্র ইতিহাসে পা রাখেন',
        narratorRole: 'অবসরপ্রাপ্ত প্রবীণ স্টেশন কুলি',
        transcript:
          'নিউ জলপাইগুড়িতে রাতের এক্সপ্রেস ট্রেন থেকে নেমে যাত্রীরা যখন ন্যারো-গেজ প্ল্যাটফর্মে আসেন, তখন অনেকেই অবাক হয়ে তাকান। উঁচু ব্রড-গেজ কামরার পাশে আমাদের নীল বগিগুলো যেন কোমর সমান, মাত্র দুই ফুট চওড়া লাইনের ওপর দাঁড়িয়ে। তবুও চল্লিশ বছর ধরে দেখেছি ওই ছোট চাকাগুলোই তোরঙ্গ, বাদ্যযন্ত্র আর পুরো পরিবারকে কার্শিয়াং ও ঘুমের শীতল হাওয়ায় নিয়ে যাচ্ছে। গার্ড সবুজ পতাকা নাড়ার আগে প্রথমবার চড়া যাত্রীদের আমি সবসময় একটাই কথা বলি—খোলা জানালার পাশে বসুন, তাড়াহুড়ো সমতলে রেখে আসুন, আর হুইসেলকে দিনটা পথ দেখাতে দিন।',
        historicalNote:
          '১৯৬৪ সালে নিউ জলপাইগুড়ি ডিএইচআরের সমতল প্রান্তিক স্টেশন হিসেবে যুক্ত হয়।',
      },
      Hindi: {
        title: 'दो फुट चौड़ी, आसमान की ओर बढ़ती पटरी',
        subtitle: 'प्लेटफॉर्म 1B जहाँ मैदानों के यात्री लघु इतिहास में कदम रखते हैं',
        narratorRole: 'सेवानिवृत्त वरिष्ठ स्टेशन कुली',
        transcript:
          'न्यू जलपाईगुड़ी में रात की एक्सप्रेस ट्रेन से उतरने वाले यात्री जब नैरो-गेज प्लेटफॉर्म पर आते हैं, तो पल भर को ठिठक जाते हैं। ऊँचे ब्रॉड-गेज डिब्बों के पास हमारी नीली बोगियाँ कमर जितनी ऊँची लगती हैं, सिर्फ दो फुट की पटरी पर खड़ी। फिर भी चालीस साल तक मैंने इन्हीं छोटे पहियों को संदूक, वाद्ययंत्र और पूरे परिवारों को करसियांग और घूम की ठंडी हवा में ले जाते देखा। गार्ड के हरी झंडी दिखाने से पहले मैं नए यात्रियों से हमेशा एक ही बात कहता हूँ—खुली खिड़की के पास बैठें, जल्दीबाज़ी मैदान में छोड़ दें, और सीटी को दिन की राह दिखाने दें।',
        historicalNote:
          'न्यू जलपाईगुड़ी 1964 में डीएचआर का मैदानी टर्मिनस बना, जिसने ब्रॉड-गेज लाइनों को दो फुट की पहाड़ी रेल से जोड़ा।',
      },
    },
  },
];

export const ARCHIVAL_SOURCES: ArchivalSource[] = [
  {
    id: 'src-unesco',
    refCode: 'UNESCO WHC-944',
    title: 'Mountain Railways of India — Darjeeling Himalayan Railway Inscription',
    authorOrInstitution: 'UNESCO World Heritage Centre',
    year: '1999',
    summary:
      'Official World Heritage inscription dossier documenting the 88 km two-foot narrow-gauge engineering, spirals, zig-zags, and continuous cultural heritage.',
    url: 'https://whc.unesco.org/en/list/944/',
  },
  {
    id: 'src-indian-railways',
    refCode: 'IR-NFR-DHR',
    title: 'Darjeeling Himalayan Railway Heritage Portal & Station Logs',
    authorOrInstitution: 'Ministry of Railways, Government of India',
    year: '2026',
    summary:
      'Official station elevation tables, operational timetables, B-Class locomotive rosters, and preservation records from New Jalpaiguri to Darjeeling.',
    url: 'https://dhr.indianrailways.gov.in/',
  },
  {
    id: 'src-dhrs',
    refCode: 'DHRS-ARCHIVE',
    title: 'Darjeeling Himalayan Railway Society Historical Collection',
    authorOrInstitution: 'Darjeeling Himalayan Railway Society (DHRS)',
    year: '1997–Present',
    summary:
      'Preserved worker reminiscences, Tindharia workshop technical drawings, signaling logs, and nineteenth-century photographic plates.',
    url: 'https://www.dhrs.org/',
  },
  {
    id: 'src-prestage',
    refCode: 'MS-1878-FP',
    title: 'Prospectus for the Darjeeling Steam Tramway (Hill Cart Road Alignment)',
    authorOrInstitution: 'Franklin Prestage, Eastern Bengal Railway',
    year: '1878',
    summary:
      'Foundational engineering proposal outlining how a two-foot gauge steam tramway could follow the mountain cart road to bridge Siliguri and Darjeeling.',
  },
  {
    id: 'src-omalley',
    refCode: 'BENGAL-GAZ-1907',
    title: 'Bengal District Gazetteers: Darjeeling (Communications & Mountain Railway)',
    authorOrInstitution: "L.S.S. O'Malley, ICS",
    year: '1907',
    summary:
      'Early twentieth-century historical survey recording Ghum summit operations, tea-chest freight volumes, and early passenger journeys.',
  },
  {
    id: 'src-sharp-stewart',
    refCode: 'GLASGOW-1889',
    title: 'B-Class 0-4-0ST Saddle-Tank Locomotive Specifications & Works Ledger',
    authorOrInstitution: 'Sharp, Stewart & Co., Atlas Works, Glasgow',
    year: '1889–1927',
    summary:
      'Manufacturing specifications for the iconic 14-ton B-Class steam engines engineered specifically for sharp curves and steep Himalayan gradients.',
  },
];

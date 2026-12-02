import {RideAnnouncementId, StoryLanguage, VoiceOption} from '../types/railway';

export interface RideAnnouncementContent {
  id: RideAnnouncementId;
  accessionCode: string;
  narratorName: string;
  voiceName: VoiceOption;
  voiceStyle: string;
  durationLabel: string;
  locales: Record<
    StoryLanguage,
    {
      title: string;
      subtitle: string;
      narratorRole: string;
      transcript: string;
    }
  >;
}

export const RIDE_ANNOUNCEMENTS: Record<
  RideAnnouncementId,
  RideAnnouncementContent
> = {
  welcome: {
    id: 'welcome',
    accessionCode: 'DHR-RIDE-00',
    narratorName: 'Guard Pemba Lama',
    voiceName: 'Charon',
    voiceStyle:
      'Warm, ceremonial yet intimate chief train guard welcoming passengers onto a brass-trimmed wooden heritage coach before departure',
    durationLabel: '0:42',
    locales: {
      English: {
        title: 'Welcome Aboard the 88 km Mountain Climb',
        subtitle:
          'Opening Guard Announcement · New Jalpaiguri to Darjeeling Terminus',
        narratorRole: 'Chief Heritage Guard · DHR Special',
        transcript:
          'Good morning, travellers, and welcome aboard the Darjeeling Himalayan Railway. Settle into your narrow-gauge carriage as our B-Class steam locomotive takes water and builds pressure for the 88-kilometre ascent.\nFrom the warm plains of New Jalpaiguri at 116 metres, we will climb through the sal forests of Sukna, the iron forges of Tindharia, and the hillside mist of Kurseong up to Ghum at 2,258 metres, before circling Batasia Loop into Darjeeling. As each station passes, listen closely to the workers and hill families whose lives shaped these rails—and watch your heritage ticket collect its station stamps along the climb.',
      },
      Nepali: {
        title: '८८ किमी हिमाली रेल यात्रामा हार्दिक स्वागत छ',
        subtitle:
          'मुख्य रेल गार्डको स्वागत सन्देश · न्यु जलपाईगुडीदेखि दार्जिलिङसम्म',
        narratorRole: 'मुख्य हेरिटेज गार्ड · DHR विशेष',
        transcript:
          'नमस्ते यात्रीज्यूहरू, दार्जिलिङ हिमालयन रेलवेको ऐतिहासिक सानो गेज यात्रामा यहाँहरूलाई हार्दिक स्वागत छ। हाम्रो बी-क्लास स्टिम इन्जिनले पानी र बाफको दबाब तयार पारिरहँदा कृपया आफ्नो काठको डिब्बामा आरामसँग बस्नुहोस्।\n११६ मिटर उचाइको न्यु जलपाईगुडी मैदानबाट सुरु भएर सुकनाको सालघारी, तिनधरियाको कारखाना र खरसाङको कुहिरो हुँदै हामी २,२५८ मिटर अग्लो घूम र बतासिया लूप पार गर्दै दार्जिलिङ पुग्नेछौँ। प्रत्येक स्टेसनमा रेलकर्मी र स्थानीय बासिन्दाका जीवित स्वरहरू सुन्नुहोस् र आफ्नो स्मृति टिकटमा स्टेसनको छाप संकलन गर्नुहोस्।',
      },
      Bengali: {
        title: '৮৮ কিমি হিমালয়ান রেলযাত্রায় স্বাগতম',
        subtitle:
          'যাত্রা শুরুর ঘোষণা · নিউ জলপাইগুড়ি থেকে দার্জিলিং টার্মিনাস',
        narratorRole: 'প্রধান হেরিটেজ গার্ড · DHR স্পেশাল',
        transcript:
          'সুপ্রভাত যাত্রীগণ, ইউনেস্কো বিশ্ব ঐতিহ্যবাহী দার্জিলিং হিমালয়ান রেলওয়ের ন্যারো-গেজ যাত্রায় আপনাদের জানাই আন্তরিক স্বাগত। আমাদের বি-ক্লাস স্টিম লোকোমোটিভ চড়াইয়ের জন্য বাষ্প তুলছে, আপনারা কাঠের কামরায় আরাম করে বসুন।\nসমতলের নিউ জলপাইগুড়ি থেকে যাত্রা শুরু করে সুকনার শালবন, তিনধরিয়ার কর্মশালা ও কার্শিয়াংয়ের কুয়াশা পেরিয়ে আমরা ২,২৫৮ মিটার উচ্চতার ঘুমে পৌঁছব এবং বাতাসিয়া লুপ ঘুরে দার্জিলিং যাব। প্রতিটি স্টেশনে রেলকর্মী ও পাহাড়ি মানুষের কণ্ঠ শুনুন আর আপনার স্মারক টিকিটে স্টেশনের সিল সংগ্রহ করুন।',
      },
      Hindi: {
        title: '88 किमी हिमालयन रेल यात्रा में आपका हार्दिक स्वागत है',
        subtitle:
          'प्रस्थान उद्घोषणा · न्यू जलपाईगुड़ी से दार्जिलिंग टर्मिनस',
        narratorRole: 'मुख्य हेरिटेज गार्ड · DHR स्पेशल',
        transcript:
          'सुप्रभात यात्रियों, यूनेस्को विश्व धरोहर दार्जिलिंग हिमालयन रेलवे की ऐतिहासिक नैरो-गेज यात्रा में आपका स्वागत है। जैसे ही हमारा बी-क्लास भाप इंजन चढ़ाई के लिए दबाव बना रहा है, कृपया अपने लकड़ी के कोच में आराम से बैठ जाइए।\n116 मीटर की ऊँचाई पर न्यू जलपाईगुड़ी से निकलकर हम सुकना के साल जंगलों, तिनधरिया की कार्यशाला और कर्सियांग की धुंध से होते हुए 2,258 मीटर पर स्थित घूम और बतासिया लूप के रास्ते दार्जिलिंग पहुँचेंगे। हर स्टेशन पर रेलकर्मियों की आवाजें सुनें और अपने स्मारक टिकट पर स्टेशन की मुहरें एकत्र करें।',
      },
      Tibetan: {
        title: 'ཀི་ལོ་མི་ཊར་ ༨༨ ཀྱི་ཧི་མ་ལ་ཡའི་མེ་འཁོར་སྐོར་སྐྱོད་དུ་བྱོན་པ་ལེགས།',
        subtitle:
          'དབུ་འཛུགས་གསལ་བསྒྲགས། · ནིའུ་ཇལ་པའི་གུ་རི་ནས་རྡོ་རྗེ་གླིང་བར།',
        narratorRole: 'ལྕགས་ལམ་གྱི་གཙོ་བོ་པེམ་པ་བླ་མ། · DHR དམིགས་བསལ་འགྲུལ་འཁོར།',
        transcript:
          'སྐུ་ཁམས་བཟང་། འགྲུལ་པ་རྣམ་པ། དོ་རྗེ་གླིང་ཧི་མ་ལ་ཡའི་ལྕགས་ལམ་དུ་བྱོན་པ་དགའ་བསུ་ཞུ། ང་ཚོའི་ B-Class རླངས་འཁོར་གྱིས་ཆུ་བླུགས་ཤིང་རླངས་ཤུགས་གསོག་བཞིན་པའི་སྐབས་སུ་ཁྱེད་རྣམས་ཤིང་བཟོས་འགྲུལ་ཁང་དུ་བདེ་བར་བཞུགས་རོགས།\nམཐོ་ཚད་སྨི་ ༡༡༦ ཡོད་པའི་ནིའུ་ཇལ་པའི་གུ་རི་ནས་འགོ་བཙུགས་ཏེ། སུཀ་ནའི་གསིང་ཚལ་དང་། ཏིན་དྷ་རི་ཡའི་བཟོ་གྲྭ། ཀུར་སེའོང་གི་སྨུག་པ་བརྒྱུད་དེ་མཐོ་ཚད་སྨི་ ༢,༢༥༨ ཡོད་པའི་གྷུམ་ལ་འཛེགས་ནས་བཏཱ་སི་ཡཱ་ལུབ་བསྐོར་ཏེ་རྡོ་རྗེ་གླིང་དུ་སླེབས་ཀྱི་ཡོད། ས་ཚིགས་རེ་རེའི་ལྕགས་ལམ་ལས་བཟོ་དང་རི་བོའི་མི་མང་གི་གསོན་ཉམས་ལྡན་པའི་སྐད་སྒྲ་གསན་ཞིང་། ཁྱེད་ཀྱི་ལག་ཁྱེར་ཐོག་ས་ཚིགས་ཐེལ་ཙེ་བསྡུ་ལེན་གནང་རོགས།',
      },
      Lepcha: {
        title: 'ᰛᰩᰵᰛᰧᰵ ᰜᰤᰦᰵ ᰛᰬᰜ ᰜᰩᰵ ᰆᰫ (Welcome Aboard 88 km Ride)',
        subtitle:
          'Opening Guard Announcement · NJP to Dorjeling (Darjeeling) Terminus',
        narratorRole: 'Chief Heritage Guard Pemba Lama · DHR Special',
        transcript:
          'ᰠᰪᰎᰛᰓᰦᰊ ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰕᰧᰶ ᰌᰩᰛᰈᰬᰜᰧᰵ ᰝᰧᰕᰦᰜᰤ ᰛᰬᰜ ᰠᰪᰵ ᰊᰪᰵᰌᰨ ᰠᰪᰠᰪᰵ ᰛᰬᰶ B-Class steam engine builds steam pressure for the 88-kilometre mountain climb.\nFrom the plains of New Jalpaiguri (116 m), through the Mahananda sal forests of Sukna, Tindharia workshops, and misty Kurseong up to Ghum at 2,258 metres, circling Batasia Loop into Darjeeling. ᰠᰋᰬᰡᰩᰵ ᰛᰬ ᰠᰪᰵ ᰉᰦᰵ ᰠᰦ ᰕᰪᰝᰩᰛ ᰋᰧᰀᰬᰳ ᰆᰨᰶ Collect your station stamps as we climb into the clouds.',
      },
    },
  },
  farewell: {
    id: 'farewell',
    accessionCode: 'DHR-RIDE-99',
    narratorName: 'Guard Pemba Lama',
    voiceName: 'Kore',
    voiceStyle:
      'Grateful, deeply moved farewell storyteller concluding an unforgettable mountain railway journey as evening mist settles over Darjeeling',
    durationLabel: '0:40',
    locales: {
      English: {
        title: 'Thank You for Riding the Cloudline',
        subtitle:
          'Closing Terminus Narration · Arrival at Darjeeling (2,076 m)',
        narratorRole: 'Chief Heritage Guard · DHR Special',
        transcript:
          'Thank you for journeying with us up every switchback, loop, and misty platform of the Darjeeling Himalayan Railway. Here at Darjeeling Terminus, 87.4 kilometres above the plains, the brass bell rings one last time and the boiler sighs to rest.\nEvery whistle note and every oral history you heard today belongs to the firemen, drivers, porters, tea sellers, and hill elders who kept these two-foot rails alive since 1881. Before you step onto the platform, stamp your commemorative railway ticket and carry a voice of the hills home with you. Thank you, and safe travels.',
      },
      Nepali: {
        title: 'बादलमाथिको रेल यात्राका लागि हार्दिक धन्यवाद',
        subtitle: 'समापन सन्देश · दार्जिलिङ टर्मिनस आगमन (२,०७६ मिटर)',
        narratorRole: 'मुख्य हेरिटेज गार्ड · DHR विशेष',
        transcript:
          'न्यु जलपाईगुडीदेखि दार्जिलिङ टर्मिनससम्मको ८७.४ किलोमिटर पहाडी यात्रामा हामीसँग सहभागी हुनुभएकोमा हार्दिक धन्यवाद। यहाँ दार्जिलिङ स्टेसनमा पीतलको घण्टी बजिसकेको छ र स्टिम इन्जिनले विश्राम लिएको छ।\nआज तपाईंले सुन्नुभएका प्रत्येक कथा सन् १८८१ देखि यो दुई-फिटे रेलमार्ग जोगाउने चालक, फायरम्यान, कुल्ली र पहाडी पुर्खाहरूको जीवित सम्झना हुन्। प्लेटफर्मबाट बाहिर निस्कनुअघि आफ्नो स्मृति टिकटमा अन्तिम छाप लगाउन र डाउनलोड गर्न नभुल्नुहोला। शुभ यात्रा!',
      },
      Bengali: {
        title: 'মেঘের পথের রেলযাত্রায় সঙ্গী হওয়ার জন্য ধন্যবাদ',
        subtitle: 'সমাপ্তি ঘোষণা · দার্জিলিং টার্মিনাস আগমন (২,০৭৬ মিটার)',
        narratorRole: 'প্রধান হেরিটেজ গার্ড · DHR স্পেশাল',
        transcript:
          'সমতল থেকে দার্জিলিং টার্মিনাস পর্যন্ত এই ৮৭.৪ কিলোমিটার পাহাড়ি রেলযাত্রায় আমাদের সঙ্গী হওয়ার জন্য আন্তরিক ধন্যবাদ। পিতলের ঘণ্টা বেজে উঠেছে আর আমাদের বাষ্পীয় ইঞ্জিন বিশ্রাম নিচ্ছে।\nআজ শোনা প্রতিটি কণ্ঠস্বর ১৮৮১ সাল থেকে এই দুই-ফুট রেলপথ বাঁচিয়ে রাখা চালক, কর্মী ও পাহাড়ি মানুষদের জীবন্ত ইতিহাস। প্ল্যাটফর্ম ছাড়ার আগে আপনার স্মারক টিকিটে স্টেশনের সিলগুলি দেখে নিন ও সংরক্ষণ করুন। আপনার যাত্রা শুভ হোক।',
      },
      Hindi: {
        title: 'बादलों के पार इस रेल यात्रा के लिए हार्दिक धन्यवाद',
        subtitle: 'समापन उद्घोषणा · दार्जिलिंग टर्मिनस आगमन (2,076 मीटर)',
        narratorRole: 'मुख्य हेरिटेज गार्ड · DHR स्पेशल',
        transcript:
          'मैदानों से दार्जिलिंग टर्मिनस तक की इस 87.4 किलोमीटर लंबी पर्वतीय यात्रा में हमारे साथ जुड़ने के लिए आपका हृदय से धन्यवाद। पीतल की घंटी बज चुकी है और हमारा भाप इंजन अब विश्राम पर है।\nआज आपने जो भी कहानियाँ और आवाज़ें सुनीं, वे 1881 से इस दो-फुट रेलमार्ग को सँजोने वाले चालकों, रेलकर्मियों और पहाड़ी परिवारों की जीवंत धरोहर हैं। प्लेटफॉर्म से जाने से पहले अपने कस्टम रेलवे टिकट की मुहरें सहेजना न भूलें। आपकी आगे की यात्रा मंगलमय हो।',
      },
      Tibetan: {
        title: 'སྤྲིན་ཚོགས་དཀྱིལ་གྱི་རི་ལིའི་བཞུད་ལམ་ལ་ཐུགས་རྗེ་ཆེ།',
        subtitle: 'མཇུག་བསྡུའི་གསལ་བསྒྲགས། · རྡོ་རྗེ་གླིང་ས་ཚིགས་སུ་སླེབས་པ། (༢,༠༧༦ m)',
        narratorRole: 'གནའ་ཤུལ་ལྕགས་ལམ་སྲུང་མཁན་གཙོ་བོ། · DHR དམིགས་བསལ་འགྲུལ་བཞུད།',
        transcript:
          'ཐང་གཤོངས་ནས་རྡོ་རྗེ་གླིང་བར་གྱི་སྤྱི་ལེ་ ༨༧.༤ རི་ལིའི་བཞུད་ལམ་དུ་ང་ཚོ་དང་ལྷན་དུ་ཕེབས་པར་སྙིང་ཐག་པ་ནས་ཐུགས་རྗེ་ཆེ་ཞུ། འདིར་རྡོ་རྗེ་གླིང་ས་ཚིགས་སུ་ཟངས་ཀྱི་དྲིལ་བུ་གྲགས་ཤིང་རླངས་འགུལ་འཕྲུལ་འཁོར་ངལ་གསོ་ལ་ཞུགས་ཡོད།\nདེ་རིང་ཁྱེད་ཀྱིས་གསན་པའི་གཏམ་རྒྱུད་དང་སྐད་སྒྲ་རེ་རེ་ནི། ཕྱི་ལོ་ ༡༨༨༡ ནས་བཟུང་རྐང་པ་གཉིས་ཀྱི་ལྕགས་ལམ་འདི་གཅེས་སྐྱོང་གནང་མཁན་མེ་འདེབས་མཁན་དང་། ཁ་ལོ་བ། རི་བོའི་རྒན་རབས་རྣམས་ཀྱི་གསོན་ཉམས་ལྡན་པའི་ལོ་རྒྱུས་ཡིན། ས་ཚིགས་ལས་མ་ཐོན་གོང་ཁྱེད་ཀྱི་དྲན་རྟེན་ལྕགས་ལམ་ལག་ཁྱེར་སྟེང་དམ་ཕྲུག་བརྒྱབ་ནས་ཉར་ཚགས་གནང་རོགས། ཕེབས་ལམ་བདེ་ལེགས་ཚོགས།',
      },
      Lepcha: {
        title: 'ᰠᰪᰵ ᰜᰤᰦᰵ ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰛᰬᰜ ᰊᰪᰵᰌᰨ ᰠᰦ ᰃᰪᰵᰠᰩᰵ ᰋᰪᰀᰆᰬ (Thanks for the Cloudline Ride)',
        subtitle: 'ᰊᰪᰵᰌᰨ ᰕᰪᰉᰨ ᰃᰨᰶ · ᰌᰩᰛᰈᰬᰜᰧᰵ ᰠᰋᰬᰡᰩᰵ ᰠᰪᰵ ᰋᰩᰵ (2,076 m)',
        narratorRole: 'Heritage Guard · DHR Special (ᰛᰬᰜ ᰠᰪᰵ ᰠᰛᰪᰵᰕᰤᰬᰳ)',
        transcript:
          'ᰕᰤᰬᰜ ᰜᰤᰦᰵ ᰠᰪᰵ ᰌᰩᰛᰈᰬᰜᰧᰵ ᰠᰋᰬᰡᰩᰵ 87.4 km ᰛᰬᰜ ᰊᰪᰵᰌᰨ ᰠᰦ ᰃᰪᰵᰠᰩᰵ ᰋᰪᰀᰆᰬ (Thank you for traveling the 87.4 km mountain railway climb with us).\nHere at Darjeeling Terminus (2,076 m), the brass bell sounds and the steam engine rests. Every voice and oral history heard today honors the drivers, firemen, and indigenous elders who kept the Darjeeling Himalayan Railway running since 1881. ᰠᰋᰬᰡᰩᰵ ᰛᰬ ᰠᰪᰵ ᰉᰦᰵ ᰠᰦ ᰕᰪᰝᰩᰛ ᰋᰧᰀᰬᰳ ᰆᰨᰶ Before exiting the platform, collect your station stamps on your commemorative ticket. Safe mountain travels.',
      },
    },
  },
};

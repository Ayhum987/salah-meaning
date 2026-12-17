// Prayer content.
// "say" is a short transliteration, "en" is the meaning, "ar" is the Arabic the app listens for.
// Lines marked extra only show up when the app hears you say them.
// English meanings here are written for this app in plain English.

window.PRAYER = {
  prayers: [
    { id: 'fajr', name: 'Fajr', rakat: 2 },
    { id: 'dhuhr', name: 'Dhuhr', rakat: 4 },
    { id: 'asr', name: 'Asr', rakat: 4 },
    { id: 'maghrib', name: 'Maghrib', rakat: 3 },
    { id: 'isha', name: 'Isha', rakat: 4 },
    { id: 'two', name: '2 rakat (sunnah or nafl)', rakat: 2 },
  ],

  opening: {
    title: 'Opening',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.', ar: 'الله اكبر' },
      { say: 'Subhanaka Allahumma wa bihamdik...', en: 'Glory be to You, O Allah, and all praise. Blessed is Your name, high is Your majesty, and there is no god but You.', ar: 'سبحانك اللهم وبحمدك وتبارك اسمك وتعالى جدك ولا اله غيرك' },
      { say: "A'udhu billahi minash shaytanir rajim", en: 'I seek protection with Allah from Satan, the rejected one.', ar: 'اعوذ بالله من الشيطان الرجيم' },
    ],
  },

  bismillah: { say: 'Bismillahir Rahmanir Rahim', en: 'In the name of Allah, the Most Merciful, the Especially Merciful.' },

  fatiha: {
    title: 'Al Fatiha',
    lines: [
      { n: 2, en: 'All praise is for Allah, Lord of all the worlds.' },
      { n: 3, en: 'The Most Merciful, the Especially Merciful.' },
      { n: 4, en: 'Master of the Day of Judgment.' },
      { n: 5, en: 'You alone we worship, and You alone we ask for help.' },
      { n: 6, en: 'Guide us to the straight path,' },
      { n: 7, en: 'the path of those You have blessed, not of those who earned Your anger, nor of those who went astray.' },
    ],
  },

  ameen: { say: 'Ameen', en: 'O Allah, accept our prayer.', ar: 'امين' },

  // Plain English for the most common short surahs. Every other surah uses Pickthall (1930).
  surahs: [
    { id: 'ikhlas', num: 112, name: 'Al Ikhlas (112)', lines: [
      'Say: He is Allah, the One.',
      'Allah, the Self Sufficient, whom everyone depends on.',
      'He has no child, and He was not born.',
      'And there is nothing equal to Him.',
    ] },
    { id: 'kawthar', num: 108, name: 'Al Kawthar (108)', lines: [
      'We have truly given you abundant good (al Kawthar).',
      'So pray to your Lord and sacrifice for Him.',
      'It is the one who hates you who is cut off.',
    ] },
    { id: 'asr', num: 103, name: 'Al Asr (103)', lines: [
      'By the passing of time,',
      'surely every human is in loss,',
      'except those who believe, do good deeds, urge each other to the truth, and urge each other to patience.',
    ] },
    { id: 'nasr', num: 110, name: 'An Nasr (110)', lines: [
      "When Allah's help and victory come,",
      "and you see people entering Allah's religion in crowds,",
      'then glorify your Lord with praise and ask His forgiveness. He always accepts repentance.',
    ] },
    { id: 'kafirun', num: 109, name: 'Al Kafirun (109)', lines: [
      'Say: O disbelievers,',
      'I do not worship what you worship,',
      'nor do you worship what I worship,',
      'nor will I worship what you have worshipped,',
      'nor will you worship what I worship.',
      'You have your religion, and I have mine.',
    ] },
    { id: 'falaq', num: 113, name: 'Al Falaq (113)', lines: [
      'Say: I seek protection with the Lord of daybreak',
      'from the evil of what He created,',
      'and from the evil of the darkness when it settles,',
      'and from the evil of those who blow on knots,',
      'and from the evil of an envier when he envies.',
    ] },
    { id: 'nas', num: 114, name: 'An Nas (114)', lines: [
      'Say: I seek protection with the Lord of people,',
      'the King of people,',
      'the God of people,',
      'from the evil of the sneaky whisperer,',
      'who whispers into the hearts of people,',
      'from among jinn and people.',
    ] },
  ],

  surahNames: ['Al Fatiha', 'Al Baqarah', 'Al Imran', 'An Nisa', 'Al Maidah', 'Al Anam', 'Al Araf', 'Al Anfal', 'At Tawbah', 'Yunus',
    'Hud', 'Yusuf', 'Ar Rad', 'Ibrahim', 'Al Hijr', 'An Nahl', 'Al Isra', 'Al Kahf', 'Maryam', 'Ta Ha',
    'Al Anbiya', 'Al Hajj', 'Al Muminun', 'An Nur', 'Al Furqan', 'Ash Shuara', 'An Naml', 'Al Qasas', 'Al Ankabut', 'Ar Rum',
    'Luqman', 'As Sajdah', 'Al Ahzab', 'Saba', 'Fatir', 'Ya Sin', 'As Saffat', 'Sad', 'Az Zumar', 'Ghafir',
    'Fussilat', 'Ash Shura', 'Az Zukhruf', 'Ad Dukhan', 'Al Jathiyah', 'Al Ahqaf', 'Muhammad', 'Al Fath', 'Al Hujurat', 'Qaf',
    'Adh Dhariyat', 'At Tur', 'An Najm', 'Al Qamar', 'Ar Rahman', 'Al Waqiah', 'Al Hadid', 'Al Mujadilah', 'Al Hashr', 'Al Mumtahanah',
    'As Saff', 'Al Jumuah', 'Al Munafiqun', 'At Taghabun', 'At Talaq', 'At Tahrim', 'Al Mulk', 'Al Qalam', 'Al Haqqah', 'Al Maarij',
    'Nuh', 'Al Jinn', 'Al Muzzammil', 'Al Muddaththir', 'Al Qiyamah', 'Al Insan', 'Al Mursalat', 'An Naba', 'An Naziat', 'Abasa',
    'At Takwir', 'Al Infitar', 'Al Mutaffifin', 'Al Inshiqaq', 'Al Buruj', 'At Tariq', 'Al Ala', 'Al Ghashiyah', 'Al Fajr', 'Al Balad',
    'Ash Shams', 'Al Layl', 'Ad Duha', 'Ash Sharh', 'At Tin', 'Al Alaq', 'Al Qadr', 'Al Bayyinah', 'Az Zalzalah', 'Al Adiyat',
    'Al Qariah', 'At Takathur', 'Al Asr', 'Al Humazah', 'Al Fil', 'Quraysh', 'Al Maun', 'Al Kawthar', 'Al Kafirun', 'An Nasr',
    'Al Masad', 'Al Ikhlas', 'Al Falaq', 'An Nas'],

  ruku: {
    title: 'Ruku',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.', ar: 'الله اكبر' },
      { say: "Subhana Rabbiyal 'Azim", en: 'Glory be to my Lord, the Most Great.', ar: 'سبحان ربي العظيم' },
      { say: 'Subhanaka Allahumma Rabbana wa bihamdik...', en: 'Glory be to You, O Allah, our Lord, and all praise is Yours. O Allah, forgive me.', ar: 'سبحانك اللهم ربنا وبحمدك اللهم اغفر لي', extra: true },
    ],
  },

  itidal: {
    title: 'Standing up from ruku',
    lines: [
      { say: "Sami' Allahu liman hamidah", en: 'Allah hears whoever praises Him.', ar: 'سمع الله لمن حمده' },
      { say: 'Rabbana wa lakal hamd', en: 'Our Lord, all praise is Yours.', ar: 'ربنا ولك الحمد' },
      { say: 'Hamdan kathiran tayyiban...', en: 'Praise that is plenty, good, and blessed.', ar: 'حمدا كثيرا طيبا مباركا فيه', extra: true },
    ],
  },

  sujood: {
    title: 'Sujood',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.', ar: 'الله اكبر' },
      { say: "Subhana Rabbiyal A'la", en: 'Glory be to my Lord, the Most High.', ar: 'سبحان ربي الاعلى' },
      { say: 'Subbuhun Quddus...', en: 'Perfect and Holy, Lord of the angels and the Spirit.', ar: 'سبوح قدوس رب الملائكه والروح', extra: true },
    ],
  },

  jalsa: {
    title: 'Sitting between sujood',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.', ar: 'الله اكبر' },
      { say: 'Rabbighfir li', en: 'My Lord, forgive me.', ar: 'رب اغفر لي' },
      { say: 'Allahummaghfir li warhamni...', en: 'O Allah, forgive me, have mercy on me, guide me, mend me, keep me well, and provide for me.', ar: 'اللهم اغفر لي وارحمني واهدني واجبرني وعافني وارزقني', extra: true },
    ],
  },

  tashahhud: {
    title: 'Tashahhud',
    lines: [
      { say: 'At tahiyyatu lillah...', en: 'All greetings, prayers, and good things are for Allah.', ar: 'التحيات لله والصلوات والطيبات' },
      { say: "As salamu 'alayka ayyuhan nabiyy...", en: "Peace be on you, O Prophet, and Allah's mercy and blessings.", ar: 'السلام عليك ايها النبي ورحمه الله وبركاته' },
      { say: "As salamu 'alayna...", en: "Peace be on us and on Allah's righteous servants.", ar: 'السلام علينا وعلي عباد الله الصالحين' },
      { say: 'Ash hadu an la ilaha illallah', en: 'I bear witness that there is no god but Allah,', ar: 'اشهد ان لا اله الا الله' },
      { say: 'wa ash hadu anna Muhammadan...', en: 'and I bear witness that Muhammad is His servant and Messenger.', ar: 'واشهد ان محمدا عبده ورسوله' },
    ],
  },

  salawat: {
    title: 'Salawat',
    lines: [
      { say: "Allahumma salli 'ala Muhammad...", en: 'O Allah, send Your blessings on Muhammad and the family of Muhammad,', ar: 'اللهم صل علي محمد وعلي ال محمد' },
      { say: "kama sallayta 'ala Ibrahim...", en: 'as You sent blessings on Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.', ar: 'كما صليت علي ابراهيم وعلي ال ابراهيم انك حميد مجيد' },
      { say: "Allahumma barik 'ala Muhammad...", en: 'O Allah, bless Muhammad and the family of Muhammad,', ar: 'اللهم بارك علي محمد وعلي ال محمد' },
      { say: "kama barakta 'ala Ibrahim...", en: 'as You blessed Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.', ar: 'كما باركت علي ابراهيم وعلي ال ابراهيم انك حميد مجيد' },
    ],
  },

  ending: {
    title: 'Ending',
    lines: [
      { say: 'Rabbana atina fid dunya hasanah...', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', ar: 'ربنا اتنا في الدنيا حسنه وفي الاخره حسنه وقنا عذاب النار' },
      { say: 'Allahumma inni zalamtu nafsi...', en: 'O Allah, I have wronged myself greatly, and only You forgive sins. So forgive me with forgiveness from You, and have mercy on me. You are the Forgiving, the Merciful.', ar: 'اللهم اني ظلمت نفسي ظلما كثيرا ولا يغفر الذنوب الا انت فاغفر لي مغفره من عندك وارحمني انك انت الغفور الرحيم', extra: true },
      { say: "Allahumma inni a'udhu bika...", en: 'O Allah, I seek Your protection from the punishment of Hell, the punishment of the grave, the trials of life and death, and the evil of the False Messiah.', ar: 'اللهم اني اعوذ بك من عذاب جهنم ومن عذاب القبر ومن فتنه المحيا والممات ومن شر فتنه المسيح الدجال', extra: true },
      { say: "As salamu 'alaykum wa rahmatullah", en: "Peace and Allah's mercy be on you. (Turn right, then left.)", ar: 'السلام عليكم ورحمه الله' },
    ],
  },

  // Short phrases people say on their own, before or after salah.
  misc: {
    title: 'Dhikr',
    lines: [
      { say: 'Astaghfirullah', en: 'I ask Allah for forgiveness.', ar: 'استغفر الله' },
      { say: 'SubhanAllah', en: 'Glory be to Allah.', ar: 'سبحان الله' },
      { say: 'Alhamdulillah', en: 'All praise is for Allah.', ar: 'الحمد لله' },
      { say: 'La ilaha illallah wahdahu la sharika lah', en: 'There is no god but Allah alone, with no partner.', ar: 'لا اله الا الله وحده لا شريك له' },
    ],
  },
};

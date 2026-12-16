// Prayer content: plain English meanings written for this app.
// "say" is a short transliteration (for adhkar), "en" is the meaning.
// Quran lines carry an ayah number instead of a transliteration.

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
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.' },
      { say: 'Subhanaka Allahumma wa bihamdik...', en: 'Glory be to You, O Allah, and all praise. Blessed is Your name, high is Your majesty, and there is no god but You.' },
      { say: "A'udhu billahi minash shaytanir rajim", en: 'I seek protection with Allah from Satan, the rejected one.' },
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

  ameen: { say: 'Ameen', en: 'O Allah, accept our prayer.' },

  surahs: [
    { id: 'ikhlas', name: 'Al Ikhlas (112)', lines: [
      'Say: He is Allah, the One.',
      'Allah, the Self Sufficient, whom everyone depends on.',
      'He has no child, and He was not born.',
      'And there is nothing equal to Him.',
    ] },
    { id: 'kawthar', name: 'Al Kawthar (108)', lines: [
      'We have truly given you abundant good (al Kawthar).',
      'So pray to your Lord and sacrifice for Him.',
      'It is the one who hates you who is cut off.',
    ] },
    { id: 'asr', name: 'Al Asr (103)', lines: [
      'By the passing of time,',
      'surely every human is in loss,',
      'except those who believe, do good deeds, urge each other to the truth, and urge each other to patience.',
    ] },
    { id: 'nasr', name: 'An Nasr (110)', lines: [
      "When Allah's help and victory come,",
      "and you see people entering Allah's religion in crowds,",
      'then glorify your Lord with praise and ask His forgiveness. He always accepts repentance.',
    ] },
    { id: 'kafirun', name: 'Al Kafirun (109)', lines: [
      'Say: O disbelievers,',
      'I do not worship what you worship,',
      'nor do you worship what I worship,',
      'nor will I worship what you have worshipped,',
      'nor will you worship what I worship.',
      'You have your religion, and I have mine.',
    ] },
    { id: 'falaq', name: 'Al Falaq (113)', lines: [
      'Say: I seek protection with the Lord of daybreak',
      'from the evil of what He created,',
      'and from the evil of the darkness when it settles,',
      'and from the evil of those who blow on knots,',
      'and from the evil of an envier when he envies.',
    ] },
    { id: 'nas', name: 'An Nas (114)', lines: [
      'Say: I seek protection with the Lord of people,',
      'the King of people,',
      'the God of people,',
      'from the evil of the sneaky whisperer,',
      'who whispers into the hearts of people,',
      'from among jinn and people.',
    ] },
  ],

  ruku: {
    title: 'Ruku',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.' },
      { say: "Subhana Rabbiyal 'Azim", en: 'Glory be to my Lord, the Most Great.' },
    ],
  },

  itidal: {
    title: 'Standing up from ruku',
    lines: [
      { say: "Sami' Allahu liman hamidah", en: 'Allah hears whoever praises Him.' },
      { say: 'Rabbana wa lakal hamd', en: 'Our Lord, all praise is Yours.' },
    ],
  },

  sujood: {
    title: 'Sujood',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.' },
      { say: "Subhana Rabbiyal A'la", en: 'Glory be to my Lord, the Most High.' },
    ],
  },

  jalsa: {
    title: 'Sitting between sujood',
    lines: [
      { say: 'Allahu Akbar', en: 'Allah is the Greatest.' },
      { say: 'Rabbighfir li', en: 'My Lord, forgive me.' },
    ],
  },

  tashahhud: {
    title: 'Tashahhud',
    lines: [
      { say: 'At tahiyyatu lillah...', en: 'All greetings, prayers, and good things are for Allah.' },
      { say: "As salamu 'alayka ayyuhan nabiyy...", en: "Peace be on you, O Prophet, and Allah's mercy and blessings." },
      { say: "As salamu 'alayna...", en: "Peace be on us and on Allah's righteous servants." },
      { say: 'Ash hadu an la ilaha illallah', en: 'I bear witness that there is no god but Allah,' },
      { say: 'wa ash hadu anna Muhammadan...', en: 'and I bear witness that Muhammad is His servant and Messenger.' },
    ],
  },

  salawat: {
    title: 'Salawat',
    lines: [
      { say: "Allahumma salli 'ala Muhammad...", en: 'O Allah, send Your blessings on Muhammad and the family of Muhammad,' },
      { say: "kama sallayta 'ala Ibrahim...", en: 'as You sent blessings on Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.' },
      { say: "Allahumma barik 'ala Muhammad...", en: 'O Allah, bless Muhammad and the family of Muhammad,' },
      { say: "kama barakta 'ala Ibrahim...", en: 'as You blessed Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.' },
    ],
  },

  ending: {
    title: 'Ending',
    lines: [
      { say: 'Rabbana atina fid dunya hasanah...', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.' },
      { say: "As salamu 'alaykum wa rahmatullah", en: "Peace and Allah's mercy be on you. (Turn right, then left.)" },
    ],
  },
};

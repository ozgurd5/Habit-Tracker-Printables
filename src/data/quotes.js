// Quotes: mostly the Stoics, then other writers whose words help keep a chain going. Every quote
// names its work and passage; sayings found only on the internet, or put in a famous mouth, stay out.
// Every user-facing string is { en, tr }. Edit freely; no build step is needed.
"use strict";
// The studio lists these authors' quotes first, as the Stoics
(globalThis.CHAIN ??= {}).stoics = ["Seneca", "Marcus Aurelius", "Epictetus", "Musonius Rufus", "Zeno"];
CHAIN.quotes = {
  1: {
    author: "Seneca", source: {"en":"Letters 1","tr":"Ahlak Mektupları 1"},
    text: {
      en: "Most of life slips away while we do wrong, much of it while we do nothing, and all of it while we do something other than what we should.",
      tr: "Hayatın büyük kısmı kötü işler yaparken, büyük bir kısmı hiçbir şey yapmadan, tamamı ise yapılması gerekenden başka şeyler yaparken geçip gider.",
    },
  },
  2: {
    author: "Seneca", source: {"en":"On the Shortness of Life 1","tr":"Hayatın Kısalığı Üzerine 1"},
    text: {
      en: "The life we are given is not short; we waste a great deal of it.",
      tr: "Bize verilen ömür kısa değil; biz onun çoğunu boşa harcıyoruz.",
    },
  },
  3: {
    author: "Marcus Aurelius", source: {"en":"Meditations 4.17","tr":"Kendime Düşünceler 4.17"},
    text: {
      en: "Do not live as if you had ten thousand years. Death hangs over you. While you live, while it is in your power, be good.",
      tr: "Sanki on bin yıl yaşayacakmışsın gibi yaşama. Ölüm tepende bekliyor. Hâlâ yaşarken, hâlâ elindeyken iyi ol.",
    },
  },
  4: {
    author: "Seneca", source: {"en":"Letters 1","tr":"Ahlak Mektupları 1"},
    text: {
      en: "While we put things off, life speeds by.",
      tr: "Biz ertelerken hayat akıp gider.",
    },
  },
  5: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Enchiridion 51","tr":"Enkheiridion 51"},
    text: {
      en: "How long will you wait before you demand the best of yourself?",
      tr: "Kendinden en iyisini istemek için daha ne kadar bekleyeceksin?",
    },
  },
  6: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 2.18","tr":"Söylevler 2.18"},
    text: {
      en: "Every faculty is kept and strengthened by the actions that match it: walking by walking, running by running.",
      tr: "Her yeti, ona uygun eylemlerle korunur ve güçlenir: yürüme yürüyerek, koşma koşarak.",
    },
  },
  7: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 1.15","tr":"Söylevler 1.15"},
    text: {
      en: "Nothing great comes into being all at once, not even a bunch of grapes or a fig. Let it first blossom, then bear fruit, then ripen.",
      tr: "Hiçbir büyük şey bir anda oluşmaz; bir salkım üzüm, bir incir bile. Önce çiçek açsın, sonra meyve versin, sonra olgunlaşsın.",
    },
  },
  8: {
    author: "Marcus Aurelius", source: {"en":"Meditations 10.16","tr":"Kendime Düşünceler 10.16"},
    text: {
      en: "Stop arguing about what a good person should be like. Be one.",
      tr: "İyi bir insanın nasıl olması gerektiğini tartışmayı bırak. İyi bir insan ol.",
    },
  },
  9: {
    author: "Marcus Aurelius", source: {"en":"Meditations 5.1","tr":"Kendime Düşünceler 5.1"},
    text: {
      en: "When you find it hard to get up in the morning, tell yourself: I am rising to do the work of a human being.",
      tr: "Sabah kalkmakta zorlandığında kendine şunu söyle: Bir insanın işini yapmak için kalkıyorum.",
    },
  },
  10: {
    author: "Seneca", source: {"en":"Letters 101","tr":"Ahlak Mektupları 101"},
    text: {
      en: "Begin to live at once, and count each day as a separate life.",
      tr: "Hemen yaşamaya başla ve her günü ayrı bir hayat say.",
    },
  },
  11: {
    author: "Seneca", source: {"en":"Letters 1","tr":"Ahlak Mektupları 1"},
    text: {
      en: "We are wrong to think of death as something ahead of us; much of it has already passed. Every year behind you is already in death's hands.",
      tr: "Ölümü ileride bekleyen bir şey sanarak yanılıyoruz; onun büyük kısmı çoktan geçti. Geride bıraktığın her yıl artık ölümün elinde.",
    },
  },
  12: {
    author: "Seneca", source: {"en":"On the Shortness of Life 9","tr":"Hayatın Kısalığı Üzerine 9"},
    text: {
      en: "The greatest obstacle to living is expectation: it clings to tomorrow and loses today.",
      tr: "Yaşamanın en büyük engeli beklentidir: yarına tutunur, bugünü kaybeder.",
    },
  },
  13: {
    author: "Seneca", source: {"en":"On the Shortness of Life 3","tr":"Hayatın Kısalığı Üzerine 3"},
    text: {
      en: "You fear everything like mortals and desire everything like immortals.",
      tr: "Ölümlüler gibi her şeyden korkuyor, ölümsüzler gibi her şeyi arzuluyorsunuz.",
    },
  },
  14: {
    author: "Seneca", source: {"en":"On the Shortness of Life 3","tr":"Hayatın Kısalığı Üzerine 3"},
    text: {
      en: "How late it is to begin living just when you should be finishing!",
      tr: "Tam bitirmen gerekirken yaşamaya başlamak ne kadar geç!",
    },
  },
  15: {
    author: "Seneca", source: {"en":"Letters 77","tr":"Ahlak Mektupları 77"},
    text: {
      en: "Life is like a play: what matters is not how long it runs, but how well it is acted.",
      tr: "Hayat bir oyun gibidir: önemli olan ne kadar uzun sürdüğü değil, ne kadar iyi oynandığıdır.",
    },
  },
  16: {
    author: "Marcus Aurelius", source: {"en":"Meditations 2.4","tr":"Kendime Düşünceler 2.4"},
    text: {
      en: "A limit has been set to your time. If you do not use it to clear your mind, it will pass, and so will you, and it will never come back.",
      tr: "Sana ayrılan zamanın bir sınırı var. Onu zihnini aydınlatmak için kullanmazsan geçip gidecek, sen de gideceksin; ve bir daha geri gelmeyecek.",
    },
  },
  17: {
    author: "Marcus Aurelius", source: {"en":"Meditations 2.5","tr":"Kendime Düşünceler 2.5"},
    text: {
      en: "Do every act of your life as if it were your last.",
      tr: "Yaptığın her işi, hayatının son işiymiş gibi yap.",
    },
  },
  18: {
    author: "Musonius Rufus", source: {"en":"Fragment 51","tr":"Fragman 51"},
    text: {
      en: "If you do something good with effort, the effort passes and the good remains. If you do something wrong with pleasure, the pleasure passes and the wrong remains.",
      tr: "Zahmetle iyi bir şey yaparsan zahmet geçer, iyilik kalır. Zevkle kötü bir şey yaparsan zevk geçer, kötülük kalır.",
    },
  },
  19: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 3.23","tr":"Söylevler 3.23"},
    text: {
      en: "First tell yourself what you want to be; then do what you have to do.",
      tr: "Önce kendine ne olmak istediğini söyle; sonra yapman gerekeni yap.",
    },
  },
  20: {
    author: "Seneca", source: {"en":"Letters 71","tr":"Ahlak Mektupları 71"},
    text: {
      en: "If you do not know which harbour you are sailing for, no wind is the right wind.",
      tr: "Hangi limana gittiğini bilmeyene hiçbir rüzgâr uygun değildir.",
    },
  },
  21: {
    author: "Seneca", source: {"en":"On Providence 5","tr":"Tanrısal Takdir Üzerine 5"},
    text: {
      en: "Fire tests gold; hardship tests the strong.",
      tr: "Ateş altını sınar, zorluk da güçlü insanları.",
    },
  },
  22: {
    author: "Marcus Aurelius", source: {"en":"Meditations 5.16","tr":"Kendime Düşünceler 5.16"},
    text: {
      en: "Your mind takes on the colour of the thoughts you think most often.",
      tr: "Zihnin, en sık düşündüğün şeylerin rengini alır.",
    },
  },
  23: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Enchiridion 5","tr":"Enkheiridion 5"},
    text: {
      en: "People are troubled not by events, but by their judgements about events.",
      tr: "İnsanları üzen olaylar değil, olaylar hakkındaki yargılarıdır.",
    },
  },
  24: {
    author: "Seneca", source: {"en":"Letters 13","tr":"Ahlak Mektupları 13"},
    text: {
      en: "We suffer more often in imagination than in reality.",
      tr: "Gerçekte olduğundan çok, hayalimizde acı çekeriz.",
    },
  },
  25: {
    author: "Seneca", source: {"en":"Letters 28","tr":"Ahlak Mektupları 28"},
    text: {
      en: "It is your soul you need to change, not the sky.",
      tr: "Değiştirmen gereken gökyüzü değil, ruhundur.",
    },
  },
  26: {
    author: {"en":"Zeno","tr":"Zenon"}, source: {"en":"Diogenes Laërtius 7.26","tr":"Diogenes Laertios 7.26"},
    text: {
      en: "Living well is achieved little by little, and yet it is no little thing.",
      tr: "İyi yaşam azar azar gerçekleşir; ama azımsanacak bir şey değildir.",
    },
  },
  27: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 2.18","tr":"Söylevler 2.18"},
    text: {
      en: "If you want to be a good reader, read; if you want to be a good writer, write.",
      tr: "İyi bir okur olmak istiyorsan oku; iyi bir yazar olmak istiyorsan yaz.",
    },
  },
  28: {
    author: "Marcus Aurelius", source: {"en":"Meditations 5.20","tr":"Kendime Düşünceler 5.20"},
    text: {
      en: "What blocks the action moves the action forward. The obstacle on the road becomes the road.",
      tr: "Eylemin önündeki engel, eylemi ilerletir. Yolda duran şey, yol olur.",
    },
  },
  29: {
    author: "Seneca", source: {"en":"Letters 12","tr":"Ahlak Mektupları 12"},
    text: {
      en: "Every day should be arranged as if it were the one that closes and completes our life.",
      tr: "Her gün, sanki hayatı tamamlayıp kapatan son günmüş gibi düzenlenmeli.",
    },
  },
  30: {
    author: "Seneca", source: {"en":"On the Shortness of Life 2","tr":"Hayatın Kısalığı Üzerine 2"},
    text: {
      en: "Life is long if you know how to use it.",
      tr: "Hayat, nasıl kullanacağını bilene uzundur.",
    },
  },
  31: {
    author: "Marcus Aurelius", source: {"en":"Meditations 4.49","tr":"Kendime Düşünceler 4.49"},
    text: {
      en: "Be like the headland the waves break against without end: it stands firm, and the foaming water around it falls still.",
      tr: "Dalgaların durmadan çarptığı kayalık burun gibi ol: o dimdik durur, çevresindeki suların köpüğü diner.",
    },
  },
  32: {
    author: "Seneca", source: {"en":"Letters 1","tr":"Ahlak Mektupları 1"},
    text: {
      en: "Claim yourself back for yourself; gather and guard the time that until now was taken from you, stolen, or allowed to slip away.",
      tr: "Kendini kendine geri kazan; şimdiye dek elinden alınan, çalınan ya da kayıp giden zamanı topla ve koru.",
    },
  },
  33: {
    author: "Seneca", source: {"en":"Letters 16","tr":"Ahlak Mektupları 16"},
    text: {
      en: "Philosophy lies in deeds, not in words.",
      tr: "Felsefe sözlerde değil, eylemlerdedir.",
    },
  },
  34: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Enchiridion 1","tr":"Enkheiridion 1"},
    text: {
      en: "Some things are up to us, and some are not.",
      tr: "Bazı şeyler bize bağlıdır, bazıları değildir.",
    },
  },
  35: {
    author: "Marcus Aurelius", source: {"en":"Meditations 8.36","tr":"Kendime Düşünceler 8.36"},
    text: {
      en: "Do not crush yourself by picturing your whole life at once. Look only at the task in front of you and ask: what here is unbearable?",
      tr: "Bütün hayatını gözünün önüne getirip kendini ezme. Yalnızca şimdiki işe bak ve sor: Bunda dayanılmaz olan ne?",
    },
  },
  36: {
    author: "Seneca", source: {"en":"Hercules Furens 437","tr":"Çılgın Herakles 437"},
    text: {
      en: "There is no easy road from the earth to the stars.",
      tr: "Yeryüzünden yıldızlara giden yol yumuşak değildir.",
    },
  },
  37: {
    author: "Seneca", source: {"en":"Letters 96","tr":"Ahlak Mektupları 96"},
    text: {
      en: "To live, Lucilius, is to be a soldier.",
      tr: "Yaşamak, Lucilius, askerlik etmektir.",
    },
  },
  38: {
    author: "Seneca", source: {"en":"On Providence 2","tr":"Tanrısal Takdir Üzerine 2"},
    text: {
      en: "Virtue without an adversary withers.",
      tr: "Rakibi olmayan erdem solar.",
    },
  },
  39: {
    author: "Marcus Aurelius", source: {"en":"Meditations 2.11","tr":"Kendime Düşünceler 2.11"},
    text: {
      en: "Do, say and think everything as one who may leave life at this very moment.",
      tr: "Her şeyi, şu anda hayattan ayrılabilecek biri gibi yap, söyle ve düşün.",
    },
  },
  40: {
    author: "Musonius Rufus", source: {"en":"Lecture 6","tr":"Söylev 6"},
    text: {
      en: "Virtue is not only knowledge but practice.",
      tr: "Erdem yalnızca bilgi değil, uygulamadır.",
    },
  },
  41: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 4.12","tr":"Söylevler 4.12"},
    text: {
      en: "If you let your attention slip for a while, do not imagine you can call it back whenever you like.",
      tr: "Dikkatini bir süre gevşetirsen, istediğin an onu geri çağırabileceğini sanma.",
    },
  },
  42: {
    author: "Seneca", source: {"en":"Letters 6","tr":"Ahlak Mektupları 6"},
    text: {
      en: "I feel that I am not only being improved but transformed.",
      tr: "Yalnızca düzeldiğimi değil, dönüştüğümü fark ediyorum.",
    },
  },
  43: {
    author: "Marcus Aurelius", source: {"en":"Meditations 7.69","tr":"Kendime Düşünceler 7.69"},
    text: {
      en: "A perfect character lives each day as if it were the last: without frenzy, without torpor, without pretence.",
      tr: "Mükemmel bir karakter her günü sonuncusuymuş gibi yaşar: telaşsız, uyuşmadan, rol yapmadan.",
    },
  },
  44: {
    author: "Seneca", source: {"en":"Letters 107","tr":"Ahlak Mektupları 107"},
    text: {
      en: "Fate leads the willing and drags the unwilling.",
      tr: "Kader isteyeni götürür, istemeyeni sürükler.",
    },
  },
  45: {
    author: "Seneca", source: {"en":"Letters 2","tr":"Ahlak Mektupları 2"},
    text: {
      en: "Whoever is everywhere is nowhere.",
      tr: "Her yerde olan, hiçbir yerde değildir.",
    },
  },
  46: {
    author: "Marcus Aurelius", source: {"en":"Meditations 4.3","tr":"Kendime Düşünceler 4.3"},
    text: {
      en: "The universe is change; life is what our judgement makes of it.",
      tr: "Evren değişimdir; hayat ise bizim yargımızdır.",
    },
  },
  47: {
    author: "Marcus Aurelius", source: {"en":"Meditations 3.10","tr":"Kendime Düşünceler 3.10"},
    text: {
      en: "Each of us lives only in the present moment; the rest is either already lived or uncertain.",
      tr: "Herkes yalnızca şu anı yaşar; geri kalanı ya yaşanmış ya da belirsizdir.",
    },
  },
  48: {
    author: "Marcus Aurelius", source: {"en":"Meditations 6.6","tr":"Kendime Düşünceler 6.6"},
    text: {
      en: "The best revenge is not to become like the one who wronged you.",
      tr: "En iyi intikam, ona benzememektir.",
    },
  },
  49: {
    author: "Seneca", source: {"en":"Letters 83","tr":"Ahlak Mektupları 83"},
    text: {
      en: "Drunkenness is nothing but voluntary madness.",
      tr: "Sarhoşluk, isteyerek girilen bir delilikten başka bir şey değildir.",
    },
  },
  50: {
    author: "Seneca", source: {"en":"Letters 2","tr":"Ahlak Mektupları 2"},
    text: {
      en: "It is not the one who has too little who is poor, but the one who craves more.",
      tr: "Yoksul, az şeyi olan değil, daha fazlasını isteyendir.",
    },
  },
  51: {
    author: "Seneca", source: {"en":"On Anger 3.36","tr":"Öfke Üzerine 3.36"},
    text: {
      en: "When the lamp has been taken away and my wife, who knows my habit, has fallen silent, I examine my whole day and go back over all I have done and said.",
      tr: "Lamba kaldırılıp bu alışkanlığımı bilen karım sustuğunda bütün günümü gözden geçirir, yaptıklarımı ve söylediklerimi yeniden tartarım.",
    },
  },
  52: {
    author: "Marcus Aurelius", source: {"en":"Meditations 2.1","tr":"Kendime Düşünceler 2.1"},
    text: {
      en: "Begin each morning by telling yourself: today I shall meet the meddling, the ungrateful, the arrogant, the deceitful, the envious. None of them can harm me.",
      tr: "Her sabaha kendine şunu söyleyerek başla: Bugün işgüzar, nankör, kibirli, hilekâr ve kıskanç insanlarla karşılaşacağım. Hiçbiri bana zarar veremez.",
    },
  },
  53: {
    author: "Marcus Aurelius", source: {"en":"Meditations 7.27","tr":"Kendime Düşünceler 7.27"},
    text: {
      en: "Think less of what you lack than of what you have: pick out the best of it, and consider how eagerly you would have sought it if it were not yours.",
      tr: "Eksik olanı değil, sahip olduklarını düşün: Elindekilerin en iyilerini seç ve onlar senin olmasaydı onları ne büyük bir hevesle arayacağını düşün.",
    },
  },
  54: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Fragments (Stobaeus)","tr":"Fragmanlar (Stobaios)"},
    text: {
      en: "Wise is the one who does not grieve for the things he has not, but rejoices in those he has.",
      tr: "Bilge, sahip olmadığı şeyler için üzülmeyen, sahip olduklarına sevinendir.",
    },
  },
  55: {
    author: "Musonius Rufus", source: {"en":"Lecture 18A","tr":"Söylev 18A"},
    text: {
      en: "The beginning and foundation of self-control is mastery over food and drink.",
      tr: "Ölçülülüğün başlangıcı ve temeli, yemeye ve içmeye hâkim olmaktır.",
    },
  },
  56: {
    author: "Seneca", source: {"en":"Letters 2","tr":"Ahlak Mektupları 2"},
    text: {
      en: "Each day, acquire something that will help you face poverty, death and other misfortunes.",
      tr: "Her gün yoksulluğa, ölüme ve diğer felaketlere karşı sana yardım edecek bir şey edin.",
    },
  },
  57: {
    author: "Seneca", source: {"en":"Letters 76","tr":"Ahlak Mektupları 76"},
    text: {
      en: "You must go on learning as long as you are ignorant, that is, as long as you live.",
      tr: "Bilmediğin sürece öğrenmeye devam etmelisin; yani yaşadığın sürece.",
    },
  },
  58: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 2.18","tr":"Söylevler 2.18"},
    text: {
      en: "Count the days on which you were not angry: I used to be angry every day, now every other day, then every third, then every fourth.",
      tr: "Öfkelenmediğin günleri say: Eskiden her gün öfkelenirdim, şimdi iki günde bir, sonra üç günde bir, sonra dört günde bir.",
    },
  },
  59: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Discourses 2.18","tr":"Söylevler 2.18"},
    text: {
      en: "If you want to make something a habit, do it; if you do not want it to become a habit, do not do it, but accustom yourself to something else instead.",
      tr: "Bir şeyi alışkanlık hâline getirmek istiyorsan onu yap; alışkanlık olmasını istemiyorsan yapma, onun yerine başka bir şeye alış.",
    },
  },
  60: {
    author: "Marcus Aurelius", source: {"en":"Meditations 5.9","tr":"Kendime Düşünceler 5.9"},
    text: {
      en: "Do not be disgusted or discouraged if you do not always act on right principles; when you are knocked down, come back again, and be glad if most of what you do is worthy of a human being.",
      tr: "Her zaman doğru ilkelere göre davranamadın diye tiksinme, yılma; yere düştüğünde yeniden dön ve yaptıklarının çoğu bir insana yakışıyorsa sevin.",
    },
  },
  61: {
    author: "Seneca", source: {"en":"Letters 15","tr":"Ahlak Mektupları 15"},
    text: {
      en: "There are short and simple exercises that tire the body quickly and save time: running, lifting weights, jumping.",
      tr: "Bedeni çabucak yoran ve zaman kazandıran kısa, basit egzersizler vardır: koşmak, ağırlık kaldırmak, sıçramak.",
    },
  },
  62: {
    author: "Musonius Rufus", source: {"en":"Lecture 6","tr":"Söylev 6"},
    text: {
      en: "We train soul and body together when we accustom ourselves to cold, heat, thirst, hunger, plain food and a hard bed.",
      tr: "Kendimizi soğuğa, sıcağa, susuzluğa, açlığa, sade yemeğe ve sert yatağa alıştırdığımızda ruhu ve bedeni birlikte çalıştırırız.",
    },
  },
  63: {
    author: "Seneca", source: {"en":"Letters 18","tr":"Ahlak Mektupları 18"},
    text: {
      en: "Set aside a few days on which you will be content with the scantiest and cheapest fare, and say to yourself: “Is this what I feared?”",
      tr: "Birkaç gün ayır; o günlerde en az ve en ucuz yiyecekle yetin ve kendine sor: “Korktuğum şey bu muydu?”",
    },
  },
  64: {
    author: "Marcus Aurelius", source: {"en":"Meditations 4.3","tr":"Kendime Düşünceler 4.3"},
    text: {
      en: "Nowhere can you find a quieter or more untroubled retreat than in your own soul.",
      tr: "Kendi ruhundan daha sakin, daha huzurlu bir sığınak hiçbir yerde bulamazsın.",
    },
  },
  65: {
    author: "Marcus Aurelius", source: {"en":"Meditations 4.24","tr":"Kendime Düşünceler 4.24"},
    text: {
      en: "Most of what we say and do is not necessary; cut it out and you will have more time and more calm. Ask yourself at every moment: is this necessary?",
      tr: "Söylediklerimizin ve yaptıklarımızın çoğu gereksizdir; onları at, daha çok vaktin ve huzurun olur. Her an kendine sor: Bu gerekli mi?",
    },
  },
  66: {
    author: "Seneca", source: {"en":"Letters 95","tr":"Ahlak Mektupları 95"},
    text: {
      en: "Do you wonder at the countless diseases? Count the cooks.",
      tr: "Hastalıkların sayısızlığına mı şaşıyorsun? Aşçıları say.",
    },
  },
  67: {
    author: "Seneca", source: {"en":"Letters 23","tr":"Ahlak Mektupları 23"},
    text: {
      en: "Above all, learn how to feel joy.",
      tr: "Her şeyden önce sevinmeyi öğren.",
    },
  },
  68: {
    author: "Seneca", source: {"en":"Letters 106","tr":"Ahlak Mektupları 106"},
    text: {
      en: "We learn not for life but for the classroom.",
      tr: "Hayat için değil, okul için öğreniyoruz.",
    },
  },
  69: {
    author: {"en":"Epictetus","tr":"Epiktetos"}, source: {"en":"Enchiridion 4","tr":"Enkheiridion 4"},
    text: {
      en: "When you are about to start on something, remind yourself what kind of thing it is.",
      tr: "Bir işe girişmeden önce kendine bunun nasıl bir iş olduğunu hatırlat.",
    },
  },
  70: {
    author: "Samuel Johnson", source: {"en":"The Vision of Theodore","tr":"Theodore'un Rüyası"},
    text: {
      en: "The chains of habit are generally too small to be felt till they are too strong to be broken.",
      tr: "Alışkanlığın zincirleri, kırılamayacak kadar güçlenene dek çoğu zaman hissedilemeyecek kadar incedir.",
    },
  },
  71: {
    author: "William James", source: {"en":"The Principles of Psychology, ch. 4","tr":"Psikolojinin İlkeleri, 4. bölüm"},
    text: {
      en: "We are spinning our own fates, good or evil, and never to be undone. Every smallest stroke of virtue or of vice leaves its never so little scar.",
      tr: "Kendi kaderimizi, iyi ya da kötü, bir daha sökülmemek üzere kendimiz örüyoruz. Erdemin ya da kusurun en küçük darbesi bile küçücük de olsa bir iz bırakır.",
    },
  },
  72: {
    author: "William James", source: {"en":"The Principles of Psychology, ch. 4","tr":"Psikolojinin İlkeleri, 4. bölüm"},
    text: {
      en: "Never suffer an exception to occur till the new habit is securely rooted in your life.",
      tr: "Yeni alışkanlık hayatında sağlamca kök salana dek tek bir istisnaya bile izin verme.",
    },
  },
  73: {
    author: "William James", source: {"en":"The Principles of Psychology, ch. 4","tr":"Psikolojinin İlkeleri, 4. bölüm"},
    text: {
      en: "Seize the very first possible opportunity to act on every resolution you make.",
      tr: "Aldığın her kararı uygulamak için ilk fırsatı hemen yakala.",
    },
  },
  74: {
    author: "William James", source: {"en":"The Principles of Psychology, ch. 4","tr":"Psikolojinin İlkeleri, 4. bölüm"},
    text: {
      en: "Keep the faculty of effort alive in you by a little gratuitous exercise every day.",
      tr: "Her gün biraz karşılıksız alıştırmayla çaba gösterme yetini canlı tut.",
    },
  },
  75: {
    author: {"en":"Hesiod","tr":"Hesiodos"}, source: {"en":"Works and Days 361","tr":"İşler ve Günler 361"},
    text: {
      en: "If you add a little to a little, and do this often, soon that little will become great.",
      tr: "Azın üstüne az koyar ve bunu sık sık yaparsan, o az kısa sürede çok olur.",
    },
  },
  76: {
    author: {"en":"Hesiod","tr":"Hesiodos"}, source: {"en":"Works and Days 289","tr":"İşler ve Günler 289"},
    text: {
      en: "Before excellence the gods have set sweat. Long and steep is the road to it, and rough at first; but when you reach the top, it is easy.",
      tr: "Tanrılar erdemin önüne teri koymuştur. Ona giden yol uzun ve diktir, başta da çetindir; ama zirveye varınca kolaylaşır.",
    },
  },
  77: {
    author: {"en":"Ovid","tr":"Ovidius"}, source: {"en":"Letters from the Black Sea 4.10","tr":"Pontus'tan Mektuplar 4.10"},
    text: {
      en: "Dripping water hollows out stone.",
      tr: "Damlayan su taşı oyar.",
    },
  },
  78: {
    author: {"en":"Ovid","tr":"Ovidius"}, source: {"en":"The Cure for Love 91","tr":"Aşkın İlaçları 91"},
    text: {
      en: "Resist the beginnings: the medicine comes too late when the illness has grown strong through long delay.",
      tr: "Başlangıca diren: Hastalık uzun gecikmelerle güçlendiğinde ilaç çok geç gelir.",
    },
  },
  79: {
    author: {"en":"Ovid","tr":"Ovidius"}, source: {"en":"The Art of Love 2.345","tr":"Aşk Sanatı 2.345"},
    text: {
      en: "Nothing is stronger than habit.",
      tr: "Alışkanlıktan güçlü hiçbir şey yoktur.",
    },
  },
  80: {
    author: {"en":"Pliny the Elder","tr":"Yaşlı Plinius"}, source: {"en":"Natural History 35.84","tr":"Doğa Tarihi 35.84"},
    text: {
      en: "Apelles had an unbroken habit: no day was ever so busy that he did not practise his art by drawing at least one line.",
      tr: "Apelles'in hiç bozmadığı bir alışkanlığı vardı: Hiçbir gün, sanatını en az bir çizgi çizerek çalışamayacağı kadar yoğun geçmezdi.",
    },
  },
  81: {
    author: "Blaise Pascal", source: {"en":"Pensées 139","tr":"Düşünceler 139"},
    text: {
      en: "All of our unhappiness comes from one thing: not knowing how to stay quietly in a room.",
      tr: "İnsanın bütün mutsuzluğu tek bir şeyden gelir: Bir odada sessizce oturmayı bilmemek.",
    },
  },
  82: {
    author: "Voltaire", source: {"en":"La Bégueule","tr":"La Bégueule"},
    text: {
      en: "The best is the enemy of the good.",
      tr: "En iyi, iyinin düşmanıdır.",
    },
  },
  83: {
    author: "Henry David Thoreau", source: {"en":"Walden, ch. 2","tr":"Walden, 2. bölüm"},
    text: {
      en: "A man is rich in proportion to the number of things which he can afford to let alone.",
      tr: "İnsan, vazgeçmeyi göze alabildiği şeylerin sayısı oranında zengindir.",
    },
  },
  84: {
    author: "Henry David Thoreau", source: {"en":"Walden, Conclusion","tr":"Walden, Sonuç"},
    text: {
      en: "If one advances confidently in the direction of his dreams, and endeavours to live the life which he has imagined, he will meet with a success unexpected in common hours.",
      tr: "İnsan hayallerinin yönünde kendinden emin ilerler ve hayal ettiği hayatı yaşamaya çalışırsa, sıradan saatlerde hiç beklemediği bir başarıyla karşılaşır.",
    },
  },
  85: {
    author: "Henry David Thoreau", source: {"en":"Walden, ch. 1","tr":"Walden, 1. bölüm"},
    text: {
      en: "The mass of men lead lives of quiet desperation.",
      tr: "İnsanların çoğu sessiz bir umutsuzluk içinde yaşar.",
    },
  },
  86: {
    author: "Henry David Thoreau", source: {"en":"Walking","tr":"Yürümek"},
    text: {
      en: "I think that I cannot preserve my health and spirits unless I spend four hours a day at least sauntering through the woods and over the hills and fields.",
      tr: "Günde en az dört saat ormanlarda, tepelerde ve tarlalarda dolaşmadan sağlığımı ve neşemi koruyabileceğimi sanmıyorum.",
    },
  },
  87: {
    author: "Henry David Thoreau", source: {"en":"Journal, 5 August 1851","tr":"Günlük, 5 Ağustos 1851"},
    text: {
      en: "The question is not what you look at, but what you see.",
      tr: "Mesele neye baktığın değil, ne gördüğündür.",
    },
  },
  88: {
    author: "Friedrich Nietzsche", source: {"en":"Twilight of the Idols, Maxims 34","tr":"Putların Alacakaranlığı, Özdeyişler 34"},
    text: {
      en: "Only thoughts reached by walking have value.",
      tr: "Yalnızca yürüyerek varılan düşüncelerin değeri vardır.",
    },
  },
  89: {
    author: "Friedrich Nietzsche", source: {"en":"Twilight of the Idols, Maxims 8","tr":"Putların Alacakaranlığı, Özdeyişler 8"},
    text: {
      en: "What does not kill me makes me stronger.",
      tr: "Beni öldürmeyen şey güçlendirir.",
    },
  },
  90: {
    author: "Friedrich Nietzsche", source: {"en":"Beyond Good and Evil 188","tr":"İyinin ve Kötünün Ötesinde 188"},
    text: {
      en: "The essential thing is that there should be a long obedience in the same direction.",
      tr: "Asıl önemli olan, aynı yönde uzun bir itaattir.",
    },
  },
  91: {
    author: "Søren Kierkegaard", source: {"en":"Letter to Henriette Lund, 1847","tr":"Henriette Lund'a mektup, 1847"},
    text: {
      en: "Above all, do not lose your desire to walk: every day I walk myself into a state of well-being and walk away from every illness.",
      tr: "Her şeyden önce yürüme isteğini kaybetme: Her gün yürüyerek kendimi iyi hissetmeye ulaşır, her hastalıktan yürüyerek uzaklaşırım.",
    },
  },
  92: {
    author: "Johann Wolfgang von Goethe", source: {"en":"Maxims and Reflections 91","tr":"Özdeyişler ve Düşünceler 91"},
    text: {
      en: "Those who know no foreign language know nothing of their own.",
      tr: "Yabancı dil bilmeyen, kendi dilini de bilmez.",
    },
  },
  93: {
    author: "Johann Wolfgang von Goethe", source: {"en":"Wilhelm Meister's Apprenticeship 5.1","tr":"Wilhelm Meister'in Çıraklık Yılları 5.1"},
    text: {
      en: "One ought, every day at least, to hear a little song, read a good poem, see a fine picture, and, if possible, speak a few reasonable words.",
      tr: "İnsan her gün hiç değilse küçük bir şarkı dinlemeli, iyi bir şiir okumalı, güzel bir resim görmeli ve mümkünse birkaç akıllıca söz söylemeli.",
    },
  },
  94: {
    author: {"en":"Socrates","tr":"Sokrates"}, source: {"en":"Xenophon, Memorabilia 3.12","tr":"Ksenophon, Sokrates'ten Anılar 3.12"},
    text: {
      en: "It is a disgrace to grow old through neglect before seeing what beauty and strength your body is capable of.",
      tr: "Bedeninin ne kadar güzel ve güçlü olabileceğini görmeden ihmal yüzünden yaşlanmak utançtır.",
    },
  },
  95: {
    author: "Katsushika Hokusai", source: {"en":"One Hundred Views of Mount Fuji, postscript","tr":"Fuji Dağı'nın Yüz Görünümü, sonsöz"},
    text: {
      en: "At seventy-three I began to grasp the true form of birds and beasts, insects and fish. At ninety I shall have penetrated the meaning of things; at a hundred and ten, every dot and every line will be alive.",
      tr: "Yetmiş üç yaşında kuşların, hayvanların, böceklerin ve balıkların gerçek biçimini kavramaya başladım. Doksanımda şeylerin anlamına ereceğim; yüz on yaşımda her nokta, her çizgi canlı olacak.",
    },
  },
  96: {
    author: "Leonardo da Vinci", source: {"en":"Codex Atlanticus","tr":"Codex Atlanticus"},
    text: {
      en: "Iron rusts from disuse; still water loses its purity and freezes in the cold; even so does inaction sap the vigour of the mind.",
      tr: "Kullanılmayan demir paslanır; durgun su bozulur, soğukta donar; hareketsizlik de zihnin gücünü böyle tüketir.",
    },
  },
  97: {
    author: "Michel de Montaigne", source: {"en":"Essays 1.20","tr":"Denemeler 1.20"},
    text: {
      en: "To philosophise is to learn how to die.",
      tr: "Felsefe yapmak ölmeyi öğrenmektir.",
    },
  },
  98: {
    author: "Michel de Montaigne", source: {"en":"Essays 3.13","tr":"Denemeler 3.13"},
    text: {
      en: "When I dance, I dance; when I sleep, I sleep.",
      tr: "Dans ederken dans ederim, uyurken uyurum.",
    },
  },
  99: {
    author: "Benjamin Franklin", source: {"en":"Poor Richard's Almanack, 1735","tr":"Zavallı Richard'ın Almanağı, 1735"},
    text: {
      en: "Early to bed and early to rise makes a man healthy, wealthy and wise.",
      tr: "Erken yatıp erken kalkan sağlıklı, varlıklı ve bilge olur.",
    },
  },
  100: {
    author: "Benjamin Franklin", source: {"en":"The Way to Wealth","tr":"Zenginliğe Giden Yol"},
    text: {
      en: "Beware of little expenses; a small leak will sink a great ship.",
      tr: "Küçük harcamalara dikkat et; küçük bir delik büyük bir gemiyi batırır.",
    },
  },
  101: {
    author: "Benjamin Franklin", source: {"en":"Autobiography","tr":"Otobiyografi"},
    text: {
      en: "I made a little book, in which I allotted a page for each of the virtues, and marked with a little black spot every fault I found I had committed against that virtue upon that day.",
      tr: "Her erdeme bir sayfa ayırdığım küçük bir defter yaptım; o gün o erdeme karşı işlediğimi fark ettiğim her kusuru küçük siyah bir noktayla işaretledim.",
    },
  },
  102: {
    author: "Benjamin Franklin", source: {"en":"Poor Richard's Almanack, 1733","tr":"Zavallı Richard'ın Almanağı, 1733"},
    text: {
      en: "Eat to live, and not live to eat.",
      tr: "Yaşamak için ye, yemek için yaşama.",
    },
  },
  103: {
    author: {"en":"Aristotle","tr":"Aristoteles"}, source: {"en":"Nicomachean Ethics 2.1","tr":"Nikomakhos'a Etik 2.1"},
    text: {
      en: "We become just by doing just acts, temperate by doing temperate acts, brave by doing brave acts.",
      tr: "Adil işler yaparak adil, ölçülü işler yaparak ölçülü, cesur işler yaparak cesur oluruz.",
    },
  },
  104: {
    author: {"en":"Aristotle","tr":"Aristoteles"}, source: {"en":"Nicomachean Ethics 1.7","tr":"Nikomakhos'a Etik 1.7"},
    text: {
      en: "One swallow does not make a spring, nor does one fine day.",
      tr: "Bir kırlangıçla bahar gelmez, bir güzel günle de.",
    },
  },
  105: {
    author: {"en":"Aristotle","tr":"Aristoteles"}, source: {"en":"Nicomachean Ethics 2.1","tr":"Nikomakhos'a Etik 2.1"},
    text: {
      en: "We learn by doing: people become builders by building and lyre players by playing the lyre.",
      tr: "Yaparak öğreniriz: İnsan ev yaparak usta, lir çalarak lir çalgıcısı olur.",
    },
  },
  106: {
    author: {"en":"Confucius","tr":"Konfüçyüs"}, source: {"en":"Analects 1.1","tr":"Konuşmalar 1.1"},
    text: {
      en: "To learn, and at due times to practise what one has learned: is that not a pleasure?",
      tr: "Öğrenmek ve öğrendiğini zamanı geldikçe uygulamak: Bu bir zevk değil mi?",
    },
  },
  107: {
    author: {"en":"Horace","tr":"Horatius"}, source: {"en":"Epistles 1.2","tr":"Mektuplar 1.2"},
    text: {
      en: "Whoever has begun is half done. Dare to be wise: begin!",
      tr: "Başlayan, işin yarısını bitirmiştir. Bilge olmaya cesaret et: Başla!",
    },
  },
  108: {
    author: {"en":"Horace","tr":"Horatius"}, source: {"en":"Odes 1.11","tr":"Kasideler 1.11"},
    text: {
      en: "Seize the day, trusting as little as possible in tomorrow.",
      tr: "Günü yakala, yarına olabildiğince az güven.",
    },
  },
  109: {
    author: {"en":"Virgil","tr":"Vergilius"}, source: {"en":"Georgics 1.145","tr":"Georgika 1.145"},
    text: {
      en: "Relentless work conquered everything.",
      tr: "Durmak bilmeyen emek her şeyin üstesinden geldi.",
    },
  },
  110: {
    author: "Cicero", source: {"en":"Tusculan Disputations 2.40","tr":"Tusculum Sohbetleri 2.40"},
    text: {
      en: "Great is the force of habit.",
      tr: "Alışkanlığın gücü büyüktür.",
    },
  },
  111: {
    author: {"en":"Fyodor Dostoevsky","tr":"Fyodor Dostoyevski"}, source: {"en":"The House of the Dead 1.1","tr":"Ölüler Evinden Anılar 1.1"},
    text: {
      en: "Man is a creature that can get used to anything, and I think that is the best definition of him.",
      tr: "İnsan her şeye alışabilen bir varlıktır; bence onun en iyi tanımı da budur.",
    },
  },
  112: {
    author: {"en":"Epicurus","tr":"Epikuros"}, source: {"en":"Vatican Sayings 35","tr":"Vatikan Sözleri 35"},
    text: {
      en: "Do not spoil what you have by desiring what you have not; remember that what you now have was once among the things you only hoped for.",
      tr: "Sahip olmadıklarını arzulayarak elindekileri bozma; şimdi sahip olduklarının bir zamanlar yalnızca umduğun şeyler arasında olduğunu hatırla.",
    },
  },
  113: {
    author: {"en":"Epicurus","tr":"Epikuros"}, source: {"en":"Letter to Menoeceus 130","tr":"Menoikeus'a Mektup 130"},
    text: {
      en: "Plain fare gives as much pleasure as a costly table, once the pain of want has been removed.",
      tr: "Yoksunluğun acısı bir kez giderilince sade bir yemek, pahalı bir sofra kadar haz verir.",
    },
  },
  114: {
    author: {"en":"Epicurus","tr":"Epikuros"}, source: {"en":"Vatican Sayings 68","tr":"Vatikan Sözleri 68"},
    text: {
      en: "Nothing is enough for the one to whom enough is too little.",
      tr: "Yeteri az bulana hiçbir şey yetmez.",
    },
  },
  115: {
    author: {"en":"Socrates","tr":"Sokrates"}, source: {"en":"Plato, Apology 38a","tr":"Platon, Sokrates'in Savunması 38a"},
    text: {
      en: "The unexamined life is not worth living.",
      tr: "Sorgulanmamış bir hayat yaşanmaya değmez.",
    },
  },
  116: {
    author: {"en":"The Pythagoreans","tr":"Pisagorcular"}, source: {"en":"Golden Verses 40–44","tr":"Altın Dizeler 40–44"},
    text: {
      en: "Do not let sleep close your tired eyes before you have gone over each of the day's deeds: where did I go wrong? What did I do? What did I leave undone?",
      tr: "Günün her işini gözden geçirmeden uykunun yorgun gözlerini kapamasına izin verme: Nerede hata yaptım? Ne yaptım? Neyi yapmadan bıraktım?",
    },
  },
  117: {
    author: "Ralph Waldo Emerson", source: {"en":"Society and Solitude, “Works and Days”","tr":"Toplum ve Yalnızlık, “İşler ve Günler”"},
    text: {
      en: "Write it on your heart that every day is the best day in the year.",
      tr: "Kalbine yaz: Her gün, yılın en güzel günüdür.",
    },
  },
  118: {
    author: "Ralph Waldo Emerson", source: {"en":"Essays, “Compensation”","tr":"Denemeler, “Telafi”"},
    text: {
      en: "Do the thing, and you shall have the power.",
      tr: "İşi yap; güç sana gelir.",
    },
  },
  119: {
    author: "Rainer Maria Rilke", source: {"en":"Letters to a Young Poet 1","tr":"Genç Bir Şaire Mektuplar 1"},
    text: {
      en: "Go into yourself. Ask yourself in the stillest hour of your night: must I write?",
      tr: "Kendi içine dön. Gecenin en sessiz saatinde kendine sor: Yazmak zorunda mıyım?",
    },
  },
  120: {
    author: "Anthony Trollope", source: {"en":"An Autobiography, ch. 15","tr":"Otobiyografi, 15. bölüm"},
    text: {
      en: "A small daily task, if it be really daily, will beat the labours of a spasmodic Hercules.",
      tr: "Küçük bir günlük iş, gerçekten her gün yapılırsa, ara ara çalışan bir Herkül'ün emeğini yener.",
    },
  },
  121: {
    author: "Anthony Trollope", source: {"en":"An Autobiography, ch. 15","tr":"Otobiyografi, 15. bölüm"},
    text: {
      en: "It had become my custom to write with my watch before me, and to require from myself 250 words every quarter of an hour.",
      tr: "Saatimi önüme koyarak yazmayı ve her çeyrek saatte kendimden 250 kelime istemeyi âdet edinmiştim.",
    },
  },
  122: {
    author: "Jean Anthelme Brillat-Savarin", source: {"en":"The Physiology of Taste, aphorism 4","tr":"Lezzetin Fizyolojisi, aforizma 4"},
    text: {
      en: "Tell me what you eat, and I will tell you what you are.",
      tr: "Bana ne yediğini söyle, sana ne olduğunu söyleyeyim.",
    },
  },
  123: {
    author: "Jean Anthelme Brillat-Savarin", source: {"en":"The Physiology of Taste, aphorism 9","tr":"Lezzetin Fizyolojisi, aforizma 9"},
    text: {
      en: "The discovery of a new dish does more for human happiness than the discovery of a new star.",
      tr: "Yeni bir yemeğin keşfi insanın mutluluğuna yeni bir yıldızın keşfinden daha çok katkı yapar.",
    },
  },
  124: {
    author: {"en":"James I of England","tr":"İngiltere Kralı I. James"}, source: {"en":"A Counterblaste to Tobacco","tr":"Tütüne Karşı Bir Darbe"},
    text: {
      en: "A custom loathsome to the eye, hateful to the nose, harmful to the brain, dangerous to the lungs.",
      tr: "Göze iğrenç, buruna nefret verici, beyne zararlı, ciğerlere tehlikeli bir âdet.",
    },
  },
  125: {
    author: "Mark Twain", source: {"en":"Taming the Bicycle","tr":"Bisikleti Evcilleştirmek"},
    text: {
      en: "Get a bicycle. You will not regret it, if you live.",
      tr: "Bir bisiklet al. Yaşarsan pişman olmazsın.",
    },
  },
  126: {
    author: "René Descartes", source: {"en":"Discourse on the Method 1","tr":"Yöntem Üzerine Konuşma 1"},
    text: {
      en: "The reading of all good books is like a conversation with the finest people of past centuries.",
      tr: "Bütün iyi kitapları okumak, geçmiş yüzyılların en seçkin insanlarıyla sohbet etmek gibidir.",
    },
  },
  127: {
    author: {"en":"Plato","tr":"Platon"}, source: {"en":"Laws 689d","tr":"Yasalar 689d"},
    text: {
      en: "As the saying goes, they know neither how to read nor how to swim.",
      tr: "Deyişte dendiği gibi: Ne okumayı bilirler ne yüzmeyi.",
    },
  },
  128: {
    author: "Patañjali", source: {"en":"Yoga Sutras 2.46","tr":"Yoga Sutraları 2.46"},
    text: {
      en: "Posture should be steady and easy.",
      tr: "Duruş sağlam ve rahat olmalı.",
    },
  },
};

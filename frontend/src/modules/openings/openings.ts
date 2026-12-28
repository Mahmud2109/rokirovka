export interface OpeningMove {
  uci: string;
  san: string;
  note: string;
}

export interface OpeningDefinition {
  slug: string;
  eco: string;
  title: string;
  subtitle: string;
  side: "white" | "black";
  level: "Boshlang‘ich" | "O‘rta" | "Yuqori";
  idea: string;
  goals: string[];
  moves: OpeningMove[];
}

export const OPENINGS: OpeningDefinition[] = [
  {
    slug: "italiya-partiyasi",
    eco: "C50",
    title: "Italiya partiyasi",
    subtitle: "Klassik markaz va tez rivojlanish",
    side: "white",
    level: "Boshlang‘ich",
    idea: "Eng qadimiy va tushunarli debyutlardan biri. Oq fil f7 zaif katagiga qaratiladi, shoh esa tezroq rokirovka bilan himoyalanadi.",
    goals: [
      "Markazni e4 piyodasi va ot bilan nazorat qilish",
      "f7 katagiga bosim o‘tkazish",
      "Qisqa rokirovka (O-O) bilan shohni xavfsiz joyga olish",
    ],
    moves: [
      { uci: "e2e4", san: "e4", note: "Markazni ochamiz va farzin hamda filga yo‘l beramiz." },
      { uci: "e7e5", san: "e5", note: "Qora javoban markazda joy egallaydi." },
      { uci: "g1f3", san: "Nf3", note: "Ot e5 piyodasiga hujum qiladi va rivojlanadi." },
      { uci: "b8c6", san: "Nc6", note: "Qora ot e5 piyodasini himoya qiladi." },
      { uci: "f1c4", san: "Bc4", note: "Italiya yurishi! Fil f7 eng zaif katakka qaraydi." },
      { uci: "f8c5", san: "Bc5", note: "Qora ham faol fil bilan f2 ni nishonga oladi." },
      { uci: "c2c3", san: "c3", note: "Keyingi yurishda d4 bilan markazni kuchaytirishga tayyorgarlik." },
      { uci: "g8f6", san: "Nf6", note: "Qora e4 piyodasiga bosim beradi." },
      { uci: "d2d3", san: "d3", note: "e4 ni mustahkamlaymiz va qora fil yo‘lini cheklaymiz." },
    ],
  },
  {
    slug: "sitsiliya-himoyasi",
    eco: "B20",
    title: "Sitsiliya himoyasi",
    subtitle: "G‘alaba uchun eng jangovar javob",
    side: "black",
    level: "O‘rta",
    idea: "Qora simmetriyadan qochib, d4 markaziy katagini c-piyodasi bilan nazorat qiladi. Natijada boy taktik va qarshi hujumli o‘yin boshlanadi.",
    goals: [
      "Asimmetrik markaziy tuzilma yaratish",
      "c-chizig‘ini farzin qanoti hujumi uchun ochish",
      "d4 katagini nazorat qilib qarshi hujum boshlash",
    ],
    moves: [
      { uci: "e2e4", san: "e4", note: "Oq eng mashhur birinchi yurish bilan boshlaydi." },
      { uci: "c7c5", san: "c5", note: "Sitsiliya himoyasi! Qora d4 katagini to‘sadi." },
      { uci: "g1f3", san: "Nf3", note: "Oq ot d4 hujumini tayyorlaydi." },
      { uci: "d7d6", san: "d6", note: "e5 va c7 kataklarini nazorat qilib, filga yo‘l ochamiz." },
      { uci: "d2d4", san: "d4", note: "Oq markazni yorishga urinadi." },
      { uci: "c5d4", san: "cxd4", note: "Markaziy piyodani yon piyodaga almashtiramiz — foyda!" },
      { uci: "f3d4", san: "Nxd4", note: "Oq ot markazga chiqadi." },
      { uci: "g8f6", san: "Nf6", note: "e4 piyodasiga hujum bilan temp yutamiz." },
      { uci: "b1c3", san: "Nc3", note: "Oq e4 ni himoya qiladi — jangovar pozitsiya tayyor." },
    ],
  },
  {
    slug: "london-tizimi",
    eco: "D02",
    title: "London tizimi",
    subtitle: "Ishonchli, mustahkam va universal",
    side: "white",
    level: "Boshlang‘ich",
    idea: "Har qanday raqib javobiga qarshi ishlaydigan mustahkam sxema. Fil e3-c1 zanjiridan tashqariga chiqib, mustahkam piyodalar piramidasi quriladi.",
    goals: [
      "Qora qatlamli mustahkam piramida (d4-e3-c3) qurish",
      "Filni e3 ga qamamasdan f4 ga olib chiqish",
      "Otlar va shoh xavfsizligini tinch rivojlantirish",
    ],
    moves: [
      { uci: "d2d4", san: "d4", note: "Markazni d-piyodasi bilan egallaymiz." },
      { uci: "d7d5", san: "d5", note: "Qora markazda tenglik izlaydi." },
      { uci: "c1f4", san: "Bf4", note: "London tizimi yurishi! Fil c1 dan faol chiqadi." },
      { uci: "g8f6", san: "Nf6", note: "Qora e4 katagini nazorat qiladi." },
      { uci: "e2e3", san: "e3", note: "d4 piyodasi uchun mustahkam poydevor." },
      { uci: "c7c5", san: "c5", note: "Qora d4 ga bosim o‘tkazadi." },
      { uci: "c2c3", san: "c3", note: "Piramidani yopamiz: d4 endi juda mustahkam." },
      { uci: "b8c6", san: "Nc6", note: "Qora ot rivojlanadi." },
      { uci: "b1d2", san: "Nd2", note: "Ot e4 va f3 yo‘llarini qo‘llab-quvvatlaydi." },
    ],
  },
  {
    slug: "ispaniya-partiyasi",
    eco: "C60",
    title: "Ispaniya partiyasi",
    subtitle: "Grossmeysterlarning sevimli klassikasi",
    side: "white",
    level: "Yuqori",
    idea: "Ruy Lopez nomi bilan mashhur. Oq fil c6 otga bosim o‘tkazib, bilvosita e5 markaziy piyodasini nishonga oladi va uzoq muddatli ustunlik izlaydi.",
    goals: [
      "e5 himoyachisi bo‘lgan c6 otga bosim o‘tkazish",
      "Rokirowka bilan tez shoh xavfsizligi",
      "c3 va d4 bilan kuchli markaz barpo etish",
    ],
    moves: [
      { uci: "e2e4", san: "e4", note: "Klassik markaziy boshlanish." },
      { uci: "e7e5", san: "e5", note: "Qora simmetrik javob beradi." },
      { uci: "g1f3", san: "Nf3", note: "e5 piyodasiga hujum." },
      { uci: "b8c6", san: "Nc6", note: "e5 ni himoya qilish." },
      { uci: "f1b5", san: "Bb5", note: "Ispaniya partiyasi! Fil c6 otga bosim beradi." },
      { uci: "a7a6", san: "a6", note: "Morfiy himoyasi: filning rejasini so‘raydi." },
      { uci: "b5a4", san: "Ba4", note: "Bosimni saqlab qolgan holda chekinamiz." },
      { uci: "g8f6", san: "Nf6", note: "Qora e4 piyodasiga hujum qiladi." },
      { uci: "e1g1", san: "O-O", note: "Shohni tez xavfsiz joyga olamiz, ruh e1 ga tayyor!" },
    ],
  },
  {
    slug: "fransuz-himoyasi",
    eco: "C00",
    title: "Fransuz himoyasi",
    subtitle: "Mustahkam qal’a va d4 ga bosim",
    side: "black",
    level: "O‘rta",
    idea: "Qora e6 bilan d5 yurishini tayyorlaydi. Natijada yopiq va strategik boy pozitsiya yuzaga keladi, qora oqning markaziga c5 bilan hujum qiladi.",
    goals: [
      "d5 yurishi bilan markazda to‘g‘ridan-to‘g‘ri kurash",
      "d4 piyodasiga c5 va Nc6 bilan bosim",
      "Yopiq pozitsiyada sabrli strategik o‘yin",
    ],
    moves: [
      { uci: "e2e4", san: "e4", note: "Oq markazni ochadi." },
      { uci: "e7e6", san: "e6", note: "Fransuz himoyasi: d5 yurishini tayyorlaymiz." },
      { uci: "d2d4", san: "d4", note: "Oq ikkita markaziy piyodani egallaydi." },
      { uci: "d7d5", san: "d5", note: "e4 piyodasiga darhol zarba beramiz!" },
      { uci: "b1c3", san: "Nc3", note: "Oq e4 ni himoya qiladi." },
      { uci: "g8f6", san: "Nf6", note: "e4 ga yana bosim va rivojlanish." },
      { uci: "e4e5", san: "e5", note: "Oq bo‘shliqni kengaytiradi." },
      { uci: "f6d7", san: "Nfd7", note: "Ot chekinib, c5 bilan markazni buzishga tayyorlanadi." },
    ],
  },
  {
    slug: "farzin-gambiti",
    eco: "D06",
    title: "Farzin gambiti",
    subtitle: "Pozitsion ustunlik va markaz nazorati",
    side: "white",
    level: "O‘rta",
    idea: "Oq c4 piyodasini taklif qilib, qora d5 markaziy piyodasini chetga tortishga harakat qiladi. Strategik va chuqur o‘yin uchun eng mashhur d4 debyuti.",
    goals: [
      "d5 markaziy tayanchini yo‘qotish",
      "Markazda erkin figuralar rivojlanishi",
      "b-c piyoda ustunligi va kuchli markaz",
    ],
    moves: [
      { uci: "d2d4", san: "d4", note: "Klassik pozitsion boshlanish." },
      { uci: "d7d5", san: "d5", note: "Qora markazni tenglashtiradi." },
      { uci: "c2c4", san: "c4", note: "Farzin gambiti! Qora d5 ni chalg‘itamiz." },
      { uci: "e7e6", san: "e6", note: "Rad etilgan farzin gambiti: mustahkam himoya." },
      { uci: "b1c3", san: "Nc3", note: "d5 va e4 kataklariga bosim." },
      { uci: "g8f6", san: "Nf6", note: "Qora d5 ni qo‘shimcha himoya qiladi." },
      { uci: "c1g5", san: "Bg5", note: "f6 otni farzinga bog‘lab qo‘yamiz!" },
    ],
  },
];

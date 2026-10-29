"""Original special-move diagrams and reading, checked against FIDE article 3."""

from .study_data import FIDE_RULES, chapter, example, question

CASTLING = example(
    "Bir yurishda shoh va rux",
    "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1",
    "O-O O-O-O",
    "Oq qisqa rokirovkada shohni g1 ga, h1 ruxni f1 ga olib keladi. Qora uzun rokirovkada shohni c8 ga, a8 ruxni d8 ga qo‘yadi. Har tomon uchun bu bittadan yurish.",
)
CASTLING_BLOCKED = example(
    "Bo‘sh katak har doim xavfsiz emas",
    "4k3/8/8/8/2b5/8/8/4K2R w K - 0 1",
    "",
    "c4 fili d3–e2–f1 diagonalini nazorat qiladi. Oq hozir shax ostida emas, f1 va g1 bo‘sh, ammo shoh f1 dan o‘ta olmaydi. Shu sababli qisqa rokirovka qonuniy emas. Diagonalni tahlil doskasida kuzating.",
)
EN_PASSANT = example(
    "Piyoda d5 da, olish esa d6 ga",
    "4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1",
    "d5 exd6",
    "Avval qora piyoda d7 dan d5 ga ikki katak yuradi. Oq e5 piyodasi darhol d6 ga o‘tib, d5 dagi piyodani oladi. Doskada d5 bo‘sh qolganiga e’tibor bering. Bu misolda birinchi bo‘lib qora yuradi.",
)
EN_PASSANT_PIN = example(
    "Yo‘lakay olish shohni ochib yuborsa",
    "k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 2",
    "",
    "Qora hozirgina ...d5 yurgan. Shunga qaramay exd6 mumkin emas: e5 piyodasi ketishi bilan e8 rux e1 shohga shax beradi. Oddiy olish kabi yo‘lakay olishdan keyin ham o‘z shohingiz xavfsiz qolishi shart.",
)
PROMOTION_QUEEN = example(
    "Farzin tanlansa — pat",
    "8/k1P5/2K5/8/8/8/8/8 w - - 0 1",
    "c8=Q",
    "c8 farzin a7 shohga shax bermaydi. U a8, b8 va a6 ni, c6 shoh esa b7 va b6 ni yopadi. Qoraning boshqa donasi ham yo‘q: navbat qora tomonda va qonuniy yurish qolmagan. Natija — pat.",
)
PROMOTION_ROOK = example(
    "Rux tanlansa — o‘yin davom etadi",
    PROMOTION_QUEEN["fen"],
    "c8=R Ka6",
    "Xuddi shu boshlang‘ich vaziyatda c8 rux a6 katagini nazorat qilmaydi. Qora shoh a6 ga yura oladi. Farzin kuchliroq bo‘lsa ham, aynan shu vaziyatda uni tanlash patga olib keladi; rux bilan esa o‘yin davom etadi.",
)

SPECIAL_MOVES_GUIDE = {
    "slug": "maxsus-yurishlar",
    "title": "Rokirovka, yo‘lakay olish va aylanish",
    "summary": "Rokirovkadagi xavfsiz yo‘l, en passant va patdan saqlaydigan dona tanlovi. Oltita doskali misol bilan.",
    "category": "Qoidalar",
    "icon": "Castle",
    "color": "#d5dfba",
    "minutes": 10,
    "sections": [
        chapter(
            "Rokirovka: shoh ikki katak yuradi",
            "Rokirovkada shoh rux tomonga ikki katak yuradi, o‘sha rux shoh bosib o‘tgan katakka keladi. Shoh va tanlangan rux oldin yurmagan, ularning orasi bo‘sh bo‘lishi kerak. Shoh yoki rux avval yurib, o‘z joyiga qaytsa ham yo‘qotilgan huquq tiklanmaydi.\n\nMisolni bittadan yurish bilan oching. Avval oq shoh va ruxning manzilini ayting, keyin qora tomon uchun xuddi shu ikki manzilni toping. O-O bilan O-O-O yozuvini donalarning yakuniy kataklari bilan bog‘lang.",
            examples=[CASTLING],
            source=FIDE_RULES,
        ),
        chapter(
            "Shohning yo‘lini tekshiring",
            "Shoh turgan, kesib o‘tadigan va boradigan kataklar raqib hujumidan xoli bo‘lishi kerak. Ruxning o‘zi hujum ostida turishi rokirovkani taqiqlamaydi. Uzun rokirovkada b1 bo‘sh bo‘lishi kerak, ammo b1 hujum ostida ekani alohida to‘siq emas: oq shoh e1–d1–c1 yo‘lidan boradi.\n\nQuyidagi vaziyatda fil diagonalini oxirigacha kuzating. Shoh hozir shax ostida emasligi bilan rokirovka yo‘lining xavfsizligini farqlang. Keyin tahlil doskasida filni boshqa diagonalga ko‘chirib, rux va shohni joyida qoldirgan holda yurish huquqini yana tekshiring.",
            examples=[CASTLING_BLOCKED],
            source=FIDE_RULES,
        ),
        chapter(
            "Yo‘lakay olish: faqat darhol javobda",
            "Raqib piyodasi boshlang‘ich katagidan ikki katak yurib, piyodangiz yoniga kelsa, uni xuddi bir katak yurgandek olish mumkin. Bu imkoniyat faqat darhol keyingi yurishda amal qiladi. Boshqa yurish tanlansa, keyin shu o‘tishni qayta talab qilib bo‘lmaydi.\n\nDoskada avval ...d5 ni, keyin exd6 ni bosing. Oq piyoda qaysi katakka bordi va qora piyoda qaysi katakdan olindi? Ular turli kataklar ekanini ko‘rsating. «Bo‘sh katakka qanday qilib olish mumkin?» degan savolga aynan shu farq javob beradi.",
            examples=[EN_PASSANT],
            source=FIDE_RULES,
        ),
        chapter(
            "Maxsus yurish ham shohni ochib qo‘ymaydi",
            "Yo‘lakay olish shartlari bajarilgani yurishning qonuniyligini hali hal qilmaydi. O‘z shohini shax ostida qoldiradigan yoki ochib yuboradigan yurish mumkin emas. Piyoda bir ustundan boshqa ustunga o‘tganida orqasidagi uzun chiziqqa qayta qarang.\n\nBu diagrammada e5 piyodasi rux bilan shoh orasida turibdi. Uni xayolan d6 ga suring va e ustunida nima o‘zgarganini ayting. Olgan materialni sanashdan oldin shohga ochilgan yo‘lni topish odatini mashq qiling.",
            examples=[EN_PASSANT_PIN],
            source=FIDE_RULES,
        ),
        chapter(
            "Aylanish: har safar farzin shart emas",
            "Oxirgi qatorga yetgan piyoda shu yurishning o‘zida o‘z rangidagi farzin, rux, fil yoki otga almashtiriladi. Tanlov oldin qaysi donalar olinganiga bog‘liq emas. Yangi dona darhol ta’sir qila boshlaydi.\n\nIkki doskaning boshlanishi bir xil. Birinchi misolda farzin paydo bo‘lgach qora shohning barcha qo‘shni kataklarini sanang va shax bor-yo‘qligini tekshiring. Ikkinchisida rux tanlab, qaysi katak ochiq qolganini solishtiring. Dona tanlovini faqat uning odatiy qiymati bilan hal qilmang.",
            examples=[PROMOTION_QUEEN, PROMOTION_ROOK],
            source=FIDE_RULES,
        ),
        chapter(
            "O‘zingizni tekshiring",
            "Bitta misolni yopib, uning asosiy shartini o‘z so‘zingiz bilan ayting. Rokirovkada shoh yo‘lini, yo‘lakay olishda oxirgi yurish va ochilgan chiziqni, aylanishda esa yangi donadan keyingi natijani ko‘rsating.\n\nKeyin pozitsiyani tahlilda ochib faqat bitta shartni o‘zgartiring: hujumchi filning joyi, piyodaning so‘nggi yurishi yoki tanlangan dona. Javob ham o‘zgardimi? Shartning ta’sirini doskada ko‘rish uni shunchaki yodlashdan ko‘ra aniqroq tekshiradi.",
            check=question(
                "Oq shoh e1 da, rux h1 da. Ular yurmagan, f1 va g1 bo‘sh, lekin raqib fili f1 ni nazorat qiladi. O-O mumkinmi?",
                [
                    "Ha, chunki shoh hozir shax ostida emas",
                    "Yo‘q, shoh hujum ostidagi f1 dan o‘ta olmaydi",
                    "Ha, chunki f1 ga oxirida rux keladi",
                ],
                1,
                "Rokirovkada shohning boshlang‘ich, o‘tish va yakuniy kataklari tekshiriladi. f1 hujum ostida bo‘lsa, shoh hozir shax ostida bo‘lmasa ham qisqa rokirovka mumkin emas.",
            ),
        ),
    ],
    "takeaways": [
        "Rokirovkada shohning butun yo‘lini tekshiring; qaytgan dona huquqni tiklamaydi.",
        "Yo‘lakay olish faqat darhol javobda va o‘z shohini ochmasa qonuniy.",
        "Aylanishdan keyin shax, pat va raqibning qonuniy yurishlarini qayta sanang.",
    ],
    "links": [
        {
            "title": "Maxsus yurishlar darsi",
            "to": "/learn/shoh-mot-va-maxsus-yurish",
            "icon": "GraduationCap",
        },
        {"title": "Mot va patni farqlash", "to": "/guides/mot-pat-durang", "icon": "BookOpen"},
        {"title": "Vaziyatni tahlilda sinash", "to": "/analysis", "icon": "Focus"},
    ],
}

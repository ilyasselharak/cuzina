import type { L10n } from "../../lib/i18n/config";
import type { Category } from "../../lib/types";

const L = (fr: string, ar: string): L10n => ({ fr, ar });

/**
 * Departments of the real catalogue, with their buying advice (`guide`, shown under the products) and
 * their page title / description (`seo`). Loaded once by convex/catalogImport.ts; edited afterwards in Admin.
 */
export const catalogCategories: (Category & { guide: L10n; seo: { title: L10n; description: L10n } })[] = [
  {
    slug: "refrigerateurs",
    name: L("Réfrigérateurs", "الثلاجات"),
    tagline: L("Du mini-bar au combiné familial.", "من الميني بار إلى الثلاجة العائلية."),
    description: L(
      "Mini-frigos de 45 litres pour une chambre, deux portes pour un couple, combinés de plus de 300 litres pour une famille : filtrez par volume et comparez la consommation annuelle.",
      "ثلاجات صغيرة 45 لتراً لغرفة، وثلاجات ببابين لزوجين، وثلاجات مركبة تفوق 300 لتر للعائلة: اختر حسب السعة وقارن الاستهلاك السنوي.",
    ),
    synonyms: ["frigo", "frigidaire", "refrigerateur", "mini bar", "minibar", "combine", "tlaja", "tellaja", "tlja", "tallaja", "ثلاجة", "تلاجة", "الثلاجة", "فريجيدير", "براد", "ميني بار"],
    image: "/images/catalog/categories/refrigerateurs.webp",
    filters: ["capacityL", "energyClass"],
    order: 1,
    seo: {
      title: L("Réfrigérateur au Maroc : prix et modèles", "ثلاجات في المغرب: الأثمنة والموديلات"),
      description: L("Mini-bar, réfrigérateur 2 portes ou combiné LG : comparez volume, consommation et prix en dirhams. Livraison au Maroc et paiement à la livraison.", "ميني بار أو ثلاجة ببابين أو ثلاجة LG مركبة: قارن السعة والاستهلاك والثمن بالدرهم. توصيل في المغرب والدفع عند الاستلام."),
    },
    guide: L(
      "## Quel volume pour votre foyer ?\n\nUne personne seule ou une chambre d'hôtel se contente de 45 à 120 litres. Pour un couple, visez 130 à 200 litres. À partir de trois personnes, 250 litres évitent les courses tous les deux jours, et 330 litres ou plus laissent de la place aux plats préparés pour les invités.\n\n## Deux portes ou combiné ?\n\nLe deux portes classique place le congélateur en haut : il est moins cher et moins large. Le combiné le place en bas, ce qui met les produits frais à hauteur des yeux.\n\n## Avant de commander\n\nMesurez la niche et ajoutez quelques centimètres derrière et sur les côtés pour que le moteur respire. Mesurez aussi la porte d'entrée, l'ascenseur et l'escalier. À la réception, laissez l'appareil debout quelques heures avant de le brancher.",
      "## ما السعة المناسبة لبيتك؟\n\nشخص واحد أو غرفة فندق تكفيه من 45 إلى 120 لتراً. للزوجين اختر بين 130 و200 لتر. ابتداءً من ثلاثة أشخاص، 250 لتراً تغنيك عن التسوق كل يومين، و330 لتراً فأكثر تترك مكاناً لأطباق الضيوف.\n\n## ببابين أم مركبة؟\n\nالثلاجة العادية ببابين يكون مجمدها في الأعلى، وهي أرخص وأقل عرضاً. أما المركبة فمجمدها في الأسفل، فتكون المواد الطازجة في مستوى النظر.\n\n## قبل الطلب\n\nقس المكان واترك بضعة سنتيمترات في الخلف والجوانب ليتنفس المحرك. قس أيضاً باب المنزل والمصعد والدرج. عند الاستلام اترك الثلاجة واقفة بضع ساعات قبل تشغيلها.",
    ),
  },
  {
    slug: "congelateurs",
    name: L("Congélateurs coffres", "المجمدات الأفقية"),
    tagline: L("Des réserves pour tout le mois.", "مؤونة تكفي الشهر كله."),
    description: L(
      "Congélateurs coffres de 80 à 140 litres pour la viande, le poisson et les provisions du Ramadan, avec serrure sur certains modèles et consommation annuelle indiquée.",
      "مجمدات أفقية من 80 إلى 140 لتراً للحم والسمك ومؤونة رمضان، مع قفل في بعض الموديلات والاستهلاك السنوي المعلن.",
    ),
    synonyms: ["congelateur", "congel", "coffre", "frizer", "freezer", "مجمد", "مجمّد", "فريزر", "كونجيلاتور", "الفريزر"],
    image: "/images/catalog/categories/congelateurs.webp",
    filters: ["capacityL", "energyClass"],
    order: 2,
    seo: {
      title: L("Congélateur coffre au Maroc : 80 à 140 L", "مجمد أفقي في المغرب: من 80 إلى 140 لتراً"),
      description: L("Congélateurs coffres Daiko et Golden Star : litres, classe énergétique, kWh par an et prix. Idéal pour l'Aïd et le Ramadan. Livraison au Maroc.", "مجمدات أفقية Daiko وGolden Star: السعة وفئة الطاقة والاستهلاك السنوي والثمن. مناسبة للعيد ورمضان مع التوصيل في المغرب."),
    },
    guide: L(
      "## Combien de litres prévoir ?\n\nComptez à peu près un litre pour 700 à 800 grammes de viande en sachets bien rangés. 80 litres complètent le petit congélateur d'un réfrigérateur. 105 à 140 litres accueillent les provisions de l'Aïd d'une famille.\n\n## Pourquoi un coffre ?\n\nLe froid est plus lourd que l'air : quand on ouvre le couvercle par le haut, il reste dans la cuve. Un coffre perd donc moins de froid qu'une armoire et tient mieux une coupure de courant.\n\n## Bien l'utiliser\n\nCongelez en petits paquets plats et datés. Placez le coffre à l'ombre, loin du four. Dégivrez quand la couche de glace atteint un demi-centimètre, car elle augmente la consommation.",
      "## كم لتراً تحتاج؟\n\nاحسب تقريباً لتراً واحداً لكل 700 إلى 800 غرام من اللحم في أكياس مرتبة. 80 لتراً تكمل مجمد الثلاجة الصغير، ومن 105 إلى 140 لتراً تتسع لمؤونة العيد لعائلة.\n\n## لماذا المجمد الأفقي؟\n\nالهواء البارد ثقيل، فعند فتح الغطاء من الأعلى يبقى داخل الحوض. لذلك يفقد المجمد الأفقي برودة أقل من العمودي ويصمد أكثر عند انقطاع الكهرباء.\n\n## نصائح للاستعمال\n\nجمد في أكياس صغيرة مسطحة عليها التاريخ. ضع المجمد في الظل بعيداً عن الفرن، وأزل الثلج عندما تصل سماكته إلى نصف سنتيمتر لأنه يزيد الاستهلاك.",
    ),
  },
  {
    slug: "machines-a-laver",
    name: L("Machines à laver", "آلات الغسيل"),
    tagline: L("Hublot, top automatique ou deux bacs.", "أمامية أو علوية أو بحوضين."),
    description: L(
      "Lave-linge à hublot Samsung et Candy, machines automatiques à chargement par le haut et semi-automatiques à deux bacs, de 2,5 à 12 kg. Choisissez selon votre linge et votre arrivée d'eau.",
      "غسالات أمامية Samsung وCandy، وأوتوماتيكية بفتحة علوية، ونصف أوتوماتيكية بحوضين، من 2.5 إلى 12 كغ. اختر حسب كمية الغسيل وضغط الماء في بيتك.",
    ),
    synonyms: ["machine a laver", "lave linge", "semi automatique", "machina", "machina d sabon", "ghassala", "ghessala", "غسالة", "غسالة ملابس", "ماشينا", "ماكينة الصابون", "الغسالة", "نصف أوتوماتيك"],
    image: "/images/catalog/categories/machines-a-laver.webp",
    filters: ["capacityKg", "energyClass"],
    order: 3,
    seo: {
      title: L("Machine à laver au Maroc : prix par capacité", "ثمن آلات الغسيل في المغرب حسب السعة"),
      description: L("Automatique ou semi-automatique, de 2,5 à 12 kg : Samsung, Candy, Daiko, Golden Star, Alaska. Comparez les prix, payez à la livraison.", "أوتوماتيكية أو نصف أوتوماتيكية من 2.5 إلى 12 كغ: Samsung وCandy وDaiko وGolden Star وAlaska. قارن الأثمنة وادفع عند الاستلام."),
    },
    guide: L(
      "## Trois familles de machines\n\nLe lave-linge à hublot chauffe l'eau et essore fort ; il demande une arrivée d'eau avec de la pression. La machine automatique à ouverture par le haut se charge sans se baisser et lave vite, à l'eau du réseau. La semi-automatique à deux bacs coûte moins cher, se remplit au tuyau et vous laisse déplacer le linge du lavage à l'essorage.\n\n## Quelle capacité ?\n\n7 kg conviennent à un couple, 8 à 10 kg à une famille de quatre ou cinq, et 11 à 12 kg à ceux qui lavent couvertures et tapis légers. Le poids indiqué est celui du linge sec.\n\n## À vérifier chez vous\n\nRegardez la pression d'eau, la place pour ouvrir le couvercle ou le hublot, et l'évacuation. Pour un hublot neuf, retirez les vis de transport avant le premier lavage.",
      "## ثلاثة أنواع من الغسالات\n\nالغسالة الأمامية تسخن الماء وتعصر بقوة وتحتاج إلى ضغط ماء جيد. الأوتوماتيكية بفتحة علوية تملأ دون انحناء وتغسل بسرعة بماء الشبكة. نصف الأوتوماتيكية بحوضين أرخص وتملأ بالأنبوب، وتنقل أنت الملابس من حوض الغسيل إلى حوض العصر.\n\n## ما السعة المناسبة؟\n\n7 كغ لزوجين، ومن 8 إلى 10 كغ لعائلة من أربعة أو خمسة، و11 إلى 12 كغ لمن يغسل الأغطية والزرابي الخفيفة. الوزن المذكور هو وزن الملابس الجافة.\n\n## تأكد في بيتك\n\nتحقق من ضغط الماء ومن المساحة لفتح الغطاء أو الباب ومن مكان تصريف الماء. في الغسالة الأمامية الجديدة أزل براغي النقل قبل أول غسلة.",
    ),
  },
  {
    slug: "lave-vaisselle",
    name: L("Lave-vaisselle", "غسالات الأواني"),
    tagline: L("Le temps de la vaisselle, récupéré.", "استرجع وقت غسل الأواني."),
    description: L(
      "Un mini modèle 6 couverts à poser sur le plan de travail, ou des lave-vaisselle de 12 et 13 couverts pour toute la famille : programmes, bruit et eau consommée sont indiqués.",
      "موديل صغير لـ6 أطقم يوضع على سطح المطبخ، أو غسالات لـ12 و13 طقماً لكل العائلة: البرامج والصوت واستهلاك الماء مذكورة.",
    ),
    synonyms: ["lave vaisselle", "lave-vaisselle", "ghassalat lmawa3in", "ghassalat lmaw3in", "machina dyal lmawa3in", "غسالة الأواني", "غسالة الصحون", "غسالة المواعين", "مواعين"],
    image: "/images/catalog/categories/lave-vaisselle.webp",
    filters: ["places", "energyClass"],
    order: 4,
    seo: {
      title: L("Lave-vaisselle au Maroc : 6, 12 et 13 couverts", "غسالة أواني في المغرب: 6 و12 و13 طقماً"),
      description: L("Lave-vaisselle Whirlpool, Sinken et mini Schneider : couverts, programmes, bruit et prix en dirhams. Livraison à domicile, paiement à la réception.", "غسالات أواني Whirlpool وSinken وSchneider الصغيرة: الأطقم والبرامج والصوت والثمن بالدرهم. توصيل للمنزل والدفع عند الاستلام."),
    },
    guide: L(
      "## Que veut dire « couvert » ?\n\nUn couvert représente la vaisselle d'une personne : assiettes, verre, tasse et services. Dans la pratique, les casseroles et les plats à tajine prennent de la place ; une famille de quatre est à l'aise avec 12 ou 13 couverts.\n\n## Petit format ou pose libre ?\n\nLe modèle de table se branche près de l'évier et convient à deux ou trois personnes. Le modèle de 60 cm se glisse à côté du meuble d'évier, sans travaux de menuiserie.\n\n## Laver sans gaspiller\n\nGrattez les restes au lieu de rincer. Attendez que la machine soit pleine ou utilisez la demi-charge. L'eau de beaucoup de villes marocaines est dure : remplissez le bac à sel et le liquide de rinçage pour des verres sans traces.",
      "## ماذا يعني «طقم»؟\n\nالطقم هو أواني شخص واحد: الصحون والكأس والفنجان والملاعق. في الواقع تأخذ القدور والطواجن مكاناً كبيراً، لذلك ترتاح عائلة من أربعة مع 12 أو 13 طقماً.\n\n## صغيرة أم عادية؟\n\nالموديل الذي يوضع على السطح يركب قرب المغسل ويكفي شخصين أو ثلاثة. وموديل 60 سم يوضع بجانب خزانة المغسل بدون أشغال نجارة.\n\n## غسل بدون تبذير\n\nأزل بقايا الطعام دون شطف الأواني. انتظر حتى تمتلئ الغسالة أو استعمل نصف الحمولة. ماء كثير من المدن المغربية كلسي، فاملأ خزان الملح وسائل الشطف لكؤوس بدون بقع.",
    ),
  },
  {
    slug: "fours-electriques",
    name: L("Fours et micro-ondes", "الأفران والميكروويف"),
    tagline: L("Pain, rôtis et pâtisseries maison.", "خبز ومشويات وحلويات الدار."),
    description: L(
      "Fours posables de 45 à 70 litres, fours encastrables Candy et Venezia, et un micro-ondes grill compact. Comparez volume, puissance et température maximale.",
      "أفران توضع على السطح من 45 إلى 70 لتراً، وأفران مدمجة Candy وVenezia، وميكروويف صغير مع شواية. قارن السعة والقوة والحرارة القصوى.",
    ),
    synonyms: ["four", "four electrique", "four encastrable", "micro onde", "micro-ondes", "ferran", "farran", "kousha", "koucha", "فرن", "الفرن", "فران", "كوشة", "فور", "ميكروويف", "ميكرو اوند"],
    image: "/images/catalog/categories/fours-electriques.webp",
    filters: ["capacityL", "powerW"],
    order: 5,
    seo: {
      title: L("Four électrique au Maroc : posable, encastrable", "فرن كهربائي في المغرب: عادي أو مدمج"),
      description: L("Fours Itimat, Candy, Venezia, DeHäuse de 45 à 70 L et micro-ondes Daiko : volume, puissance et prix. Livraison partout au Maroc.", "أفران Itimat وCandy وVenezia وDeHäuse من 45 إلى 70 لتراً وميكروويف Daiko: السعة والقوة والثمن مع التوصيل في المغرب."),
    },
    guide: L(
      "## Posable ou encastrable ?\n\nLe four posable se branche et fonctionne : idéal en location ou dans une cuisine sans meubles sur mesure. L'encastrable s'intègre à une cuisine équipée, dans une niche d'environ 60 cm, avec un branchement fait par un électricien.\n\n## Quel volume ?\n\n45 litres suffisent à deux ou trois personnes. 50 à 60 litres acceptent un poulet entier et une plaque de biscuits. 70 litres servent les grandes tablées et le pain en plusieurs miches.\n\n## Réussir sa cuisson\n\nPréchauffez dix minutes. Pour le pain, chauffez fort au début puis baissez. La chaleur tournante cuit plus vite : retirez environ 20 °C à une recette prévue pour un four classique. Nettoyez les graisses quand le four est tiède.",
      "## يوضع على السطح أم مدمج؟\n\nالفرن العادي يعمل بمجرد وصله بالكهرباء، وهو مناسب للكراء أو لمطبخ بدون خزائن مفصلة. أما المدمج فيدخل في مطبخ مجهز داخل فتحة حوالي 60 سم ويوصله كهربائي.\n\n## ما السعة المناسبة؟\n\n45 لتراً تكفي شخصين أو ثلاثة. من 50 إلى 60 لتراً تتسع لدجاجة كاملة وصينية حلويات. و70 لتراً للعائلات الكبيرة ولعدة خبزات.\n\n## لطهي ناجح\n\nسخن الفرن عشر دقائق مسبقاً. للخبز ابدأ بحرارة قوية ثم اخفضها. المروحة تطهو أسرع، فأنقص حوالي 20 درجة من وصفة مخصصة لفرن عادي. ونظف الدهون والفرن دافئ.",
    ),
  },
  {
    slug: "plaques-de-cuisson",
    name: L("Plaques de cuisson", "بلاكات الطبخ"),
    tagline: L("Gaz encastrable ou réchaud d'appoint.", "بلاك غاز مدمج أو موقد إضافي."),
    description: L(
      "Plaques à gaz encastrables en inox à 4 ou 5 feux, en 60 et 90 cm, et réchauds électriques à un feu pour un studio ou un bureau.",
      "بلاكات غاز مدمجة من الإينوكس بـ4 أو 5 عيون بمقاس 60 و90 سم، ومواقد كهربائية بعين واحدة لاستوديو أو مكتب.",
    ),
    synonyms: ["plaque", "plaque a gaz", "plaque de cuisson", "rechaud", "table de cuisson", "blak", "bouta", "بلاك", "بلاكة", "بلاك غاز", "موقد", "ريشو", "عيون الغاز"],
    image: "/images/catalog/categories/plaques-de-cuisson.webp",
    filters: ["powerW"],
    order: 6,
    seo: {
      title: L("Plaque de cuisson à gaz au Maroc : 4 et 5 feux", "بلاك غاز في المغرب: 4 و5 عيون"),
      description: L("Plaques à gaz encastrables inox 60 et 90 cm (Active Chef, Venezia) et réchauds électriques : dimensions, découpe et prix en dirhams.", "بلاكات غاز مدمجة إينوكس 60 و90 سم (Active Chef وVenezia) ومواقد كهربائية: المقاسات والفتحة والثمن بالدرهم."),
    },
    guide: L(
      "## 60 ou 90 cm ?\n\nLa plaque de 60 cm à quatre feux entre dans la plupart des cuisines et utilise une découpe proche de 56 x 48 cm. Celle de 90 cm ajoute un cinquième feu et écarte les casseroles : pratique si vous cuisinez souvent de grands plats, à condition que le plan de travail le permette.\n\n## Gaz ou électricité ?\n\nLe gaz chauffe tout de suite, accepte tous les ustensiles et continue à marcher pendant une coupure. Le réchaud électrique ne demande pas de bouteille, mais il cuit plus lentement.\n\n## Installation et sécurité\n\nConfiez le raccordement à un professionnel. Demandez un tuyau neuf, vérifiez sa date de validité et testez l'étanchéité à l'eau savonneuse, jamais avec une flamme. Gardez toujours une aération ouverte.",
      "## 60 أم 90 سم؟\n\nبلاك 60 سم بأربع عيون يناسب أغلب المطابخ وفتحته قريبة من 56×48 سم. أما 90 سم فيضيف عيناً خامسة ويباعد بين القدور، وهو عملي لمن يطبخ أطباقاً كبيرة إذا كان السطح يسمح بذلك.\n\n## غاز أم كهرباء؟\n\nالغاز يسخن فوراً ويقبل كل الأواني ويستمر في العمل عند انقطاع الكهرباء. الموقد الكهربائي لا يحتاج إلى قنينة لكنه أبطأ في الطهي.\n\n## التركيب والسلامة\n\nاترك التوصيل لمختص. اطلب أنبوباً جديداً وتأكد من تاريخ صلاحيته، واختبر التسرب بالماء والصابون وليس بالنار. واترك دائماً منفذاً للتهوية.",
    ),
  },
  {
    slug: "air-fryers",
    name: L("Air fryers", "القلايات الهوائية"),
    tagline: L("Des frites dorées, une cuillère d'huile.", "بطاطس مقرمشة بملعقة زيت."),
    description: L(
      "Friteuses sans huile de 6, 9 et 10 litres, à écran tactile, pour les frites, le poulet, le poisson et le réchauffage des plats.",
      "قلايات بدون زيت بسعة 6 و9 و10 لترات بشاشة لمس، للبطاطس والدجاج والسمك وتسخين الأطباق.",
    ),
    synonyms: ["air fryer", "airfryer", "friteuse", "friteuse sans huile", "friteuse a air", "مقلاة هوائية", "قلاية هوائية", "قلاية بدون زيت", "إير فراير", "اير فراير"],
    image: "/images/catalog/categories/air-fryers.webp",
    filters: ["capacityL", "powerW"],
    order: 7,
    seo: {
      title: L("Air fryer au Maroc : friteuse sans huile 6 à 10 L", "إير فراير في المغرب: قلاية من 6 إلى 10 لترات"),
      description: L("Air fryers Daiko 9 L, Hatch 10 L et Stillo 6 L : capacité, puissance, programmes et prix. Commandez en ligne, payez à la livraison.", "قلايات هوائية Daiko 9 لترات وHatch 10 لترات وStillo 6 لترات: السعة والقوة والبرامج والثمن. اطلب وادفع عند الاستلام."),
    },
    guide: L(
      "## La bonne taille de panier\n\n6 litres conviennent à trois ou quatre personnes. 9 ou 10 litres permettent de cuire un poulet entier ou deux portions de frites sans empiler. Un panier trop rempli cuit mal : l'air doit circuler.\n\n## Air fryer ou four ?\n\nL'air fryer chauffe un petit volume avec un ventilateur puissant. Il est prêt en deux ou trois minutes et consomme moins pour une petite quantité. Le four reste utile pour le pain et les grands plats.\n\n## Nos conseils\n\nSéchez les aliments, ajoutez une cuillère d'huile et secouez le panier à mi-cuisson. Laissez un espace derrière l'appareil, car l'air chaud sort par là. N'utilisez pas d'éponge métallique sur le revêtement.",
      "## حجم السلة المناسب\n\n6 لترات تكفي ثلاثة أو أربعة أشخاص. و9 أو 10 لترات تتسع لدجاجة كاملة أو حصتين من البطاطس دون تكديس. السلة الممتلئة لا تطهو جيداً لأن الهواء يجب أن يدور.\n\n## قلاية هوائية أم فرن؟\n\nالقلاية تسخن حجماً صغيراً بمروحة قوية، فتكون جاهزة في دقيقتين أو ثلاث وتستهلك أقل للكميات الصغيرة. ويبقى الفرن مفيداً للخبز والأطباق الكبيرة.\n\n## نصائحنا\n\nجفف الطعام وأضف ملعقة زيت وحرك السلة في منتصف الطهي. اترك فراغاً خلف الجهاز لأن الهواء الساخن يخرج من هناك، ولا تستعمل ليفة معدنية على الطلاء.",
    ),
  },
  {
    slug: "grills-panineuses",
    name: L("Grills et panineuses", "الشوايات وآلات البانيني"),
    tagline: L("Panini, brochettes et grillades d'intérieur.", "بانيني وقطبان وشواء داخل البيت."),
    description: L(
      "Appareils à panini et grills électriques à plaques antiadhésives ou effet granit, avec ouverture à 180° sur certains modèles, et une plancha sur support bambou.",
      "آلات بانيني وشوايات كهربائية بصفائح مانعة للالتصاق أو بملمس الغرانيت، بعضها يفتح 180 درجة، وبلانشا بقاعدة بامبو.",
    ),
    synonyms: ["panini", "panineuse", "grill", "grille viande", "sandwich", "plancha", "croque monsieur", "بانيني", "بانينوز", "شواية", "شواية كهربائية", "ساندويتش", "بلانشا"],
    image: "/images/catalog/categories/grills-panineuses.webp",
    filters: ["powerW"],
    order: 8,
    seo: {
      title: L("Panineuse et grill électrique au Maroc : prix", "آلة بانيني وشواية كهربائية في المغرب: الأثمنة"),
      description: L("Grills panini Kenz, Prima, Hatch, Tatch et plancha bambou : puissance, plaques granit, ouverture 180° et prix. Livraison au Maroc.", "شوايات بانيني Kenz وPrima وHatch وTatch وبلانشا بامبو: القوة وصفائح الغرانيت وفتحة 180 درجة والثمن مع التوصيل."),
    },
    guide: L(
      "## Panineuse simple ou grill 180° ?\n\nLa petite panineuse prépare un ou deux sandwichs et se range debout. Le grill qui s'ouvre à 180° se transforme en plaque double : vous grillez viande, poisson et légumes devant les invités.\n\n## La puissance\n\nEntre 1 200 et 2 000 W, la différence se voit surtout au démarrage et quand on enchaîne les fournées. Les plaques rainurées marquent la viande ; les plaques lisses conviennent aux œufs et aux crêpes.\n\n## Entretien\n\nEssuyez les plaques encore tièdes avec un papier puis une éponge douce. Un revêtement granit ou antiadhésif se raye avec une fourchette : utilisez une spatule en bois. Ne plongez jamais l'appareil dans l'eau.",
      "## آلة بانيني بسيطة أم شواية 180 درجة؟\n\nالآلة الصغيرة تحضر ساندويتشاً أو اثنين وتخزن واقفة. أما الشواية التي تفتح 180 درجة فتتحول إلى صفيحتين: تشوي اللحم والسمك والخضر أمام الضيوف.\n\n## القوة\n\nبين 1200 و2000 واط يظهر الفرق عند بداية التسخين وعند تحضير كميات متتالية. الصفائح المحززة تترك خطوط الشواء على اللحم، والملساء تناسب البيض والكريب.\n\n## العناية\n\nامسح الصفائح وهي دافئة بورق ثم بإسفنجة ناعمة. طلاء الغرانيت أو المانع للالتصاق يخدش بالشوكة، فاستعمل ملعقة خشبية. ولا تغمر الجهاز في الماء أبداً.",
    ),
  },
  {
    slug: "robots-petrins",
    name: L("Pétrins et robots pâtissiers", "العجانات وآلات الحلويات"),
    tagline: L("Du pain au msemen, sans effort.", "من الخبز إلى المسمن بدون تعب."),
    description: L(
      "Pétrins électriques de 5 à 12 litres avec bol inox, crochet et fouet, et machines à pâtes manuelles. Pour le pain de la semaine comme pour les commandes du Ramadan.",
      "عجانات كهربائية من 5 إلى 12 لتراً بوعاء إينوكس وخطاف ومضرب، وآلات معكرونة يدوية. لخبز الأسبوع كما لطلبات رمضان.",
    ),
    synonyms: ["petrin", "robot", "robot patissier", "robot petrin", "machine a pates", "3ajana", "ajjana", "عجانة", "العجانة", "عجانة كهربائية", "بيتران", "آلة العجين", "آلة المعكرونة"],
    image: "/images/catalog/categories/robots-petrins.webp",
    filters: ["capacityL", "powerW"],
    order: 9,
    seo: {
      title: L("Pétrin électrique au Maroc : 5 à 12 litres", "عجانة كهربائية في المغرب: من 5 إلى 12 لتراً"),
      description: L("Robots pétrins General, Prima, Tatch, Itimat, Bomann et Daiko : litres, watts, vitesses et prix. Livraison au Maroc, paiement à la livraison.", "عجانات General وPrima وTatch وItimat وBomann وDaiko: السعة والقوة والسرعات والثمن. توصيل في المغرب والدفع عند الاستلام."),
    },
    guide: L(
      "## Litres du bol et kilos de pâte\n\nLe bol ne se remplit jamais en entier : la pâte a besoin de place pour tourner et lever. En pratique, 5 litres acceptent jusqu'à 2,5 à 3 kg de pâte, 7 litres suffisent à une famille, et 10 à 12 litres servent à ceux qui pétrissent pour plusieurs jours ou vendent leur pain.\n\n## Regardez aussi\n\nLa tête inclinable facilite la sortie de la pâte. Le mouvement planétaire mélange jusqu'au bord. Le crochet pétrit, le batteur plat mélange les gâteaux, le fouet monte les blancs.\n\n## Protéger le moteur\n\nVersez l'eau d'abord, la farine ensuite. Commencez à basse vitesse et ne pétrissez pas une pâte dure plus de dix minutes de suite. Si le moteur chauffe, laissez-le reposer ou divisez la pâte.",
      "## سعة الوعاء وكيلوغرامات العجين\n\nلا يملأ الوعاء بالكامل لأن العجين يحتاج إلى مكان ليدور ويختمر. عملياً تقبل 5 لترات حتى 2.5 أو 3 كغ من العجين، و7 لترات تكفي عائلة، ومن 10 إلى 12 لتراً لمن يعجن لعدة أيام أو يبيع الخبز.\n\n## انتبه أيضاً إلى\n\nالرأس القابل للإمالة يسهل إخراج العجين. الحركة الكوكبية تخلط حتى الحواف. الخطاف للعجن، والخفاق المسطح للكيك، والمضرب لبياض البيض.\n\n## حماية المحرك\n\nضع الماء أولاً ثم الدقيق. ابدأ بسرعة بطيئة ولا تعجن عجيناً قاسياً أكثر من عشر دقائق متواصلة. إذا سخن المحرك اتركه يرتاح أو قسم العجين.",
    ),
  },
  {
    slug: "blenders-mixeurs",
    name: L("Blenders, mixeurs et moulins", "الخلاطات والمفارم والمطاحن"),
    tagline: L("Mixer, hacher, moudre, presser.", "خلط وفرم وطحن وعصر."),
    description: L(
      "Blenders pour les jus, mixeurs plongeants pour la soupe, hachoirs pour la kefta, moulins à épices de 100 g à 2,5 kg et presse-agrumes à levier.",
      "خلاطات للعصائر، وخلاطات يدوية للشوربة، ومفارم للكفتة، ومطاحن توابل من 100 غرام إلى 2.5 كغ، وعصارات حمضيات بذراع.",
    ),
    synonyms: ["blender", "mixeur", "mixer", "hachoir", "moulinex", "moulin", "moulin a epices", "presse agrumes", "batteur", "khallat", "tahhana", "خلاط", "مولينيكس", "مفرمة", "طحانة", "مطحنة", "مطحنة التوابل", "عصارة", "باطور", "ميكسور"],
    image: "/images/catalog/categories/blenders-mixeurs.webp",
    filters: ["powerW", "capacityL"],
    order: 10,
    seo: {
      title: L("Blender, mixeur et moulin à épices au Maroc", "خلاط ومفرمة ومطحنة توابل في المغرب"),
      description: L("Blenders Moulinex, Braun et Kenz, hachoirs, moulins à épices inox et presse-agrumes : puissance, capacité et prix en dirhams.", "خلاطات Moulinex وBraun وKenz ومفارم ومطاحن توابل إينوكس وعصارات: القوة والسعة والثمن بالدرهم."),
    },
    guide: L(
      "## À chaque tâche son appareil\n\nLe blender lisse les jus et les smoothies. Le mixeur plongeant travaille dans la casserole. Le hachoir coupe viande, oignons et herbes sans en faire une purée. Le moulin réduit en poudre les épices sèches, le café et les céréales.\n\n## Puissance et bol\n\n300 à 500 W suffisent aux fruits mûrs et aux soupes. Pour les glaçons et les fruits congelés, préférez plus de 800 W et des lames en inox. Le verre résiste aux odeurs et à la chaleur ; le plastique est plus léger et ne casse pas.\n\n## Moulins à épices\n\nChoisissez la contenance selon votre usage : 100 g pour la semaine, 350 à 500 g pour le mois, 2,5 kg pour un commerce. Ne mettez que des ingrédients bien secs et travaillez par impulsions courtes.",
      "## لكل مهمة جهازها\n\nالخلاط ينعم العصائر والسموذي. الخلاط اليدوي يعمل داخل القدر. المفرمة تقطع اللحم والبصل والأعشاب دون أن تحولها إلى عجينة. والمطحنة تحول التوابل اليابسة والقهوة والحبوب إلى مسحوق.\n\n## القوة والوعاء\n\nمن 300 إلى 500 واط تكفي للفواكه الناضجة والشوربة. للثلج والفواكه المجمدة اختر أكثر من 800 واط وشفرات إينوكس. الزجاج يقاوم الروائح والحرارة، والبلاستيك أخف ولا ينكسر.\n\n## مطاحن التوابل\n\nاختر السعة حسب استعمالك: 100 غرام للأسبوع، ومن 350 إلى 500 غرام للشهر، و2.5 كغ لمحل تجاري. ضع مكونات يابسة فقط واطحن على دفعات قصيرة.",
    ),
  },
  {
    slug: "petit-electromenager",
    name: L("Café, cuisson et eau", "القهوة والطبخ والماء"),
    tagline: L("Les petits gestes de tous les jours.", "أشياء صغيرة لكل يوم."),
    description: L(
      "Machines à café à capsules, à filtre ou expresso, cocottes-minute, poêles, fontaines à eau chaude et froide et glacières pour les sorties.",
      "آلات قهوة بالكبسولات أو الفلتر أو إسبريسو، وطناجر ضغط، ومقالي، وموزعات ماء ساخن وبارد، وصناديق تبريد للنزهات.",
    ),
    synonyms: ["petit electromenager", "cafetiere", "machine a cafe", "expresso", "nespresso", "cocotte", "cocotte minute", "poele", "fontaine a eau", "distributeur eau", "glaciere", "آلة قهوة", "ماكينة قهوة", "كوكوت", "طنجرة ضغط", "مقلاة", "موزع ماء", "فونتين", "كلاسيير"],
    image: "/images/catalog/categories/petit-electromenager.webp",
    filters: ["capacityL", "powerW"],
    order: 11,
    seo: {
      title: L("Machine à café, cocotte, fontaine à eau au Maroc", "آلات القهوة وطناجر الضغط وموزعات الماء"),
      description: L("Machine à café multi-capsules Daiko, expresso Lamacom, cocottes Hatch et Express, fontaines à eau 3 robinets : prix et livraison au Maroc.", "آلة قهوة متعددة الكبسولات Daiko وإسبريسو Lamacom وطناجر Hatch وExpress وموزعات ماء بثلاثة صنابير: الثمن والتوصيل."),
    },
    guide: L(
      "## Quelle machine à café ?\n\nLa cafetière filtre prépare plusieurs tasses pour toute la table. La machine à capsules est rapide et propre ; un modèle multi-formats évite de dépendre d'une seule marque. L'expresso au café moulu revient moins cher à la tasse, mais demande un peu de pratique.\n\n## Cocotte-minute\n\nUne cocotte de 3 litres nourrit deux ou trois personnes, une de 6 litres une famille. Ne la remplissez pas au-delà des deux tiers, et de moitié pour les pois chiches ou les lentilles qui gonflent. Vérifiez le joint et la soupape avant chaque usage.\n\n## Fontaine à eau\n\nUn modèle à compresseur refroidit mieux en été qu'un modèle électronique. Nettoyez les robinets et la cuve régulièrement, et changez de bonbonne avant qu'elle ne reste trop longtemps au soleil.",
      "## أي آلة قهوة تختار؟\n\nآلة الفلتر تحضر عدة أكواب للمائدة كلها. آلة الكبسولات سريعة ونظيفة، والموديل الذي يقبل عدة أنواع يحررك من علامة واحدة. إسبريسو القهوة المطحونة أرخص في الكوب لكنه يحتاج إلى قليل من التمرين.\n\n## طنجرة الضغط\n\nطنجرة 3 لترات تكفي شخصين أو ثلاثة، و6 لترات تكفي عائلة. لا تملأها أكثر من الثلثين، والنصف فقط للحمص والعدس لأنهما ينتفخان. تحقق من المطاط والصمام قبل كل استعمال.\n\n## موزع الماء\n\nالموديل بضاغط يبرد أفضل في الصيف من الموديل الإلكتروني. نظف الصنابير والخزان بانتظام ولا تترك القنينة طويلاً في الشمس.",
    ),
  },
  {
    slug: "climatiseurs",
    name: L("Climatiseurs", "المكيفات"),
    tagline: L("Split Inverter ou climatiseur mobile.", "مكيف إنفرتر حائطي أو متنقل."),
    description: L(
      "Splits LG, Samsung, Daiko et Fitco de 9 000 à 24 000 BTU et climatiseurs mobiles sans unité extérieure. Choisissez la puissance selon la surface de la pièce.",
      "مكيفات LG وSamsung وDaiko وFitco من 9000 إلى 24000 وحدة، ومكيفات متنقلة بدون وحدة خارجية. اختر القوة حسب مساحة الغرفة.",
    ),
    synonyms: ["climatiseur", "clim", "split", "inverter", "btu", "klima", "klimatiseur", "climatisation", "climatiseur mobile", "مكيف", "مكيف هواء", "كليما", "كليماتيزور", "مكيف إنفرتر", "مكيف متنقل"],
    image: "/images/catalog/categories/climatiseurs.webp",
    filters: ["btu", "energyClass"],
    order: 12,
    seo: {
      title: L("Climatiseur au Maroc : prix 9 000 à 24 000 BTU", "ثمن المكيفات في المغرب من 9000 إلى 24000"),
      description: L("Climatiseurs LG, Samsung, Daiko et Fitco, split Inverter ou mobile : quelle puissance pour quelle surface, et à quel prix. Livraison au Maroc.", "مكيفات LG وSamsung وDaiko وFitco، إنفرتر حائطي أو متنقل: القوة المناسبة لكل مساحة والثمن. التوصيل في المغرب."),
    },
    guide: L(
      "## La puissance selon la pièce\n\nComptez environ 500 BTU par mètre carré. 9 000 BTU couvrent 15 à 20 m², 12 000 BTU 20 à 28 m², 18 000 BTU 30 à 40 m² et 24 000 BTU 40 à 55 m². Ajoutez une marge si la pièce est sous le toit, plein sud ou ouverte sur la cuisine.\n\n## Inverter, froid seul ou réversible\n\nUn moteur Inverter ralentit au lieu de s'arrêter : moins de bruit et moins d'à-coups sur la facture. Un modèle réversible chauffe aussi en hiver et peut remplacer un radiateur.\n\n## Split ou mobile ?\n\nLe split est plus silencieux et plus efficace, mais il demande un perçage et un installateur. Le mobile s'utilise tout de suite, avec une gaine à passer par la fenêtre ; il fait plus de bruit. La pose n'est pas comprise dans nos prix, sauf mention contraire.",
      "## القوة حسب الغرفة\n\nاحسب حوالي 500 وحدة لكل متر مربع. 9000 وحدة تغطي من 15 إلى 20 م²، و12000 من 20 إلى 28 م²، و18000 من 30 إلى 40 م²، و24000 من 40 إلى 55 م². زد قليلاً إذا كانت الغرفة تحت السطح أو جهة الجنوب أو مفتوحة على المطبخ.\n\n## إنفرتر، بارد فقط أو بارد وساخن\n\nمحرك الإنفرتر يبطئ بدل أن يتوقف: صوت أقل وفاتورة أكثر انتظاماً. والموديل البارد والساخن يدفئ أيضاً في الشتاء ويمكن أن يعوض المدفأة.\n\n## حائطي أم متنقل؟\n\nالحائطي أهدأ وأكثر فعالية لكنه يحتاج إلى ثقب ومركب مختص. المتنقل يستعمل فوراً مع أنبوب يخرج من النافذة وصوته أعلى. التركيب غير مشمول في أثمنتنا إلا إذا ذكر العكس.",
    ),
  },
  {
    slug: "chauffages",
    name: L("Chauffages électriques", "المدافئ الكهربائية"),
    tagline: L("Quartz immédiat ou bain d'huile.", "كوارتز فوري أو زيتي."),
    description: L(
      "Chauffages quartz de 800 à 1 200 W pour une chaleur immédiate et radiateurs à bain d'huile Daiko connectés en WiFi pour chauffer une chambre toute la soirée.",
      "مدافئ كوارتز من 800 إلى 1200 واط لحرارة فورية، ورادياتورات زيتية Daiko متصلة بالـWiFi لتدفئة الغرفة طوال المساء.",
    ),
    synonyms: ["chauffage", "radiateur", "chauffage quartz", "bain d huile", "chauffage electrique", "sobba", "soba", "chofaj", "مدفأة", "مدفئة", "صوبة", "شوفاج", "رادياتور", "سخان كهربائي للغرفة"],
    image: "/images/catalog/categories/chauffages.webp",
    filters: ["powerW"],
    order: 13,
    seo: {
      title: L("Chauffage électrique au Maroc : quartz, huile", "مدفأة كهربائية في المغرب: كوارتز أو زيتية"),
      description: L("Chauffages Sonic, Venezia, General et radiateurs à huile Daiko WiFi : watts, sécurité anti-chute et prix. Livraison au Maroc.", "مدافئ Sonic وVenezia وGeneral ورادياتورات زيتية Daiko مع WiFi: القوة وأمان السقوط والثمن. التوصيل في المغرب."),
    },
    guide: L(
      "## Quartz ou bain d'huile ?\n\nLe quartz chauffe les personnes devant lui, dès la première seconde : parfait pour le salon le soir ou un bureau. Le bain d'huile met un quart d'heure à monter, mais il réchauffe toute la pièce et reste tiède après l'arrêt, sans lumière : c'est le bon choix pour une chambre.\n\n## Combien de watts ?\n\nUn chauffage d'appoint de 800 à 1 200 W convient à un coin de pièce. Pour chauffer une chambre entière, comptez autour de 100 W par mètre carré, un peu moins si elle est bien isolée.\n\n## Sécurité et facture\n\nGardez un mètre libre autour de l'appareil, loin des rideaux et des couvertures. Pas de linge dessus, pas de multiprise bon marché. Une heure à 1 200 W consomme 1,2 kWh : baissez la puissance dès que la pièce est agréable.",
      "## كوارتز أم زيتية؟\n\nمدفأة الكوارتز تدفئ من يجلس أمامها من أول ثانية، وهي مثالية للصالون مساءً أو للمكتب. الرادياتور الزيتي يحتاج ربع ساعة، لكنه يدفئ الغرفة كلها ويبقى دافئاً بعد إطفائه وبدون ضوء: هو الاختيار المناسب لغرفة النوم.\n\n## كم واطاً تحتاج؟\n\nمدفأة من 800 إلى 1200 واط تكفي لركن من الغرفة. لتدفئة غرفة كاملة احسب حوالي 100 واط لكل متر مربع، وأقل قليلاً إذا كان العزل جيداً.\n\n## السلامة والفاتورة\n\nاترك متراً فارغاً حول المدفأة بعيداً عن الستائر والأغطية. لا تضع الملابس فوقها ولا تستعمل وصلة رديئة. ساعة بقوة 1200 واط تستهلك 1.2 كيلوواط ساعة، فاخفض القوة عندما تدفأ الغرفة.",
    ),
  },
  {
    slug: "ventilateurs",
    name: L("Ventilateurs et rafraîchisseurs", "المراوح ومبردات الهواء"),
    tagline: L("De l'air frais, peu d'électricité.", "هواء منعش بكهرباء قليلة."),
    description: L(
      "Ventilateurs sur pied, muraux, de sol ou sans pales, et rafraîchisseurs d'air à eau de 15 à 50 litres : une solution simple quand la climatisation n'est pas possible.",
      "مراوح عمودية وحائطية وأرضية وبدون شفرات، ومبردات هواء بالماء من 15 إلى 50 لتراً: حل بسيط عندما لا يمكن تركيب مكيف.",
    ),
    synonyms: ["ventilateur", "rafraichisseur", "air cooler", "brumisateur", "ventilo", "marwaha", "rawha", "مروحة", "مروحة عمودية", "مبرد هواء", "كولر", "رواحة", "ايركولر"],
    image: "/images/catalog/categories/ventilateurs.webp",
    filters: ["powerW"],
    order: 14,
    seo: {
      title: L("Ventilateur et rafraîchisseur d'air au Maroc", "مروحة ومبرد هواء في المغرب: الأثمنة"),
      description: L("Ventilateurs General, Daiko, Kenz et air coolers Daiko de 15 à 50 L : diamètre, réservoir, télécommande et prix. Livraison au Maroc.", "مراوح General وDaiko وKenz ومبردات هواء Daiko من 15 إلى 50 لتراً: القطر والخزان وجهاز التحكم والثمن مع التوصيل."),
    },
    guide: L(
      "## Ventilateur ou rafraîchisseur ?\n\nLe ventilateur déplace l'air et donne une sensation de fraîcheur sans baisser la température. Le rafraîchisseur fait passer l'air sur de l'eau et des blocs de glace : il souffle un air plus frais, surtout quand le climat est sec comme à Marrakech, Fès ou Béni Mellal.\n\n## Et au bord de la mer ?\n\nÀ Casablanca, Agadir ou Tanger, l'air est déjà humide et l'évaporation marche moins bien. Ouvrez une fenêtre pour évacuer l'humidité, ou préférez un ventilateur ou un climatiseur.\n\n## Entretien\n\nVidez le réservoir si l'appareil ne sert pas pendant deux jours et changez l'eau régulièrement. Dépoussiérez les pales et les filtres une fois par mois en été. Un ventilateur mural libère le sol et éloigne les câbles des enfants.",
      "## مروحة أم مبرد هواء؟\n\nالمروحة تحرك الهواء وتعطي إحساساً بالانتعاش دون خفض الحرارة. المبرد يمرر الهواء على الماء وقوالب الثلج فينفخ هواءً أبرد، خصوصاً في المناخ الجاف مثل مراكش وفاس وبني ملال.\n\n## وفي المدن الساحلية؟\n\nفي الدار البيضاء وأكادير وطنجة يكون الهواء رطباً فيضعف التبخر. افتح نافذة لإخراج الرطوبة، أو اختر مروحة أو مكيفاً.\n\n## العناية\n\nأفرغ الخزان إذا لم تستعمل الجهاز يومين وغير الماء بانتظام. نظف الشفرات والفلاتر مرة في الشهر صيفاً. المروحة الحائطية تحرر الأرض وتبعد الأسلاك عن الأطفال.",
    ),
  },
  {
    slug: "chauffe-eau",
    name: L("Chauffe-eau", "سخانات الماء"),
    tagline: L("Gaz instantané ou ballon électrique.", "غاز فوري أو خزان كهربائي."),
    description: L(
      "Chauffe-eau à gaz 6 litres par minute et ballons électriques de 30 à 50 litres, de Bosch, Junkers, Daiko, Siera, Theros et Koln. Débit, puissance et pression d'eau sont indiqués.",
      "سخانات غاز 6 لترات في الدقيقة وسخانات كهربائية من 30 إلى 50 لتراً من Bosch وJunkers وDaiko وSiera وTheros وKoln، مع التدفق والقوة وضغط الماء.",
    ),
    synonyms: ["chauffe eau", "chauffeau", "chauffe eau gaz", "chauffe bain", "chauffo", "chaffo", "cumulus", "skhan", "sakhan", "سخان", "سخان ماء", "شوفو", "شوفاو", "الشوفو", "سخان غاز", "شوفو بالغاز"],
    image: "/images/catalog/categories/chauffe-eau.webp",
    filters: ["capacityL", "powerW"],
    order: 15,
    seo: {
      title: L("Chauffe-eau au Maroc : gaz 6 L et électrique", "سخان الماء في المغرب: غاز 6 لترات وكهربائي"),
      description: L("Chauffe-eau à gaz 6 L et électriques 30 à 50 L : Bosch, Junkers, Daiko, Siera, Theros. Prix en dirhams et conseils de sécurité.", "سخانات غاز 6 لترات وكهربائية من 30 إلى 50 لتراً: Bosch وJunkers وDaiko وSiera وTheros. الثمن بالدرهم ونصائح السلامة."),
    },
    guide: L(
      "## Gaz ou électrique ?\n\nLe chauffe-eau à gaz chauffe l'eau quand vous ouvrez le robinet : pas de réserve, donc pas d'attente entre deux douches. Le ballon électrique garde une quantité d'eau chaude ; il n'a besoin ni de bouteille ni de conduit de fumée.\n\n## Quelle taille ?\n\nUn appareil à gaz de 6 litres par minute alimente un point d'eau à la fois. Côté électrique, 30 à 35 litres servent une personne ou un évier, 50 litres un couple.\n\n## La sécurité d'abord\n\nUn chauffe-eau à gaz produit du monoxyde de carbone, un gaz sans odeur et mortel. Il se pose dans un local aéré, jamais dans une salle de bain fermée, avec un conduit vers l'extérieur et par un professionnel. Faites-le contrôler chaque année. Un ballon électrique a besoin d'une prise de terre et d'un groupe de sécurité.",
      "## غاز أم كهربائي؟\n\nسخان الغاز يسخن الماء عند فتح الصنبور: لا خزان ولا انتظار بين استحمام وآخر. السخان الكهربائي يحتفظ بكمية من الماء الساخن ولا يحتاج إلى قنينة ولا إلى مدخنة.\n\n## ما المقاس المناسب؟\n\nسخان غاز 6 لترات في الدقيقة يغذي نقطة ماء واحدة في كل مرة. في الكهربائي تكفي 30 إلى 35 لتراً شخصاً أو مغسلاً، و50 لتراً لزوجين.\n\n## السلامة أولاً\n\nسخان الغاز ينتج أول أكسيد الكربون، وهو غاز قاتل بدون رائحة. يركب في مكان مهوى وليس في حمام مغلق، مع أنبوب إلى الخارج وعلى يد مختص. افحصه كل سنة. أما الكهربائي فيحتاج إلى تأريض وصمام أمان.",
    ),
  },
  {
    slug: "tv-multimedia",
    name: L("Téléviseurs", "أجهزة التلفاز"),
    tagline: L("De la chambre au grand salon.", "من غرفة النوم إلى الصالون الكبير."),
    description: L(
      "Smart TV de 32, 43 et 50 pouces : Xiaomi, Daiko, itel, Concord et Morsat, en HD, Full HD ou 4K, avec Google TV ou Android sur la plupart des modèles.",
      "تلفزات ذكية 32 و43 و50 بوصة من Xiaomi وDaiko وitel وConcord وMorsat، بدقة HD أو Full HD أو 4K، ومعظمها بنظام Google TV أو Android.",
    ),
    synonyms: ["tv", "tele", "television", "televiseur", "smart tv", "google tv", "qled", "tilfaza", "tlfaza", "تلفاز", "تلفزيون", "تلفزة", "تيليفيزيون", "شاشة", "سمارت تيفي"],
    image: "/images/catalog/categories/tv-multimedia.webp",
    filters: ["screenIn"],
    order: 16,
    seo: {
      title: L("TV au Maroc : 32, 43 et 50 pouces, prix", "تلفاز في المغرب: 32 و43 و50 بوصة والأثمنة"),
      description: L("Smart TV Xiaomi, Daiko, itel et Morsat en HD, Full HD, 4K ou QLED : quelle taille pour votre salon et à quel prix. Paiement à la livraison.", "تلفزات ذكية Xiaomi وDaiko وitel وMorsat بدقة HD أو Full HD أو 4K أو QLED: المقاس المناسب لصالونك والثمن. الدفع عند الاستلام."),
    },
    guide: L(
      "## Taille et distance\n\nAsseyez-vous à environ 1,2 à 1,5 m d'un écran de 32 pouces, 1,6 à 2,2 m d'un 43 pouces, et 1,9 à 2,5 m d'un 50 pouces. Plus près, vous verrez les pixels d'une image HD ; plus loin, vous perdrez l'intérêt de la 4K.\n\n## HD, Full HD, 4K, QLED\n\nLa HD suffit à un petit écran de chambre. La Full HD convient au 43 pouces et à la TNT. La 4K prend son sens à partir de 50 pouces avec Netflix, YouTube ou une console. QLED désigne une couche qui rend les couleurs plus vives, pas une définition.\n\n## Smart TV\n\nGoogle TV et Android donnent accès aux applications et à la diffusion depuis le téléphone. Vérifiez le nombre de prises HDMI : récepteur satellite, console et box en prennent une chacun.",
      "## المقاس والمسافة\n\nاجلس على بعد 1.2 إلى 1.5 متر من شاشة 32 بوصة، ومن 1.6 إلى 2.2 متر من 43 بوصة، ومن 1.9 إلى 2.5 متر من 50 بوصة. إذا اقتربت أكثر ترى نقاط صورة HD، وإذا ابتعدت تضيع فائدة 4K.\n\n## HD وFull HD و4K وQLED\n\nHD تكفي شاشة صغيرة في غرفة النوم. Full HD مناسبة لـ43 بوصة وللقنوات العادية. 4K تظهر فائدتها من 50 بوصة مع Netflix وYouTube أو وحدة الألعاب. أما QLED فهي طبقة تجعل الألوان أزهى وليست دقة صورة.\n\n## التلفاز الذكي\n\nGoogle TV وAndroid يفتحان التطبيقات والبث من الهاتف. تحقق من عدد مداخل HDMI: جهاز الاستقبال ووحدة الألعاب والصندوق الرقمي يأخذ كل واحد مدخلاً.",
    ),
  },
  {
    slug: "entretien-maison",
    name: L("Entretien de la maison", "العناية بالمنزل"),
    tagline: L("Sols, linge et moustiques.", "الأرضيات والملابس والناموس."),
    description: L(
      "Aspirateurs balais avec ou sans fil, fer à repasser vapeur et appareils anti-moustiques sans produit chimique pour une maison propre et tranquille.",
      "مكانس عمودية بسلك أو بدون سلك، ومكواة بخار، وأجهزة ضد الناموس بدون مواد كيميائية لبيت نظيف ومريح.",
    ),
    synonyms: ["aspirateur", "aspirateur balai", "fer a repasser", "anti moustique", "anti moustiques", "tue mouche", "mkhedda", "مكنسة", "مكنسة كهربائية", "اسبيراتور", "مكواة", "مصلوح", "الحديد", "ناموس", "صاعق الناموس"],
    image: "/images/catalog/categories/entretien-maison.webp",
    filters: ["powerW"],
    order: 17,
    seo: {
      title: L("Aspirateur, fer à repasser, anti-moustiques Maroc", "مكنسة ومكواة وصاعق ناموس في المغرب"),
      description: L("Aspirateurs balais Daiko, Prima et Bowen, fer vapeur General et lampes anti-moustiques : autonomie, puissance et prix en dirhams.", "مكانس عمودية Daiko وPrima وBowen ومكواة بخار General ومصابيح ضد الناموس: مدة التشغيل والقوة والثمن بالدرهم."),
    },
    guide: L(
      "## Aspirateur avec ou sans fil ?\n\nSans fil, vous passez d'une pièce à l'autre et de l'escalier à la voiture ; l'autonomie est de 25 à 40 minutes selon la puissance. Avec fil, la durée n'est pas limitée, ce qui convient aux grandes surfaces et aux tapis épais.\n\n## Repasser plus vite\n\nCommencez par les tissus délicats à basse température et terminez par le coton et le lin. Videz le réservoir après usage et utilisez une eau peu calcaire : le tartre bouche les trous de la semelle.\n\n## Contre les moustiques\n\nUne lampe attire mieux dans le noir. Branchez-la une à deux heures avant de dormir, loin de la fenêtre et du lit. Regardez la surface annoncée, videz le bac chaque semaine et gardez l'appareil hors de portée des enfants.",
      "## مكنسة بسلك أم بدونه؟\n\nبدون سلك تنتقل من غرفة إلى أخرى ومن الدرج إلى السيارة، ومدة التشغيل من 25 إلى 40 دقيقة حسب القوة. وبالسلك لا حدود للمدة، وهذا يناسب المساحات الكبيرة والزرابي السميكة.\n\n## كي أسرع\n\nابدأ بالأقمشة الحساسة على حرارة منخفضة وانته بالقطن والكتان. أفرغ الخزان بعد الاستعمال واختر ماءً قليل الكلس لأن الكلس يسد ثقوب القاعدة.\n\n## ضد الناموس\n\nالمصباح يجذب أفضل في الظلام. شغله ساعة أو ساعتين قبل النوم بعيداً عن النافذة والسرير. انتبه إلى المساحة المعلنة، وأفرغ الصينية كل أسبوع، وأبعد الجهاز عن الأطفال.",
    ),
  },
];

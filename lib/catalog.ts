/**
 * French and English translations of the Arabic interface strings.
 * Keys are the exact Arabic source text used in the components.
 *
 * Missing entries fall back to the Arabic source, which is why a partially
 * translated build is still coherent rather than broken.
 */

export const CATALOG: Record<string, { fr: string; en: string }> = {
  /* ------------------------------------------------------------ navigation */
  'الرئيسية': { fr: 'Accueil', en: 'Home' },
  'السجل': { fr: 'Registre', en: 'Register' },
  'الخريطة': { fr: 'Carte', en: 'Map' },
  'شمعة': { fr: 'Bougie', en: 'Candle' },
  'المزيد': { fr: 'Plus', en: 'More' },
  'رجوع': { fr: 'Retour', en: 'Back' },
  'إغلاق': { fr: 'Fermer', en: 'Close' },
  'الكل': { fr: 'Tout', en: 'All' },
  'إعادة المحاولة': { fr: 'Réessayer', en: 'Try again' },
  'جارٍ التحميل…': { fr: 'Chargement…', en: 'Loading…' },
  'جارٍ التحديث…': { fr: 'Actualisation…', en: 'Refreshing…' },
  'لا توجد بيانات.': { fr: 'Aucune donnée.', en: 'No data.' },
  'أنت غير متصل بالشبكة': { fr: 'Vous êtes hors ligne', en: 'You are offline' },
  'يُعرض آخر محتوى محفوظ على هذا الجهاز. تحقّق من الاتصال ثم أعد المحاولة.': {
    fr: 'Le dernier contenu enregistré sur cet appareil est affiché. Vérifiez la connexion puis réessayez.',
    en: 'The last content saved on this device is shown. Check your connection and try again.',
  },
  'محتوى محفوظ — قد لا يكون محدَّثاً.': {
    fr: 'Contenu enregistré — il peut ne pas être à jour.',
    en: 'Saved content — it may not be up to date.',
  },
  'بحث': { fr: 'Rechercher', en: 'Search' },
  'تصفية': { fr: 'Filtrer', en: 'Filter' },
  'مسح': { fr: 'Effacer', en: 'Clear' },
  'عرض': { fr: 'Voir', en: 'View' },
  'مشاركة': { fr: 'Partager', en: 'Share' },
  'نسخ': { fr: 'Copier', en: 'Copy' },
  'تم النسخ': { fr: 'Copié', en: 'Copied' },
  'فتح': { fr: 'Ouvrir', en: 'Open' },
  'عرض الكل': { fr: 'Tout voir', en: 'See all' },
  'اختياري': { fr: 'Facultatif', en: 'Optional' },
  'مطلوب': { fr: 'Requis', en: 'Required' },

  /* ------------------------------------------------------------ app shell */
  'أثر': { fr: 'Athar', en: 'Athar' },
  'أثر — السجل الرقمي لذاكرة الثورة': {
    fr: 'Athar — Registre numérique de la mémoire de la révolution',
    en: 'Athar — Digital register of the memory of the revolution',
  },
  'منصّة مؤسسة فداء لحفظ ذاكرة شهداء الثورة': {
    fr: 'Plateforme de la Fondation Fidaa pour la mémoire des martyrs de la révolution',
    en: 'Fidaa Foundation platform for the memory of the revolution’s martyrs',
  },
  'نصّ الشهادة': { fr: 'Texte du témoignage', en: 'Testimony text' },

  /* -------------------------------------------------------------- home */
  'ذاكرة رقمية وطنية لشهداء الثورة: ملفّات موثّقة، شهادات العائلات، خريطة ونصب تذكارية.': {
    fr: 'Mémoire numérique nationale des martyrs de la révolution : dossiers documentés, témoignages de familles, carte et mémoriaux.',
    en: 'A national digital memory of the revolution’s martyrs: documented records, family testimonies, a map and memorials.',
  },
  'بيانات وهميّة لأغراض العرض': {
    fr: 'Données fictives à des fins de démonstration',
    en: 'Fictional data for demonstration purposes',
  },
  'اسم الشهيد، الجهة، المكان…': {
    fr: 'Nom du martyr, gouvernorat, lieu…',
    en: 'Martyr’s name, governorate, place…',
  },
  'ابحث في سجل الشهداء': {
    fr: 'Chercher dans le registre des martyrs',
    en: 'Search the register of martyrs',
  },
  'رحلة الذاكرة': { fr: 'Parcours de la mémoire', en: 'Memory journey' },
  'السجل في أرقام': { fr: 'Le registre en chiffres', en: 'The register in figures' },
  'ملفّ توثيقي': { fr: 'Dossier documenté', en: 'Documented record' },
  'نصب تذكاري': { fr: 'Mémorial', en: 'Memorial' },
  'شهادة منشورة': { fr: 'Témoignage publié', en: 'Published testimony' },
  'شمعة أُضيئت': { fr: 'Bougie allumée', en: 'Candle lit' },
  'أعداد ما هو منشور في السجل اليوم، وليست حصيلة تاريخية نهائية.': {
    fr: 'Chiffres de ce qui est publié aujourd’hui dans le registre ; ce n’est pas un bilan historique définitif.',
    en: 'Figures for what is published in the register today; they are not a final historical tally.',
  },
  'ابحث في السجل': { fr: 'Chercher dans le registre', en: 'Search the register' },
  'بالاسم، بالجهة، بالتاريخ أو بمكان الاستشهاد.': {
    fr: 'Par nom, gouvernorat, date ou lieu du martyre.',
    en: 'By name, governorate, date or place of martyrdom.',
  },
  'الشهداء حسب الجهات، ونظرة على النصب التذكارية.': {
    fr: 'Les martyrs par gouvernorat, et un regard sur les mémoriaux.',
    en: 'Martyrs by governorate, and a look at the memorials.',
  },
  'أشعل شمعة ذكرى': { fr: 'Allumer une bougie du souvenir', en: 'Light a memorial candle' },
  'لحظة وفاء لصاحب اسم في هذا السجل.': {
    fr: 'Un moment de fidélité pour un nom de ce registre.',
    en: 'A moment of remembrance for a name in this register.',
  },
  'شارك شهادة': { fr: 'Partager un témoignage', en: 'Share a testimony' },
  'للعائلات: نصّ أو صورة، بموافقة صريحة ومراجعة قبل النشر.': {
    fr: 'Pour les familles : un texte ou une photo, avec consentement explicite et relecture avant publication.',
    en: 'For families: text or a photo, with explicit consent and review before publication.',
  },
  'إذا الشعبُ يومًا أرادَ الحياةَ': {
    fr: 'Si un jour le peuple veut vivre',
    en: 'If one day the people want life',
  },
  'فلا بدّ أن يستجيبَ القدرْ': {
    fr: 'Le destin devra répondre',
    en: 'Destiny must answer',
  },
  'ولا بدّ لليلِ أن ينجلي': {
    fr: 'La nuit finira par se lever',
    en: 'The night must lift',
  },
  'ولا بدّ للقيدِ أن ينكسرْ': {
    fr: 'Et les chaînes finiront par se briser',
    en: 'And the chains must break',
  },
  'أبو القاسم الشابي — «إرادة الحياة»، 1933': {
    fr: 'Abou el-Kacem Chebbi — « La volonté de vivre », 1933',
    en: 'Abou el-Kacem Chebbi — “The Will to Live”, 1933',
  },
  'أيام الثورة': { fr: 'Les jours de la révolution', en: 'The days of the revolution' },
  'الخط الزمني': { fr: 'Chronologie', en: 'Timeline' },
  'كل الأيام التسعة والعشرين': {
    fr: 'Les vingt-neuf jours',
    en: 'All twenty-nine days',
  },
  'كل المعطيات صادرة عن مؤسسة فداء أو عن العائلات. لا يُنشر أيّ محتوى مولَّد آلياً.': {
    fr: 'Toutes les données proviennent de la Fondation Fidaa ou des familles. Aucun contenu généré automatiquement n’est publié.',
    en: 'All data comes from the Fidaa Foundation or the families. No automatically generated content is published.',
  },
  'جارٍ تحميل الأرقام…': { fr: 'Chargement des chiffres…', en: 'Loading the figures…' },
  'جارٍ تحميل الأيام…': { fr: 'Chargement des jours…', en: 'Loading the days…' },

  '✓ تمّ الإقرار': { fr: '✓ Confirmé', en: '✓ Confirmed' },
  'آخر تحديث': { fr: 'Dernière mise à jour', en: 'Last updated' },
  'آخر حفظ:': { fr: 'Dernier enregistrement :', en: 'Last saved:' },
  'ابحث بالاسم أو بالجهة أو بالتاريخ': {
    fr: 'Cherchez par nom, gouvernorat ou date',
    en: 'Search by name, governorate or date',
  },
  'إبراز الروابط': { fr: 'Souligner les liens', en: 'Underline links' },
  'أبلغ عن نصب تذكاري': { fr: 'Signaler un mémorial', en: 'Report a memorial' },
  'الإحداثيات': { fr: 'Coordonnées', en: 'Coordinates' },
  'الاستشهاد': { fr: 'Citation', en: 'Citation' },
  'الاستشهاد بالبيانات': { fr: 'Citer les données', en: 'Citing the data' },
  'الاسم كما في السجل': { fr: 'Le nom tel qu’il figure au registre', en: 'The name as recorded' },
  'الأسماء التي يحفظها': { fr: 'Les noms qu’il honore', en: 'The names it honours' },
  'الإصدار': { fr: 'Version', en: 'Version' },
  'الإصدار {version}': { fr: 'Version {version}', en: 'Version {version}' },
  'الإطار القانوني وحقوقك': { fr: 'Cadre juridique et vos droits', en: 'Legal framework and your rights' },
  'الإعدادات': { fr: 'Réglages', en: 'Settings' },
  'الأقدم أولاً': { fr: 'Plus anciens d’abord', en: 'Oldest first' },
  'الأحدث أولاً': { fr: 'Plus récents d’abord', en: 'Newest first' },
  'الأم': { fr: 'La mère', en: 'Mother' },
  'الأب': { fr: 'Le père', en: 'Father' },
  'الابن أو الابنة': { fr: 'Fils ou fille', en: 'Child' },
  'الأخ أو الأخت': { fr: 'Frère ou sœur', en: 'Sibling' },
  'الزوج أو الزوجة': { fr: 'Conjoint·e', en: 'Spouse' },
  'قريب': { fr: 'Proche', en: 'Relative' },
  'صديق': { fr: 'Ami·e', en: 'Friend' },
  'رابط آخر': { fr: 'Autre lien', en: 'Other link' },
  'الأم، الأب، الأخ، الصديق…': {
    fr: 'La mère, le père, le frère, un ami…',
    en: 'Mother, father, sibling, friend…',
  },
  'الأماكن التي تحفظ الأسماء': {
    fr: 'Les lieux qui gardent les noms',
    en: 'The places that keep the names',
  },
  'الأمان والاستضافة': { fr: 'Sécurité et hébergement', en: 'Security and hosting' },
  'الأيام التسعة والعشرون': { fr: 'Les vingt-neuf jours', en: 'The twenty-nine days' },
  'الباحثون فقط، دون نشر': {
    fr: 'Chercheurs uniquement, sans publication',
    en: 'Researchers only, not published',
  },
  'البحث في السجل': { fr: 'Recherche dans le registre', en: 'Search the register' },
  'البيانات المحفوظة للعمل دون اتصال': {
    fr: 'Données enregistrées pour un usage hors ligne',
    en: 'Data saved for offline use',
  },
  'البيانات المفتوحة': { fr: 'Données ouvertes', en: 'Open data' },
  'البيانات المفتوحة والـAPI': { fr: 'Données ouvertes et API', en: 'Open data and API' },
  'التحميل': { fr: 'Téléchargement', en: 'Download' },
  'التوزيع حسب التاريخ': { fr: 'Répartition par date', en: 'Distribution by date' },
  'التوزيع حسب الجهة': { fr: 'Répartition par gouvernorat', en: 'Distribution by governorate' },
  'التوزيع حسب العمر': { fr: 'Répartition par âge', en: 'Distribution by age' },
  'التونسية (دارجة)': { fr: 'Tunisien (darija)', en: 'Tunisian (Darija)' },
  'الجهات': { fr: 'Gouvernorats', en: 'Governorates' },
  'الجهاز': { fr: 'Appareil', en: 'Device' },
  'الجهة': { fr: 'Gouvernorat', en: 'Governorate' },
  'الجهة: {name}': { fr: 'Gouvernorat : {name}', en: 'Governorate: {name}' },
  'الذاكرة': { fr: 'Mémoire', en: 'Memory' },
  'الرقم': { fr: 'Numéro', en: 'Number' },
  'الرقم:': { fr: 'Numéro :', en: 'Number:' },
  'الرمز والاسم بثلاث لغات، وخطّ الطول والعرض.': {
    fr: 'Le code et le nom en trois langues, ainsi que la latitude et la longitude.',
    en: 'The code and name in three languages, plus latitude and longitude.',
  },
  'الرمز يظهر في رسالة التأكيد بعد الإرسال.': {
    fr: 'Le code apparaît dans le message de confirmation après l’envoi.',
    en: 'The code appears in the confirmation message after submission.',
  },
  'السجل بالأرقام': { fr: 'Le registre en chiffres', en: 'The register in figures' },
  'السجل — CSV': { fr: 'Registre — CSV', en: 'Register — CSV' },
  'السجل — GeoJSON': { fr: 'Registre — GeoJSON', en: 'Register — GeoJSON' },
  'السجل — JSON': { fr: 'Registre — JSON', en: 'Register — JSON' },
  'السيرة': { fr: 'Biographie', en: 'Biography' },
  'السيرة، الصور، الشهادات المنشورة، النصب المرتبطة.': {
    fr: 'La biographie, les photos, les témoignages publiés et les mémoriaux associés.',
    en: 'Biography, photos, published testimonies and linked memorials.',
  },
  'الشهداء حسب الجهة': { fr: 'Les martyrs par gouvernorat', en: 'Martyrs by governorate' },
  'الشهيد:': { fr: 'Martyr :', en: 'Martyr:' },
  'الصور والوثائق': { fr: 'Photos et documents', en: 'Photos and documents' },
  'العنوان': { fr: 'Adresse', en: 'Address' },
  'العنوان الأساسي': { fr: 'Adresse principale', en: 'Primary address' },
  'إلغاء': { fr: 'Annuler', en: 'Cancel' },
  'القراءة والحركة': { fr: 'Lecture et mouvement', en: 'Reading and motion' },
  'اللغة': { fr: 'Langue', en: 'Language' },
  'اللغة وإمكانية الوصول': { fr: 'Langue et accessibilité', en: 'Language and accessibility' },
  'اللغة، حجم النص، التباعد، تقليل الحركة': {
    fr: 'Langue, taille du texte, espacement, réduction des animations',
    en: 'Language, text size, spacing, reduced motion',
  },
  'المجاميع، والتوزيع حسب الجهة واليوم والعمر.': {
    fr: 'Les totaux et la répartition par gouvernorat, par jour et par âge.',
    en: 'Totals and distribution by governorate, day and age.',
  },
  'المسؤول عن المعالجة': { fr: 'Responsable du traitement', en: 'Data controller' },
  'المشاركة': { fr: 'Participation', en: 'Participation' },
  'المنصّة': { fr: 'La plateforme', en: 'The platform' },
  'الموقع': { fr: 'Emplacement', en: 'Location' },
  'الميلاد': { fr: 'Naissance', en: 'Birth' },
  'النشر العلني على الموقع': {
    fr: 'Publication ouverte sur le site',
    en: 'Public on the website',
  },
  'النصب — CSV': { fr: 'Mémoriaux — CSV', en: 'Memorials — CSV' },
  'النصب التذكارية': { fr: 'Mémoriaux', en: 'Memorials' },
  'الطبقات': { fr: 'Couches', en: 'Layers' },
  'الشهداء': { fr: 'Martyrs', en: 'Martyrs' },
  'أسماء الجهات': { fr: 'Noms des gouvernorats', en: 'Governorate names' },
  'من الذاكرة المصوّرة': { fr: 'De la mémoire en images', en: 'From the visual memory' },
  'صور توضيحية من النصب التذكارية التجريبية.': {
    fr: 'Images d’illustration des mémoriaux de démonstration.',
    en: 'Illustrative images from the demonstration memorials.',
  },
  'المظهر': { fr: 'Apparence', en: 'Appearance' },
  'فاتح': { fr: 'Clair', en: 'Light' },
  'داكن': { fr: 'Sombre', en: 'Dark' },
  'حسب الجهاز': { fr: 'Selon l’appareil', en: 'Device setting' },
  'فاتح أو داكن أو حسب الجهاز': {
    fr: 'Clair, sombre ou selon l’appareil',
    en: 'Light, dark or device setting',
  },
  'اختيار المظهر يعيد تحميل التطبيق لتطبيقه على كل الشاشات.': {
    fr: 'Changer d’apparence recharge l’application pour l’appliquer à tous les écrans.',
    en: 'Changing the appearance reloads the app so it applies everywhere.',
  },
  'حجم النقطة = عدد الشهداء · الماسة = نصب تذكاري': {
    fr: 'Taille du point = nombre de martyrs · losange = mémorial',
    en: 'Dot size = number of martyrs · diamond = memorial',
  },
  'اضغط جهة لتكبيرها وعرض ملفّاتها.': {
    fr: 'Touchez un gouvernorat pour zoomer et voir ses dossiers.',
    en: 'Tap a governorate to zoom in and see its records.',
  },
  'عرض كامل البلاد': { fr: 'Voir tout le pays', en: 'Show the whole country' },
  '{n} شهداء هنا': { fr: '{n} martyrs ici', en: '{n} martyrs here' },
  '{n} من الشهداء هنا': { fr: '{n} martyrs ici', en: '{n} martyrs here' },
  'اضغط لتكبير المنطقة': {
    fr: 'Touchez pour agrandir la zone',
    en: 'Tap to enlarge the area',
  },
  'اضغط لقراءة الأسماء': {
    fr: 'Touchez pour lire les noms',
    en: 'Tap to read the names',
  },
  '{n} شهداء في هذه المجموعة': {
    fr: '{n} martyrs dans ce groupe',
    en: '{n} martyrs in this group',
  },
  '{n} من الشهداء في هذه المجموعة': {
    fr: '{n} martyrs dans ce groupe',
    en: '{n} martyrs in this group',
  },
  'إغلاق المجموعة': { fr: 'Fermer le groupe', en: 'Close the group' },
  'أسماء الشهداء في هذا الموضع، بترتيب الملفّ:': {
    fr: 'Les noms des martyrs à cet endroit, dans l’ordre du registre :',
    en: 'The martyrs’ names at this place, in register order:',
  },
  'اضغط مجموعة لقراءة أسمائها، أو جهة من القائمة لعرض ملفّاتها.': {
    fr: 'Touchez un groupe pour lire ses noms, ou un gouvernorat dans la liste pour voir ses dossiers.',
    en: 'Tap a group to read its names, or a governorate in the list to see its records.',
  },
  'كلّ نور هو شهيد في موضع استشهاده المسجّل. تُجمع الأنوار المتقاربة في دوائر مرقّمة يمكن فتحها لقراءة الأسماء، والقائمة أسفل الخريطة تعرض التوزيع حسب الجهة.': {
    fr: 'Chaque lumière est un martyr à son lieu de martyre enregistré. Les lumières proches sont réunies en cercles numérotés que l’on peut ouvrir pour lire les noms ; la liste sous la carte montre la répartition par gouvernorat.',
    en: 'Each light is a martyr at their recorded place of martyrdom. Nearby lights are gathered into numbered circles you can open to read the names; the list below the map shows the distribution by governorate.',
  },
  'المواضع هي إحداثيات الاستشهاد المسجّلة والنصب التذكارية، لا رموز تقريبية. القائمة أسفل الخريطة تعرض المحتوى نفسه نصّاً وتعمل بلوحة المفاتيح.': {
    fr: 'Les positions sont les coordonnées enregistrées du martyre et des mémoriaux, pas des symboles approximatifs. La liste sous la carte donne le même contenu en texte et fonctionne au clavier.',
    en: 'Positions are the recorded martyrdom and memorial coordinates, not approximate symbols. The list below the map gives the same content as text and works by keyboard.',
  },
  'نقطة = شهيد · دائرة = مجموعة · ماسة = نصب تذكاري': {
    fr: 'Point = martyr · cercle = groupe · losange = mémorial',
    en: 'Dot = martyr · circle = group · diamond = memorial',
  },
  'اضغط مجموعة لتكبيرها، أو جهة من القائمة لعرض ملفّاتها.': {
    fr: 'Touchez un groupe pour zoomer, ou un gouvernorat dans la liste pour voir ses dossiers.',
    en: 'Tap a group to zoom, or a governorate in the list to see its records.',
  },
  'كلّ نور هو شهيد في موضع استشهاده المسجّل، وحجمه بعدد الشهداء في الجهة. اختر جهة من القائمة أو كبّر الخريطة لتقرأ الملفّات.': {
    fr: 'Chaque lumière est un martyr à son lieu de martyre enregistré, et sa taille suit le nombre de martyrs du gouvernorat. Choisissez un gouvernorat dans la liste ou zoomez la carte pour lire les dossiers.',
    en: 'Each light is a martyr at their recorded place of martyrdom, sized by the number of martyrs in the governorate. Pick a governorate in the list or zoom the map to read the records.',
  },
  'المواضع هي إحداثيات الاستشهاد المسجّلة والنصب التذكارية، لا رموز تقريبية. تُجمع النقاط المتقاربة عند التكبير الصغير وتنفصل عند التكبير، والقائمة أسفل الخريطة تعرض المحتوى نفسه نصّاً.': {
    fr: 'Les positions sont les coordonnées enregistrées du martyre et des mémoriaux, pas des symboles approximatifs. Les points proches se regroupent quand on dézoome et se séparent quand on zoome ; la liste sous la carte donne le même contenu en texte.',
    en: 'Positions are the recorded martyrdom and memorial coordinates, not approximate symbols. Nearby points group when zoomed out and separate when zoomed in; the list below the map gives the same content as text.',
  },
  'أدوات الخريطة': { fr: 'Outils de la carte', en: 'Map tools' },
  'تكبير الخريطة': { fr: 'Zoomer la carte', en: 'Zoom in the map' },
  'تصغير الخريطة': { fr: 'Dézoomer la carte', en: 'Zoom out the map' },
  'رسم تخطيطي لتونس انطلاقاً من المعطيات الجغرافية المفتوحة: النقطة في مركز الجهة تقريباً، لا في موقع محدّد بدقّة. القائمة أسفل الخريطة تعرض المحتوى نفسه نصّاً وتعمل بلوحة المفاتيح.': {
    fr: 'Schéma de la Tunisie à partir des données géographiques ouvertes : le point est approximativement au centre du gouvernorat, pas à un site précis. La liste sous la carte donne le même contenu en texte et fonctionne au clavier.',
    en: 'A schematic of Tunisia from open geographic data: the point is roughly at the governorate centre, not a precise site. The list below the map gives the same content as text and works by keyboard.',
  },
  'النصب التذكارية المرتبطة': { fr: 'Mémoriaux associés', en: 'Linked memorials' },
  'إلى': { fr: 'Au', en: 'To' },
  'اليوم': { fr: 'Aujourd’hui', en: 'Today' },
  'أماكن الذاكرة': { fr: 'Lieux de mémoire', en: 'Places of memory' },
  'أنوار الذاكرة': { fr: 'Lumières de la mémoire', en: 'Lights of memory' },
  'انتهت مهلة الاتصال بالخادم.': {
    fr: 'Le délai de connexion au serveur a expiré.',
    en: 'The connection to the server timed out.',
  },
  'بحث في السجل': { fr: 'Recherche dans le registre', en: 'Search the register' },
  'بحسب رمز التتبّع': { fr: 'Avec le code de suivi', en: 'With the tracking code' },
  'بصمة الملفّ': { fr: 'Empreinte du dossier', en: 'Record fingerprint' },
  'بلغة واضحة للعائلات': {
    fr: 'En langage clair, pour les familles',
    en: 'In plain language, for families',
  },
  'تباعد مريح': { fr: 'Espacement confortable', en: 'Comfortable spacing' },
  'تُحفظ على جهازك فقط': { fr: 'Enregistré sur votre appareil uniquement', en: 'Saved on your device only' },
  'تُحفظ على هذا الجهاز فقط': { fr: 'Enregistré sur cet appareil uniquement', en: 'Saved on this device only' },
  'تحميل المزيد': { fr: 'Charger la suite', en: 'Load more' },
  'تصفّح السجل': { fr: 'Parcourir le registre', en: 'Browse the register' },
  'تعذّر الاتصال بالشبكة. تحقّق من اتصالك.': {
    fr: 'Impossible de joindre le réseau. Vérifiez votre connexion.',
    en: 'Could not reach the network. Check your connection.',
  },
  'حدث خطأ في الخادم. أعد المحاولة بعد قليل.': {
    fr: 'Le serveur a rencontré une erreur. Réessayez dans un instant.',
    en: 'The server had a problem. Try again in a moment.',
  },
  'هذه الصفحة غير موجودة أو لم تعد منشورة.': {
    fr: "Cette page n'existe pas ou n'est plus publiée.",
    en: 'This page does not exist or is no longer published.',
  },
  'طلبات كثيرة في وقت قصير. انتظر قليلاً ثم أعد المحاولة.': {
    fr: 'Trop de demandes en peu de temps. Patientez un peu puis réessayez.',
    en: 'Too many requests in a short time. Wait a little, then try again.',
  },
  'تعذّر البحث.': { fr: 'La recherche a échoué.', en: 'The search failed.' },
  'تعذّر تحميل المحتوى': { fr: 'Impossible de charger le contenu', en: 'Could not load the content' },
  'تُعرض النتائج الأولى فقط.': { fr: 'Seuls les premiers résultats sont affichés.', en: 'Only the first results are shown.' },
  'تقرأها المؤسسة للتثبّت من الوقائع والموافقة.': {
    fr: 'La Fondation la lit pour vérifier les faits et le consentement.',
    en: 'The foundation reads it to check the facts and consent.',
  },
  'تقليل الحركة': { fr: 'Réduire les animations', en: 'Reduce motion' },
  'تمّ المسح': { fr: 'Effacé', en: 'Cleared' },
  'تُنشر بموافقة صريحة ودون ذكر بيانات الاتصال': {
    fr: 'Publié avec un consentement explicite, sans aucune coordonnée',
    en: 'Published with explicit consent and no contact details',
  },
  'جارٍ البحث في السجل…': { fr: 'Recherche dans le registre…', en: 'Searching the register…' },
  'جارٍ البحث…': { fr: 'Recherche…', en: 'Searching…' },
  'جارٍ تحميل الإحصائيات…': { fr: 'Chargement des statistiques…', en: 'Loading statistics…' },
  'جارٍ تحميل الخريطة…': { fr: 'Chargement de la carte…', en: 'Loading the map…' },
  'جارٍ تحميل النصب…': { fr: 'Chargement des mémoriaux…', en: 'Loading memorials…' },
  'جارٍ فتح الملفّ…': { fr: 'Ouverture du dossier…', en: 'Opening the record…' },
  'جرّب جهة أخرى، أو اعرض كل النصب التذكارية.': {
    fr: 'Essayez un autre gouvernorat, ou affichez tous les mémoriaux.',
    en: 'Try another governorate, or show all memorials.',
  },
  'جرّب على الموقع': { fr: 'Essayer sur le site', en: 'Try on the website' },
  'جرّب كتابة الاسم بالعربية أو بالفرنسية، أو أزل تصفية الجهة.': {
    fr: 'Essayez le nom en arabe ou en français, ou retirez le filtre de gouvernorat.',
    en: 'Try the name in Arabic or French, or remove the governorate filter.',
  },
  'جهة': { fr: 'Gouvernorat', en: 'Governorate' },
  '{n} جهة': { fr: '{n} gouvernorats', en: '{n} governorates' },
  'حجم النص': { fr: 'Taille du texte', en: 'Text size' },
  'حدث خطأ غير متوقّع. أعد المحاولة.': {
    fr: 'Une erreur inattendue est survenue. Réessayez.',
    en: 'An unexpected error occurred. Try again.',
  },
  'حسب الاسم': { fr: 'Par nom', en: 'By name' },
  'حفظ المسوّدة': { fr: 'Enregistrer le brouillon', en: 'Save the draft' },
  'حكاية النصب': { fr: 'L’histoire du mémorial', en: 'The memorial’s story' },
  'حماية المعطيات': { fr: 'Protection des données', en: 'Data protection' },
  'حماية المعطيات الشخصية': {
    fr: 'Protection des données personnelles',
    en: 'Personal data protection',
  },
  'خريطة تونس: الشهداء حسب الجهة والنصب التذكارية': {
    fr: 'Carte de la Tunisie : martyrs par gouvernorat et mémoriaux',
    en: 'Map of Tunisia: martyrs by governorate and memorials',
  },
  'خطأ من الخادم (': { fr: 'Erreur du serveur (', en: 'Server error (' },
  'دون أيّ تبرّع مالي': { fr: 'Sans aucun don financier', en: 'With no financial donation' },
  'رسالة الشمعة (اختياري)': { fr: 'Message de la bougie (facultatif)', en: 'Candle message (optional)' },
  'اليوم {n}': { fr: 'Jour {n}', en: 'Day {n}' },
  '{n} جهة · {m} ملفّاً': { fr: '{n} gouvernorats · {m} dossiers', en: '{n} governorates · {m} records' },
  '{n} عنصراً': { fr: '{n} éléments', en: '{n} items' },
  '{n} اسماً': { fr: '{n} noms', en: '{n} names' },
  'مؤسسة فداء، «أثر — السجل الرقمي لذاكرة الثورة»، الملفّ ATH-0017، {url}/m/ATH-0017 (تاريخ الاطّلاع: …).': {
    fr: 'Fondation Fidaa, « Athar — Registre numérique de la mémoire de la révolution », dossier ATH-0017, {url}/m/ATH-0017 (date de consultation : …).',
    en: 'Fidaa Foundation, “Athar — Digital register of the memory of the revolution”, record ATH-0017, {url}/m/ATH-0017 (date accessed: …).',
  },

  'رمز التتبّع': { fr: 'Code de suivi', en: 'Tracking code' },
  'رمز التتبّع يتكوّن من ستّة أحرف أو أرقام على الأقلّ.': {
    fr: 'Le code de suivi compte au moins six lettres ou chiffres.',
    en: 'The tracking code has at least six letters or digits.',
  },
  'زُر نصباً': { fr: 'Visiter un mémorial', en: 'Visit a memorial' },
  'سؤال بلغتك عن السجل': { fr: 'Une question sur le registre, dans votre langue', en: 'A question about the register, in your language' },
  'سؤالك': { fr: 'Votre question', en: 'Your question' },
  'سحب الموافقة': { fr: 'Retirer le consentement', en: 'Withdraw consent' },
  'سحب الموافقة يزيل الشهادة فوراً من الصفحات العلنية. للتحقّق من الهوية، يُطلب منك الرمز ووسيلة الاتصال التي قدّمتها عند الإرسال.': {
    fr: 'Retirer le consentement supprime immédiatement le témoignage des pages publiques. Pour vérifier votre identité, le code et le contact fournis lors de l’envoi vous seront demandés.',
    en: 'Withdrawing consent immediately removes the testimony from public pages. To verify your identity, you will be asked for the code and contact details you provided on submission.',
  },
  'سلامة الملفّ': { fr: 'Intégrité du dossier', en: 'Record integrity' },
  'سنة': { fr: 'ans', en: 'years' },
  '{n} سنة': { fr: '{n} ans', en: '{n} years' },
  'سيُحذف آخر محتوى محفوظ على هذا الجهاز، بما في ذلك شموعك المحلّية.': {
    fr: 'Le dernier contenu enregistré sur cet appareil sera supprimé, y compris vos bougies locales.',
    en: 'The last content saved on this device will be deleted, including your local candles.',
  },
  'سيُحذف آخر محتوى محفوظ على هذا الجهاز، بما في ذلك شموعك المحلّية. لن يؤثّر ذلك في السجل.': {
    fr: 'Le dernier contenu enregistré sur cet appareil sera supprimé, y compris vos bougies locales. Le registre n’en sera pas affecté.',
    en: 'The last content saved on this device will be deleted, including your local candles. The register itself is unaffected.',
  },
  'شارك ملفّاً': { fr: 'Partager un dossier', en: 'Share a record' },
  'شروط إعادة الاستعمال': { fr: 'Conditions de réutilisation', en: 'Reuse conditions' },
  'شمعة ذكرى': { fr: 'Bougie du souvenir', en: 'Memorial candle' },
  'شمعة ذكرى مضاءة': { fr: 'Bougie du souvenir allumée', en: 'Memorial candle, lit' },
  'شمعة ذكرى غير مضاءة': { fr: 'Bougie du souvenir éteinte', en: 'Memorial candle, unlit' },
  'شمعة ذكرى مضاءة أمام قوس تونسي، مع غصن زيتون وياسمين': {
    fr: 'Bougie du souvenir allumée devant une arche tunisienne, entourée d’une couronne de jasmin et d’olivier, avec 29 points pour les jours de la révolution',
    en: 'Memorial candle lit before a Tunisian arch, circled by a jasmine and olive wreath, with 29 beads for the days of the revolution',
  },
  'شمعة ذكرى غير مضاءة أمام قوس تونسي، مع غصن زيتون وياسمين': {
    fr: 'Bougie du souvenir éteinte devant une arche tunisienne, entourée d’une couronne de jasmin et d’olivier, avec 29 points pour les jours de la révolution',
    en: 'Memorial candle unlit before a Tunisian arch, circled by a jasmine and olive wreath, with 29 beads for the days of the revolution',
  },
  '29 يوماً · 17 ديسمبر 2010 — 14 جانفي 2011': {
    fr: '29 jours · 17 décembre 2010 — 14 janvier 2011',
    en: '29 days · 17 December 2010 — 14 January 2011',
  },
  'دفءٌ لأمّهات الشهداء': {
    fr: 'Une chaleur pour les mères des martyrs',
    en: 'Warmth for the martyrs’ mothers',
  },
  'تُحفظ الشموع المضاءة هنا على هذا الجهاز، ولا تُرسل إلى السجل العام.': {
    fr: 'Les bougies allumées ici sont conservées sur cet appareil et ne sont pas envoyées au registre public.',
    en: 'Candles lit here are kept on this device and are not sent to the public register.',
  },
  'شمعة صامتة': { fr: 'Bougie silencieuse', en: 'Silent candle' },
  'شمعة واحدة، واسم واحد. اكتب ما تريد أن يبقى، ثم أشعل الشمعة.': {
    fr: 'Une bougie, un nom. Écrivez ce que vous voulez qui demeure, puis allumez la bougie.',
    en: 'One candle, one name. Write what you want to remain, then light the candle.',
  },
  '{n} شمعة': { fr: '{n} bougies', en: '{n} candles' },
  'شموع هذا الجهاز': { fr: 'Les bougies de cet appareil', en: 'This device’s candles' },
  'شهادات العائلة': { fr: 'Témoignages de la famille', en: 'Family testimonies' },
  'شهداء هذا اليوم في السجل ←': {
    fr: 'Les martyrs de ce jour dans le registre ←',
    en: 'This day’s martyrs in the register ←',
  },
  'صفحة المتابعة تعمل داخل الموقع الرسمي، لأنّ التحقّق من الرمز مرتبط بجلسة الإرسال وببيانات الاتصال التي قدّمتها. لا تحتفظ المنصّة برموز التتبّع في الواجهة المفتوحة.': {
    fr: 'La page de suivi fonctionne sur le site officiel, car la vérification du code dépend de la session d’envoi et des coordonnées fournies. La plateforme ne conserve pas les codes de suivi dans l’API ouverte.',
    en: 'The tracking page runs on the official site, because verifying the code depends on the submission session and the contact details you provided. The platform does not keep tracking codes in the open API.',
  },
  'صلة القريب:': { fr: 'Lien avec le martyr :', en: 'Relationship:' },
  'صلتك بالشهيد': { fr: 'Votre lien avec le martyr', en: 'Your relationship to the martyr' },
  'صورة': { fr: 'Photo', en: 'Photo' },
  'ظهرت في ملفّ الشهيد بعد الموافقة.': {
    fr: 'Publié dans le dossier du martyr après consentement.',
    en: 'Appeared in the martyr’s record after consent.',
  },
  'عادي': { fr: 'Normal', en: 'Normal' },
  'عرض النصّ الفرنسي': { fr: 'Afficher le texte français', en: 'Show the French text' },
  'إخفاء النصّ الفرنسي': { fr: 'Masquer le texte français', en: 'Hide the French text' },
  'عرض ملفّ الشهيد': { fr: 'Ouvrir le dossier du martyr', en: 'Open the martyr’s record' },
  'عرض ملفّات الجهة': { fr: 'Voir les dossiers du gouvernorat', en: 'See the governorate’s records' },
  'عمل مشترك': { fr: 'Œuvre commune', en: 'Shared work' },
  'عند إرسال شهادة من الموقع، تحصل على رمز تتبّع. به تعرف ما وصلت إليه، وبه أيضاً تسحب موافقتك إن أردت.': {
    fr: 'Quand vous envoyez un témoignage depuis le site, vous recevez un code de suivi. Il vous dit où en est votre envoi et permet aussi de retirer votre consentement.',
    en: 'When you submit a testimony from the website, you receive a tracking code. It tells you where things stand, and lets you withdraw your consent if you wish.',
  },
  'فتح الملفّ المرفق': { fr: 'Ouvrir la pièce jointe', en: 'Open the attachment' },
  'فتح الملفّ على الموقع': { fr: 'Ouvrir le dossier sur le site', en: 'Open the record on the website' },
  'فتح النصب على الموقع': { fr: 'Ouvrir le mémorial sur le site', en: 'Open the memorial on the website' },
  'فتح النموذج الرسمي': { fr: 'Ouvrir le formulaire officiel', en: 'Open the official form' },
  'فتح تبويب السجل': { fr: 'Ouvrir l’onglet du registre', en: 'Open the register tab' },
  'فتح صفحة المتابعة': { fr: 'Ouvrir la page de suivi', en: 'Open the tracking page' },
  'فضاء الشهادات': { fr: 'L’espace des témoignages', en: 'The testimony space' },
  'في أيّ وقت، من صفحة متابعة الشهادة: أدخل رمز التتبّع ووسيلة الاتصال التي قدّمتها. تُرفع الشهادة فوراً من الصفحات العلنية.': {
    fr: 'À tout moment, depuis la page de suivi : saisissez le code de suivi et le contact fournis. Le témoignage est immédiatement retiré des pages publiques.',
    en: 'At any time, from the tracking page: enter the tracking code and the contact details you gave. The testimony is immediately removed from public pages.',
  },
  'قائمة الأسماء حسب الجهة': { fr: 'Liste des noms par gouvernorat', en: 'List of names by governorate' },
  'قائمة النصب': { fr: 'Liste des mémoriaux', en: 'List of memorials' },
  'قيد المراجعة': { fr: 'En cours de vérification', en: 'Under review' },
  'قيد المراجعة التحريرية — غير متاحة بعد. لا تُضاف ترجمة آلية للنصوص التاريخية ولا للشهادات.': {
    fr: 'En cours de relecture éditoriale — pas encore disponible. Aucune traduction automatique n’est ajoutée aux textes historiques ni aux témoignages.',
    en: 'Pending editorial review — not available yet. No machine translation is added to historical texts or testimonies.',
  },
  'كبير': { fr: 'Grand', en: 'Large' },
  'أكبر': { fr: 'Plus grand', en: 'Larger' },
  'أكبر جداً': { fr: 'Le plus grand', en: 'Largest' },
  'كل الأسماء والسير المعروضة في هذه النسخة التجريبية وهميّة.': {
    fr: 'Tous les noms et récits de cette version de démonstration sont fictifs.',
    en: 'Every name and story in this demonstration version is fictional.',
  },
  'كل الجهات': { fr: 'Tous les gouvernorats', en: 'All governorates' },
  'كل ما نُشر في السجل يمكن قراءته عبر واجهة مفتوحة وموثّقة، بلا حساب وبلا مفتاح، ليبقى هذا الذاكرة في متناول الباحثين والأجيال القادمة.': {
    fr: 'Tout ce qui est publié dans le registre est lisible via une API ouverte et documentée, sans compte ni clé, pour que cette mémoire reste à la portée des chercheurs et des générations futures.',
    en: 'Everything published in the register can be read through an open, documented API, without an account or key, so this memory stays within reach of researchers and future generations.',
  },
  'كلّ نور هو جهة من جهات البلاد، وحجمه بعدد الشهداء المسجّلين فيها. اختر جهة من الخريطة أو من القائمة لتقرأ ملفّاتها.': {
    fr: 'Chaque lumière est un gouvernorat, dimensionnée par le nombre de martyrs qui y sont enregistrés. Choisissez un gouvernorat sur la carte ou dans la liste pour lire ses dossiers.',
    en: 'Each light is a governorate, sized by the number of martyrs recorded there. Choose a governorate on the map or in the list to read its records.',
  },
  'كلمة قصيرة…': { fr: 'Quelques mots…', en: 'A few words…' },
  'كم': { fr: 'combien', en: 'how many' },
  'كيف تساهم': { fr: 'Comment contribuer', en: 'How to contribute' },
  'كيف تسحب موافقتك': { fr: 'Comment retirer votre consentement', en: 'How to withdraw your consent' },
  'لـ{name}': { fr: 'Pour {name}', en: 'For {name}' },
  'لشهداء الثورة': { fr: 'Aux martyrs de la révolution', en: 'To the revolution’s martyrs' },
  'لا تُحفظ أيّ شهادة من دون موافقة صريحة. تختار النطاق: النشر العلني، أو للباحثين فقط دون نشر، أو الأرشيف فقط. ولا يمكن نشر نصّ قبل مراجعة المؤسسة.': {
    fr: 'Aucun témoignage n’est conservé sans consentement explicite. Vous choisissez la portée : publication ouverte, chercheurs uniquement sans publication, ou archives uniquement. Aucun texte n’est publié avant relecture par la Fondation.',
    en: 'No testimony is kept without explicit consent. You choose the scope: public, researchers only without publication, or archive only. No text is published before the foundation’s review.',
  },
  'لا توجد أحداث': { fr: 'Aucun événement', en: 'No events' },
  'لا توجد بيانات عمريّة.': { fr: 'Aucune donnée par âge.', en: 'No age data.' },
  'لا توجد بيانات يومية.': { fr: 'Aucune donnée quotidienne.', en: 'No daily data.' },
  'لا توجد نتائج': { fr: 'Aucun résultat', en: 'No results' },
  'لا يوجد نصب في هذه الجهة': { fr: 'Aucun mémorial dans ce gouvernorat', en: 'No memorial in this governorate' },
  'لحظة وفاء': { fr: 'Un moment de fidélité', en: 'A moment of remembrance' },
  'لحظة وفاء: شمعة لشهيد بعينه أو لكل الشهداء، مع رسالة إن أردت.': {
    fr: 'Un moment de fidélité : une bougie pour un martyr précis ou pour tous, avec un message si vous le souhaitez.',
    en: 'A moment of remembrance: a candle for one martyr or for all, with a message if you wish.',
  },
  'لكلّ ملفّ رابط دائم (permalink) وبصمة (record_hash) تشهدان على أنّ النصّ لم يتغيّر منذ الاقتباس.': {
    fr: 'Chaque dossier a un lien permanent (permalink) et une empreinte (record_hash) qui attestent que le texte n’a pas changé depuis la citation.',
    en: 'Each record has a permanent link (permalink) and a fingerprint (record_hash) attesting that the text has not changed since it was quoted.',
  },
  'لكلّ ملفّ رابط دائم لا يتغيّر. شاركه ليبقى الاسم حاضراً.': {
    fr: 'Chaque dossier a un lien permanent qui ne change pas. Partagez-le pour que le nom demeure.',
    en: 'Each record has a permanent link that never changes. Share it so the name remains.',
  },
  'لكلّ ملفّ رابط دائم وبصمة تشهد على أنّ النصّ لم يتغيّر منذ الاقتباس. عند الاستشهاد، اذكر الرابط وتاريخ الاطّلاع.': {
    fr: 'Chaque dossier a un lien permanent et une empreinte attestant que le texte n’a pas changé depuis la citation. Pour citer, indiquez le lien et la date de consultation.',
    en: 'Each record has a permanent link and a fingerprint attesting that the text has not changed since it was quoted. When citing, give the link and the date you consulted it.',
  },
  'لكلّ نصب صفحته وحكايته والأسماء التي يحفظها.': {
    fr: 'Chaque mémorial a sa page, son histoire et les noms qu’il honore.',
    en: 'Each memorial has its page, its story and the names it honours.',
  },
  'لكلّ نصب صفحته وحكايته والأسماء التي يحفظها. {n} نصباً في السجل.': {
    fr: 'Chaque mémorial a sa page, son histoire et les noms qu’il honore. {n} mémoriaux au registre.',
    en: 'Each memorial has its page, its story and the names it honours. {n} memorials in the register.',
  },
  'للباحثين والمطوّرين': { fr: 'Pour les chercheurs et les développeurs', en: 'For researchers and developers' },
  'للحالات العاجلة أو لتصحيح معطيات ملفّ، تواصل مع المؤسسة عبر الموقع الرسمي للمنصّة.': {
    fr: 'Pour un cas urgent ou pour corriger les données d’un dossier, contactez la Fondation via le site officiel de la plateforme.',
    en: 'For urgent cases or to correct a record’s data, contact the foundation through the platform’s official website.',
  },
  'للعائلات': { fr: 'Pour les familles', en: 'For families' },
  'للعائلات، بموافقة صريحة': {
    fr: 'Pour les familles, avec consentement explicite',
    en: 'For families, with explicit consent',
  },
  'لم تُربط أسماء بهذا النصب بعد.': {
    fr: 'Aucun nom n’est encore associé à ce mémorial.',
    en: 'No names are linked to this memorial yet.',
  },
  'لم تُنشر أحداث الخط الزمني بعد.': {
    fr: 'Les événements de la chronologie n’ont pas encore été publiés.',
    en: 'The timeline events have not been published yet.',
  },
  'لم تُنشر، مع إمكانية طلب توضيح من المؤسسة.': {
    fr: 'Non publié ; vous pouvez demander une explication à la Fondation.',
    en: 'Not published; you can ask the foundation for an explanation.',
  },
  'لم نجد شيئاً': { fr: 'Nous n’avons rien trouvé', en: 'We found nothing' },
  'لم نجد هذا الملفّ في السجل. ربّما تغيّر رقمه أو لم يُنشر بعد.': {
    fr: 'Ce dossier est introuvable dans le registre. Son numéro a peut-être changé, ou il n’est pas encore publié.',
    en: 'This record is not in the register. Its number may have changed, or it is not published yet.',
  },
  'لم نعثر في السجل الموثّق على ما يطابق «{q}».': {
    fr: 'Le registre documenté ne contient rien qui corresponde à « {q} ».',
    en: 'The documented register contains nothing matching “{q}”.',
  },
  'ما لا يُنشر أبداً': { fr: 'Ce qui n’est jamais publié', en: 'What is never published' },
  'ما نجمعه ولماذا': { fr: 'Ce que nous collectons et pourquoi', en: 'What we collect and why' },
  'ما نحفظه وما لا ننشره': {
    fr: 'Ce que nous conservons et ce que nous ne publions pas',
    en: 'What we keep and what we do not publish',
  },
  'متابعة شهادة': { fr: 'Suivre un témoignage', en: 'Track a testimony' },
  'متوقّف': { fr: 'Désactivé', en: 'Off' },
  'مفعّل': { fr: 'Activé', en: 'On' },
  'مثال: شهداء القصرين في جانفي': {
    fr: 'Exemple : martyrs de Kasserine en janvier',
    en: 'Example: martyrs of Kasserine in January',
  },
  'مثال: ATH-7K2QX': { fr: 'Exemple : ATH-7K2QX', en: 'Example: ATH-7K2QX' },
  'محتوى تجريبي: نصوص الأحداث تُراجعها مؤسسة فداء قبل النشر.': {
    fr: 'Contenu de démonstration : les textes des événements sont relus par la Fondation Fidaa avant publication.',
    en: 'Demonstration content: event texts are reviewed by the Fidaa Foundation before publication.',
  },
  'محجوب': { fr: 'Masqué', en: 'Withheld' },
  'مدّة الحفظ': { fr: 'Durée de conservation', en: 'Retention period' },
  'مرفوض': { fr: 'Refusé', en: 'Rejected' },
  'مسح التصفية': { fr: 'Effacer les filtres', en: 'Clear filters' },
  'مسح المحتوى المحفوظ': { fr: 'Effacer le contenu enregistré', en: 'Clear saved content' },
  'مسوّدة الشهادة': { fr: 'Brouillon du témoignage', en: 'Testimony draft' },
  'مسوّدة شهادة — منصّة أثر': {
    fr: 'Brouillon de témoignage — plateforme Athar',
    en: 'Testimony draft — Athar platform',
  },
  'مشاركة الرسالة': { fr: 'Partager le message', en: 'Share the message' },
  'مطابق': { fr: 'correspondant', en: 'matching' },
  '{n} ملفّ': { fr: '{n} dossiers', en: '{n} records' },
  '{n} ملفّاً مطابقاً لـ«{q}»': {
    fr: '{n} dossiers correspondent à « {q} »',
    en: '{n} records match “{q}”',
  },
  'مع تصفية اختيارية بالجهة عبر region.': {
    fr: 'Avec un filtre facultatif par gouvernorat via region.',
    en: 'With an optional governorate filter via region.',
  },
  'معنى الحالات': { fr: 'Signification des statuts', en: 'What the statuses mean' },
  'مُقترح': { fr: 'Proposé', en: 'Proposed' },
  'اسم الأب': { fr: 'Nom du père', en: 'Father’s name' },
  'الترتيب بالقائمة الرسمية': { fr: 'Rang sur la liste officielle', en: 'Rank on the official list' },
  'تاريخ الاستشهاد': { fr: 'Date du martyre', en: 'Date of martyrdom' },
  'مكان الاستشهاد': { fr: 'Lieu du martyre', en: 'Place of martyrdom' },
  'مكان الميلاد': { fr: 'Lieu de naissance', en: 'Place of birth' },
  'ملفّ الشهيد': { fr: 'Dossier du martyr', en: 'Martyr’s record' },
  'ملفّ شهيد': { fr: 'Dossier de martyr', en: 'Martyr record' },
  'ملفّ واحد': { fr: 'Un dossier', en: 'One record' },
  'نصب واحد': { fr: 'Un mémorial', en: 'One memorial' },
  'ملفّات الشهداء': { fr: 'Dossiers des martyrs', en: 'Martyrs’ records' },
  '{n} من الشهداء': { fr: '{n} martyrs', en: '{n} martyrs' },
  'من': { fr: 'Du', en: 'From' },
  'من {from} إلى {to}': { fr: 'Du {from} au {to}', en: 'From {from} to {to}' },
  'من 17 ديسمبر 2010 إلى 14 جانفي 2011: الأحداث كما وثّقتها المؤسسة، ولكلّ يوم شهداؤه في السجل.': {
    fr: 'Du 17 décembre 2010 au 14 janvier 2011 : les événements tels que la Fondation les a documentés, chaque jour avec ses martyrs au registre.',
    en: 'From 17 December 2010 to 14 January 2011: the events as the foundation documented them, each day with its martyrs in the register.',
  },
  'منشور': { fr: 'Publié', en: 'Published' },
  'موافقتك ونطاقاتها الثلاثة': {
    fr: 'Votre consentement et ses trois portées',
    en: 'Your consent and its three scopes',
  },
  'نتائج البحث': { fr: 'Résultats de recherche', en: 'Search results' },
  'نسخة تجريبية: الأسماء والسير المعروضة وهميّة ولا تخصّ أشخاصاً حقيقيين.': {
    fr: 'Version de démonstration : les noms et récits affichés sont fictifs et ne désignent aucune personne réelle.',
    en: 'Demonstration version: the names and stories shown are fictional and refer to no real person.',
  },
  'نسخة تجريبية: كل الأسماء والسير والشهادات المعروضة وهميّة ولا تخصّ أشخاصاً حقيقيين.': {
    fr: 'Version de démonstration : tous les noms, récits et témoignages affichés sont fictifs et ne désignent aucune personne réelle.',
    en: 'Demonstration version: every name, story and testimony shown is fictional and refers to no real person.',
  },
  'نطاق الموافقة': { fr: 'Portée du consentement', en: 'Consent scope' },
  'نطاق الموافقة:': { fr: 'Portée du consentement :', en: 'Consent scope:' },
  'نقاط الوصول': { fr: 'Points d’accès', en: 'Endpoints' },
  'نهاية النتائج': { fr: 'Fin des résultats', en: 'End of results' },
  'هذه الصفحة مكتوبة للعائلات بلغة واضحة: ما نجمعه، ولماذا، وما يبقى بين يديك.': {
    fr: 'Cette page est écrite pour les familles, en langage clair : ce que nous collectons, pourquoi, et ce qui reste entre vos mains.',
    en: 'This page is written for families, in plain language: what we collect, why, and what stays in your hands.',
  },
  'هذه المنصّة لا تجمع أيّ تبرّع. من يرغب في دعم عائلات الشهداء يتوجّه إلى القنوات الرسمية لمؤسسة فداء.': {
    fr: 'Cette plateforme ne collecte aucun don. Pour soutenir les familles des martyrs, adressez-vous aux canaux officiels de la Fondation Fidaa.',
    en: 'This platform collects no donations. To support the martyrs’ families, use the Fidaa Foundation’s official channels.',
  },
  'واجهة أثر المفتوحة للقراءة فقط، ولا تستقبل شهادات. حضّر النصّ هنا، ثم أرسله من النموذج الرسمي ليحصل على رمز تتبّع.': {
    fr: 'L’API ouverte d’Athar est en lecture seule et ne reçoit pas de témoignages. Préparez le texte ici, puis envoyez-le via le formulaire officiel pour obtenir un code de suivi.',
    en: 'Athar’s open API is read-only and does not accept testimonies. Prepare the text here, then send it through the official form to get a tracking code.',
  },
  'وثيقة': { fr: 'Document', en: 'Document' },
  'وصف الواجهة': { fr: 'Description de l’API', en: 'API description' },
  'وصف الواجهة — OpenAPI': { fr: 'Description de l’API — OpenAPI', en: 'API description — OpenAPI' },
  'وصلت الشهادة وتنتظر أن تدخل المراجعة.': {
    fr: 'Le témoignage est arrivé et attend la relecture.',
    en: 'The testimony arrived and is waiting for review.',
  },
  'يزيد تباعد السطور والفقرات.': {
    fr: 'Augmente l’espacement des lignes et des paragraphes.',
    en: 'Increases line and paragraph spacing.',
  },
  'يُظهر كل رابط داخل النصوص بخطّ تحت.': {
    fr: 'Souligne chaque lien dans les textes.',
    en: 'Underlines every link inside text.',
  },
  'يوقف الحركات والانتقالات غير الضرورية.': {
    fr: 'Arrête les animations et transitions non essentielles.',
    en: 'Stops unnecessary animations and transitions.',
  },
  'يكبّر كل نصوص التطبيق': {
    fr: 'Agrandit tous les textes de l’application',
    en: 'Enlarges every text in the app',
  },
  'API وملفّات للتحميل': { fr: 'API et fichiers à télécharger', en: 'API and downloadable files' },
  'GET فقط': { fr: 'GET uniquement', en: 'GET only' },
  'OpenAPI 3.1 كامل، تُشتقّ منه هذه الصفحة.': {
    fr: 'OpenAPI 3.1 complet, dont cette page est dérivée.',
    en: 'A complete OpenAPI 3.1 document, from which this page is derived.',
  },
  'q، region، from، to، place، sort، page، page_size. نتيجة موزّعة على صفحات.': {
    fr: 'q, region, from, to, place, sort, page, page_size. Résultat paginé.',
    en: 'q, region, from, to, place, sort, page, page_size. Paginated result.',
  },
  'أشعلتُ شمعة ذكرى {target} في «أثر» — السجل الرقمي لذاكرة الثورة.{body}': {
    fr: 'J’ai allumé une bougie du souvenir {target} sur Athar — le registre numérique de la mémoire de la révolution.{body}',
    en: 'I lit a memorial candle {target} on Athar — the digital register of the revolution’s memory.{body}',
  },
  'في السجل: {n} شمعة أُضيئت حتى اليوم.': {
    fr: 'Au registre : {n} bougies allumées à ce jour.',
    en: 'In the register: {n} candles lit so far.',
  },
  'اليوم الأعلى: {date} ({n})': { fr: 'Jour le plus élevé : {date} ({n})', en: 'Busiest day: {date} ({n})' },

  '17 ديسمبر 2010 — 14 جانفي 2011': {
    fr: '17 décembre 2010 — 14 janvier 2011',
    en: '17 December 2010 — 14 January 2011',
  },
  '29 يوماً': { fr: '29 jours', en: '29 days' },
  'أحداث 17 ديسمبر 2010 — 14 جانفي 2011.': {
    fr: 'Les événements du 17 décembre 2010 au 14 janvier 2011.',
    en: 'Events from 17 December 2010 to 14 January 2011.',
  },
  'إحصائيات': { fr: 'Statistiques', en: 'Statistics' },
  'الإحصائيات': { fr: 'Statistiques', en: 'Statistics' },
  'اختر شهيداً من السجل': { fr: 'Choisir un martyr dans le registre', en: 'Choose a martyr from the register' },
  'اسأل الأثر': { fr: 'Demander à Athar', en: 'Ask Athar' },
  'اسأل بلغة طبيعية على الموقع': {
    fr: 'Poser une question en langage naturel sur le site',
    en: 'Ask a natural-language question on the website',
  },
  'استجابة غير صالحة من الخادم.': {
    fr: 'Réponse invalide du serveur.',
    en: 'Invalid response from the server.',
  },
  'استجابة فارغة من الخادم.': {
    fr: 'Réponse vide du serveur.',
    en: 'Empty response from the server.',
  },
  'استعادة الإعدادات الافتراضية': {
    fr: 'Rétablir les réglages par défaut',
    en: 'Restore default settings',
  },
  'اسم الشهيد': { fr: 'Nom du martyr', en: 'Martyr’s name' },
  'اسم، جهة، مكان…': { fr: 'Nom, gouvernorat, lieu…', en: 'Name, governorate, place…' },
  'أشعل الشمعة': { fr: 'Allumer la bougie', en: 'Light the candle' },
  'أشعل شمعة': { fr: 'Allumer une bougie', en: 'Light a candle' },
  'أشعل شمعة أخرى': { fr: 'Allumer une autre bougie', en: 'Light another candle' },
  'أُشعلت شمعة على هذا الجهاز. يمكنك مشاركة الرسالة مع من تحبّ.': {
    fr: 'Une bougie a été allumée sur cet appareil. Vous pouvez partager le message.',
    en: 'A candle was lit on this device. You can share the message.',
  },
  'اضغط مطوّلاً لتنسخ العنوان.': {
    fr: 'Appuyez longuement pour copier l’adresse.',
    en: 'Press and hold to copy the address.',
  },
  'إعدادات إضافية، لا تعوّض إمكانية الوصول الافتراضية': {
    fr: 'Des réglages en plus, qui ne remplacent pas l’accessibilité par défaut',
    en: 'Extra settings that do not replace default accessibility',
  },
  'أُقرّ بأنّني من عائلة الشهيد أو من أقاربه، وأوافق صراحةً على أن تحفظ مؤسسة فداء هذه الشهادة وتستعملها في حدود النطاق المختار. وأعلم أنّ لي أن أسحب موافقتي في أيّ وقت.': {
    fr: 'Je déclare être de la famille du martyr ou un proche, et je consens explicitement à ce que la Fondation Fidaa conserve ce témoignage et l’utilise dans les limites de la portée choisie. Je sais pouvoir retirer mon consentement à tout moment.',
    en: 'I declare that I am family or a relative of the martyr, and I explicitly consent to the Fidaa Foundation keeping this testimony and using it within the scope I chose. I know I may withdraw my consent at any time.',
  },
  'أُقرّ بذلك': { fr: 'Je le confirme', en: 'I confirm this' },
  'إقرار الموافقة': { fr: 'Confirmation du consentement', en: 'Consent confirmation' },
  'اكتب سؤالك بكلماتك: اسم، جهة، مكان أو تاريخ. الجواب هو ملفّات حقيقية من السجل، لا جُمل يكتبها برنامج.': {
    fr: 'Écrivez votre question avec vos mots : un nom, un gouvernorat, un lieu ou une date. La réponse est faite de dossiers réels du registre, jamais de phrases inventées par un programme.',
    en: 'Write your question in your own words: a name, a governorate, a place or a date. The answer is real records from the register, never sentences written by a program.',
  },
  'اكتب ما تريد أن يبقى…': { fr: 'Écrivez ce que vous voulez qui demeure…', en: 'Write what you want to remain…' },
  'الاتجاهات على OpenStreetMap': { fr: 'Itinéraire sur OpenStreetMap', en: 'Directions on OpenStreetMap' },
  'الاتصال مشفّر (HTTPS). كل ملفّ يُرسل يخضع لفحص النوع والمحتوى. الوصول إلى الإدارة مقيّد بصلاحيات متدرّجة، وكل عملية تُسجّل في سجلّ تدقيق غير قابل للتعديل.': {
    fr: 'La connexion est chiffrée (HTTPS). Chaque fichier envoyé est contrôlé quant à son type et son contenu. L’accès à l’administration est limité par des droits gradués, et chaque opération est inscrite dans un journal d’audit inaltérable.',
    en: 'The connection is encrypted (HTTPS). Every uploaded file is checked for type and content. Admin access is restricted by graduated permissions, and every operation is written to a tamper-resistant audit log.',
  },
  'الأجوبة ملفّات موثّقة كما هي. لا تُكتب أيّ جملة عن الشهداء آلياً.': {
    fr: 'Les réponses sont des dossiers documentés, tels quels. Aucune phrase sur les martyrs n’est écrite automatiquement.',
    en: 'Answers are documented records as they are. No sentence about the martyrs is machine-written.',
  },
  'الإرسال يتم على الموقع': { fr: 'L’envoi se fait sur le site', en: 'Submission happens on the website' },
  'الأرشيف فقط': { fr: 'Archives uniquement', en: 'Archive only' },
  'الأرقام كما هي اليوم. وراء كلّ رقم اسم وعائلة.': {
    fr: 'Les chiffres d’aujourd’hui. Derrière chaque chiffre, un nom et une famille.',
    en: 'The figures as they stand today. Behind each number, a name and a family.',
  },
  'الأسئلة المركّبة («شهداء أقلّ من 20 سنة في ثالة») تُفهم على الموقع. هنا يمكنك البحث بالاسم أو الجهة أو المكان، أو تصفية النتائج في تبويب السجل.': {
    fr: 'Les questions complexes (« martyrs de moins de 20 ans à Thala ») sont comprises sur le site. Ici, cherchez par nom, gouvernorat ou lieu, ou filtrez les résultats dans l’onglet du registre.',
    en: 'Compound questions (“martyrs under 20 in Thala”) are understood on the website. Here you can search by name, governorate or place, or filter results in the register tab.',
  },
  'الإقرار ضروري قبل حفظ المسوّدة.': {
    fr: 'La confirmation est nécessaire avant d’enregistrer le brouillon.',
    en: 'Confirmation is required before saving the draft.',
  },
  'البحث في سجل الشهداء': {
    fr: 'Recherche dans le registre des martyrs',
    en: 'Search the register of martyrs',
  },
  'الحدّ 120 طلباً في الدقيقة لكل عميل. عند تجاوزه يعيد الخادم الحالة 429 مع ترويسة Retry-After. الأخطاء دائماً بالشكل:': {
    fr: 'Limite de 120 requêtes par minute et par client. Au-delà, le serveur répond 429 avec un en-tête Retry-After. Les erreurs ont toujours la forme :',
    en: 'Limit of 120 requests per minute per client. Beyond that, the server returns 429 with a Retry-After header. Errors always have the form:',
  },
  'الحكاية، العنوان، الإحداثيات، والأسماء المرتبطة.': {
    fr: 'L’histoire, l’adresse, les coordonnées et les noms associés.',
    en: 'The story, address, coordinates and associated names.',
  },
  'الرخصة المقترحة (غير نهائية): المشاع الإبداعي — النسبة 4.0 (CC BY 4.0) للمعطيات غير الشخصية، مع واجب ذكر المصدر واحترام كرامة الشهداء وعائلاتهم، ومن دون أيّ استعمال دعائيّ أو تجاريّ.': {
    fr: 'Licence proposée (non définitive) : Creative Commons — Attribution 4.0 (CC BY 4.0) pour les données non personnelles, avec obligation de citer la source et de respecter la dignité des martyrs et de leurs familles, sans aucun usage promotionnel ou commercial.',
    en: 'Proposed licence (not final): Creative Commons Attribution 4.0 (CC BY 4.0) for non-personal data, with a duty to credit the source and respect the dignity of the martyrs and their families, and no promotional or commercial use.',
  },
  'الشموع المضاءة هنا تُحفظ على جهازك. أمّا عدّاد الشموع في السجل العام فيُحدَّث من الموقع، ولا تتيح الواجهة المفتوحة تسجيل شمعة من تطبيق آخر.': {
    fr: 'Les bougies allumées ici sont enregistrées sur votre appareil. Le compteur du registre public, lui, est mis à jour par le site ; l’API ouverte ne permet pas d’enregistrer une bougie depuis une autre application.',
    en: 'Candles lit here are saved on your device. The public register’s counter is updated by the website; the open API does not allow recording a candle from another app.',
  },
  'الشهادات المقبولة تُحفظ ما دامت موافقتك قائمة. الشهادات المرفوضة وبيانات الاتصال تُحذف بعد المراجعة في الآجال التي تحدّدها المؤسسة. سجلّ العمليات يُحفظ للتدقيق دون بيانات اتصال.': {
    fr: 'Les témoignages acceptés sont conservés tant que votre consentement est en vigueur. Les témoignages refusés et les coordonnées sont supprimés après relecture, dans les délais fixés par la Fondation. Le journal des opérations est conservé à des fins d’audit, sans coordonnées.',
    en: 'Accepted testimonies are kept as long as your consent stands. Rejected testimonies and contact details are deleted after review within the periods set by the foundation. The operations log is kept for audit without contact details.',
  },
  'المواقع تقريبية: النقطة تشير إلى مركز الجهة أو النصب، لا إلى موقع محدّد بدقّة. القائمة أسفل الخريطة تعرض المحتوى نفسه نصّاً وتعمل بلوحة المفاتيح.': {
    fr: 'Les positions sont approximatives : le point indique le centre du gouvernorat ou du mémorial, pas un lieu précis. La liste sous la carte donne le même contenu en texte et se parcourt au clavier.',
    en: 'Positions are approximate: the point marks the centre of the governorate or memorial, not a precise site. The list below the map gives the same content as text and works by keyboard.',
  },
  'النصب التذكارية قريبة منك في عدّة جهات، ولكلّ منها صفحة تحفظ أسماءها.': {
    fr: 'Des mémoriaux vous attendent dans plusieurs gouvernorats, chacun avec sa page qui garde ses noms.',
    en: 'Memorials are near you in several governorates, each with a page that keeps its names.',
  },
  'إن كنت من عائلة الشهيد أو من أقاربه، شارك نصّاً أو صورة. تراجعها المؤسسة قبل النشر، وموافقتك تبقى بين يديك.': {
    fr: 'Si vous êtes de la famille ou un proche du martyr, partagez un texte ou une photo. La Fondation le relit avant publication, et votre consentement reste entre vos mains.',
    en: 'If you are family or a relative of the martyr, share a text or a photo. The foundation reviews it before publication, and your consent stays in your hands.',
  },
  'إن كنت من عائلة الشهيد أو من أقاربه، يمكنك تحضير شهادتك هنا ثم إرسالها عبر النموذج الرسمي. لا يُنشر أيّ نصّ قبل مراجعة المؤسسة وموافقتك الصريحة.': {
    fr: 'Si vous êtes de la famille ou un proche du martyr, préparez votre témoignage ici puis envoyez-le via le formulaire officiel. Aucun texte n’est publié avant relecture par la Fondation et votre consentement explicite.',
    en: 'If you are family or a relative of the martyr, prepare your testimony here and send it through the official form. No text is published before the foundation’s review and your explicit consent.',
  },
  'بيانات الاتصال لا تُنشر أبداً. تُحذف بيانات الموقع الجغرافي من الصور تلقائياً عند الإرسال، ويمكن سحب الموافقة من صفحة المتابعة.': {
    fr: 'Les coordonnées ne sont jamais publiées. Les données de géolocalisation des photos sont supprimées lors de l’envoi, et le consentement peut être retiré depuis la page de suivi.',
    en: 'Contact details are never published. Photo location data is removed on submission, and consent can be withdrawn from the tracking page.',
  },
  'تُحفظ هذه الإعدادات على هذا الجهاز فقط ولا تُرسل إلى أيّ خدمة. يمكنك دائماً استعمال تكبير المتصفّح وإعدادات النظام (حجم الخط، التباين، تقليل الحركة)، وهي تبقى فعّالة إلى جانب هذه الخيارات.': {
    fr: 'Ces réglages sont conservés sur cet appareil uniquement et ne sont envoyés à aucun service. Le zoom du navigateur et les réglages du système (taille de police, contraste, réduction des animations) restent disponibles et s’appliquent en plus.',
    en: 'These settings are kept on this device only and sent to no service. Browser zoom and system settings (font size, contrast, reduced motion) remain available and keep working alongside them.',
  },
  'تختاره بنفسك، ويمكنك سحبه في أيّ وقت': {
    fr: 'Vous le choisissez vous-même et pouvez le retirer à tout moment',
    en: 'You choose it yourself and can withdraw it at any time',
  },
  'تُخفى الفئات الصغيرة حمايةً للخصوصية': {
    fr: 'Les petits groupes sont masqués pour protéger la vie privée',
    en: 'Small groups are hidden to protect privacy',
  },
  'تُعالج المعطيات وفق القانون الأساسي عدد 63 لسنة 2004 المؤرّخ في 27 جويلية 2004 المتعلّق بحماية المعطيات ذات الطابع الشخصي، تحت رقابة الهيئة الوطنية لحماية المعطيات الشخصية. لك حقّ الاطّلاع والتصحيح والاعتراض والحذف.': {
    fr: 'Les données sont traitées conformément à la loi organique n° 63 de 2004 du 27 juillet 2004 relative à la protection des données à caractère personnel, sous le contrôle de l’Instance nationale de protection des données personnelles. Vous avez droit d’accès, de rectification, d’opposition et de suppression.',
    en: 'Data is processed under Organic Law No. 63 of 2004 of 27 July 2004 on the protection of personal data, overseen by the National Authority for Personal Data Protection. You have the right to access, rectify, object and erase.',
  },
  'تنبيه: المعطيات المعروضة الآن وهميّة لأغراض العرض، وكل سجلّ وهمي يحمل is_demo = true.': {
    fr: 'Attention : les données affichées sont fictives, à des fins de démonstration ; chaque dossier fictif porte is_demo = true.',
    en: 'Note: the data shown is fictional, for demonstration; every fictional record carries is_demo = true.',
  },
  'حفظ الذاكرة عمل مشترك. هذه طرق المشاركة، وكلّها بلا مقابل مالي.': {
    fr: 'Préserver la mémoire est un travail commun. Voici comment participer, sans aucune contrepartie financière.',
    en: 'Preserving memory is shared work. Here is how to take part, with no money involved.',
  },
  'رقم هاتفك وبريدك الإلكتروني لا يظهران في أيّ صفحة ولا في البيانات المفتوحة. عناوين الشبكة لا تُحفظ صريحة، بل بصمة مشفّرة تُستعمل فقط لمنع إساءة الاستخدام. وبيانات الموقع الجغرافي في الصور تُحذف آلياً عند الإرسال.': {
    fr: 'Votre téléphone et votre e-mail n’apparaissent sur aucune page ni dans les données ouvertes. Les adresses réseau ne sont pas conservées en clair mais sous forme d’empreinte chiffrée, utilisée uniquement contre les abus. Les données de géolocalisation des photos sont supprimées automatiquement à l’envoi.',
    en: 'Your phone number and email appear on no page and in no open data. Network addresses are not stored in clear but as an encrypted fingerprint, used only to prevent abuse. Photo location data is removed automatically on submission.',
  },
  'مؤسسة فداء. تُوجَّه كل طلب يتعلّق بمعطياتك إلى المؤسسة عبر قنواتها الرسمية.': {
    fr: 'La Fondation Fidaa. Toute demande relative à vos données s’adresse à la Fondation par ses canaux officiels.',
    en: 'The Fidaa Foundation. Any request about your data goes to the foundation through its official channels.',
  },
  'مسوّدة نصّ: تُراجعها المصالح القانونية لمؤسسة فداء قبل التشغيل الرسمي.': {
    fr: 'Texte provisoire : il sera relu par les services juridiques de la Fondation Fidaa avant la mise en service officielle.',
    en: 'Draft text: it will be reviewed by the Fidaa Foundation’s legal team before official launch.',
  },
  'نجمع الحدّ الأدنى: اسمك، وصلتك بالشهيد، وسيلة اتصال واحدة، ثم الشهادة نفسها. الغاية الوحيدة حفظ ذاكرة الشهداء وإبلاغك بما يقرّره المجلس. زيارة المنصّة لا تتطلّب حساباً، ولا نستخدم أيّ متعقّب ولا إعلان.': {
    fr: 'Nous collectons le minimum : votre nom, votre lien avec le martyr, un seul moyen de contact, puis le témoignage lui-même. Le seul but est de préserver la mémoire des martyrs et de vous informer des décisions du conseil. Consulter la plateforme ne demande aucun compte ; aucun traceur ni publicité n’est utilisé.',
    en: 'We collect the minimum: your name, your link to the martyr, one contact method, then the testimony itself. The only purpose is preserving the martyrs’ memory and informing you of the council’s decisions. Browsing needs no account; we use no trackers and no advertising.',
  },
  'نصب غائب عن الخريطة، أو متضرّر، أو يحتاج إلى عناية؟ أبلغ المؤسسة بموقعه وصورة عنه.': {
    fr: 'Un mémorial absent de la carte, endommagé ou à entretenir ? Signalez-le à la Fondation avec son emplacement et une photo.',
    en: 'A memorial missing from the map, damaged or needing care? Report it to the foundation with its location and a photo.',
  },
  /* ------------------------------------------------------ family community */
  '{n} تعليقاً': {
    fr: '{n} commentaires',
    en: '{n} comments',
  },
  '{n} رسائل غير مقروءة': {
    fr: '{n} messages non lus',
    en: '{n} unread messages',
  },
  '{n} عضواً · {m} مشاركة': {
    fr: '{n} membres · {m} publications',
    en: '{n} members · {m} posts',
  },
  '{n} مشاركاً': {
    fr: '{n} participants',
    en: '{n} participants',
  },
  'آخر حفظ: {date}': {
    fr: 'Dernier enregistrement : {date}',
    en: 'Last saved: {date}',
  },
  'أدوات العرض التجريبي': {
    fr: 'Outils de démonstration',
    en: 'Demo tools',
  },
  'أربع توقّعات أساسية.': {
    fr: 'Quatre attentes essentielles.',
    en: 'Four basic expectations.',
  },
  'أرشفة المحادثة': {
    fr: 'Archiver la conversation',
    en: 'Archive conversation',
  },
  'أضف تعليقاً': {
    fr: 'Ajouter un commentaire',
    en: 'Add a comment',
  },
  'أفهم أنّ هذه مشاركة خاصة': {
    fr: 'Je comprends qu\'il s\'agit d\'une publication privée',
    en: 'I understand this is a private post',
  },
  'أقسام المساحة الخاصة': {
    fr: 'Sections de l\'espace privé',
    en: 'Private space sections',
  },
  'أنت عضو موثّق. تبقى هذه الصفحة متاحة من «مساحتي» في أيّ وقت.': {
    fr: 'Vous êtes membre vérifié. Cette page reste accessible depuis « Mon espace » à tout moment.',
    en: 'You are a verified member. This page stays available from “My space” at any time.',
  },
  'أنت غير متصل. أعد المحاولة عند عودة الشبكة.': {
    fr: 'Vous êtes hors ligne. Réessayez lorsque la connexion revient.',
    en: 'You are offline. Try again when the connection returns.',
  },
  'أنت غير متصل. لا يمكن إرسال طلب الآن.': {
    fr: 'Vous êtes hors ligne. Impossible d\'envoyer une demande maintenant.',
    en: 'You are offline. A request cannot be sent now.',
  },
  'أنت غير متصل. لم تُرسل المشاركة، ونصّك محفوظ هنا.': {
    fr: 'Vous êtes hors ligne. La publication n\'a pas été envoyée ; votre texte est conservé ici.',
    en: 'You are offline. The post was not sent; your text is kept here.',
  },
  'أنت غير متصل. لم يُرسل البلاغ.': {
    fr: 'Vous êtes hors ligne. Le signalement n\'a pas été envoyé.',
    en: 'You are offline. The report was not sent.',
  },
  'أنت غير متصل. لم يُرسل التعليق.': {
    fr: 'Vous êtes hors ligne. Le commentaire n\'a pas été envoyé.',
    en: 'You are offline. The comment was not sent.',
  },
  'أنت غير متصل. لم يُرسل الطلب.': {
    fr: 'Vous êtes hors ligne. La demande n\'a pas été envoyée.',
    en: 'You are offline. The request was not sent.',
  },
  'أنت غير متصل. يمكنك القراءة، لكن الإرسال والطلبات تحتاج اتصالاً. لا تُحفظ المساحة في ذاكرة تخزين عامة.': {
    fr: 'Vous êtes hors ligne. La lecture reste possible, mais l\'envoi et les demandes nécessitent une connexion. L\'espace n\'est pas mis en cache publique.',
    en: 'You are offline. Reading is possible, but sending and requests need a connection. The space is not cached in public storage.',
  },
  'أنت غير متصل. يمكنك القراءة، لكن التعليق يحتاج اتصالاً.': {
    fr: 'Vous êtes hors ligne. La lecture reste possible, mais commenter nécessite une connexion.',
    en: 'You are offline. Reading is possible, but commenting needs a connection.',
  },
  'أول تواصل يكون طلباً، لا رسالة': {
    fr: 'Le premier contact est une demande, pas un message',
    en: 'First contact is a request, not a message',
  },
  'أُخرجت المحادثة من الأرشيف.': {
    fr: 'La conversation a été retirée des archives.',
    en: 'Conversation removed from archive.',
  },
  'أُرسل الطلب': {
    fr: 'Demande envoyée',
    en: 'Request sent',
  },
  'أُرسل طلب المحادثة. تبدأ المحادثة بعد القبول.': {
    fr: 'La demande de conversation a été envoyée. La conversation commence après acceptation.',
    en: 'Conversation request sent. The conversation starts after acceptance.',
  },
  'أُرسل طلبك إلى {name}. لا تفتح المحادثة إلا بعد قبوله. يمكنك إلغاء الطلب بالتواصل مع الإشراف إن لزم.': {
    fr: 'Votre demande a été envoyée à {name}. La conversation ne s\'ouvre qu\'après acceptation. Vous pouvez annuler la demande en contactant la modération si nécessaire.',
    en: 'Your request was sent to {name}. The conversation opens only after acceptance. You can cancel the request by contacting moderation if needed.',
  },
  'أُرسلت': {
    fr: 'Envoyé',
    en: 'Sent',
  },
  'أُرسلت الرسالة.': {
    fr: 'Message envoyé.',
    en: 'Message sent.',
  },
  'أُرشفت المحادثة.': {
    fr: 'Conversation archivée.',
    en: 'Conversation archived.',
  },
  'أُضيف تعليقك.': {
    fr: 'Votre commentaire a été ajouté.',
    en: 'Your comment was added.',
  },
  'أُقرّ بأنّ المعلومات صحيحة': {
    fr: 'Je certifie que les informations sont exactes',
    en: 'I confirm the information is accurate',
  },
  'أُقرّ بأنّها لا تُنشر في السجل العام، وأنّها تخضع لقواعد المجتمع والمراجعة.': {
    fr: 'Je certifie qu\'elle n\'est pas publiée dans le registre public et qu\'elle relève des règles de la communauté et de la modération.',
    en: 'I confirm it is not published in the public register and is subject to community rules and moderation.',
  },
  'أُلغي كتم المحادثة.': {
    fr: 'La conversation n\'est plus en sourdine.',
    en: 'Conversation unmuted.',
  },
  'إخراج من الأرشيف': {
    fr: 'Retirer des archives',
    en: 'Remove from archive',
  },
  'إدارة الحظر وفكّه': {
    fr: 'Gérer et lever les blocages',
    en: 'Manage and lift blocks',
  },
  'إرسال': {
    fr: 'Envoyer',
    en: 'Send',
  },
  'إرسال البلاغ': {
    fr: 'Envoyer le signalement',
    en: 'Send report',
  },
  'إرسال التعليق': {
    fr: 'Envoyer le commentaire',
    en: 'Send comment',
  },
  'إرسال الطلب': {
    fr: 'Envoyer la demande',
    en: 'Send request',
  },
  'إرسال طلب المحادثة': {
    fr: 'Envoyer la demande de conversation',
    en: 'Send conversation request',
  },
  'إرسال للمراجعة': {
    fr: 'Envoyer pour modération',
    en: 'Send for review',
  },
  'إزعاج أو تكرار': {
    fr: 'Spam ou répétition',
    en: 'Spam or repetition',
  },
  'إعادة إرسال الطلب': {
    fr: 'Renvoyer la demande',
    en: 'Resend request',
  },
  'إعادة تعيين بيانات العرض': {
    fr: 'Réinitialiser les données de démonstration',
    en: 'Reset demo data',
  },
  'إعادة محاولة إرسال الرسالة': {
    fr: 'Réessayer d\'envoyer le message',
    en: 'Retry sending the message',
  },
  'إلغاء كتم المحادثة': {
    fr: 'Réactiver les notifications',
    en: 'Unmute conversation',
  },
  'إنهاء المحادثة': {
    fr: 'Terminer la conversation',
    en: 'End conversation',
  },
  'ابدأ بطلب محادثة إلى عضو تعرفه من مساحة العائلات. لا يمكن لزائر مراسلتك.': {
    fr: 'Commencez par une demande de conversation à un membre que vous connaissez. Un visiteur ne peut pas vous écrire.',
    en: 'Start with a conversation request to a member you know. A visitor cannot message you.',
  },
  'اختر الأقرب. يمكنك التوضيح في الحقل التالي.': {
    fr: 'Choisissez le plus proche. Vous pouvez préciser dans le champ suivant.',
    en: 'Choose the closest. You can explain in the next field.',
  },
  'اختر السبب الأقرب. يمكنك التوضيح بعده.': {
    fr: 'Choisissez la raison la plus proche. Vous pouvez préciser ensuite.',
    en: 'Choose the closest reason. You can explain below.',
  },
  'اختر سبباً للإبلاغ.': {
    fr: 'Choisissez une raison de signalement.',
    en: 'Choose a reason for the report.',
  },
  'اختر صلة القرابة أولاً.': {
    fr: 'Choisissez d\'abord le lien de parenté.',
    en: 'Choose the relationship first.',
  },
  'اختر عضواً أولاً.': {
    fr: 'Choisissez d\'abord un membre.',
    en: 'Choose a member first.',
  },
  'اختر عضواً تعرفه من المساحة الخاصة. يصل طلبك مع ملاحظة قصيرة، ويبقى بلا محادثة حتى يقبله.': {
    fr: 'Choisissez un membre que vous connaissez dans l\'espace privé. Votre demande arrive avec une courte note et reste sans conversation jusqu\'à acceptation.',
    en: 'Choose a member you know in the private space. Your request arrives with a short note and stays without a conversation until accepted.',
  },
  'اختياري. لا تكتب معلومات حسّاسة أو عناوين.': {
    fr: 'Facultatif. N\'écrivez pas d\'informations sensibles ni d\'adresses.',
    en: 'Optional. Do not write sensitive information or addresses.',
  },
  'ادّعاء صلة قرابة أو هوية ليست له.': {
    fr: 'Usurpation d\'un lien de parenté ou d\'une identité.',
    en: 'Claiming a relationship or identity that is not theirs.',
  },
  'استلمنا الطلب ومرجعه.': {
    fr: 'Nous avons reçu la demande et sa référence.',
    en: 'We received the request and its reference.',
  },
  'اشرح في الحقل أدناه.': {
    fr: 'Expliquez dans le champ ci-dessous.',
    en: 'Explain in the field below.',
  },
  'اكتب بلغتك، دون ترجمة آلية.': {
    fr: 'Écrivez dans votre langue, sans traduction automatique.',
    en: 'Write in your language, without machine translation.',
  },
  'اكتب تعليقاً قبل الإرسال.': {
    fr: 'Écrivez un commentaire avant d\'envoyer.',
    en: 'Write a comment before sending.',
  },
  'اكتب رسالة قصيرة…': {
    fr: 'Écrivez un court message…',
    en: 'Write a short message…',
  },
  'اكتب عشر كلمات على الأقل، وأكمل الاختيار والإقرار قبل الإرسال.': {
    fr: 'Écrivez au moins dix mots et complétez le choix et la confirmation avant l\'envoi.',
    en: 'Write at least ten words and complete the choice and confirmation before sending.',
  },
  'الأرشفة تخصّك وحدك، ولا تحذف المحادثة عند الطرف الآخر.': {
    fr: 'L\'archivage ne concerne que vous et ne supprime pas la conversation chez l\'autre personne.',
    en: 'Archiving affects only you and does not delete the conversation for the other person.',
  },
  'الأعضاء المحظورون': {
    fr: 'Membres bloqués',
    en: 'Blocked members',
  },
  'الأعضاء الموثّقون فقط. لا يظهر أحد من خارج المساحة.': {
    fr: 'Membres vérifiés uniquement. Personne de l\'extérieur n\'apparaît.',
    en: 'Verified members only. No one from outside the space appears.',
  },
  'الإبلاغ': {
    fr: 'Signaler',
    en: 'Report',
  },
  'الإبلاغ سرّي. لا يُبلَّغ الطرف الآخر بهوية من أبلغ، ولا يُحذف المحتوى تلقائياً. القرار لفريق الإشراف.': {
    fr: 'Le signalement est confidentiel. L\'autre personne n\'apprend pas l\'identité du signalant et le contenu n\'est pas supprimé automatiquement. La décision revient à la modération.',
    en: 'Reports are confidential. The other person is not told who reported, and content is not removed automatically. Moderation decides.',
  },
  'الإبلاغ عن المحادثة': {
    fr: 'Signaler la conversation',
    en: 'Report conversation',
  },
  'الإبلاغ عن المشاركة': {
    fr: 'Signaler la publication',
    en: 'Report post',
  },
  'الإشراف، الإبلاغ، والخصوصية': {
    fr: 'Modération, signalement et confidentialité',
    en: 'Moderation, reporting and privacy',
  },
  'الإشراف، الخصوصية، والفرق عن السجل العام': {
    fr: 'Modération, confidentialité et différence avec le registre public',
    en: 'Moderation, privacy and how it differs from the public register',
  },
  'الإشعارات مفعّلة': {
    fr: 'Notifications activées',
    en: 'Notifications on',
  },
  'الإقرار ضروري قبل إرسال الطلب.': {
    fr: 'La confirmation est nécessaire avant d\'envoyer la demande.',
    en: 'Confirmation is required before sending the request.',
  },
  'الاستماع قبل الردّ': {
    fr: 'Écouter avant de répondre',
    en: 'Listen before replying',
  },
  'البلاغ لا يحذف المحتوى تلقائياً. يراجعه فريق الإشراف وفق القواعد، وقد يتواصل معك إن احتاج توضيحاً. لا يُبلَّغ الطرف الآخر بهوية من أبلغ.': {
    fr: 'Le signalement ne supprime pas le contenu automatiquement. La modération l\'examine selon les règles et peut vous contacter pour un éclaircissement. L\'autre personne n\'apprend pas qui a signalé.',
    en: 'A report does not remove content automatically. Moderation reviews it under the rules and may contact you for clarification. The other person is not told who reported.',
  },
  'التواصل مع المؤسسة': {
    fr: 'Contacter l\'institution',
    en: 'Contact the institution',
  },
  'الخصوصية ليست خياراً': {
    fr: 'La confidentialité n\'est pas une option',
    en: 'Privacy is not optional',
  },
  'الخصوصية والإشعارات': {
    fr: 'Confidentialité et notifications',
    en: 'Privacy and notifications',
  },
  'الدخول إلى المساحة': {
    fr: 'Entrer dans l\'espace',
    en: 'Enter the space',
  },
  'الذكرى': {
    fr: 'Le récit',
    en: 'Story',
  },
  'الرجوع إلى المساحة التعريفية': {
    fr: 'Retour à la présentation de l\'espace',
    en: 'Back to the space introduction',
  },
  'الرسائل': {
    fr: 'Messages',
    en: 'Messages',
  },
  'الرسائل خاصة بالمشاركين، وقد يطّلع عليها المشرفون المخوّلون عند الضرورة ووفق سياسة الإشراف. لا ندّعي تشفيراً طرفاً لطرف.': {
    fr: 'Les messages sont privés entre participants ; des modérateurs habilités peuvent y accéder en cas de nécessité, selon la politique de modération. Nous ne revendiquons pas de chiffrement de bout en bout.',
    en: 'Messages are private to participants; authorised moderators may access them when necessary under the moderation policy. We do not claim end-to-end encryption.',
  },
  'الطلب ليس رسالة. لا يرى الطرف الآخر شيئاً من محتوى المساحة، ولا يمكنه إرسال أيّ نصّ قبل قبولك.': {
    fr: 'La demande n\'est pas un message. L\'autre personne ne voit aucun contenu de l\'espace et ne peut envoyer aucun texte avant votre acceptation.',
    en: 'A request is not a message. The other person sees no space content and cannot send any text before you accept.',
  },
  'الطلب موجّه إلى': {
    fr: 'Demande adressée à',
    en: 'Request addressed to',
  },
  'العضوية موقوفة مؤقّتاً': {
    fr: 'Adhésion temporairement suspendue',
    en: 'Membership temporarily suspended',
  },
  'العودة': {
    fr: 'Retour',
    en: 'Back',
  },
  'العودة إلى الرسائل': {
    fr: 'Retour aux messages',
    en: 'Back to messages',
  },
  'العودة إلى المجتمع': {
    fr: 'Retour à la communauté',
    en: 'Back to community',
  },
  'العودة إلى المساحة التعريفية': {
    fr: 'Retour à la présentation de l\'espace',
    en: 'Back to the space introduction',
  },
  'القرار': {
    fr: 'Décision',
    en: 'Decision',
  },
  'المجتمع': {
    fr: 'Communauté',
    en: 'Community',
  },
  'المجتمع الموثّق': {
    fr: 'Communauté vérifiée',
    en: 'Verified community',
  },
  'المجموعات': {
    fr: 'Groupes',
    en: 'Groups',
  },
  'المحادثة': {
    fr: 'Conversation',
    en: 'Conversation',
  },
  'المحادثة غير متاحة': {
    fr: 'Conversation indisponible',
    en: 'Conversation unavailable',
  },
  'المرجع': {
    fr: 'Référence',
    en: 'Reference',
  },
  'المرفقات غير مفعّلة في هذه المرحلة.': {
    fr: 'Les pièces jointes ne sont pas encore activées.',
    en: 'Attachments are not enabled at this stage.',
  },
  'المساحة للتواصل العائلي. لا دعوة حزبية، ولا جمع أموال، ولا تسويق، ولا استعمال سياسي.': {
    fr: 'L\'espace est dédié aux échanges familiaux. Pas de propagande partisane, de collecte de fonds, de marketing ni d\'usage politique.',
    en: 'The space is for family contact. No partisan campaigning, fundraising, marketing or political use.',
  },
  'المشاركة غير متاحة': {
    fr: 'Publication indisponible',
    en: 'Post unavailable',
  },
  'الموافقة قبل المشاركة': {
    fr: 'Le consentement avant la publication',
    en: 'Consent before sharing',
  },
  'الموقع الرسمي': {
    fr: 'Site officiel',
    en: 'Official site',
  },
  'انتحال صفة': {
    fr: 'Usurpation d\'identité',
    en: 'Impersonation',
  },
  'انتهت العضوية': {
    fr: 'Adhésion terminée',
    en: 'Membership ended',
  },
  'بدء محادثة': {
    fr: 'Démarrer une conversation',
    en: 'Start a conversation',
  },
  'بدء محادثة جديدة': {
    fr: 'Démarrer une nouvelle conversation',
    en: 'Start a new conversation',
  },
  'بدأت المحادثة': {
    fr: 'La conversation a commencé',
    en: 'The conversation has started',
  },
  'بقلم {name}. النصّ يبقى ملك صاحبه.': {
    fr: 'Par {name}. Le texte reste la propriété de son auteur.',
    en: 'By {name}. The text remains its author\'s.',
  },
  'تاريخ الإرسال': {
    fr: 'Date d\'envoi',
    en: 'Date sent',
  },
  'تبقى داخل المساحة الخاصة ولا تُنشر في السجل العام.': {
    fr: 'Reste dans l\'espace privé et n\'est pas publié dans le registre public.',
    en: 'Stays in the private space and is not published in the public register.',
  },
  'تبقى طلباً حتى يقبل الطرف الآخر. لا يمكن إرسال رسالة قبل ذلك.': {
    fr: 'Reste une demande jusqu\'à acceptation. Aucun message ne peut être envoyé avant.',
    en: 'Stays a request until accepted. No message can be sent before that.',
  },
  'تسجيل الخروج': {
    fr: 'Se déconnecter',
    en: 'Sign out',
  },
  'تسجيل الدخول': {
    fr: 'Se connecter',
    en: 'Sign in',
  },
  'تصبح العضوية فعّالة من جهة الخادم بعد الموافقة فقط.': {
    fr: 'L\'adhésion ne devient effective côté serveur qu\'après approbation.',
    en: 'Membership becomes effective server-side only after approval.',
  },
  'تظهر قبل النصّ لمساعدة من يفضّل القراءة بحذر.': {
    fr: 'S\'affiche avant le texte pour aider ceux qui préfèrent lire avec prudence.',
    en: 'Shown before the text to help those who prefer to read with care.',
  },
  'تظهر لك وحدك حتى تعتمدها المراجعة، ثم داخل الجمهور الذي اخترته.': {
    fr: 'Visible uniquement pour vous jusqu\'à validation, puis dans l\'audience choisie.',
    en: 'Visible only to you until approved, then within the audience you chose.',
  },
  'تعذّر إرسال البلاغ. أعد المحاولة.': {
    fr: 'Impossible d\'envoyer le signalement. Réessayez.',
    en: 'The report could not be sent. Try again.',
  },
  'تعذّر إرسال الطلب. أعد المحاولة.': {
    fr: 'Impossible d\'envoyer la demande. Réessayez.',
    en: 'The request could not be sent. Try again.',
  },
  'تعذّر إرسال الطلب. تحقّق من المعلومات وأعد المحاولة.': {
    fr: 'Impossible d\'envoyer la demande. Vérifiez les informations et réessayez.',
    en: 'The request could not be sent. Check the information and try again.',
  },
  'تعذّر إرسال المشاركة. نصّك لم يُفقد. أعد المحاولة.': {
    fr: 'Impossible d\'envoyer la publication. Votre texte n\'est pas perdu. Réessayez.',
    en: 'The post could not be sent. Your text is not lost. Try again.',
  },
  'تعذّر إضافة التعليق. أعد المحاولة.': {
    fr: 'Impossible d\'ajouter le commentaire. Réessayez.',
    en: 'The comment could not be added. Try again.',
  },
  'تعذّر حذف التعليق. أعد المحاولة.': {
    fr: 'Impossible de supprimer le commentaire. Réessayez.',
    en: 'The comment could not be deleted. Try again.',
  },
  'تعذّر حذف المشاركة. أعد المحاولة.': {
    fr: 'Impossible de supprimer la publication. Réessayez.',
    en: 'The post could not be deleted. Try again.',
  },
  'تعذّر حظر العضو. أعد المحاولة.': {
    fr: 'Impossible de bloquer le membre. Réessayez.',
    en: 'The member could not be blocked. Try again.',
  },
  'تعذّر رفض الطلب. أعد المحاولة.': {
    fr: 'Impossible de refuser la demande. Réessayez.',
    en: 'The request could not be declined. Try again.',
  },
  'تعذّر قبول الطلب. أعد المحاولة.': {
    fr: 'Impossible d\'accepter la demande. Réessayez.',
    en: 'The request could not be accepted. Try again.',
  },
  'تعليق': {
    fr: 'Commentaire',
    en: 'Comment',
  },
  'تكتبها أنت. يمكنك حذفها من هنا في أيّ وقت.': {
    fr: 'Vous l\'avez écrit. Vous pouvez le supprimer ici à tout moment.',
    en: 'You wrote this. You can delete it here at any time.',
  },
  'تمّ إرسال الطلب. سيراجعه فريق المؤسسة يدوياً.': {
    fr: 'La demande a été envoyée. L\'équipe de l\'institution l\'examinera manuellement.',
    en: 'The request was sent. The institution\'s team will review it manually.',
  },
  'تمّ إرسال المشاركة للمراجعة داخل المساحة الخاصة.': {
    fr: 'La publication a été envoyée pour modération dans l\'espace privé.',
    en: 'The post was sent for review in the private space.',
  },
  'تمّ الإرسال': {
    fr: 'Envoyé',
    en: 'Sent',
  },
  'تمّ الإرسال للمراجعة': {
    fr: 'Envoyé pour modération',
    en: 'Sent for review',
  },
  'تمّ تسجيل الخروج من مساحة العائلات.': {
    fr: 'Vous êtes déconnecté de l\'espace familles.',
    en: 'You are signed out of the family space.',
  },
  'تمّ تسجيل الدخول.': {
    fr: 'Connexion réussie.',
    en: 'Signed in.',
  },
  'تمّ حظر العضو.': {
    fr: 'Le membre a été bloqué.',
    en: 'The member was blocked.',
  },
  'تمّ حفظ المسوّدة على هذا الجهاز.': {
    fr: 'Le brouillon a été enregistré sur cet appareil.',
    en: 'The draft was saved on this device.',
  },
  'تمّ رفض طلب المحادثة.': {
    fr: 'La demande de conversation a été refusée.',
    en: 'The conversation request was declined.',
  },
  'تمّ قبول طلب المحادثة.': {
    fr: 'La demande de conversation a été acceptée.',
    en: 'The conversation request was accepted.',
  },
  'توجد محادثة أو طلب قائم مع هذا العضو.': {
    fr: 'Une conversation ou une demande existe déjà avec ce membre.',
    en: 'A conversation or request already exists with this member.',
  },
  'توضيح (اختياري)': {
    fr: 'Précision (facultatif)',
    en: 'Details (optional)',
  },
  'توضيح إضافي': {
    fr: 'Précision supplémentaire',
    en: 'Additional details',
  },
  'توضيح اختياري': {
    fr: 'Précision facultative',
    en: 'Optional details',
  },
  'توضيح قصير.': {
    fr: 'Courte précision.',
    en: 'Short explanation.',
  },
  'تُحفظ المسوّدة على هذا الجهاز فقط.': {
    fr: 'Le brouillon est enregistré sur cet appareil uniquement.',
    en: 'The draft is saved on this device only.',
  },
  'تُحفظ بيانات العضوية والمشاركات والرسائل على خوادم المؤسسة وفق مدد احتفاظ معلنة. لا تُستخدم قصص العائلات لتدريب نماذج آلية ولا لأيّ غرض تسويقي. ويمكنك طلب حذف حسابك أو تصحيح معلوماتك عبر المؤسسة.': {
    fr: 'Les données d\'adhésion, les publications et les messages sont conservés sur les serveurs de l\'institution selon des durées de conservation publiées. Les récits familiaux ne servent pas à entraîner des modèles automatiques ni à des fins marketing. Vous pouvez demander la suppression de votre compte ou la correction de vos informations auprès de l\'institution.',
    en: 'Membership data, posts and messages are kept on the institution\'s servers under published retention periods. Family stories are not used to train machine models or for marketing. You may ask the institution to delete your account or correct your information.',
  },
  'جارٍ الإرسال…': {
    fr: 'Envoi…',
    en: 'Sending…',
  },
  'جارٍ التحقّق من العضوية…': {
    fr: 'Vérification de l\'adhésion…',
    en: 'Checking membership…',
  },
  'حالة الطلب': {
    fr: 'État de la demande',
    en: 'Request status',
  },
  'حذف': {
    fr: 'Supprimer',
    en: 'Delete',
  },
  'حذف التعليق': {
    fr: 'Supprimer le commentaire',
    en: 'Delete comment',
  },
  'حذف المشاركة': {
    fr: 'Supprimer la publication',
    en: 'Delete post',
  },
  'حظر': {
    fr: 'Bloquer',
    en: 'Block',
  },
  'حُذفت المشاركة.': {
    fr: 'La publication a été supprimée.',
    en: 'The post was deleted.',
  },
  'خاص — لا يظهر للزوار': {
    fr: 'Privé — invisible aux visiteurs',
    en: 'Private — hidden from visitors',
  },
  'خاص — للأعضاء الموثّقين': {
    fr: 'Privé — réservé aux membres vérifiés',
    en: 'Private — verified members only',
  },
  'دعوة سياسية أو جمع تبرّعات داخل المساحة.': {
    fr: 'Propagande partisane ou collecte de dons dans l\'espace.',
    en: 'Partisan campaigning or fundraising inside the space.',
  },
  'رسائل متكرّرة أو روابط لا صلة لها بالمساحة.': {
    fr: 'Messages répétés ou liens sans rapport avec l\'espace.',
    en: 'Repeated messages or links unrelated to the space.',
  },
  'رسالة': {
    fr: 'Message',
    en: 'Message',
  },
  'رفض': {
    fr: 'Refuser',
    en: 'Decline',
  },
  'سبب آخر': {
    fr: 'Autre raison',
    en: 'Other reason',
  },
  'ستخرج من مساحة العائلات. سيبقى محتواك محفوظاً للأعضاء وفق سياسة النشر.': {
    fr: 'Vous quitterez l\'espace familles. Votre contenu reste conservé pour les membres selon la politique de publication.',
    en: 'You will leave the family space. Your content stays stored for members under the publication policy.',
  },
  'ستغادر هذه المحادثة. لا يمكن التراجع، ولا تُحذف عند الطرف الآخر.': {
    fr: 'Vous quitterez cette conversation. Action irréversible ; elle n\'est pas supprimée chez l\'autre personne.',
    en: 'You will leave this conversation. This cannot be undone, and it is not deleted for the other person.',
  },
  'سنراجع البلاغ': {
    fr: 'Nous examinerons le signalement',
    en: 'We will review the report',
  },
  'سيُحذف النصّ وكل تعليقاته من المساحة الخاصة. لا يمكن التراجع.': {
    fr: 'Le texte et tous ses commentaires seront supprimés de l\'espace privé. Action irréversible.',
    en: 'The text and all its comments will be deleted from the private space. This cannot be undone.',
  },
  'سيُحذف تعليقك فقط. لا يمكن التراجع.': {
    fr: 'Seul votre commentaire sera supprimé. Action irréversible.',
    en: 'Only your comment will be deleted. This cannot be undone.',
  },
  'سيُحظر {name}. لن تتمكّن من رؤية مشاركاته أو مراسلته.': {
    fr: '{name} sera bloqué. Vous ne verrez plus ses publications et ne pourrez plus lui écrire.',
    en: '{name} will be blocked. You will not see their posts or message them.',
  },
  'سيُحظر {name}. لن تتمكّن من مراسلته.': {
    fr: '{name} sera bloqué. Vous ne pourrez plus lui écrire.',
    en: '{name} will be blocked. You will not be able to message them.',
  },
  'سيُحظر {name}. لن يتمكّن من مراسلتك أو إرسال طلب جديد.': {
    fr: '{name} sera bloqué. Il ne pourra plus vous écrire ni envoyer de nouvelle demande.',
    en: '{name} will be blocked. They cannot message you or send a new request.',
  },
  'شارك ذكرى': {
    fr: 'Partager un récit',
    en: 'Share a story',
  },
  'صلة القرابة': {
    fr: 'Lien de parenté',
    en: 'Relationship',
  },
  'صلة القرابة، وإقرارك.': {
    fr: 'Le lien de parenté et votre confirmation.',
    en: 'Relationship and your confirmation.',
  },
  'صورة بطاقة هوية، عنوان، رقم هاتف، أو وثائق.': {
    fr: 'Photo de carte d\'identité, adresse, numéro de téléphone ou documents.',
    en: 'ID card photo, address, phone number or documents.',
  },
  'طلب إلى {name}': {
    fr: 'Demande à {name}',
    en: 'Request to {name}',
  },
  'طلب الانضمام': {
    fr: 'Demande d\'adhésion',
    en: 'Join request',
  },
  'طلب المحادثة في انتظار الردّ': {
    fr: 'La demande de conversation attend une réponse',
    en: 'The conversation request awaits a reply',
  },
  'طلب قيد المراجعة': {
    fr: 'Demande en cours d\'examen',
    en: 'Request under review',
  },
  'طلب محادثة': {
    fr: 'Demande de conversation',
    en: 'Conversation request',
  },
  'طلب محادثة أخرى': {
    fr: 'Une autre demande de conversation',
    en: 'Another conversation request',
  },
  'طلب واحد يكفي. نطلب الحدّ الأدنى من المعلومات، وتراجع المؤسسة الطلب يدوياً. لا تُمنح العضوية تلقائياً.': {
    fr: 'Une seule demande suffit. Nous demandons le minimum d\'informations et l\'institution examine la demande manuellement. L\'adhésion n\'est pas accordée automatiquement.',
    en: 'One request is enough. We ask for the minimum information and the institution reviews the request manually. Membership is not granted automatically.',
  },
  'طلبات المحادثة': {
    fr: 'Demandes de conversation',
    en: 'Conversation requests',
  },
  'طلبت المؤسسة توضيحاً قبل المتابعة. عدّل الصلة أو أضف ما يساعد على التحقّق، ثم أعد الإرسال.': {
    fr: 'L\'institution a demandé une précision avant de poursuivre. Modifiez le lien ou ajoutez ce qui aide à la vérification, puis renvoyez.',
    en: 'The institution asked for clarification before proceeding. Adjust the relationship or add what helps verification, then resend.',
  },
  'عضو': {
    fr: 'Membre',
    en: 'Member',
  },
  'عضو منذ {date}': {
    fr: 'Membre depuis {date}',
    en: 'Member since {date}',
  },
  'عندما تشارك العائلات ذكرى، تظهر هنا بالترتيب الزمني.': {
    fr: 'Quand les familles partagent un récit, il apparaît ici par ordre chronologique.',
    en: 'When families share a story, it appears here in chronological order.',
  },
  'عندما يطلب أحد الأعضاء التحدّث معك، يظهر طلبه هنا قبل أن تُفتح أيّ محادثة.': {
    fr: 'Quand un membre demande à vous parler, sa demande apparaît ici avant l\'ouverture de toute conversation.',
    en: 'When a member asks to talk with you, their request appears here before any conversation opens.',
  },
  'عنوان اختياري': {
    fr: 'Titre facultatif',
    en: 'Optional title',
  },
  'عنوان قصير، إن أردت': {
    fr: 'Un titre court, si vous le souhaitez',
    en: 'A short title, if you wish',
  },
  'غير متصل': {
    fr: 'Hors ligne',
    en: 'Offline',
  },
  'غير متصل — لن تُرسل الرسائل حتى تعود الشبكة.': {
    fr: 'Hors ligne — les messages ne seront pas envoyés avant le retour du réseau.',
    en: 'Offline — messages will not be sent until the network returns.',
  },
  'غير مسجّل': {
    fr: 'Non inscrit',
    en: 'Not registered',
  },
  'غير مفعّلة بعد': {
    fr: 'Pas encore activé',
    en: 'Not enabled yet',
  },
  'فقط أعضاء المجموعة التي تختارها.': {
    fr: 'Uniquement les membres du groupe choisi.',
    en: 'Only members of the group you choose.',
  },
  'في انتظار الردّ': {
    fr: 'En attente de réponse',
    en: 'Awaiting reply',
  },
  'قبول المحادثة': {
    fr: 'Accepter la conversation',
    en: 'Accept conversation',
  },
  'قد تكون أُرشفت أو حُذفت. لا يمكن عرضها الآن.': {
    fr: 'Elle a peut-être été archivée ou supprimée. Impossible de l\'afficher maintenant.',
    en: 'It may have been archived or deleted. It cannot be shown now.',
  },
  'قد تكون حُذفت أو أُزيلت من المساحة. لا يمكن عرضها الآن.': {
    fr: 'Elle a peut-être été supprimée ou retirée de l\'espace. Impossible de l\'afficher maintenant.',
    en: 'It may have been deleted or removed from the space. It cannot be shown now.',
  },
  'قد يطّلع المشرفون المخوّلون على المحادثات عند الضرورة ووفق سياسة الإشراف. لا ندّعي تشفيراً طرفاً لطرف.': {
    fr: 'Des modérateurs habilités peuvent accéder aux conversations en cas de nécessité, selon la politique de modération. Nous ne revendiquons pas de chiffrement de bout en bout.',
    en: 'Authorised moderators may access conversations when necessary under the moderation policy. We do not claim end-to-end encryption.',
  },
  'قراءة خطوات الموافقة': {
    fr: 'Lire les étapes d\'approbation',
    en: 'Read the approval steps',
  },
  'قصصي': {
    fr: 'Mes récits',
    en: 'My stories',
  },
  'قواعد المجتمع': {
    fr: 'Règles de la communauté',
    en: 'Community guidelines',
  },
  'قواعد المجتمع والمساعدة': {
    fr: 'Règles de la communauté et aide',
    en: 'Community guidelines and help',
  },
  'قيد مراجعة الإشراف': {
    fr: 'En cours de modération',
    en: 'Under moderation review',
  },
  'كتابة ذكرى أخرى': {
    fr: 'Écrire un autre récit',
    en: 'Write another story',
  },
  'كتم المحادثة': {
    fr: 'Mettre la conversation en sourdine',
    en: 'Mute conversation',
  },
  'كشف معلومات خاصة': {
    fr: 'Divulgation d\'informations privées',
    en: 'Revealing private information',
  },
  'كل الأعضاء الذين تحقّقت المؤسسة من صلتهم.': {
    fr: 'Tous les membres dont l\'institution a vérifié le lien.',
    en: 'All members whose relationship the institution has verified.',
  },
  'كل الطلبات ({n})': {
    fr: 'Toutes les demandes ({n})',
    en: 'All requests ({n})',
  },
  'كل مشاركة تُراجع وفق قواعد المجتمع. الإبلاغ لا يحذف النصّ تلقائياً؛ القرار للمشرفين.': {
    fr: 'Chaque publication est examinée selon les règles de la communauté. Signaler ne supprime pas le texte automatiquement ; la décision revient à la modération.',
    en: 'Every post is reviewed under community rules. Reporting does not remove the text automatically; moderation decides.',
  },
  'كلام مسيء، تهديد، أو مضايقة متكرّرة.': {
    fr: 'Propos injurieux, menace ou harcèlement répété.',
    en: 'Abusive language, threats or repeated harassment.',
  },
  'كُتمت المحادثة.': {
    fr: 'Conversation mise en sourdine.',
    en: 'Conversation muted.',
  },
  'لا أعضاء متاحون': {
    fr: 'Aucun membre disponible',
    en: 'No members available',
  },
  'لا اتصال. لا تُرسل الرسائل الآن، ولا تُحفظ نسخة من المحادثة في ذاكرة عامة.': {
    fr: 'Pas de connexion. Les messages ne sont pas envoyés et aucune copie de la conversation n\'est conservée en cache public.',
    en: 'No connection. Messages are not sent, and no copy of the conversation is kept in shared storage.',
  },
  'لا تبدأ المحادثة إلا بعد قبول الطرف الآخر': {
    fr: 'La conversation ne commence qu\'après acceptation de l\'autre personne',
    en: 'The conversation starts only after the other person accepts',
  },
  'لا تتحوّل إلى محادثة حتى يقبل الطرف الآخر.': {
    fr: 'Elle ne devient pas une conversation avant acceptation de l\'autre personne.',
    en: 'It does not become a conversation until the other person accepts.',
  },
  'لا تستعمل الإبلاغ للردّ على خلاف عائلي. للمسائل الطارئة أو القانونية، تواصل مع المؤسسة مباشرة عبر موقعها الرسمي.': {
    fr: 'N\'utilisez pas le signalement pour répondre à un différend familial. Pour les questions urgentes ou juridiques, contactez directement l\'institution via son site officiel.',
    en: 'Do not use reporting to answer a family dispute. For urgent or legal matters, contact the institution directly through its official site.',
  },
  'لا تعليقات بعد': {
    fr: 'Aucun commentaire pour l\'instant',
    en: 'No comments yet',
  },
  'لا تعليقات بعد. يمكنك أن تكون أول من يكتب.': {
    fr: 'Aucun commentaire pour l\'instant. Vous pouvez être le premier à écrire.',
    en: 'No comments yet. You can be the first to write.',
  },
  'لا تنشر صورة أو خبراً أو تفصيلاً يخصّ عائلة أخرى دون إذنها. الموافقة الصامتة ليست موافقة.': {
    fr: 'Ne publiez pas de photo, de nouvelle ou de détail concernant une autre famille sans son accord. Le silence n\'est pas un accord.',
    en: 'Do not publish a photo, news or a detail about another family without its consent. Silence is not consent.',
  },
  'لا توجد مجموعة انضممت إليها بعد.': {
    fr: 'Vous n\'avez encore rejoint aucun groupe.',
    en: 'You have not joined a group yet.',
  },
  'لا تُخرج نصّاً أو صورة من المساحة إلى شبكة عامة أو مجموعة خارجية دون موافقة واضحة.': {
    fr: 'Ne sortez pas un texte ou une image de l\'espace vers un réseau public ou un groupe externe sans accord explicite.',
    en: 'Do not take text or an image out of the space to a public network or external group without clear consent.',
  },
  'لا تُشارك هذه الشاشة أيّ معلومة مع أعضاء آخرين.': {
    fr: 'Cet écran ne partage aucune information avec d\'autres membres.',
    en: 'This screen shares no information with other members.',
  },
  'لا حزب ولا تبرّع': {
    fr: 'Ni parti, ni don',
    en: 'No party, no donations',
  },
  'لا رسائل بعد. اكتب تحية قصيرة، أو انتظر الطرف الآخر.': {
    fr: 'Aucun message pour l\'instant. Écrivez un court salut ou attendez l\'autre personne.',
    en: 'No messages yet. Write a short greeting, or wait for the other person.',
  },
  'لا رسائل غير مقروءة.': {
    fr: 'Aucun message non lu.',
    en: 'No unread messages.',
  },
  'لا طلبات محادثة': {
    fr: 'Aucune demande de conversation',
    en: 'No conversation requests',
  },
  'لا عدّادات إعجاب ولا ترتيب تنافسي. الترتيب الزمني فقط.': {
    fr: 'Pas de compteurs de « j\'aime » ni de classement compétitif. Ordre chronologique uniquement.',
    en: 'No like counters and no competitive ranking. Chronological order only.',
  },
  'لا محادثات بعد': {
    fr: 'Aucune conversation pour l\'instant',
    en: 'No conversations yet',
  },
  'لا مشاركات هنا بعد': {
    fr: 'Aucune publication ici pour l\'instant',
    en: 'No posts here yet',
  },
  'لا ندّعي تشفيراً طرفاً لطرف. الرسائل محميّة أثناء النقل وفي التخزين، لكنّها ليست غير قابلة للوصول من طرف المؤسسة.': {
    fr: 'Nous ne revendiquons pas de chiffrement de bout en bout. Les messages sont protégés en transit et au stockage, mais ne sont pas inaccessibles à l\'institution.',
    en: 'We do not claim end-to-end encryption. Messages are protected in transit and at rest, but are not inaccessible to the institution.',
  },
  'لا نطلبه هنا': {
    fr: 'Nous ne le demandons pas ici',
    en: 'We do not ask for it here',
  },
  'لا يرى الطرف الآخر محتوى المساحة، ولا يمكنك إرسال نصّ قبل قبوله. الرفض لا يُبلَّغ، ويمكنك حظر العضو بدل الردّ.': {
    fr: 'L\'autre personne ne voit pas le contenu de l\'espace et vous ne pouvez envoyer aucun texte avant son acceptation. Le refus n\'est pas signalé ; vous pouvez bloquer le membre au lieu de répondre.',
    en: 'The other person does not see the space content, and you cannot send text before they accept. A decline is not announced; you can block the member instead of replying.',
  },
  'لا يمكن التعليق قبل اعتماد المشاركة داخل المساحة.': {
    fr: 'Impossible de commenter avant validation de la publication dans l\'espace.',
    en: 'Commenting is not possible before the post is approved in the space.',
  },
  'لا يمكن بدء محادثة الآن. قد تكون كل العضويات محظورة أو غير متاحة.': {
    fr: 'Impossible de démarrer une conversation maintenant. Toutes les adhésions sont peut-être bloquées ou indisponibles.',
    en: 'A conversation cannot be started now. All memberships may be blocked or unavailable.',
  },
  'لا يوجد خيار نشر عام في هذه الشاشة.': {
    fr: 'Aucune option de publication publique sur cet écran.',
    en: 'There is no public publishing option on this screen.',
  },
  'لا يُعرض نصّ البلاغ على الأعضاء، ويُحفظ لأغراض المراجعة والإشراف فقط.': {
    fr: 'Le texte du signalement n\'est pas montré aux membres ; il est conservé uniquement pour l\'examen et la modération.',
    en: 'The report text is not shown to members; it is kept only for review and moderation.',
  },
  'لديك {n} مشاركة في انتظار مراجعة المشرفين. تظهر لك وحدك حتى تُعتمد داخل المساحة.': {
    fr: 'Vous avez {n} publication(s) en attente de modération. Visible uniquement pour vous jusqu\'à validation dans l\'espace.',
    en: 'You have {n} post(s) awaiting moderation. Visible only to you until approved in the space.',
  },
  'لكلّ عائلة روايتها ووتيرتها. لا تصحّح ذكرى أحد أو تفرض تفسيراً واحداً للفقد.': {
    fr: 'Chaque famille a son récit et son rythme. Ne corrigez pas les souvenirs de quelqu\'un et n\'imposez pas une seule interprétation du deuil.',
    en: 'Every family has its own story and pace. Do not correct anyone\'s memories or impose a single interpretation of loss.',
  },
  'لم تتمّ الموافقة على الطلب': {
    fr: 'La demande n\'a pas été approuvée',
    en: 'The request was not approved',
  },
  'لم تنشر شيئاً بعد. ما تكتبه يبقى داخل المساحة الخاصة.': {
    fr: 'Vous n\'avez encore rien publié. Ce que vous écrivez reste dans l\'espace privé.',
    en: 'You have not published anything yet. What you write stays in the private space.',
  },
  'لم تُرسل': {
    fr: 'Non envoyé',
    en: 'Not sent',
  },
  'لم تُرسل الرسالة. أعد المحاولة.': {
    fr: 'Le message n\'a pas été envoyé. Réessayez.',
    en: 'The message was not sent. Try again.',
  },
  'لم تُرسل الرسالة: لا اتصال. يمكنك إعادة المحاولة.': {
    fr: 'Message non envoyé : pas de connexion. Vous pouvez réessayer.',
    en: 'Message not sent: no connection. You can retry.',
  },
  'لم يبدأ': {
    fr: 'Non commencé',
    en: 'Not started',
  },
  'لماذا تودّ التحدّث؟': {
    fr: 'Pourquoi souhaitez-vous parler ?',
    en: 'Why would you like to talk?',
  },
  'مؤرشفة': {
    fr: 'Archivée',
    en: 'Archived',
  },
  'ما الذي حدث، ومتى، إن أردت أن تعطي سياقاً.': {
    fr: 'Ce qui s\'est passé, et quand, si vous souhaitez donner du contexte.',
    en: 'What happened, and when, if you wish to give context.',
  },
  'ما تكتبه هنا لا يُنشر في سجل الشهداء العام ولا في الصفحة الرئيسية. اقتراح نصّ أو صورة للأرشيف العام مسار منفصل: يوضّح ما سيُنشر، ومن سيظهر اسمه، ويطلب موافقة صريحة، ثم يراجعه فريق المؤسسة قبل أيّ نشر.': {
    fr: 'Ce que vous écrivez ici n\'est pas publié dans le registre public des martyrs ni sur la page d\'accueil. Proposer un texte ou une image pour l\'archive publique est un parcours distinct : il précise ce qui sera publié et quel nom apparaîtra, demande un accord explicite, puis est examiné par l\'équipe avant toute publication.',
    en: 'What you write here is not published in the public martyrs register or on the home page. Proposing text or an image for the public archive is a separate journey: it states what will be published and whose name will appear, asks for explicit consent, then the team reviews it before any publication.',
  },
  'ما يساعد المؤسسة على فهم الصلة، دون بيانات حسّاسة.': {
    fr: 'Ce qui aide l\'institution à comprendre le lien, sans données sensibles.',
    en: 'What helps the institution understand the relationship, without sensitive data.',
  },
  'ماذا يعني الطلب؟': {
    fr: 'Que signifie une demande ?',
    en: 'What does a request mean?',
  },
  'متابعة حالة الطلب': {
    fr: 'Suivre l\'état de la demande',
    en: 'Track the request status',
  },
  'متاحة للانضمام': {
    fr: 'Ouverte à l\'adhésion',
    en: 'Open to join',
  },
  'متصل. آخر حالة محفوظة على هذا الجهاز.': {
    fr: 'En ligne. Dernier état enregistré sur cet appareil.',
    en: 'Online. Last state saved on this device.',
  },
  'مثال: أودّ التنسيق بشأن زيارة العائلة القادمة.': {
    fr: 'Exemple : je souhaite coordonner la prochaine visite de la famille.',
    en: 'Example: I would like to coordinate the family\'s next visit.',
  },
  'مثال: حديث عن الفقد قد يكون صعباً.': {
    fr: 'Exemple : parler du deuil peut être difficile.',
    en: 'Example: talking about loss can be difficult.',
  },
  'مجتمع العائلات': {
    fr: 'Communauté des familles',
    en: 'Family community',
  },
  'مجموعاتي': {
    fr: 'Mes groupes',
    en: 'My groups',
  },
  'مجموعة': {
    fr: 'Groupe',
    en: 'Group',
  },
  'مجموعة · {name}': {
    fr: 'Groupe · {name}',
    en: 'Group · {name}',
  },
  'مجموعة محدّدة': {
    fr: 'Un groupe précis',
    en: 'A specific group',
  },
  'محادثة': {
    fr: 'Conversation',
    en: 'Conversation',
  },
  'محادثة جديدة': {
    fr: 'Nouvelle conversation',
    en: 'New conversation',
  },
  'محادثة جديدة — لم تُبدأ بعد.': {
    fr: 'Nouvelle conversation — pas encore commencée.',
    en: 'New conversation — not started yet.',
  },
  'محادثة خاصة': {
    fr: 'Conversation privée',
    en: 'Private conversation',
  },
  'محادثة قائمة': {
    fr: 'Conversation existante',
    en: 'Existing conversation',
  },
  'محادثة مجموعة خاصة': {
    fr: 'Conversation de groupe privé',
    en: 'Private group conversation',
  },
  'محاكاة الانقطاع: متوقّفة': {
    fr: 'Simulation de coupure : arrêtée',
    en: 'Offline simulation: off',
  },
  'محاكاة الانقطاع: مفعّلة': {
    fr: 'Simulation de coupure : activée',
    en: 'Offline simulation: on',
  },
  'محاكاة انقطاع الشبكة': {
    fr: 'Simuler une coupure réseau',
    en: 'Simulate a network drop',
  },
  'محتوى': {
    fr: 'Contenu',
    en: 'Content',
  },
  'محتوى حزبي أو دعائي': {
    fr: 'Contenu partisan ou promotionnel',
    en: 'Partisan or promotional content',
  },
  'مراجعة المؤسسة': {
    fr: 'Examen par l\'institution',
    en: 'Institution review',
  },
  'مراجعة يدوية للصلة، وقد تُطلب معلومات إضافية.': {
    fr: 'Examen manuel du lien ; des informations supplémentaires peuvent être demandées.',
    en: 'Manual review of the relationship; additional information may be requested.',
  },
  'مرجع داخلي: {id}': {
    fr: 'Référence interne : {id}',
    en: 'Internal reference: {id}',
  },
  'مساحة العائلات': {
    fr: 'Espace des familles',
    en: 'Family space',
  },
  'رسالة جديدة': { fr: 'Nouveau message', en: 'New message' },
  'أُشعلت اليوم': { fr: 'Allumée aujourd’hui', en: 'Lit today' },
  'تمّ إشعال الشمعة.': { fr: 'Bougie allumée.', en: 'Candle lit.' },
  'كلّ نور هو شهيد في موضع استشهاده. اضغط دائرة مرقّمة لقراءة الأسماء في هذا الموضع.': { fr: 'Chaque lumière est un martyr au lieu enregistré de son décès. Touchez un cercle numéroté pour lire les noms à cet endroit.', en: 'Each light is a martyr at their recorded place of death. Tap a numbered circle to read the names there.' },
  'إلغاء التحديد': { fr: 'Effacer la sélection', en: 'Clear selection' },
  'رسائلك خاصة بالمشاركين. لا ندّعي تشفيراً طرفاً لطرف — التفاصيل في القواعد.': { fr: 'Vos messages sont privés entre participants. Nous ne prétendons pas de chiffrement de bout en bout — détails dans les règles.', en: 'Your messages are private to participants. We do not claim end-to-end encryption — details in the guidelines.' },
  'الدخول بعضوية موثّقة فقط. ما تكتبه هنا يبقى داخل المساحة، ولا يُنشر في السجل العام إلا بموافقة منفصلة ومراجعة المؤسسة.': { fr: 'Accès réservé aux membres vérifiés uniquement. Ce que vous écrivez ici reste dans l\'espace et n\'est publié au registre public qu\'avec un consentement distinct et un examen de l\'institution.', en: 'Verified members only. What you write here stays in the space and is published to the public register only with separate consent and institutional review.' },
  'مساحة هادئة للعائلات الموثّقة: رسائل ومجموعات وذكريات بين أهلك. لا يراها الزوّار، ولا تظهر في البحث أو في السجل العام.': { fr: 'Un espace calme pour les familles vérifiées : messages, groupes et souvenirs entre proches. Invisible pour les visiteurs, absent de la recherche et du registre public.', en: 'A quiet space for verified families: messages, groups and memories among loved ones. Invisible to visitors, absent from search and the public register.' },
  'شمعة ذكرى مضاءة أمام قوس تونسي، مع إكليل ياسمين': { fr: 'Bougie commémorative allumée devant une arche tunisienne, avec une couronne de jasmin', en: 'Lit memorial candle before a Tunisian arch, with a jasmine crown' },
  'شمعة ذكرى غير مضاءة أمام قوس تونسي، مع إكليل ياسمين': { fr: 'Bougie commémorative éteinte devant une arche tunisienne, avec une couronne de jasmin', en: 'Unlit memorial candle before a Tunisian arch, with a jasmine crown' },
  'آخر ما شاركته العائلات': { fr: 'Derniers partages des familles', en: 'Latest family posts' },
  'ابحث باسم شخص أو مجموعة…': { fr: 'Rechercher une personne ou un groupe…', en: 'Search a person or group…' },
  'مجموعات': { fr: 'Groupes', en: 'Groups' },
  'غير مقروء': { fr: 'Non lus', en: 'Unread' },
  'المحادثات': { fr: 'Conversations', en: 'Conversations' },
  'آخر ما شاركته العائلات داخل المساحة': { fr: 'Derniers partages des familles dans l\'espace', en: 'Latest posts from families in the space' },
  'طلبات محادثة جديدة': { fr: 'Nouvelles demandes de conversation', en: 'New conversation requests' },
  'مجموعات أخرى يمكنك الانضمام إليها': { fr: 'Autres groupes à rejoindre', en: 'More groups to join' },
  'لا نتائج هنا': { fr: 'Aucun résultat ici', en: 'No results here' },
  'جرّب كلمة أخرى، أو ابدأ محادثة جديدة مع من تعرفه من العائلات.': { fr: 'Essayez un autre mot, ou commencez une nouvelle conversation avec une famille que vous connaissez.', en: 'Try another word, or start a new conversation with a family you know.' },
  'مساحة العائلات — التحقّق': {
    fr: 'Espace des familles — vérification',
    en: 'Family space — verification',
  },
  'مساحة للعائلات، لا منصّة عامة': {
    fr: 'Un espace pour les familles, pas une plateforme publique',
    en: 'A space for families, not a public platform',
  },
  'مساحتي': {
    fr: 'Mon espace',
    en: 'My space',
  },
  'مسار منفصل تماماً، بموافقة صريحة ومراجعة المؤسسة.': {
    fr: 'Un parcours entièrement distinct, avec accord explicite et examen de l\'institution.',
    en: 'A fully separate journey, with explicit consent and institution review.',
  },
  'مساران منفصلان': {
    fr: 'Deux parcours distincts',
    en: 'Two separate journeys',
  },
  'مضايقة أو تهديد': {
    fr: 'Harcèlement ou menace',
    en: 'Harassment or threats',
  },
  'معاينة الرسائل، الظهور للأعضاء، التنبيهات': {
    fr: 'Aperçu des messages, visibilité aux membres, alertes',
    en: 'Message previews, visibility to members, alerts',
  },
  'مغادرة المحادثة': {
    fr: 'Quitter la conversation',
    en: 'Leave conversation',
  },
  'مكتومة': {
    fr: 'En sourdine',
    en: 'Muted',
  },
  'ملاحظة محتوى (اختياري)': {
    fr: 'Note de contenu (facultatif)',
    en: 'Content note (optional)',
  },
  'منتهٍ': {
    fr: 'Terminé',
    en: 'Ended',
  },
  'منضم': {
    fr: 'Adhérent',
    en: 'Joined',
  },
  'موثّق': {
    fr: 'Vérifié',
    en: 'Verified',
  },
  'موقوف': {
    fr: 'Suspendu',
    en: 'Suspended',
  },
  'نشر عنوان أو رقم أو صورة أو تفاصيل عائلة دون إذن.': {
    fr: 'Publication d\'une adresse, d\'un numéro, d\'une photo ou de détails d\'une famille sans autorisation.',
    en: 'Publishing an address, number, photo or family details without permission.',
  },
  'نوع المحتوى': {
    fr: 'Type de contenu',
    en: 'Content type',
  },
  'هذه المساحة خاصّة بالعائلات التي تتحقّق المؤسسة من صلتها بالشهيد. القواعد هنا تحمي الخصوصية وتضمن مراجعة ما يُنشر. وهي لا تُغيّر حقوقك في السجل العام ولا تُلزمك بالمشاركة.': {
    fr: 'Cet espace est réservé aux familles dont l\'institution a vérifié le lien avec le martyr. Les règles ici protègent la confidentialité et garantissent l\'examen de ce qui est publié. Elles ne changent pas vos droits dans le registre public et ne vous obligent pas à publier.',
    en: 'This space is for families whose relationship to the martyr the institution has verified. The rules here protect privacy and ensure what is published is reviewed. They do not change your rights in the public register and do not oblige you to post.',
  },
  'وأعلم أنّ العضوية لا تُمنح تلقائياً وأنّ للمؤسسة أن تطلب توضيحاً.': {
    fr: 'et je sais que l\'adhésion n\'est pas accordée automatiquement et que l\'institution peut demander une précision.',
    en: 'and I understand that membership is not granted automatically and that the institution may ask for clarification.',
  },
  'وثيقة توجيهية': {
    fr: 'Document de référence',
    en: 'Guidance document',
  },
  'وصل البلاغ': {
    fr: 'Signalement reçu',
    en: 'Report received',
  },
  'وصل البلاغ. سيراجعه فريق الإشراف.': {
    fr: 'Signalement reçu. L\'équipe de modération l\'examinera.',
    en: 'Report received. The moderation team will review it.',
  },
  'يحتاج معلومات': {
    fr: 'Informations requises',
    en: 'Information needed',
  },
  'يراجع المشرفون المشاركات قبل اعتمادها داخل المجتمع أو المجموعة، وقد يطّلعون على المحادثات عند وجود بلاغ أو ضرورة تتعلّق بالسلامة أو القانون. الوصول محدود بالمشرفين المخوّلين ومسجّل في سجل تدقيق.': {
    fr: 'Les modérateurs examinent les publications avant validation dans la communauté ou le groupe, et peuvent accéder aux conversations en cas de signalement ou de nécessité liée à la sécurité ou à la loi. L\'accès est limité aux modérateurs habilités et consigné dans un journal d\'audit.',
    en: 'Moderators review posts before approval in the community or group, and may access conversations when there is a report or a safety or legal necessity. Access is limited to authorised moderators and recorded in an audit log.',
  },
  'يمكن قراءة هذه القواعد قبل الانضمام. لا تكشف أيّ أسماء أو محتوى خاص.': {
    fr: 'Ces règles peuvent être lues avant de rejoindre. Elles ne révèlent aucun nom ni contenu privé.',
    en: 'These rules can be read before joining. They reveal no names or private content.',
  },
  'يمكنك الإبلاغ عن مشاركة أو تعليق أو محادثة أو مجموعة. البلاغ سرّي ولا يحذف المحتوى تلقائياً؛ القرار لفريق الإشراف. ويمكنك حظر عضو بنفسك في أيّ وقت، وفكّ الحظر لاحقاً.': {
    fr: 'Vous pouvez signaler une publication, un commentaire, une conversation ou un groupe. Le signalement est confidentiel et ne supprime pas le contenu automatiquement ; la décision revient à la modération. Vous pouvez aussi bloquer un membre vous-même à tout moment, et lever le blocage plus tard.',
    en: 'You can report a post, comment, conversation or group. Reports are confidential and do not remove content automatically; moderation decides. You can also block a member yourself at any time, and lift the block later.',
  },
  'يمكنك القبول أو الرفض أو الحظر. لا يُبلَّغ الطرف الآخر بالرفض.': {
    fr: 'Vous pouvez accepter, refuser ou bloquer. L\'autre personne n\'est pas informée d\'un refus.',
    en: 'You can accept, decline or block. The other person is not told about a decline.',
  },
  'يمكنك القبول أو الرفض أو الحظر. لا يُبلَّغ الطرف بالرفض.': {
    fr: 'Vous pouvez accepter, refuser ou bloquer. L\'autre personne n\'est pas informée d\'un refus.',
    en: 'You can accept, decline or block. The other person is not told about a decline.',
  },
  'يمكنك مغادرة أيّ مجموعة أو محادثة في أيّ وقت. المغادرة لا تحذف ما شاركته سابقاً من أرشيف المجموعة، لكنّها توقف وصولك إلى محتواها الجديد. ويمكن للمؤسسة إيقاف عضوية أو إنهاؤها عند مخالفة القواعد أو بناءً على طلب العائلة.': {
    fr: 'Vous pouvez quitter un groupe ou une conversation à tout moment. Quitter ne supprime pas ce que vous avez partagé dans l\'archive du groupe, mais coupe votre accès à son nouveau contenu. L\'institution peut suspendre ou mettre fin à une adhésion en cas de manquement aux règles ou à la demande de la famille.',
    en: 'You can leave any group or conversation at any time. Leaving does not delete what you shared in the group archive, but it ends your access to its new content. The institution may suspend or end a membership for breaking the rules or at a family\'s request.',
  },

  'أخت الشهيد': {
    fr: 'Sœur du martyr',
    en: 'Sister of the martyr',
  },
  'أمّ الشهيد': {
    fr: 'Mère du martyr',
    en: 'Mother of the martyr',
  },
  'أخ': {
    fr: 'Frère',
    en: 'Brother',
  },
  'أخت': {
    fr: 'Sœur',
    en: 'Sister',
  },
  'ابنة العم': {
    fr: 'Cousine paternelle',
    en: 'Paternal cousin',
  },
  'ابن الأخ': {
    fr: 'Neveu',
    en: 'Nephew',
  },
  'مشرفة المجتمع': {
    fr: 'Modératrice de la communauté',
    en: 'Community moderator',
  },
  'عضو سابق': {
    fr: 'Ancien membre',
    en: 'Former member',
  },
  'انتهت العضوية بناءً على طلب العائلة. لا يمكن استعمال المساحة.': {
    fr: 'L\'adhésion a pris fin à la demande de la famille. L\'espace n\'est plus accessible.',
    en: 'Membership ended at the family’s request. The space can no longer be used.',
  },
  'العضوية موقوفة مؤقتاً. تواصل مع المؤسسة إن كان ذلك خطأ.': {
    fr: 'L\'adhésion est temporairement suspendue. Contactez l\'institution s\'il s\'agit d\'une erreur.',
    en: 'Membership is temporarily suspended. Contact the institution if this is a mistake.',
  },
  'لم نتمكّن من التحقّق من الصلة بالوثائق المتوفّرة. يمكنك التواصل مع المؤسسة.': {
    fr: 'Nous n\'avons pas pu vérifier le lien avec les documents disponibles. Vous pouvez contacter l\'institution.',
    en: 'We could not verify the relationship with the available documents. You can contact the institution.',
  },
  'نحتاج إلى توضيح الصلة بالشهيد، أو اسم الشخص الذي يمكن للمؤسسة التواصل معه.': {
    fr: 'Nous avons besoin d\'une précision sur le lien avec le martyr, ou du nom d\'une personne que l\'institution peut contacter.',
    en: 'We need clarification of the relationship to the martyr, or the name of someone the institution can contact.',
  },

  /* ------- every screen is covered: see tests/translations.test.ts */
  'القصرين': {
    fr: 'Kasserine',
    en: 'Kasserine',
  },
  'سيدي بوزيد': {
    fr: 'Sidi Bouzid',
    en: 'Sidi Bouzid',
  },
  'ثالة': {
    fr: 'Thala',
    en: 'Thala',
  },
  'عماد': {
    fr: 'Imed',
    en: 'Imed',
  },
  'جانفي 2011': {
    fr: 'Janvier 2011',
    en: 'January 2011',
  },
  'ديسمبر 2010': {
    fr: 'Décembre 2010',
    en: 'December 2010',
  },
  'تُعرض رسائل شموع السجل العام بعد المراجعة.': {
    fr: 'Les messages des bougies du registre public s’affichent après vérification.',
    en: 'Messages left with public candles are shown after review.',
  },
  'أشعل شمعة على هذا الجهاز': {
    fr: 'Allumer une bougie sur cet appareil',
    en: 'Light a candle on this device',
  },
  'يمكنك إضاءة شمعة في السجل العام أو الاحتفاظ بها على جهازك.': {
    fr: 'Vous pouvez allumer une bougie dans le registre public ou la garder sur votre appareil.',
    en: 'You can light a candle in the public register or keep it on your device.',
  },
  'سجّل الدخول أولاً': {
    fr: 'Connectez-vous d’abord',
    en: 'Sign in first',
  },
  'يُستخدم حساب الموقع الرسمي نفسه. بعد الدخول يمكنك إرسال طلب انضمام قصير، ثم متابعة حالته من هنا.': {
    fr: 'Le même compte que sur le site officiel est utilisé. Une fois connecté·e, vous pourrez envoyer une courte demande d’adhésion et la suivre ici.',
    en: 'The same account as the official site is used. Once signed in, you can send a short request to join and follow it here.',
  },
  'ملاحظة المراجعة': {
    fr: 'Note de la vérification',
    en: 'Review note',
  },
  'مطلوب فقط: صلة القرابة وإقرارك. التوضيح اختياري. لا نطلب هنا صورة بطاقة أو عنواناً أو رقم هاتف أو وثائق، ولا تُرسل وثائق عبر هذه الواجهة.': {
    fr: 'Seuls le lien de parenté et votre déclaration sont requis. La précision est facultative. Nous ne demandons ici ni pièce d’identité, ni adresse, ni téléphone, ni document, et aucun document n’est envoyé par cet écran.',
    en: 'Only the family relationship and your declaration are required. The note is optional. We do not ask here for an ID card, address, phone number or documents, and no document is sent from this screen.',
  },
  'لا يمكن إرسال طلب جديد دون اتصال. لن يُفقد ما كتبته في هذه الشاشة.': {
    fr: 'Impossible d’envoyer une demande hors ligne. Ce que vous avez écrit sur cet écran n’est pas perdu.',
    en: 'A new request cannot be sent offline. What you wrote on this screen is not lost.',
  },
  'طلبك قيد المراجعة': {
    fr: 'Votre demande est en cours de vérification',
    en: 'Your request is being reviewed',
  },
  'وصل الطلب، وينتظر مراجعة يدوية من فريق المؤسسة.': {
    fr: 'La demande est arrivée et attend une vérification par l’équipe de la Fondation.',
    en: 'The request has arrived and is waiting for review by the Foundation’s team.',
  },
  'ما يحدث الآن': {
    fr: 'Ce qui se passe maintenant',
    en: 'What happens now',
  },
  'لا يظهر أيّ محتوى خاص قبل الموافقة. يمكنك إغلاق التطبيق والعودة إلى هذه الشاشة لاحقاً لمتابعة الحالة.': {
    fr: 'Aucun contenu privé n’est visible avant l’accord. Vous pouvez fermer l’application et revenir plus tard sur cet écran pour suivre la demande.',
    en: 'No private content is visible before approval. You can close the app and return to this screen later to follow the request.',
  },
  'العضوية فعّالة': {
    fr: 'Adhésion active',
    en: 'Membership active',
  },
  'تمّ التحقّق من صلتك. تذكّر أنّ ما تكتبه في المساحة الخاصة لا يُنشر في السجل العام إلا بموافقة منفصلة.': {
    fr: 'Votre lien a été vérifié. Ce que vous écrivez dans l’espace privé n’est publié dans le registre public qu’avec un accord distinct.',
    en: 'Your relationship has been verified. What you write in the private space is only published in the public register with separate consent.',
  },
  'لا يظهر أيّ محتوى خاص في هذه الحالة. يمكنك التواصل مع المؤسسة لمعرفة السبب أو لطلب مراجعة.': {
    fr: 'Aucun contenu privé n’est visible dans cet état. Vous pouvez contacter la Fondation pour en connaître la raison ou demander un nouvel examen.',
    en: 'No private content is visible in this state. You can contact the Foundation to learn why or to ask for a review.',
  },
  'سيفكّ الحظر عن {name}. قد يصلك طلب محادثة جديد منه.': {
    fr: '{name} sera débloqué·e et pourra vous envoyer une nouvelle demande de conversation.',
    en: '{name} will be unblocked and may send you a new conversation request.',
  },
  'فكّ الحظر': {
    fr: 'Débloquer',
    en: 'Unblock',
  },
  'فُكّ الحظر.': {
    fr: 'Membre débloqué.',
    en: 'Member unblocked.',
  },
  'تعذّر فكّ الحظر. أعد المحاولة.': {
    fr: 'Le déblocage a échoué. Réessayez.',
    en: 'Unblocking failed. Try again.',
  },
  'ماذا يفعل الحظر؟': {
    fr: 'Que fait le blocage ?',
    en: 'What does blocking do?',
  },
  'يمنع طلبات المحادثة والرسائل المباشرة من الشخص المحظور. لا يُبلَّغ الشخص بالحظر، ولا تُحذف مشاركاته السابقة تلقائياً. يمكنك فكّ الحظر في أيّ وقت.': {
    fr: 'Il empêche les demandes de conversation et les messages directs de la personne bloquée. Elle n’en est pas informée et ses anciennes publications ne sont pas supprimées. Vous pouvez débloquer à tout moment.',
    en: 'It stops conversation requests and direct messages from the blocked person. They are not told, and their earlier posts are not deleted. You can unblock at any time.',
  },
  'القائمة خاصة بك وحدك.': {
    fr: 'Vous seul·e voyez cette liste.',
    en: 'Only you can see this list.',
  },
  'المحظورون': {
    fr: 'Membres bloqués',
    en: 'Blocked members',
  },
  'لا أحد محظور': {
    fr: 'Personne n’est bloqué',
    en: 'Nobody is blocked',
  },
  'لم تحظر أيّ عضو. يمكنك حظر أيّ شخص من صفحة المشاركة أو المحادثة أو طلب المحادثة.': {
    fr: 'Vous n’avez bloqué personne. Le blocage se fait depuis une publication, une conversation ou une demande de conversation.',
    en: 'You have not blocked anyone. You can block someone from a post, a conversation or a conversation request.',
  },
  'محظور منذ {date}': {
    fr: 'Bloqué·e depuis le {date}',
    en: 'Blocked since {date}',
  },
  'محظور': {
    fr: 'Bloqué·e',
    en: 'Blocked',
  },
  'الحظر إجراء شخصي، وليس عقوبة إشرافية. للإبلاغ عن سلوك مخالف استعمل زرّ الإبلاغ داخل المشاركة أو المحادثة.': {
    fr: 'Le blocage est un choix personnel, pas une sanction. Pour signaler un comportement, utilisez le bouton de signalement de la publication ou de la conversation.',
    en: 'Blocking is a personal choice, not a sanction. To report behaviour, use the report button in the post or conversation.',
  },
  'حظر {name}': {
    fr: 'Bloquer {name}',
    en: 'Block {name}',
  },
  'خيارات المحادثة': {
    fr: 'Options de la conversation',
    en: 'Conversation options',
  },
  'وصلت مشاركتك': {
    fr: 'Votre publication est arrivée',
    en: 'Your post has arrived',
  },
  'ستراجعها المشرفات قبل اعتمادها داخل الجمهور الذي اخترته. لا تظهر للزوار ولا في صفحات الشهداء، وليست شهادة رسمية في السجل العام.': {
    fr: 'Les modératrices la vérifient avant de la montrer au public que vous avez choisi. Elle n’apparaît ni aux visiteurs ni sur les pages des martyrs, et n’est pas un témoignage officiel du registre.',
    en: 'Moderators review it before showing it to the audience you chose. It is not shown to visitors or on martyrs’ pages, and is not an official testimony in the public register.',
  },
  'اكتب ما تريد أن يبقى بين العائلات. لا تُترجم النصوص آلياً ولا يُعاد كتابتها. يمكنك استخدام العربية أو الدارجة أو الفرنسية أو الإنجليزية.': {
    fr: 'Écrivez ce que vous voulez garder entre les familles. Les textes ne sont ni traduits automatiquement ni réécrits. Vous pouvez écrire en arabe, en dialecte, en français ou en anglais.',
    en: 'Write what you want to keep among the families. Texts are never machine-translated or rewritten. You can write in Arabic, dialect, French or English.',
  },
  'من يقرأ هذه المشاركة؟': {
    fr: 'Qui peut lire cette publication ?',
    en: 'Who can read this post?',
  },
  'لن تظهر هذه المشاركة للزوار ولا في سجل الشهداء العام.': {
    fr: 'Cette publication n’apparaîtra ni aux visiteurs ni dans le registre public.',
    en: 'This post will not be shown to visitors or in the public register.',
  },
  'النصّ': {
    fr: 'Texte',
    en: 'Text',
  },
  'الصور والمرفقات': {
    fr: 'Photos et pièces jointes',
    en: 'Photos and attachments',
  },
  'لا يمكن إضافة صور في هذه المرحلة. عند تفعيلها ستُعرض الأنواع والأحجام المسموحة قبل الاختيار، وتُزال بيانات الموقع الجغرافي من الصور.': {
    fr: 'L’ajout de photos n’est pas encore possible ici. Une fois activé, les formats et tailles acceptés seront indiqués avant le choix, et la position géographique sera retirée des photos.',
    en: 'Photos cannot be added here yet. Once enabled, accepted types and sizes will be shown before choosing, and location data will be removed from photos.',
  },
  'لا يمكن الإرسال دون اتصال. يمكنك حفظ المسوّدة والعودة لاحقاً.': {
    fr: 'Envoi impossible hors ligne. Vous pouvez enregistrer le brouillon et revenir plus tard.',
    en: 'Sending is not possible offline. You can save the draft and come back later.',
  },
  'لا يمكن اختيار جمهور عام من هنا. إن أردت لاحقاً اقتراح هذه الذكرى للأرشيف العام، فهناك مسار منفصل يوضّح ما سيُنشر ومن سيظهر اسمه ويطلب موافقة صريحة ومراجعة المؤسسة.': {
    fr: 'On ne peut pas choisir un public ouvert ici. Pour proposer plus tard ce souvenir aux archives publiques, un parcours distinct précise ce qui sera publié et quel nom apparaîtra, et demande votre accord explicite puis la vérification de la Fondation.',
    en: 'A public audience cannot be chosen here. To offer this memory to the public archive later, a separate path shows what will be published and whose name will appear, and asks for explicit consent and the Foundation’s review.',
  },
  'كل ما تكتبه يبقى ملكك. يمكنك حذف مشاركتك من صفحتها بعد النشر.': {
    fr: 'Ce que vous écrivez vous appartient. Vous pouvez supprimer votre publication depuis sa page.',
    en: 'What you write remains yours. You can delete your post from its page after publication.',
  },
  'تمّ تسجيل الدخول. يمكنك الآن طلب الانضمام.': {
    fr: 'Connexion réussie. Vous pouvez maintenant demander à rejoindre l’espace.',
    en: 'You are signed in. You can now ask to join.',
  },
  'تعذّر تسجيل الدخول. أعد المحاولة.': {
    fr: 'La connexion a échoué. Réessayez.',
    en: 'Sign-in failed. Try again.',
  },
  'سجّل الدخول للمتابعة': {
    fr: 'Connectez-vous pour continuer',
    en: 'Sign in to continue',
  },
  'تُستخدم جلسة الموقع الرسمية. لا نطلب أيّ معلومة إضافية في هذه الخطوة.': {
    fr: 'La session du site officiel est utilisée. Aucune autre information n’est demandée à cette étape.',
    en: 'The official site’s session is used. No further information is asked for at this step.',
  },
  'لم تُرسل طلب انضمام بعد': {
    fr: 'Vous n’avez pas encore demandé à rejoindre l’espace',
    en: 'You have not asked to join yet',
  },
  'اطلب الانضمام بمعلومة قليلة فقط. تراجع المؤسسة الطلبات يدوياً، ولا تُمنح العضوية تلقائياً.': {
    fr: 'Très peu d’informations sont demandées. La Fondation vérifie chaque demande ; l’adhésion n’est jamais automatique.',
    en: 'Very little information is needed. The Foundation reviews every request by hand; membership is never automatic.',
  },
  'مساحتك مفتوحة': {
    fr: 'Votre espace est ouvert',
    en: 'Your space is open',
  },
  'عضويّتك موثّقة. يمكنك قراءة ما تشاركه العائلات والمساهمة ضمن المجموعات التي انضممت إليها.': {
    fr: 'Votre adhésion est vérifiée. Vous pouvez lire ce que partagent les familles et participer à vos groupes.',
    en: 'Your membership is verified. You can read what families share and take part in the groups you joined.',
  },
  'نحتاج إلى توضيح قبل المتابعة': {
    fr: 'Une précision est nécessaire avant de continuer',
    en: 'We need a clarification before continuing',
  },
  'متابعة الطلب': {
    fr: 'Suivre la demande',
    en: 'Follow the request',
  },
  'يمكنك قراءة حالة الطلب والخطوة التالية. لا يظهر أيّ محتوى خاص قبل الموافقة.': {
    fr: 'Vous pouvez lire l’état de la demande et l’étape suivante. Aucun contenu privé n’est visible avant l’accord.',
    en: 'You can read the status of the request and the next step. No private content is visible before approval.',
  },
  'حديثٌ لا يخرج عن أهله': {
    fr: 'Une parole qui reste entre les siens',
    en: 'Words that stay among their own',
  },
  'قراءة القواعد والخصوصية': {
    fr: 'Lire les règles et la confidentialité',
    en: 'Read the rules and privacy notice',
  },
  'لا تُمنح الموافقة تلقائياً. إن مرّ وقت طويل على طلبك، تواصل مع المؤسسة.': {
    fr: 'L’accord n’est jamais automatique. Si votre demande attend depuis longtemps, contactez la Fondation.',
    en: 'Approval is never automatic. If your request has been waiting a long time, contact the Foundation.',
  },
  'المجموعة': {
    fr: 'Groupe',
    en: 'Group',
  },
  'المجموعة غير متاحة': {
    fr: 'Groupe indisponible',
    en: 'Group unavailable',
  },
  'قد تكون أُغلقت أو لم تعد ظاهرة لعضويتك.': {
    fr: 'Il a peut-être été fermé ou n’est plus visible avec votre adhésion.',
    en: 'It may have been closed or is no longer visible to your membership.',
  },
  'العودة إلى المجموعات': {
    fr: 'Retour aux groupes',
    en: 'Back to groups',
  },
  'أُرسل طلب الانضمام. يُعرض المحتوى بعد قبول المشرفين.': {
    fr: 'Demande envoyée. Le contenu s’affichera après l’accord des modérateurs.',
    en: 'Request sent. Content appears once the moderators accept it.',
  },
  'تعذّر إرسال طلب الانضمام. أعد المحاولة.': {
    fr: 'La demande n’a pas pu être envoyée. Réessayez.',
    en: 'The request could not be sent. Try again.',
  },
  'ستغادر {name}. ستحتاج موافقة جديدة إن أردت العودة.': {
    fr: 'Vous allez quitter {name}. Un nouvel accord sera nécessaire pour revenir.',
    en: 'You will leave {name}. You will need a new approval to come back.',
  },
  'مغادرة المجموعة': {
    fr: 'Quitter le groupe',
    en: 'Leave the group',
  },
  'غادرت المجموعة.': {
    fr: 'Vous avez quitté le groupe.',
    en: 'You left the group.',
  },
  'تعذّرت المغادرة. أعد المحاولة.': {
    fr: 'Impossible de quitter le groupe. Réessayez.',
    en: 'Leaving failed. Try again.',
  },
  'مساحة العائلات — مجموعة': {
    fr: 'Espace familles — groupe',
    en: 'Family space — group',
  },
  'بموافقة المشرفين': {
    fr: 'Sur accord des modérateurs',
    en: 'With moderators’ approval',
  },
  'مفتوحة للموثّقين': {
    fr: 'Ouvert aux membres vérifiés',
    en: 'Open to verified members',
  },
  'لا يظهر المحتوى ولا الأعضاء قبل الموافقة.': {
    fr: 'Ni le contenu ni les membres ne sont visibles avant l’accord.',
    en: 'Neither content nor members are visible before approval.',
  },
  'قواعد المجموعة': {
    fr: 'Règles du groupe',
    en: 'Group rules',
  },
  'المحتوى مخفي حتى الموافقة': {
    fr: 'Contenu masqué jusqu’à l’accord',
    en: 'Content hidden until approval',
  },
  'لا تُعرض المشاركات ولا أسماء الأعضاء قبل قبول طلب الانضمام. هذا يحمي خصوصية كل عائلة.': {
    fr: 'Les publications et les noms des membres restent masqués jusqu’à l’acceptation de la demande. Cela protège chaque famille.',
    en: 'Posts and members’ names stay hidden until the request is accepted. This protects every family’s privacy.',
  },
  'طلب الانضمام قيد المراجعة': {
    fr: 'Demande d’adhésion en cours de vérification',
    en: 'Request to join under review',
  },
  'طلب الانضمام إلى المجموعة': {
    fr: 'Demander à rejoindre le groupe',
    en: 'Ask to join the group',
  },
  'شارك في هذه المجموعة': {
    fr: 'Publier dans ce groupe',
    en: 'Post in this group',
  },
  'الترتيب الزمني فقط.': {
    fr: 'Ordre chronologique uniquement.',
    en: 'Chronological order only.',
  },
  'مشاركات المجموعة': {
    fr: 'Publications du groupe',
    en: 'Group posts',
  },
  'لا مشاركات بعد في هذه المجموعة.': {
    fr: 'Aucune publication dans ce groupe pour le moment.',
    en: 'No posts in this group yet.',
  },
  'تظهر الأسماء لأعضاء المجموعة فقط.': {
    fr: 'Les noms ne sont visibles que par les membres du groupe.',
    en: 'Names are visible to group members only.',
  },
  'الأعضاء': {
    fr: 'Membres',
    en: 'Members',
  },
  'الإبلاغ عن المجموعة': {
    fr: 'Signaler le groupe',
    en: 'Report the group',
  },
  'المجموعة جزء من المساحة الخاصة ولا تظهر للزوار. قواعدها يضعها المشرفون وتُطبَّق بالمراجعة.': {
    fr: 'Le groupe fait partie de l’espace privé et n’est pas visible des visiteurs. Ses règles sont fixées par les modérateurs et appliquées par la modération.',
    en: 'The group is part of the private space and is not visible to visitors. Its rules are set by the moderators and applied through review.',
  },
  'ما نتوقّعه من كل عضو': {
    fr: 'Ce que nous attendons de chaque membre',
    en: 'What we expect from every member',
  },
  'الإشراف وما يمكن أن يراه': {
    fr: 'La modération et ce qu’elle peut voir',
    en: 'Moderation and what it can see',
  },
  'الإبلاغ والحظر': {
    fr: 'Signaler et bloquer',
    en: 'Reporting and blocking',
  },
  'المغادرة والانسحاب': {
    fr: 'Quitter l’espace et retirer son accord',
    en: 'Leaving and withdrawing',
  },
  'من المساحة الخاصة إلى السجل العام': {
    fr: 'De l’espace privé au registre public',
    en: 'From the private space to the public register',
  },
  'البيانات والاحتفاظ': {
    fr: 'Données et conservation',
    en: 'Data and retention',
  },
  'اختر عضواً': {
    fr: 'Choisissez un membre',
    en: 'Choose a member',
  },
  'ملاحظة قصيرة': {
    fr: 'Petit message',
    en: 'Short note',
  },
  'بخصوص': {
    fr: 'Concernant',
    en: 'About',
  },
  'سبب الإبلاغ': {
    fr: 'Motif du signalement',
    en: 'Reason for the report',
  },
  'وصلت إليك': {
    fr: 'Reçues',
    en: 'Received',
  },
  'أرسلتها': {
    fr: 'Envoyées',
    en: 'Sent',
  },
  'تعذّر حفظ الإعداد. أعد المحاولة.': {
    fr: 'Le réglage n’a pas été enregistré. Réessayez.',
    en: 'The setting could not be saved. Try again.',
  },
  'إعدادات المساحة الخاصة فقط': {
    fr: 'Réglages de l’espace privé uniquement',
    en: 'Private space settings only',
  },
  'هذه الإعدادات لا تغيّر من يمكنه الدخول': {
    fr: 'Ces réglages ne changent pas qui peut entrer',
    en: 'These settings do not change who can enter',
  },
  'العضوية والتحقّق يقرّرهما الخادم والمؤسسة. ما هنا يخصّ الإشعارات والظهور داخل المساحة فقط.': {
    fr: 'L’adhésion et la vérification relèvent du serveur et de la Fondation. Ici, vous réglez seulement les notifications et votre visibilité dans l’espace.',
    en: 'Membership and verification are decided by the server and the Foundation. Here you only set notifications and your visibility inside the space.',
  },
  'ما يظهر على شاشة القفل أو في مركز الإشعارات.': {
    fr: 'Ce qui apparaît sur l’écran verrouillé ou dans le centre de notifications.',
    en: 'What appears on the lock screen or in the notification centre.',
  },
  'معاينة الإشعارات': {
    fr: 'Aperçu des notifications',
    en: 'Notification preview',
  },
  'المعاينة العامة لا تُظهر اسم المرسل ولا نصّ الرسالة. المعاينة الكاملة تُظهر النصّ على شاشة القفل.': {
    fr: 'L’aperçu discret ne montre ni l’expéditeur ni le texte. L’aperçu complet montre le texte sur l’écran verrouillé.',
    en: 'The discreet preview shows neither the sender nor the text. The full preview shows the text on the lock screen.',
  },
  'معاينة عامة': {
    fr: 'Aperçu discret',
    en: 'Discreet preview',
  },
  'ضُبطت المعاينة العامة.': {
    fr: 'Aperçu discret activé.',
    en: 'Discreet preview set.',
  },
  'معاينة كاملة': {
    fr: 'Aperçu complet',
    en: 'Full preview',
  },
  'ضُبطت المعاينة الكاملة.': {
    fr: 'Aperçu complet activé.',
    en: 'Full preview set.',
  },
  'المعاينة العامة موصى بها': {
    fr: 'L’aperçu discret est recommandé',
    en: 'The discreet preview is recommended',
  },
  'النصّ قد يظهر على شاشة القفل': {
    fr: 'Le texte peut apparaître sur l’écran verrouillé',
    en: 'The text may appear on the lock screen',
  },
  'التنبيهات': {
    fr: 'Notifications',
    en: 'Notifications',
  },
  'إشعارات المساحة': {
    fr: 'Notifications de l’espace',
    en: 'Space notifications',
  },
  'تنبيه عند وصول طلب محادثة أو رسالة جديدة.': {
    fr: 'Être prévenu·e d’une demande de conversation ou d’un nouveau message.',
    en: 'Be notified of a conversation request or a new message.',
  },
  'أُوقفت إشعارات المساحة.': {
    fr: 'Notifications de l’espace désactivées.',
    en: 'Space notifications turned off.',
  },
  'فُعّلت إشعارات المساحة.': {
    fr: 'Notifications de l’espace activées.',
    en: 'Space notifications turned on.',
  },
  'إشعارات المجموعات': {
    fr: 'Notifications des groupes',
    en: 'Group notifications',
  },
  'تنبيه عند مشاركة جديدة في مجموعة انضممت إليها.': {
    fr: 'Être prévenu·e d’une nouvelle publication dans vos groupes.',
    en: 'Be notified of a new post in a group you joined.',
  },
  'أُوقفت إشعارات المجموعات.': {
    fr: 'Notifications des groupes désactivées.',
    en: 'Group notifications turned off.',
  },
  'فُعّلت إشعارات المجموعات.': {
    fr: 'Notifications des groupes activées.',
    en: 'Group notifications turned on.',
  },
  'يخصّ ظهورك للأعضاء الآخرين داخل المساحة.': {
    fr: 'Votre visibilité auprès des autres membres de l’espace.',
    en: 'How visible you are to other members of the space.',
  },
  'الظهور': {
    fr: 'Visibilité',
    en: 'Visibility',
  },
  'يمكن للأعضاء إيجادي': {
    fr: 'Les membres peuvent me trouver',
    en: 'Members can find me',
  },
  'عند الإيقاف، لا يظهر اسمك في دليل بدء المحادثة. لا يمكن إخفاء مشاركاتك عن جمهورها.': {
    fr: 'Désactivé, votre nom n’apparaît plus dans l’annuaire des conversations. Vos publications restent visibles de leur public.',
    en: 'When off, your name does not appear in the conversation directory. Your posts stay visible to their audience.',
  },
  'أُخفي اسمك من الدليل.': {
    fr: 'Votre nom est masqué dans l’annuaire.',
    en: 'Your name is hidden from the directory.',
  },
  'أصبح اسمك ظاهراً في الدليل.': {
    fr: 'Votre nom est visible dans l’annuaire.',
    en: 'Your name is visible in the directory.',
  },
  'الإدارة': {
    fr: 'Gestion',
    en: 'Management',
  },
  'لا تُخزَّن نسخة من المحتوى الخاص في ذاكرة تخزين عامة أو في خدمة عامل (service worker). تُحفظ التفضيلات على هذا الجهاز ثم في حسابك.': {
    fr: 'Aucune copie du contenu privé n’est gardée dans un cache public ni dans un service worker. Les préférences sont enregistrées sur cet appareil puis dans votre compte.',
    en: 'No copy of private content is kept in a public cache or a service worker. Preferences are saved on this device, then in your account.',
  },
  'التعليقات': {
    fr: 'Commentaires',
    en: 'Comments',
  },
  'إجراءات': {
    fr: 'Actions',
    en: 'Actions',
  },
  'أهلاً بك بين أهلك': {
    fr: 'Bienvenue parmi les vôtres',
    en: 'Welcome among your own',
  },
  'مساحة خاصة للعائلات الموثّقة. اقرأ ما يشاركه الآخرون، أو اكتب ذكرى تخصّك.': {
    fr: 'Un espace privé pour les familles vérifiées. Lisez ce que partagent les autres ou écrivez un souvenir.',
    en: 'A private space for verified families. Read what others share, or write a memory of your own.',
  },
  'نهاية المشاركات': {
    fr: 'Fin des publications',
    en: 'End of posts',
  },
  'ما تكتبه هنا لا يظهر للزوار ولا في صفحات الشهداء. نقل أيّ مشاركة إلى السجل العام يحتاج موافقة منفصلة ومراجعة المؤسسة.': {
    fr: 'Ce que vous écrivez ici n’apparaît ni aux visiteurs ni sur les pages des martyrs. Le passage au registre public demande un accord distinct et la vérification de la Fondation.',
    en: 'What you write here is not shown to visitors or on martyrs’ pages. Moving a post to the public register needs separate consent and the Foundation’s review.',
  },
  'طلبات أرسلتها': {
    fr: 'Demandes envoyées',
    en: 'Requests you sent',
  },
  'في انتظار القبول': {
    fr: 'En attente d’acceptation',
    en: 'Waiting to be accepted',
  },
  '{n} محادثات مؤرشفة': {
    fr: '{n} conversations archivées',
    en: '{n} archived conversations',
  },
  'الرسائل خاصة بالمشاركين، وقد يطّلع عليها المشرفون المخوّلون عند الضرورة. لا ندّعي تشفيراً طرفاً لطرف.': {
    fr: 'Les messages sont réservés aux participants ; les modérateurs habilités peuvent les consulter en cas de nécessité. Nous ne prétendons pas à un chiffrement de bout en bout.',
    en: 'Messages are private to the participants; authorised moderators may read them when necessary. We do not claim end-to-end encryption.',
  },
  'هويتك الحقيقية لا تظهر للأعضاء. يظهر اسم العرض الذي اخترته داخل المساحة فقط.': {
    fr: 'Votre identité réelle n’est pas montrée aux membres. Seul le nom choisi apparaît, dans l’espace uniquement.',
    en: 'Your real identity is not shown to members. Only the display name you chose appears, inside the space only.',
  },
  'لم تنشر ذكرى بعد.': {
    fr: 'Vous n’avez pas encore publié de souvenir.',
    en: 'You have not posted a memory yet.',
  },
  'إعدادات المساحة': {
    fr: 'Réglages de l’espace',
    en: 'Space settings',
  },
  'لا يُنشر شيء تلقائياً': {
    fr: 'Rien n’est publié automatiquement',
    en: 'Nothing is published automatically',
  },
  'مشاركاتك هنا لا تنتقل إلى سجل الشهداء العام. إن أردت لاحقاً اقتراح نصّ أو صورة للأرشيف العام، فالمسار منفصل ويوضّح بالضبط ما سيُنشر، ومن سيظهر اسمه، وكيف يمكن سحب الموافقة.': {
    fr: 'Vos publications ne passent pas dans le registre public. Pour proposer plus tard un texte ou une photo aux archives publiques, un parcours distinct précise ce qui sera publié, quel nom apparaîtra et comment retirer votre accord.',
    en: 'Your posts here do not move to the public register. To offer a text or photo to the public archive later, a separate path shows exactly what will be published, whose name will appear and how consent can be withdrawn.',
  },
  'مساحة العائلات — مؤسسة فداء. لا تُستخدم هذه المساحة لطلب تبرّعات أو للدعاية الحزبية.': {
    fr: 'Espace familles — Fondation Fidaa. Cet espace ne sert ni à demander des dons ni à la propagande partisane.',
    en: 'Family space — Fondation Fidaa. This space is not used to ask for donations or for party propaganda.',
  },
  'للأعضاء الموثّقين فقط — رسائلك ومجموعاتك وذكرياتك بين أهلك': {
    fr: 'Réservé aux membres vérifiés — vos messages, vos groupes et vos souvenirs, entre vous',
    en: 'Verified members only — your messages, groups and memories, among your own',
  },
  'الخريطة التفصيلية على OpenStreetMap': {
    fr: 'Carte détaillée sur OpenStreetMap',
    en: 'Detailed map on OpenStreetMap',
  },
  'السير في الذاكرة من هنا': {
    fr: 'Marche de la mémoire depuis ce lieu',
    en: 'Memory walk from here',
  },
  'السير في الذاكرة': {
    fr: 'Marche de la mémoire',
    en: 'Memory walk',
  },
  'مسح رمز النصب': {
    fr: 'Scanner la plaque',
    en: 'Scan the plaque',
  },
  'مسار زيارة لأقرب النصب': {
    fr: 'Un parcours vers les mémoriaux proches',
    en: 'A route to the nearest memorials',
  },
  'رمز QR على لوحة النصب': {
    fr: 'Le code QR du mémorial',
    en: 'The QR code on the memorial',
  },
  'جرّب كتابة الاسم بالعربية أو بالفرنسية، أو أزل تصفية الجهة أو التاريخ.': {
    fr: 'Essayez le nom en arabe ou en français, ou retirez le filtre de gouvernorat ou de date.',
    en: 'Try the name in Arabic or French, or remove the governorate or date filter.',
  },
  'هذا الرمز لا ينتمي إلى سجل أثر.': {
    fr: 'Ce code n’appartient pas au registre Athar.',
    en: 'This code does not belong to the Athar register.',
  },
  'لم نجد نصباً بهذا الرمز.': {
    fr: 'Aucun mémorial ne correspond à ce code.',
    en: 'No memorial matches this code.',
  },
  'تعذّر فتح النصب. تحقّق من الاتصال ثم أعد المحاولة.': {
    fr: 'Le mémorial n’a pas pu s’ouvrir. Vérifiez la connexion puis réessayez.',
    en: 'The memorial could not be opened. Check your connection and try again.',
  },
  'وجّه الكاميرا نحو الرمز الموجود على لوحة النصب لتفتح صفحته.': {
    fr: 'Dirigez l’appareil photo vers le code de la plaque pour ouvrir la page du mémorial.',
    en: 'Point the camera at the code on the plaque to open the memorial’s page.',
  },
  'جارٍ فتح النصب…': {
    fr: 'Ouverture du mémorial…',
    en: 'Opening the memorial…',
  },
  'تُستعمل الكاميرا لقراءة الرمز فقط. لا تُلتقط أيّ صورة ولا يُرسل شيء.': {
    fr: 'L’appareil photo sert uniquement à lire le code. Aucune photo n’est prise et rien n’est envoyé.',
    en: 'The camera is only used to read the code. No picture is taken and nothing is sent.',
  },
  'فتح إعدادات الهاتف': {
    fr: 'Ouvrir les réglages du téléphone',
    en: 'Open the phone’s settings',
  },
  'السماح باستعمال الكاميرا': {
    fr: 'Autoriser l’appareil photo',
    en: 'Allow the camera',
  },
  'أو اكتب الرمز المطبوع على اللوحة': {
    fr: 'Ou saisissez le code imprimé sur la plaque',
    en: 'Or type the code printed on the plaque',
  },
  'رمز اللوحة': {
    fr: 'Code de la plaque',
    en: 'Plaque code',
  },
  'فتح صفحة النصب': {
    fr: 'Ouvrir la page du mémorial',
    en: 'Open the memorial’s page',
  },
  'نصّ مكتوب': {
    fr: 'Texte écrit',
    en: 'Written text',
  },
  'تسجيل صوتي': {
    fr: 'Enregistrement audio',
    en: 'Audio recording',
  },
  'فيديو': {
    fr: 'Vidéo',
    en: 'Video',
  },
  'الملفّ كبير جداً. اختر ملفّاً أصغر أو استعمل النموذج على الموقع.': {
    fr: 'Le fichier est trop lourd. Choisissez-en un plus petit ou utilisez le formulaire du site.',
    en: 'The file is too large. Choose a smaller one or use the website form.',
  },
  'هذا النوع من الملفّات غير مقبول.': {
    fr: 'Ce type de fichier n’est pas accepté.',
    en: 'This type of file is not accepted.',
  },
  'الملفّ تالف أو غير قابل للقراءة.': {
    fr: 'Le fichier est endommagé ou illisible.',
    en: 'The file is damaged or unreadable.',
  },
  'رفض الفحص الأمني هذا الملفّ.': {
    fr: 'Le contrôle de sécurité a refusé ce fichier.',
    en: 'The security check refused this file.',
  },
  'فحص الملفّات متوقّف الآن. أعد المحاولة لاحقاً، أو أرسل نصّاً مكتوباً.': {
    fr: 'Le contrôle des fichiers est indisponible. Réessayez plus tard ou envoyez un texte.',
    en: 'File checking is unavailable right now. Try again later, or send a written text.',
  },
  'أرسلت عدّة شهادات اليوم. أعد المحاولة غداً.': {
    fr: 'Vous avez envoyé plusieurs témoignages aujourd’hui. Réessayez demain.',
    en: 'You have sent several testimonies today. Try again tomorrow.',
  },
  'الملفّ فارغ أو أكبر من {n} ميغابايت. يمكنك استعمال النموذج على الموقع.': {
    fr: 'Le fichier est vide ou dépasse {n} Mo. Vous pouvez utiliser le formulaire du site.',
    en: 'The file is empty or larger than {n} MB. You can use the website form.',
  },
  'تعذّر فتح هذا الملفّ. جرّب ملفّاً آخر.': {
    fr: 'Ce fichier n’a pas pu être ouvert. Essayez-en un autre.',
    en: 'This file could not be opened. Try another one.',
  },
  'نوع الشهادة': {
    fr: 'Type de témoignage',
    en: 'Type of testimony',
  },
  'تغيير الملفّ': {
    fr: 'Changer de fichier',
    en: 'Change the file',
  },
  'اختيار ملفّ': {
    fr: 'Choisir un fichier',
    en: 'Choose a file',
  },
  'الحجم الأقصى: {n} ميغابايت': {
    fr: 'Taille maximale : {n} Mo',
    en: 'Maximum size: {n} MB',
  },
  'اكتب أدناه ما يُقال في التسجيل، ليقرأه من لا يسمع.': {
    fr: 'Écrivez ci-dessous ce qui est dit, pour les personnes qui n’entendent pas.',
    en: 'Write below what is said in the recording, for people who cannot hear it.',
  },
  'احتفظ برمز التتبّع في مكان آمن.': {
    fr: 'Conservez le code de suivi en lieu sûr.',
    en: 'Keep the tracking code in a safe place.',
  },
  '{m} دقيقة': {
    fr: '{m} min',
    en: '{m} min',
  },
  '{h} س {m} د': {
    fr: '{h} h {m} min',
    en: '{h} h {m} min',
  },
  'مسار زيارة ميداني يقترح عليك النصب التذكارية القريبة منك، واحداً بعد آخر.': {
    fr: 'Un parcours de visite qui vous propose les mémoriaux proches de vous, l’un après l’autre.',
    en: 'A field visit route that suggests the memorials near you, one after another.',
  },
  'لاقتراح النصب القريبة نحتاج إلى موقعك مرّة واحدة. تُحسب المسافات على هاتفك ولا يُرسل موقعك إلى أيّ جهة.': {
    fr: 'Pour proposer les mémoriaux proches, nous avons besoin de votre position une seule fois. Les distances sont calculées sur votre téléphone et votre position n’est envoyée à personne.',
    en: 'To suggest nearby memorials we need your position once. Distances are computed on your phone and your position is sent to nobody.',
  },
  'استعمل موقعي': {
    fr: 'Utiliser ma position',
    en: 'Use my position',
  },
  'تعذّر الحصول على الموقع. يمكنك اختيار جهة للانطلاق منها.': {
    fr: 'Position indisponible. Vous pouvez choisir un gouvernorat de départ.',
    en: 'Position unavailable. You can choose a governorate to start from.',
  },
  'أو اختر جهة الانطلاق': {
    fr: 'Ou choisissez un gouvernorat de départ',
    en: 'Or choose a starting governorate',
  },
  'لا توجد نصب تذكارية مسجّلة بعد.': {
    fr: 'Aucun mémorial enregistré pour le moment.',
    en: 'No memorial is recorded yet.',
  },
  'المسار المقترح': {
    fr: 'Parcours proposé',
    en: 'Suggested route',
  },
  'عدد المحطات: {n}': {
    fr: 'Étapes : {n}',
    en: 'Stops: {n}',
  },
  'نحو {time} سيراً': {
    fr: 'environ {time} à pied',
    en: 'about {time} on foot',
  },
  'الانطلاق من: {name}': {
    fr: 'Départ : {name}',
    en: 'Starting from: {name}',
  },
  'الانطلاق من موقعك': {
    fr: 'Départ : votre position',
    en: 'Starting from your position',
  },
  'المحطات متباعدة: هذا المسار يحتاج إلى وسيلة نقل.': {
    fr: 'Les étapes sont éloignées : ce parcours nécessite un véhicule.',
    en: 'The stops are far apart: this route needs a vehicle.',
  },
  'المحطة {n}': {
    fr: 'Étape {n}',
    en: 'Stop {n}',
  },
  'صفحة النصب': {
    fr: 'Page du mémorial',
    en: 'Memorial page',
  },
  'الاتجاهات': {
    fr: 'Itinéraire',
    en: 'Directions',
  },
  'احتفظ بهذا المسار دون شبكة': {
    fr: 'Garder ce parcours hors ligne',
    en: 'Keep this walk offline',
  },
  'صفحات المسار محفوظة على هذا الجهاز.': {
    fr: 'Les pages du parcours sont enregistrées sur cet appareil.',
    en: 'The pages of this walk are saved on this device.',
  },
  'تعذّر حفظ المسار كاملاً. تحقّق من الاتصال ثم أعد المحاولة.': {
    fr: 'Le parcours n’a pas pu être entièrement enregistré. Vérifiez la connexion puis réessayez.',
    en: 'The whole walk could not be saved. Check your connection and try again.',
  },
  'تغيير نقطة الانطلاق': {
    fr: 'Changer le point de départ',
    en: 'Change the starting point',
  },
  'كل التواريخ': {
    fr: 'Toutes les dates',
    en: 'All dates',
  },
  'تاريخ البداية بعد تاريخ النهاية.': {
    fr: 'La date de début est après la date de fin.',
    en: 'The start date is after the end date.',
  },
  'اكتب التاريخ هكذا: 24/12/2010': {
    fr: 'Écrivez la date ainsi : 24/12/2010',
    en: 'Write the date like this: 24/12/2010',
  },
  'يوم/شهر/سنة': {
    fr: 'jj/mm/aaaa',
    en: 'dd/mm/yyyy',
  },
  'قراءة': {
    fr: 'Lire',
    en: 'Read',
  },
  'الانضمام بموافقة المشرفين': {
    fr: 'Adhésion sur accord des modérateurs',
    en: 'Join with moderators’ approval',
  },
  'مفتوحة للأعضاء الموثّقين': {
    fr: 'Ouvert aux membres vérifiés',
    en: 'Open to verified members',
  },
  'لا تبدأ المحادثة إلا بعد قبولك.': {
    fr: 'La conversation ne commence qu’après votre accord.',
    en: 'The conversation only starts once you accept.',
  },
  'خاص': {
    fr: 'Privé',
    en: 'Private',
  },
  'عرض تجريبي فقط — بيانات وهمية. هذا الشريط لا يظهر في المنتج النهائي.': {
    fr: 'Démonstration uniquement — données fictives. Ce bandeau n’apparaît pas dans le produit final.',
    en: 'Demonstration only — fictional data. This bar does not appear in the final product.',
  },
  'حالة الوصول التي يفترضها العرض': {
    fr: 'État d’accès simulé par la démonstration',
    en: 'Access state simulated by the demonstration',
  },
  'محاكاة الحالة: {state}': {
    fr: 'Simuler l’état : {state}',
    en: 'Simulate the state: {state}',
  },
  'إعادة التعيين': {
    fr: 'Réinitialiser',
    en: 'Reset',
  },
  'هذه المساحة خاصة': {
    fr: 'Cet espace est privé',
    en: 'This space is private',
  },
  'لا يظهر محتوى مساحة العائلات إلا للأعضاء الموثّقين. تابع حالة طلبك أو اقرأ كيف يعمل التحقّق.': {
    fr: 'Le contenu de l’espace familles n’est visible que des membres vérifiés. Suivez votre demande ou lisez comment se fait la vérification.',
    en: 'The family space is visible to verified members only. Follow your request or read how verification works.',
  },
  'صلتك المختارة: {relation}. يمكنك تغييرها قبل الإرسال.': {
    fr: 'Lien choisi : {relation}. Vous pouvez le changer avant l’envoi.',
    en: 'Chosen relationship: {relation}. You can change it before sending.',
  },
  'الرقم: {id}': {
    fr: 'Numéro : {id}',
    en: 'Number: {id}',
  },
  'الشهيد: {name}': {
    fr: 'Martyr : {name}',
    en: 'Martyr: {name}',
  },
  'صلة القريب: {relation}': {
    fr: 'Lien de parenté : {relation}',
    en: 'Relationship: {relation}',
  },
  'نطاق الموافقة: {scope}': {
    fr: 'Diffusion autorisée : {scope}',
    en: 'Consent scope: {scope}',
  },
  'الحدّ 120 طلباً في الدقيقة لكل عميل. عند تجاوزه يعيد الخادم الحالة 429 مع ترويسة Retry-After. الأخطاء دائماً بالشكل: { error: { code, message } }.': {
    fr: 'Limite : 120 requêtes par minute et par client. Au-delà, le serveur répond 429 avec l’en-tête Retry-After. Les erreurs ont toujours la forme { error: { code, message } }.',
    en: 'Limit: 120 requests per minute per client. Beyond it the server answers 429 with a Retry-After header. Errors always have the form { error: { code, message } }.',
  },
  // Relations the API gives as free Arabic text.
  'الأخ': { fr: 'Le frère', en: 'Brother' },
  'الأخت': { fr: 'La sœur', en: 'Sister' },
  'صديق الطفولة': { fr: 'Ami·e d’enfance', en: 'Childhood friend' },
};

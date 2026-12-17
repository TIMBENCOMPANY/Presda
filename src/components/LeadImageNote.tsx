import notes from "@/data/recoveryImageNotes.json";

// Apply only to the specific assets with documented production descriptions.
// A replacement at the same path needs a fresh editorial review.
const labels = {
  coffeeMap: {
    "en": "The map in the cup is decorative. It shows no consumption data.",
    "fr": "La carte dans la tasse est décorative. Elle ne représente aucune donnée de consommation.",
    "es": "El mapa de la taza es decorativo. No representa datos de consumo.",
    "ar": "الخريطة في الفنجان للزينة ولا تعرض بيانات الاستهلاك."
  },
  domainBoard: {
    "en": "Illustrative price board. Use the sources in the article to check which sale prices were disclosed.",
    "fr": "Tableau de prix fictif. Les sources de l’article précisent quels prix de vente ont été rendus publics.",
    "es": "Panel de precios ilustrativo. Las fuentes del artículo permiten comprobar qué precios de venta se hicieron públicos.",
    "ar": "لوحة أسعار توضيحية. تبين مصادر المقال أي أسعار البيع أُعلنت للجمهور."
  },
  footballPoster: {
    "en": "Editorial poster. The scene does not document Trump’s attendance at a match.",
    "fr": "Affiche éditoriale. La scène ne documente pas la présence de Trump à un match.",
    "es": "Cartel editorial. La escena no acredita que Trump asistiera a un partido.",
    "ar": "ملصق تحريري لا يوثق حضور ترامب أي مباراة."
  },
  stadiumPapers: {
    "en": "The papers in this illustration do not reproduce the case file or a decision.",
    "fr": "Les documents de cette illustration ne reproduisent ni le dossier de la procédure ni une décision.",
    "es": "Los papeles de la ilustración no reproducen el expediente ni una resolución.",
    "ar": "الأوراق في الرسم توضيحية ولا تنقل محتوى ملف القضية أو أي قرار بشأنها."
  },
  hospitalScene: {
    "en": "Imagined hospital scene. It documents no particular visit or patient.",
    "fr": "Scène hospitalière imaginée. Elle ne documente aucune visite ni aucun patient en particulier.",
    "es": "Escena hospitalaria imaginaria. No documenta ninguna visita ni identifica a un paciente real.",
    "ar": "مشهد متخيل في مستشفى لا يوثق زيارة بعينها أو حالة مريض محدد."
  },
  filmGraffiti: {
    "en": "The markings and numbers are graphic elements. This illustration provides no evidence of an arrest, criminal charge or conviction.",
    "fr": "Les marques et les numéros sont des éléments graphiques. Cette illustration ne prouve aucune arrestation, mise en accusation ou condamnation.",
    "es": "Las marcas y los números son elementos gráficos. Esta ilustración no acredita ninguna detención, acusación penal ni condena.",
    "ar": "العلامات والأرقام عناصر فنية في الرسم ولا تثبت وقوع اعتقال أو توجيه تهمة جنائية أو صدور حكم بالإدانة."
  },
  politicalPodium: {
    "en": "AI illustration. The staging is imagined and does not document a joint announcement.",
    "fr": "Illustration générée par IA. La mise en scène est imaginaire et ne documente aucune annonce commune.",
    "es": "Ilustración generada con IA. La escena imaginaria no documenta un anuncio conjunto.",
    "ar": "مشهد متخيل بالذكاء الاصطناعي لا يوثق إعلانا مشتركا."
  },
  premierePortrait: {
    "en": "Editorial portrait. The pose and clothing cannot establish a pregnancy or its timing.",
    "fr": "Portrait à titre d’illustration. Ni la pose ni la tenue ne permettent de confirmer ou de dater une grossesse.",
    "es": "Retrato ilustrativo. Ni la postura ni la ropa permiten confirmar o fechar un embarazo.",
    "ar": "صورة توضيحية لا تثبت فيها الوقفة أو الملابس وجود حمل أو توقيته."
  },
  redCarpetPair: {
    "en": "Illustrative red carpet scene. It provides no evidence of a wedding or of the identity of either person’s partner.",
    "fr": "Scène de tapis rouge imaginée. Elle ne permet de confirmer ni un mariage ni l’identité d’un partenaire.",
    "es": "Escena ilustrativa de alfombra roja. No permite confirmar una boda ni la identidad de una pareja.",
    "ar": "مشهد توضيحي على السجادة الحمراء لا يثبت وقوع زواج أو هوية شريك أي من الشخصين."
  },
  familyStreet: {
    "en": "Illustrative family scene. It cannot establish anyone’s legal name or the status of a court filing.",
    "fr": "Scène familiale à titre d’illustration. Elle ne permet de vérifier ni un nom à l’état civil ni l’avancement d’une procédure.",
    "es": "Escena familiar ilustrativa. No acredita el nombre legal de nadie ni el estado de un trámite judicial.",
    "ar": "مشهد عائلي توضيحي لا يثبت الاسم القانوني لأي شخص أو وضع أي إجراء قضائي."
  },
  disasterScene: {
    "en": "AI illustration. The building, street sign and rescue scene cannot identify an actual damage site in Panama.",
    "fr": "Illustration créée par IA. Le bâtiment, le panneau et la scène de secours ne permettent pas de localiser des dégâts réels au Panama.",
    "es": "Ilustración generada con IA. El edificio, la señal y la escena de rescate no permiten ubicar daños reales en Panamá.",
    "ar": "رسم بالذكاء الاصطناعي لا يحدد فيه المبنى أو اللافتة أو مشهد الإنقاذ موقع أضرار فعلية في بنما."
  },
  historical: {
    en: "Artistic reconstruction of the scene.",
    fr: "Reconstitution artistique de la scène.",
    es: "Recreación artística de la escena.",
    ar: "تصوّر فني للمشهد."
  },
  drawing: {
    en: "Editorial illustration.",
    fr: "Image d’illustration.",
    es: "Ilustración editorial.",
    ar: "صورة توضيحية."
  },
  montage: {
    en: "Composite image.",
    fr: "Montage visuel.",
    es: "Imagen compuesta.",
    ar: "صورة مركّبة."
  },
  poster: {
    en: "Poster artwork.",
    fr: "Visuel d’affiche.",
    es: "Diseño de cartel.",
    ar: "تصميم ملصق."
  },
  illustration: {
    en: "Editorial illustration created with AI.",
    fr: "Illustration éditoriale réalisée avec l’aide de l’IA.",
    es: "Ilustración editorial creada con ayuda de IA.",
    ar: "رسم تحريري أُعدّ بمساعدة الذكاء الاصطناعي."
  },
  species: {
    en: "The AI illustration depicts a great white shark. The researchers tested blacktip sharks.",
    fr: "Cette illustration réalisée avec l’IA représente un grand requin blanc. Les chercheurs ont étudié des requins bordés.",
    es: "La ilustración creada con IA muestra un tiburón blanco. El estudio se hizo con tiburones de puntas negras.",
    ar: "يُظهر الرسم المُعدّ بالذكاء الاصطناعي قرشًا أبيض كبيرًا. وأُجريت الدراسة على قروش سوداء الطرف."
  },
  reconstruction: {
    en: "AI illustration of an imagined Indus city. The buildings, people and inscriptions are speculative.",
    fr: "Évocation d’une ville de l’Indus réalisée avec l’IA. Les bâtiments, les personnages et les inscriptions sont imaginés.",
    es: "Ilustración de una ciudad del Indo creada con IA. Los edificios, los personajes y las inscripciones son hipotéticos.",
    ar: "تصوّر لمدينة من حضارة وادي السند أُعدّ بالذكاء الاصطناعي. المباني والأشخاص والنقوش من وحي الخيال."
  }
};

export function LeadImageNote({ src, locale }: { src: string; locale: keyof typeof labels.illustration }) {
  const key = (notes as Record<string, string>)[src];
  if (!Object.hasOwn(labels, key)) return null;
  return (
    <p data-lead-image-note={key} dir={locale === "ar" ? "rtl" : "ltr"} className="mt-3 text-xs leading-relaxed text-[color:var(--home-muted)]">
      {labels[key as keyof typeof labels][locale]}
    </p>
  );
}

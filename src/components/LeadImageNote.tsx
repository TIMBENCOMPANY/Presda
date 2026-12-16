import notes from "@/data/recoveryImageNotes.json";

// Apply only to the specific assets with documented production descriptions.
// A replacement at the same path needs a fresh editorial review.
const labels = {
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

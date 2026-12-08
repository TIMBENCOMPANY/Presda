import type { Article } from "@/data/articles";
import type { Locale } from "@/lib/i18n/routing";

// A reading guide to existing published coverage, not new or recategorized articles.
export const cultureArticleSlugs = [
  "carlo-collodi-200-birthday-pinocchio-1826-2026",
  "world-most-expensive-paintings-ever-sold",
  "anime-how-japanese-animation-conquered-the-world",
  "invention-photography-first-photo-digital-age",
  "vincent-van-gogh-life-art-legacy",
  "history-of-perfume-scent-beauty-power-luxury",
  "culture-of-tattoos-ancient-rituals-modern-art",
  "house-music-brain-rhythm-128-bpm-science-dancing",
  "history-of-chess"
] as const;

export function curateCulture(articles: readonly Article[]) {
  const selected = cultureArticleSlugs.map(slug => articles.find(article => article.slug === slug));
  if (selected.some(article => !article)) throw new Error("Culture guide requires its published reading list");
  const stories = selected as Article[];
  return { slides: stories.slice(0, 3), sideStories: stories.slice(3, 5), remaining: stories.slice(5) };
}

type Guide = { intro: string; sections: { title: string; text: string }[] };
export const cultureGuide: Record<Locale, Guide> = {
  en: {
    intro: "Culture is made through stories, images, sounds and habits that people learn and pass on. This reading guide brings together nine existing PRESDA articles across literature, art, technology, lifestyle and sport. Their original categories and publication dates are retained. The selection offers three routes through the library: how stories change medium, how images acquire meaning and value, and how shared practices become part of daily life.",
    sections: [
      { title: "Stories, adaptation and play", text: "Begin with Carlo Collodi and Pinocchio, then explore Japanese animation and the history of chess. These subjects let us ask a common question: what survives when a story, visual tradition or set of rules reaches a new audience? A familiar character can change across adaptations, while a game can preserve recognizable rules across different settings. Read for the institutions, makers and audiences behind that continuity, rather than treating worldwide familiarity as evidence that a work has always had its present form." },
      { title: "Images, evidence and value", text: "Our photography history, Van Gogh profile and painting-price comparison approach images from different directions. An image has a production history; a later market price records a transaction; a biography describes a person through surviving evidence. Those categories should stay distinct. A high auction result does not settle an attribution debate or explain artistic influence. The useful reading path is to compare dates, techniques, provenance and the basis of each price before drawing a broader conclusion about cultural value." },
      { title: "Culture in everyday practices", text: "Perfume, tattoos and dance music connect personal choices with craft, commerce and shared meaning. The linked articles examine those connections through history and, where relevant, scientific evidence. A chemical explanation of scent does not exhaust the significance of a fragrance, just as a study of rhythm cannot describe every listener’s experience. Look for the boundary between a measured result, an interpretation and a claim made by a brand or community. That boundary helps keep cultural curiosity specific and evidence-led." }
    ]
  },
  fr: {
    intro: "La culture se construit à travers les récits, les images, les sons et les habitudes que l’on apprend et transmet. Ce guide rassemble neuf articles existants de PRESDA, entre littérature, arts, technologie, modes de vie et sport. Leurs catégories et dates d’origine sont conservées. Trois parcours permettent d’explorer la bibliothèque : les changements de support des récits, le sens et la valeur des images, puis les pratiques partagées du quotidien.",
    sections: [
      { title: "Récits, adaptations et jeu", text: "Commencez avec Carlo Collodi et Pinocchio, puis explorez l’animation japonaise et l’histoire des échecs. Ces sujets posent une même question : que reste-t-il lorsqu’un récit, une tradition visuelle ou des règles rencontrent un nouveau public ? Un personnage familier peut changer selon les adaptations, tandis qu’un jeu conserve des règles reconnaissables dans des cadres différents. Examinez les institutions, les créateurs et les publics qui rendent cette continuité possible, sans supposer qu’une œuvre connue mondialement a toujours eu sa forme actuelle." },
      { title: "Images, preuves et valeur", text: "L’histoire de la photographie, le portrait de Van Gogh et la comparaison des prix des tableaux abordent les images sous des angles différents. Une image a une histoire de production ; un prix ultérieur documente une transaction ; une biographie décrit une personne à partir de traces. Ces catégories restent distinctes. Un record aux enchères ne tranche pas une attribution ni l’influence artistique. Comparez les dates, les techniques, la provenance et le mode de calcul du prix avant de conclure sur la valeur culturelle." },
      { title: "La culture dans les pratiques quotidiennes", text: "Parfums, tatouages et musique dansante relient des choix personnels à des savoir-faire, au commerce et à des significations partagées. Les articles explorent ces liens par l’histoire et, lorsque cela convient, par les résultats scientifiques. Une explication chimique n’épuise pas le sens d’un parfum, et une étude du rythme ne décrit pas l’expérience de chaque auditeur. Repérez la frontière entre résultat mesuré, interprétation et affirmation d’une marque ou d’une communauté pour garder une curiosité précise et étayée." }
    ]
  },
  es: {
    intro: "La cultura se construye con relatos, imágenes, sonidos y hábitos que las personas aprenden y transmiten. Esta guía reúne nueve artículos existentes de PRESDA sobre literatura, arte, tecnología, estilos de vida y deporte. Se conservan sus categorías y fechas originales. La selección propone tres recorridos: cómo cambian de medio los relatos, cómo adquieren significado y valor las imágenes, y cómo las prácticas compartidas forman parte de la vida cotidiana.",
    sections: [
      { title: "Relatos, adaptación y juego", text: "Empiece con Carlo Collodi y Pinocho y continúe con la animación japonesa y la historia del ajedrez. Estos temas plantean una pregunta común: ¿qué permanece cuando un relato, una tradición visual o unas reglas llegan a otro público? Un personaje conocido puede cambiar entre adaptaciones, mientras un juego conserva reglas reconocibles en escenarios diferentes. Observe las instituciones, los creadores y los públicos que sostienen esa continuidad, sin suponer que una obra mundialmente conocida siempre tuvo su forma actual." },
      { title: "Imágenes, pruebas y valor", text: "La historia de la fotografía, el perfil de Van Gogh y la comparación de precios de pinturas miran las imágenes desde distintos ángulos. Una imagen tiene una historia de producción; un precio posterior registra una transacción; una biografía describe a alguien mediante las pruebas conservadas. Son categorías diferentes. Un récord en subasta no resuelve una atribución ni explica por sí solo la influencia artística. Compare fechas, técnicas, procedencia y criterios de precio antes de sacar conclusiones sobre el valor cultural." },
      { title: "La cultura en las prácticas cotidianas", text: "Perfumes, tatuajes y música de baile relacionan decisiones personales con oficios, comercio y significados compartidos. Los artículos examinan esas conexiones mediante la historia y, cuando corresponde, pruebas científicas. Una explicación química no agota el sentido de una fragancia, y un estudio del ritmo no describe la experiencia de todos los oyentes. Busque el límite entre un resultado medido, una interpretación y una afirmación de una marca o comunidad. Así la curiosidad cultural puede seguir siendo concreta y documentada." }
    ]
  },
  ar: {
    intro: "تتشكل الثقافة من قصص وصور وأصوات وعادات يتعلمها الناس وينقلونها. يجمع دليل القراءة هذا تسعة مقالات منشورة من PRESDA عن الأدب والفن والتقنية وأنماط الحياة والرياضة، مع الاحتفاظ بتصنيفاتها وتواريخها الأصلية. وتقترح المختارات ثلاثة مسارات في المكتبة: انتقال القصص بين الوسائط، واكتساب الصور للمعنى والقيمة، ودخول الممارسات المشتركة في الحياة اليومية.",
    sections: [
      { title: "القصص والاقتباس واللعب", text: "ابدأ بكارلو كولودي وبينوكيو، ثم استكشف الرسوم المتحركة اليابانية وتاريخ الشطرنج. تتيح هذه الموضوعات سؤالا مشتركا: ما الذي يبقى عندما تصل قصة أو تقاليد بصرية أو قواعد لعب إلى جمهور جديد؟ قد تتغير الشخصية المعروفة بين الاقتباسات، بينما تحتفظ لعبة بقواعد يمكن تمييزها في بيئات مختلفة. اقرأ بحثا عن المؤسسات والمبدعين والجماهير وراء هذا الاستمرار، بدلا من افتراض أن العمل المعروف عالميا كان دائما على صورته الحالية." },
      { title: "الصور والأدلة والقيمة", text: "تتناول مقالات تاريخ التصوير وفان غوخ ومقارنة أسعار اللوحات الصور من زوايا مختلفة. للصورة تاريخ إنتاج، ويسجل السعر اللاحق معاملة بيع، وتصف السيرة شخصا انطلاقا من الأدلة المتبقية. ينبغي التمييز بين هذه الفئات. فسعر المزاد المرتفع لا يحسم خلافا حول نسبة عمل إلى فنان، ولا يفسر وحده تأثيره الفني. قارن التواريخ والتقنيات والمصدر وأساس السعر قبل استنتاج معنى أوسع للقيمة الثقافية." },
      { title: "الثقافة في الممارسات اليومية", text: "تربط العطور والوشوم وموسيقى الرقص اختيارات شخصية بالحرف والتجارة والمعاني المشتركة. وتبحث المقالات هذه الصلات عبر التاريخ، وعبر الأدلة العلمية حين تكون ذات صلة. لا يستنفد التفسير الكيميائي معنى العطر، كما لا تصف دراسة للإيقاع تجربة كل مستمع. انتبه إلى الحد الفاصل بين نتيجة مقاسة وتفسير وادعاء تقدمه علامة تجارية أو جماعة. فهذا التمييز يساعد على إبقاء الفضول الثقافي محددا ومستندا إلى الأدلة." }
    ]
  }
};

import type { Article } from "@/data/articles";
export const deLaFuenteSources = {
 ceremony:{name:"UCAM investiture report, October 15",url:"https://www.ucam.edu/noticias/ucam-ensalza-valores-luis-fuente-su-investidura-como-doctor-honoris-causa"},
 announcement:{name:"UCAM: honorary doctorate announcement, September 11, 2026",url:"https://www.ucam.edu/noticias/luis-fuente-sera-investido-doctor-honoris-causa-ucam"},
 doctorate:{name:"UCAM: doctoral studies and original research requirements",url:"https://investigacion.ucam.edu/portal-doctorando"},
 biography:{name:"RFEF: De la Fuente presents his autobiography",url:"https://rfef.es/es/noticias/luis-de-la-fuente-presenta-su-autobiografia-la-vida-se-entrena-cada-dia"},
 journey:{name:"RFEF: from youth teams to the world title, August 2026",url:"https://rfef.es/es/noticias/luis-de-la-fuente-de-la-base-la-cima-del-mundo"},
 appointment:{name:"RFEF: senior national coach appointment, December 2022",url:"https://rfef.es/es/noticias/luis-de-la-fuente--nuevo-seleccionador-nacional"},
 nations:{name:"UEFA: Spain win the 2023 Nations League final",url:"https://www.uefa.com/uefanationsleague/news/0282-1849d8b2412c-f43f87000e15-1000/"},
 euro:{name:"UEFA: Spain 2–1 England, EURO 2024 final",url:"https://www.uefa.com/uefaeuro/history/news/028f-1b5e5c2b7b67-d5faab9be20b-1000--spain-2-1-england-late-oyarzabal-winner-earns-la-roja-reco/"},
 world:{name:"FIFA: Spain v Argentina, 2026 World Cup final report",url:"https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/spain-argentina-final-report-highlights"},
 renewal:{name:"RFEF: De la Fuente renews until 2032, September 21, 2026",url:"https://rfef.es/es/noticias/la-historia-continua-luis-de-la-fuente-2032"},
 sport:{name:"UCAM and COE: 15 athletes join their partnership, September 2026",url:"https://www.ucam.edu/noticias/coe-ucam-presentan-15-nuevos-deportistas-que-se-unen-esta-potente-alianza"},
 honours:{name:"UCAM: honorary doctorate recipients",url:"https://www.ucam.edu/universidad/doctores-honoris-causa"}
};
const cite=(...keys:(keyof typeof deLaFuenteSources)[])=>" "+keys.map(k=>`[${deLaFuenteSources[k].name}](${deLaFuenteSources[k].url})`).join(" ");
export const deLaFuenteArticle:Article={
 id:"180",slug:"luis-de-la-fuente-ucam-honorary-doctorate",
 title:"UCAM awards Luis de la Fuente an honorary doctorate",
 seoTitle:"UCAM awards Luis de la Fuente an honorary doctorate",
 metaDescription:"UCAM awarded Luis de la Fuente an honorary doctorate on October 15, 2026 in Murcia. How the Spain coach connected sport and education in his address.",
 excerpt:"UCAM awarded Luis de la Fuente an honorary doctorate on October 15, 2026 in Murcia. How the Spain coach connected sport and education in his address.",
 headlineHighlights:{red:"Luis de la Fuente",gold:"honorary doctorate"},category:"Sport",schemaType:"NewsArticle",date:"2026-10-03",lastUpdated:"2026-12-16",author:"PRESDA Editorial",status:"published",readingTime:"6 min read",
 coverImage:"/articles/luis-de-la-fuente-ucam-honorary-doctorate.png",coverAlt:"Editorial illustration of Luis de la Fuente in academic robes beside a Spanish flag and a trophy",homepageImagePosition:"65% 35%",
 tags:["Luis de la Fuente","Luis de la Fuente honorary doctorate","Luis de la Fuente Doctor Honoris Causa","UCAM Luis de la Fuente","Spain coach Luis de la Fuente","Spain national team coach"],
 relatedSlugs:["world-cup-2026-countdown","xabi-alonso-chelsea-pressure","achraf-hakimi-king-of-africa"],
 content:[
 "UCAM awarded Spain coach Luis de la Fuente an honorary doctorate on October 15, 2026. He received the distinction at the Monastery of Los Jerónimos in Murcia during the opening of the 2026-27 academic year."+cite("ceremony"),
 "The award recognised a career in sport. It conferred no research qualification and came during his term as coach. In September, the Spanish football federation announced an extension to 2032."+cite("doctorate","renewal"),
 "## From announcement to ceremony",
 "UCAM announced the decision on September 11 at Murcia Cathedral. The ceremony itself took place a month later at the monastery. In his address, De la Fuente described sport as a means of education."+cite("announcement","ceremony"),
 "## WHAT DOES DOCTOR HONORIS CAUSA MEAN?",
 "Doctor Honoris Causa is an honorary academic distinction recognising a person's contribution or achievements. It is not an earned PhD and does not certify that its recipient has completed doctoral research. UCAM's own description of its regular doctoral programmes specifies original research culminating in the preparation and defence of a thesis. The honour announced for De la Fuente follows a different purpose."+cite("doctorate","announcement"),
 "That distinction matters when a university honours someone whose expertise was built outside an academic research programme. An honorary doctorate recognises a body of work or public contribution. It should not be described as a new medical qualification, a coaching licence or evidence that the recipient has completed a particular course of study.",
 "## WHY THE UNIVERSITY SELECTED HIM",
 "García highlighted sustained effort, managing talent, respect for others and teamwork. She also identified De la Fuente's public expression of his Christian faith as an affinity with the Catholic institution. These are UCAM's stated reasons and assessments of his example, rather than independent measures of character."+cite("announcement"),
 "## A COACH BUILT THROUGH SPAIN'S NATIONAL TEAMS",
 "De la Fuente's route to the senior team was a long apprenticeship within football. A former player for Athletic Club, Sevilla and Alavés, he accumulated experience in coaching and other football roles before joining the federation. RFEF's account accompanying his autobiography presents that journey as one built through daily work, setbacks and learning, rather than a sudden arrival at the top."+cite("biography"),
 "He joined Spain's national-team structure in 2013. His youth-team successes included the 2015 European Under-19 Championship, Mediterranean Games gold in 2018 and the European Under-21 title in 2019. He later led Spain to silver at the Tokyo Olympics, whose 2020 edition took place in 2021. These were different age-group and Olympic competitions, not senior international titles."+cite("journey"),
 "RFEF announced his appointment as the permanent senior national coach in December 2022. That promotion brought a coach with years of experience inside the federation into its most visible position. His youth record helps explain his progression, but the demands of senior international football would have to be met on their own terms."+cite("appointment"),
 "## THE SENIOR TITLES THAT CHANGED HIS STANDING",
 "The first major senior trophy came in June 2023. Spain and Croatia finished the Nations League final in Rotterdam goalless after extra time, before Spain won the shootout 5–4. It was Spain's first title in that competition and an early success for the new national coach."+cite("nations"),
 "EURO 2024 supplied a larger stage. Spain defeated England 2–1 in Berlin on July 14, with Mikel Oyarzabal scoring the winner. The result delivered the country's fourth European Championship. It added a senior continental title to De la Fuente's earlier European successes with Spain's younger teams."+cite("euro"),
 "The sequence continued at the 2026 World Cup. FIFA's final report records Spain's 1–0 extra-time victory over Argentina on July 19 in New York New Jersey. It was Spain's second men's World Cup title. For the tournament's wider setting, read PRESDA's [2026 World Cup feature](/articles/world-cup-2026-countdown/)."+cite("world","renewal"),
 "These achievements belong to different competitions and stages of his career. The youth titles and Olympic silver show development work; the Nations League, European Championship and World Cup are senior-team honours. Keeping those categories separate makes the trajectory clearer than simply adding every medal into one total.",
 "## RECOGNITION DURING AN ONGOING COACHING CAREER",
 "The honorary doctorate is not a retirement tribute. On September 21, RFEF confirmed a contract extension through 2032, following approval by its board. The federation's announcement emphasised continuity as well as results, describing De la Fuente's approach through group unity, humility and making people feel involved in a common objective."+cite("renewal"),
 "That is the employer's account of his leadership, not an independent evaluation of every decision. Still, it helps explain the connection between the coaching record and the university's choice: both institutions frame his influence in terms of how a group works together, as well as what it wins. National-team leadership involves selection, preparation and maintaining shared purpose between tournaments.",
 "## WHY SPORT MATTERS SO MUCH TO UCAM",
 "UCAM's association with elite sport also has an educational dimension. Its collaboration with the Spanish Olympic Committee, COE, dates to 2012 and aims to help athletes combine demanding sporting careers with study. A September 2026 university announcement presented 15 additional athletes joining that partnership. That is a specific intake, not a count of all athletes supported by the institution."+cite("sport"),
 "The dual-career model and the honorary doctorate serve different functions. Athletes enrolled on academic programmes work toward qualifications through those programmes. An honorary investiture recognises an external contribution. Both can express a university's interest in sport, but they should not be confused with one another."+cite("sport","doctorate"),
 "Other UCAM recipients include former Spain coach Vicente del Bosque and former International Olympic Committee president Thomas Bach."+cite("honours"),
 "## BEYOND THE SCOREBOARD",
 "De la Fuente’s work with youth teams helps explain the educational theme of his speech. A national coach can meet a player in a youth squad years before choosing him for the senior side. The two results appear in separate competition records, even when they reflect years of work with the same players.",
 "Update on December 16, 2026. This report now includes UCAM’s account of the investiture. The lead image is an editorial illustration of the coach in academic dress."
 ],references:Object.values(deLaFuenteSources),
 faq:[
 {question:"When did UCAM honour Luis de la Fuente?",answer:"On October 15, 2026 at the Monastery of Los Jerónimos in Murcia."},
 {question:"Is Doctor Honoris Causa an earned PhD?",answer:"No. It is an honorary distinction. It does not mean the recipient completed a doctoral research programme or defended an original thesis."},
 {question:"Which senior titles has De la Fuente won with Spain?",answer:"His senior Spain honours include the 2023 Nations League, EURO 2024 and the 2026 World Cup. His earlier youth-team titles and Olympic silver belong to separate competitions."},
 {question:"Is De la Fuente leaving the Spain coaching job?",answer:"The honorary doctorate is not a retirement announcement. RFEF announced on September 21, 2026, that his contract had been extended through 2032."}
 ]
};

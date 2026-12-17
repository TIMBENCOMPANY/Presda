import type { Article } from "@/data/articles";
export const manCityAppealSources={
 publication:{name:"Premier League, December 6 publication and next steps",url:"https://www.premierleague.com/en/news/4787008/independent-commissions-full-decision-on-manchester-city-6-december-2026"},
 club:{name:"Manchester City: official appeal statement, October 2, 2026",url:"https://www.mancity.com/news/club/manchester-city-lodge-appeal-63926534"},
 ruling:{name:"Premier League: commission findings and next steps, September 29, 2026",url:"https://www.premierleague.com/en/news/4727779/premier-league-statement-manchester-city-fc/"},
 decision:{name:"Independent commission: redacted Core Decision, pp. 22–28 and 35–40",url:"https://resources.premierleague.pulselive.com/premierleague/document/2026/09/29/9bb3f063-6312-4d15-a1f1-77280d356a49/Premier-League-Manchester-City-independent-Commission-Redacted-Core-Decision.pdf"},
 charges:{name:"Premier League: original referral, February 6, 2023",url:"https://www.premierleague.com/en/news/3045970"},
 reuters:{name:"Reuters, via AOL: Manchester City appeal and procedure, October 2, 2026",url:"https://www.aol.com/articles/soccer-man-city-appeal-premier-105849000.html"},
 ap:{name:"Associated Press: appeal and possible sanctions, October 2, 2026",url:"https://apnews.com/article/305a9d48b57458433efb578ed1a6103f"}
};
const cite=(...keys:(keyof typeof manCityAppealSources)[])=>" "+keys.map(k=>`[${manCityAppealSources[k].name}](${manCityAppealSources[k].url})`).join(" ");
export const manCityAppealArticle:Article={
 id:"188",slug:"manchester-city-appeal-premier-league-financial-verdict",title:"Manchester City Appeals Guilty Verdict in Premier League Financial Case",
 seoTitle:"Manchester City Appeals Premier League Financial Verdict",
 metaDescription:"The Premier League published the full Manchester City ruling on December 6, 2026. What the commission found, what City disputes and why sanctions are a separate step.",
 excerpt:"The Premier League published the full Manchester City ruling on December 6, 2026. What the commission found, what City disputes and why sanctions are a separate step.",
 headlineHighlights:{red:"Manchester City Appeals",gold:"Financial Case"},category:"Sport",schemaType:"NewsArticle",date:"2026-10-04",lastUpdated:"2026-12-17",author:"PRESDA Editorial",status:"published",readingTime:"6 min read",
 coverImage:"/articles/manchester-city-financial-appeal.png",coverAlt:"Illustration of a floodlit Etihad Stadium behind papers and a Manchester City badge",homepageImagePosition:"50% 50%",
 tags:["Manchester City appeal","Manchester City financial case","Premier League financial rules","Manchester City guilty verdict","Manchester City sanctions","Manchester City October 2026"],
 relatedSlugs:["highest-paid-athletes-2026","casablanca-madrid-2030-world-cup-final","xabi-alonso-chelsea-pressure"],
 content:[
 "On December 6, 2026 the Premier League published the independent commission’s full decision on Manchester City. The club denies wrongdoing and filed an appeal on October 1 against findings that it breached financial rules. The league said it expected an appeal decision in the new year."+cite("club","ap")+cite("publication"),
 "The Premier League published the findings on September 29. According to its summary, the commission found that City used ‘sham’ commercial arrangements to inflate revenue and understate costs by more than £900 million across the 2009-10 to 2017-18 seasons. These are the commission's findings, which City is challenging, not an admission by the club."+cite("ruling"),
 "## WHAT DID THE COMMISSION FIND?",
 "The redacted Core Decision describes sponsorship income that, in the commission's assessment, should instead have been recorded as owner funding. It found that Abu Dhabi United Group paid substantial portions of purported sponsorship fees, and that the accounts did not reflect the economic substance of the arrangements. The commission also identified expenses it said had been omitted."+cite("decision"),
 "The decision separately examines Fordham, an arrangement involving players' image rights. It concluded that funds treated as operating income were equity contributions and that related costs should have appeared in City's accounts. City disputes the ruling. The £900 million figure describes the combined financial effect identified in the league's summary; it is not a fine, a compensation award or a transfer-spending total."+cite("decision","ruling"),
 "The commission also upheld three of four alleged failures to cooperate with the investigation. That is a separate issue from whether the underlying accounts complied with financial rules. A finding on cooperation should not be confused with the financial calculations themselves."+cite("decision"),
 "## WHAT DOES MANCHESTER CITY SAY?",
 "City says it lodged its appeal at 7pm on Thursday, October 1. Its statement maintains that the decision contains ‘clear material errors, of law, principle and fact’ and is unsafe. The club says it is innocent and possesses evidence supporting its positions. It also says confidentiality restricts further comment while proceedings continue."+cite("club"),
 "Two decisions are easy to confuse. An appeal board agreed that the ruling could be published. The challenge to the findings themselves is a separate matter. Publication did not settle that appeal."+cite("publication"),
 "## HOW DID THE CASE REACH THIS POINT?",
 "The Premier League began its investigation in December 2018 and referred the case to an independent commission in February 2023. The hearing lasted 42 days and concluded in December 2024. The public release of the findings came on September 29, 2026, followed by City's October 1 appeal."+cite("ruling","club"),
 "The original February 6, 2023 referral covered several categories: accurate financial reporting, including sponsorship revenue, related parties and operating costs; disclosure of manager and player remuneration; compliance with UEFA financial rules; Premier League profitability and sustainability requirements; and cooperation with the investigation. It was broader than a single dispute about one sponsorship contract."+cite("charges"),
 "The underlying periods also differed. The financial-information allegations spanned 2009-10 through 2017-18, while the cooperation allegations concerned the investigation from December 2018 onward. The often-used shorthand about the number of breaches can obscure those different obligations and periods. The substance of the charges is more informative than treating them as interchangeable items."+cite("charges"),
 "## IS THIS A CRIMINAL CONVICTION?",
 "No. This is a disciplinary proceeding under Premier League rules, heard by an independent commission. ‘Guilty’ in this context describes findings of breaches of those sporting rules. It should not be rewritten as a criminal conviction or a finding that every person associated with the club committed a crime."+cite("charges"),
 "The league publishes decisions within its disciplinary framework, while parts of the proceedings remain confidential. That means a public ruling can be reported firmly and accurately without pretending that every document, argument or later procedural step is available. Attribution protects that distinction; it does not require ignoring an adverse finding.",
 "## HOW WILL THE APPEAL WORK?",
 "Reuters reports that an independent three-member Appeal Board, appointed by the Judicial Panel's chair, will hear the challenge privately. It reviews the decision rather than automatically conducting a complete retrial. It can reject or allow the appeal, send matters back for reconsideration or vary relevant orders. City may also challenge a sanctions decision separately."+cite("reuters"),
 "The league’s December 6 update expected a decision in the new year. An expected period is useful for following the case, but gives no fixed date for a ruling."+cite("reuters")+cite("publication"),
 "## COULD CITY BE FINED, LOSE POINTS OR BE RELEGATED?",
 "A fine, points deduction and other sporting penalties are possible. AP reports that the available range includes suspension or expulsion. Reuters also identifies relegation among the possible outcomes being discussed. None has been imposed as a final punishment in this case. A points deduction, relegation and expulsion are different measures, not interchangeable descriptions of a decision already taken."+cite("ap","reuters"),
 "In its December 6 statement the league reserved the question of sanctions for a separate hearing before the commission. The financial findings therefore cannot be converted into a points deduction or fine."+cite("ruling")+cite("publication"),
 "## WHY DOES THE CASE MATTER BEYOND CITY?",
 "Financial controls rely on clubs reporting comparable information. Revenue recognised as commercial income and money supplied as equity are not automatically equivalent for regulatory purposes. Nor can a spending assessment work properly if relevant costs are absent. The commission's reasoning therefore concerns the reliability of the information on which compliance is judged, not merely the size of a wealthy club's budget."+cite("decision"),
 "PRESDA's analysis is that the eventual outcome will be important to confidence in enforcement: whether rules can be applied consistently, whether disputed decisions receive meaningful independent review and whether sanctions, if upheld, can be explained proportionately. These are governance questions. They do not establish which punishment is appropriate before the relevant hearings have concluded.",
 "The commercial backdrop also matters. Sponsorship and image rights are central to elite sport's finances, as our feature on [the world's highest-paid athletes](/articles/highest-paid-athletes-2026/) explores. This case concerns how particular arrangements were reported and assessed, not a general finding that sponsorship or image-rights businesses are improper.",
 "The amount in the financial findings measures a change to the club’s reported accounts over several seasons. A fine would instead be an amount imposed on the club through the disciplinary process.",
 "This update covers the league’s December 6, 2026 statement. The lead image is an editorial illustration of the stadium and financial documents."
 ],references:Object.values(manCityAppealSources),faq:[
 {question:"When did Manchester City file its appeal?",answer:"City says it filed at 7pm on October 1, 2026. It confirmed the appeal publicly the following day."},
 {question:"What does the £900 million figure mean?",answer:"It is the combined inflation of revenue and understatement of costs described in the Premier League's summary of the commission's findings for 2009-10 to 2017-18. City disputes the ruling. It is not a fine."},
 {question:"Did the December 6 publication impose a sporting penalty?",answer:"No. The league said the commission would consider sanctions at a separate hearing."},
 {question:"Is this a criminal conviction?",answer:"No. The ruling concerns breaches of Premier League sporting rules in an independent disciplinary process, not a criminal conviction."}
 ]
};

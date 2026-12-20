import suppliedAiHeroCredits from "@/data/suppliedAiHeroCredits.json";
import { getImageCreator } from "@/lib/imageCreators";

type ImageRights = {
  creditText?: string;
  copyrightNotice?: string;
  license?: string;
  acquireLicensePage?: string;
};

// Exact published credits, not ownership or licensing inferred from a filename.
// Provenance and deliberately unresolved fields: docs/image-rights-metadata.md.
const publishedPresdaCredits = new Set([
  // User-approved AI editorial illustrations: sport-science-oct30/REVIEW.md.
  "/articles/alexander-zverev-first-world-number-one-ai-editorial.webp",
  "/articles/milan-inter-generali-stadium-ai-editorial-concept.webp",
  "/articles/crocodile-river-asteroid-survival-ai-illustration.webp",
  // Approved AI editorial concepts disclosed in titan-mes-oct30/REVIEW.md.
  "/articles/nasa-dragonfly-titan-name-campaign-ai-illustration.webp",
  "/articles/jennifer-lawrence-mes-haircare-ai-editorial.webp",
  // Approved historical AI concepts, disclosed in science-trio-oct29/REVIEW.md.
  "/articles/al-khwarizmi-algebra-ai-editorial.webp",
  "/articles/copernicus-heliocentric-universe-ai-editorial.webp",
  // Approved AI concepts disclosed in docs/editorial/film-cosmology-oct29/REVIEW.md.
  "/articles/dicaprio-lawrence-scorsese-film-ai-editorial.webp",
  "/articles/einstein-cosmic-equations-dark-energy-ai-editorial.webp",
  // Approved AI illustrations with localized disclosures: docs/editorial/news-oct29/REVIEW.md.
  "/articles/red-sprites-upper-atmosphere-storm-ai-illustration.webp",
  "/articles/cristiano-ronaldo-boat-fan-vote-ai-illustration.webp",
  "/articles/meta-nvidia-muse-ai-investment-editorial-illustration.webp",
  // Approved AI illustration, disclosed in docs/editorial/nature-oct28/REVIEW.md.
  "/articles/freeze-tolerant-frog-winter-editorial-illustration.webp",
  // Approved AI illustration, disclosed in docs/editorial/mbappe-china/REVIEW.md.
  "/articles/kylian-mbappe-china-mao-controversy-ai-editorial.webp",
  // Approved AI illustrations with localized disclosures: docs/editorial/nature-culture-oct27/REVIEW.md.
  "/articles/chefchaouen-blue-city-rif-morocco-ai-editorial.webp",
  "/articles/ancient-tree-roots-longevity-ai-editorial.webp",
  "/articles/orangutan-mothers-young-social-play-ai-editorial.webp",
  "/articles/bepicolombo-mercury-esa-jaxa-ai-editorial.webp",
  "/articles/kintsugi-urushi-gold-ceramic-repair-ai-editorial.webp",
  // Approved AI illustration with localized disclosure: docs/editorial/kane-ballon-dor-2026/REVIEW.md.
  "/articles/harry-kane-ballon-dor-2026-ai-editorial.webp",
  // Approved AI illustrations with localized disclosures: docs/editorial/culture-oct26/REVIEW.md.
  "/articles/halloween-jack-o-lanterns-townhouse-editorial.webp",
  "/articles/lula-brazil-2026-election-editorial-illustration.webp",
  "/articles/day-of-the-dead-catrina-marigolds-editorial.webp",
  "/articles/diwali-diyas-riverside-festival-lights-editorial.webp",
  "/articles/black-friday-electronics-shopping-editorial.webp",
  // Supplied AI illustrations, localized disclosures: docs/editorial/features-oct25/REVIEW.md.
  "/articles/features-oct25-audi-hero.png",
  "/articles/features-oct25-capsule-hero.png",
  "/articles/features-oct25-lebron-hero.jpg",
  // Supplied historical illustrations, disclosed in docs/editorial/business-oct25/REVIEW.md.
  "/articles/business-oct25-mcdonalds-hero.png",
  "/articles/business-oct25-cocacola-hero.png",
  // Approved AI illustrations with localized disclosures: docs/editorial/news-oct24-late/REVIEW.md.
  "/articles/news-oct24-late-dogs-hero.png",
  "/articles/news-oct24-late-dexter-hero.png",
  "/articles/news-oct24-late-hotels-hero.png",
  // Approved AI illustrations with localized disclosures: docs/editorial/news-oct24-batch/REVIEW.md.
  "/articles/news-oct24-batch-loris-hero.png",
  "/articles/news-oct24-batch-lupin-hero.png",
  "/articles/news-oct24-batch-sudan-hero.png",
  // Approved AI news illustrations: docs/editorial/news-oct23-late/REVIEW.md.
  "/articles/news-oct23-late-scent-hero.png",
  "/articles/news-oct23-late-amex-hero.png",
  "/articles/news-oct23-late-guler-hero.png",
  // Approved AI news illustrations with localized disclosures: docs/editorial/news-oct23-batch/REVIEW.md.
  "/articles/news-oct23-volvo-hero.png",
  "/articles/news-oct23-legend-hero.png",
  "/articles/news-oct23-ebola-hero.png",
  "/articles/news-oct23-tunisia-hero.png",
  // Approved AI editorial illustrations; see docs/editorial/bird-batch/REVIEW.md.
  "/articles/bird-nils-hero.png",
  "/articles/bird-alex-hero.png",
  // Supplied illustrations with explanatory localized captions: docs/editorial/discovery-batch/REVIEW.md.
  "/articles/discovery-darksky-hero.png",
  "/articles/discovery-cables-hero.png",
  "/articles/discovery-handedness-hero.png",
  // Approved editorial illustrations, not documentary photographs: docs/editorial/ownership-batch/REVIEW.md.
  "/articles/ownership-collecting-hero.png",
  "/articles/ownership-robbie-hero.png",
  "/articles/ownership-diamonds-hero.png",
  // User-approved editorial illustrations: docs/editorial/gaming-batch/REVIEW.md.
  "/articles/gaming-history-hero.png",
  "/articles/gaming-console-hero.png",
  // User-approved illustrations, with localized visible credits: docs/editorial/travel-batch/REVIEW.md.
  "/articles/travel-africa-hero.png",
  "/articles/travel-safari-hero.png",
  "/articles/travel-pompeii-hero.png",
  "/articles/travel-orient-hero.png",
  "/articles/bilingual-brains-hero.png",
  "/articles/electric-cars-2026-hero.png",
  "/articles/psg-qsi-hero.png",
  "/articles/roman-empire-power-luxury-life-ancient-rome.png",
  "/articles/natural-disasters-earthquakes-volcanoes-tsunamis.png",
  "/articles/highest-paid-athletes-2026.png",
  "/articles/history-future-of-medicine.png",
  "/articles/denisovans-lost-humans-dna.png",
  "/images/articles/peter-margaret-dolphin-experiment.webp",
  "/images/articles/apple-iphone-18-foldable-future-products.webp"
]);

export function getImageRights(source: string): ImageRights {
  // Supplied AI historical illustrations; no unverified creator or licence is asserted.
  if (["/articles/arabic-language-history-civilizations.jpg","/articles/basketball-history-peach-baskets-global-game.jpg","/articles/elena-rybakina-wta-player-year-2026.jpg","/articles/nintendo-history-playing-cards-video-games.jpg","/articles/dario-amodei-time-person-year-2026.jpg"].includes(source)) return { creditText: "AI-assisted editorial illustration supplied for PRESDA. Not a documentary photograph." };
  // Supplied AI historical illustrations; no unverified creator or licence is asserted.
  if (["/articles/lionel-messi-third-consecutive-mls-mvp-2026.jpg","/articles/g20-miami-2026-trump-erdogan-xi-doral-declaration.jpg","/articles/mount-fuji-hoei-eruption-1707-japan-history.jpg","/articles/bangladesh-1971-liberation-war-birth-nation.jpg","/articles/high-risk-prisons-violence-isolation-human-rights.jpg"].includes(source)) return { creditText: "AI-assisted editorial illustration supplied for PRESDA. Not a documentary photograph." };
  // Supplied AI historical illustrations; no unverified creator or licence is asserted.
  if (["/articles/euro-history-europe-single-currency.jpg","/articles/abdel-halim-hafez-voice-legacy-historic-funeral.jpg","/articles/opium-history-empires-wars-medicine.jpg","/articles/same-sex-behavior-animals-scientific-evidence.jpg","/articles/animal-grief-science-loss-animal-kingdom.jpg"].includes(source)) return { creditText: "AI-assisted editorial illustration supplied for PRESDA. Not a documentary photograph." };
  // Supplied AI historical illustrations; no unverified creator or licence is asserted.
  if (["/articles/walid-regragui-stade-rennais-head-coach-december-2026.jpg","/articles/harry-kane-bbc-sports-personality-year-2026.jpg","/articles/karahantepe-turkiye-neolithic-stone-carvings.jpg","/articles/uganda-cricket-grandmothers-community-healthy-aging.jpg","/articles/morocco-law-43-22-alternative-sentences-justice.jpg"].includes(source)) return { creditText: "AI-assisted editorial illustration supplied for PRESDA. Not a documentary photograph." };
  // Supplied AI historical illustrations; no unverified creator or licence is asserted.
  if (["/articles/abel-tasman-new-zealand-december-13-1642.jpg","/articles/wold-cottage-meteorite-december-13-1795.jpg"].includes(source)) return { creditText: "AI-generated historical illustration supplied for PRESDA. Not an archival photograph." };
  // Publisher-confirmed usage rights and AI assistance; creator identity is not established.
  if (["/articles/javokhir-sindarov-world-chess-champion-2026.jpg","/articles/neymar-vantara-india-visit-animal-ambulance-2026.jpg","/articles/oud-musical-heritage-unesco-craftsmanship.jpg","/articles/ten-venomous-snakes-ld50-toxicity-human-danger.jpg","/articles/spotify-400-jobs-restructuring-december-2026.jpg"].includes(source)) return { creditText: "AI-assisted editorial illustration supplied for PRESDA. Not a documentary photograph." };
  if (["/articles/achraf-hakimi-one-retail-investment-morocco.jpg","/articles/michael-jordan-20-million-jordan-assist-former-players.jpg","/articles/arabian-oryx-extinct-wild-conservation-comeback.jpg","/articles/japan-lost-wallets-police-property-system.jpg","/articles/honey-badger-anatomy-behaviour-venom-resistance.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (Object.prototype.hasOwnProperty.call(suppliedAiHeroCredits, source)) return suppliedAiHeroCredits[source as keyof typeof suppliedAiHeroCredits];
  if (["/articles/bryan-johnson-blueprint-lab.png","/articles/epstein-island-little-st-james-investigation.png","/articles/mafia-history-organized-crime-empire.png","/articles/megan-fox-subs-ai-editorial-illustration.png","/articles/sarco-capsule-assisted-dying-switzerland.png","/articles/sex-education-hero.png","/images/articles/travel-hidden-gems-2026.webp","/images/articles/thumbnails/travel-hidden-gems-2026.webp","/images/articles/valuable-companies-2026.webp","/images/articles/thumbnails/valuable-companies-2026.webp"].includes(source)) return { creditText: "PRESDA editorial graphic" };
  if (["/images/articles/saad-lamjarred-french-court-cases.jpg","/images/articles/thumbnails/saad-lamjarred-french-court-cases.webp"].includes(source)) return { creditText: "PRESDA editorial graphic" };
  if (["/images/editorial/jon-snow-morocco.jpg","/images/editorial/achraf-hakimi-trophies.jpg"].includes(source)) return { creditText: "PRESDA editorial graphic" };
  if (["/articles/peter-margaret-dolphin-pool-telephone-approved.jpg","/articles/palmeiras-libertadores-trophy-archive.webp"].includes(source)) return { creditText: "PRESDA editorial graphic" };
  if (["/articles/liverpool-bezos-backed-1892-holdings-regulatory-approval-2026.jpg","/articles/tom-cruise-digger-golden-globes-2027-nomination-protest.jpg","/articles/doordash-2026-data-breach-273-million-email-addresses.jpg","/articles/baf-cancer-mutations-ctcf-shared-weakness-study-2026.jpg","/articles/nasa-roman-space-telescope-first-images-december-2026.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/morocco-accuray-helix-first-cancer-patients-temara.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/eisenkot-government-announcement-netanyahu-knesset-2026.jpg","/articles/syria-liberation-day-2026-two-years-assad-fall.jpg","/articles/gambia-marble-voting-system-2026-election.jpg","/articles/syria-turkiye-500mw-electricity-interconnection-2026.jpg","/articles/kimi-antonelli-2026-formula-one-world-champion.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/adhd-adults-attention-executive-function-hyperfocus.jpg","/articles/ocd-obsessions-compulsions-brain-treatment.jpg","/articles/bipolar-disorder-mood-episodes-science.jpg","/articles/narcissism-traits-personality-disorder-psychology.jpg","/articles/misophonia-sound-triggers-brain-research.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/dopamine-brain-motivation-reward-addiction.jpg","/articles/biological-clock-circadian-rhythms.jpg","/articles/psychedelics-brain-consciousness-lsd-psilocybin-dmt.jpg","/articles/phobias-brain-fear-acrophobia-treatment.jpg","/articles/alcohol-brain-memory-emotions-behavior.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/finland-independence-day-2026-109-years.jpg","/articles/cristiano-ronaldo-son-ufc-fight-night-riyadh-2026.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/brad-pitt-ines-de-ramon-paris-cliff-booth-premiere-2026.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/kim-kardashian-skims-supplied-editorial-hero-2026.jpg","/articles/meta-muse-charm-black-background-hero-2026.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/yassine-bounou-caf-goalkeeper-year-2026-second-consecutive.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/meta-muse-charm-299-pocket-ai-device.jpg","/articles/crypto-market-selloff-bitcoin-security-fears-december-2026.jpg","/articles/global-oil-prices-demand-concerns-december-2026.jpg","/articles/evil-eye-beliefs-culture-modern-psychology.jpg","/articles/sleepwalking-neuroscience-nrem-partial-awakening.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/emir-abdelkader-algerian-resistance-humanitarian-legacy.jpg","/articles/algeria-independence-1830-1962-french-rule.jpg","/articles/omani-empire-east-africa-zanzibar-history.jpg","/articles/kanem-bornu-empire-lake-chad-history.jpg","/articles/mauryan-empire-chandragupta-ashoka-ancient-india.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/achraf-hakimi-caf-african-player-year-2026.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (source === "/articles/suleiman-magnificent-ottoman-power-law-culture-council-hero.jpg") return {"creditText":"AI-generated editorial illustration supplied for PRESDA"};
  if (["/articles/michael-caine-dies-93-cinema-legacy.jpg","/articles/arnold-schwarzenegger-santa-man-with-the-bag.jpg","/articles/sylvester-stallone-rocky-life-changing-film.jpg","/articles/juan-mata-common-goal-one-percent-movement.jpg","/articles/yusra-mardini-sea-rescue-refugee-olympics.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/hannibal-barca-alps-elephants-carthage.jpg","/articles/hittites-empire-hattusha-egypt-kadesh.jpg","/articles/sasanian-empire-persia-before-islam.jpg","/articles/spartacus-gladiator-revolt-rome.jpg","/articles/invention-telescope-lippershey-galileo.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/hammadid-dynasty-qalat-beni-hammad-mountain-capital.jpg","/articles/idrisid-dynasty-medieval-morocco-volubilis.jpg","/articles/fatimid-caliphate-cairo-history.jpg","/articles/etruscans-civilization-influence-ancient-rome.jpg","/articles/leshan-giant-buddha-ninety-year-construction.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/suleiman-magnificent-ottoman-power-law-culture.jpg","/articles/caliphate-cordoba-al-andalus-knowledge-history.jpg","/articles/kingdom-dacia-decebalus-resistance-rome.jpg","/articles/republic-venice-maritime-power-history.jpg","/articles/september-11-2001-attacks-victims-global-consequences.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/dhl-founders-history-international-delivery.jpg","/articles/best-travel-destinations-2026-tripadvisor-top-10.jpg","/articles/best-airports-2026-skytrax-top-10.jpg","/articles/best-airlines-2026-skytrax-top-10.jpg","/articles/beethoven-hearing-loss-masterpieces-life-legacy.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/enzo-ferrari-racing-driver-automotive-legend.jpg","/articles/fall-tenochtitlan-1521-siege-aztec-empire.jpg","/articles/coco-chanel-orphanage-fashion-business-history.jpg","/articles/invention-paper-china-cai-lun-knowledge.jpg","/articles/yusuf-ibn-tashfin-morocco-al-andalus-almoravids.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/oldest-universities-world-foundation-dates.jpg","/articles/battle-adwa-1896-ethiopia-italy.jpg","/articles/ibn-khaldun-muqaddimah-rise-fall-dynasties.jpg","/articles/treaty-nerchinsk-1689-russia-qing-china.jpg","/articles/why-bluetooth-named-harald-viking-king.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/treaty-hudaybiyyah-628-history.jpg","/articles/tariq-ibn-ziyad-conquest-al-andalus-711.jpg","/articles/geneva-conventions-history-rules-war.jpg","/articles/fall-granada-1492-end-al-andalus.jpg","/articles/abbas-ibn-firnas-flight-history-evidence.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/battle-three-kings-morocco-portugal-1578.jpg","/articles/morocco-america-peace-friendship-treaty.jpg","/articles/fall-berlin-wall-november-1989.jpg","/articles/soviet-union-dissolution-1991-fifteen-republics.jpg","/articles/battle-badr-624-history-sources.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/birth-united-nations-charter-1945.jpg","/articles/invention-gps-satellite-navigation.jpg","/articles/why-russia-sold-alaska-1867.jpg","/articles/battle-hattin-saladin-1187.jpg","/articles/battle-ain-jalut-mamluks-mongols-1260.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/heterochromia-different-eye-colours-explained.jpg","/articles/history-anaesthesia-surgery-pain.jpg","/articles/voyager-1-one-light-day-earth-distance.jpg","/articles/vitiligo-skin-pigment-loss-science.jpg","/articles/history-eyeglasses-spectacles-clear-vision.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/japanese-structural-color-fade-resistant-coating.jpg","/articles/louis-braille-six-dots-reading-history.jpg","/articles/telephone-invention-bell-global-network.jpg","/articles/longyearbyen-polar-night-sun-disappears.jpg","/articles/karl-bushby-goliath-expedition-28-year-walk-home.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/xeroderma-pigmentosum-uv-protection.jpg","/articles/pakistan-first-orbital-astronaut-tiangong.jpg","/articles/pangaea-supercontinent-continental-drift.jpg","/articles/red-sea-brine-pools-underwater-lakes.jpg","/articles/history-of-smoking-tobacco-health-crisis.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/demodex-face-mites-science.jpg","/articles/abu-dhabi-craniopagus-twins-separation.jpg","/articles/neuralink-link-pivotal-trial-approval.jpg","/articles/molly-falco-pig-kidney-one-year.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/china-scientist-billboards-public-recognition.jpg","/articles/why-japanese-students-clean-their-schools.jpg","/articles/taiwan-musical-garbage-trucks-beethoven.jpg","/articles/istanbul-pugedon-recycling-bottles-animal-food.jpg","/articles/luxembourg-free-public-transport-explained.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/emma-watson-un-women-heforshe-humanitarian-work.jpg","/articles/cristiano-ronaldo-pestana-cr7-hotels-paris-project.jpg","/articles/jackie-chan-unicef-foundations-children.jpg","/articles/priyanka-chopra-miss-world-unicef-humanitarian-work.jpg","/articles/ashton-kutcher-hollywood-silicon-valley-investments.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/john-cena-650-wishes-make-a-wish-record.jpg","/articles/roger-federer-on-sportswear-investor-entrepreneur.jpg","/articles/monica-bellucci-spectre-bond-woman-age-50.jpg","/articles/mount-erebus-air-new-zealand-flight-901-1979.jpg","/articles/ian-somerhalder-paul-wesley-brothers-bond-bourbon-business.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/michael-jordan-nba-nascar-23xi-racing-owner.jpg","/articles/andres-iniesta-barcelona-bodega-sports-business.jpg","/articles/robert-downey-jr-prison-recovery-oscar-comeback.jpg","/articles/arnold-schwarzenegger-austria-bodybuilding-hollywood-governor.jpg","/articles/shakira-pies-descalzos-foundation-education-schools.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/petr-cech-football-goalkeeper-ice-hockey-career.jpg","/articles/ronaldo-nazario-club-owner-valladolid-cruzeiro-history.jpg","/articles/michael-owen-horse-racing-manor-house-stables.jpg","/articles/lukas-podolski-mangal-doner-business.jpg","/articles/mathieu-flamini-arsenal-green-chemistry-gfbiochemicals.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/selena-gomez-francia-raisa-kidney-donation-2017.jpg","/articles/marcus-rashford-childhood-poverty-child-hunger-campaign.jpg","/articles/sadio-mane-bambali-school-hospital-community.jpg","/articles/eric-cantona-football-cinema-acting-career.jpg","/articles/fabien-barthez-world-cup-gt-racing-le-mans.jpg"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  if (["/articles/lionel-messi-carlos-tevez-farewell-match-bombonera-2026.jpg","/articles/marrakech-film-festival-jeff-goldblum-tribute-2026.jpg","/articles/hailey-bieber-30th-birthday-justin-bahamas-2026.jpg","/articles/shah-rukh-khan-king-december-24-2026-release.jpg","/articles/kanye-west-bianca-censori-reported-december-vow-renewal-2026.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/sporting-cp-1906-tifo-cristiano-ronaldo-club-legends.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/thanksgiving-history-november-26-1789-national-holiday.jpg","/articles/concorde-final-flight-november-26-2003.jpg","/articles/tutankhamun-tomb-november-26-1922-discovery.jpg","/articles/casablanca-film-premiere-november-26-1942.jpg","/articles/asterix-satellite-france-november-26-1965.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/barreleye-fish-transparent-head-rotating-eyes.jpg","/articles/john-travolta-stella-della-mole-torino-film-festival-2026.jpg","/articles/hippos-saudi-arabia-mundafan-lake-125000-years.jpg","/articles/macys-100th-thanksgiving-day-parade-2026.jpg","/articles/xiaomi-europe-electric-car-market-2027.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/most-expensive-cat-breeds-prices.jpg","/articles/most-expensive-books-sale-records.jpg","/articles/most-expensive-cars-auction-records.jpg","/articles/most-expensive-horses-auction-records.jpg","/articles/most-expensive-fruits-prices-records.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/lucy-fossil-discovery-1974-human-evolution.jpg","/articles/ataturk-surname-law-24-november-1934.jpg","/articles/carlo-collodi-200-birthday-pinocchio-1826-2026.jpg","/articles/mediamarkt-first-store-1979-electronics-retail-history.jpg","/articles/fourth-crusade-siege-zara-zadar-1202.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/cas-morocco-senegal-afcon-2025-verdict.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/cardi-b-billboard-canada-first-global-woman-of-the-year-2026.jpg","/articles/ed-sheeran-chile-palestino-shirts-entry-controversy-2026.jpg","/articles/rihanna-asap-rocky-beverly-hills-outing-november-2026.jpg","/articles/travis-scott-21-savage-gta-vi-album-deluxe-edition-2026.jpg","/articles/cristiano-ronaldo-seven-metre-statue-cr7-museum-shanghai-2026.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/france-350-million-corac-civil-aviation-research-2026.jpg","/articles/jensen-huang-reinstated-nvidia-ceo-november-2026.jpg","/articles/zlatan-ibrahimovic-mobland-season-three-casting-report.jpg","/articles/cristiano-ronaldo-thierry-henry-day-1s-paramount-series.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/carlos-alcaraz-first-atp-finals-title-zverev-turin-2026.jpg","/articles/afcon-2027-six-host-cities-kenya-tanzania-uganda.jpg","/articles/boca-juniors-sudamericana-2026-18-year-continental-drought.jpg","/articles/vampire-camel-vampyrocamelus-welshi-miocene-fossils.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/miley-cyrus-maxx-morando-palm-springs-wedding-2026.jpg","/articles/toyota-beyond-cars-woven-city-living-laboratory.jpg","/articles/orca-fossils-large-prey-hunting-two-million-years.jpg","/articles/marina-abramovic-rhythm-0-1974-audience-control.jpg","/articles/shenzhen-151-humanoid-robots-dance-reported-guinness-record.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/firouzja-total-chess-budapest-pilot-2026.jpg","/articles/webb-bao-giant-star-companion-merger-andromeda.jpg","/articles/first-free-human-balloon-flight-paris-1783.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/guatemala-el-mirador-maya-stucco-heads-2026.jpg","/articles/beyonce-100-grammy-nominations-morning-dew-2027.jpg","/articles/rafael-nadal-real-madrid-board-directors-2026.jpg","/articles/inca-mummies-coca-alcohol-harmine-sacrifice-study-2026.jpg","/articles/avril-lavigne-first-child-baby-girl-november-2026.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/turkiye-first-three-kizilelma-unmanned-fighter-jets-2026.jpg","/articles/makkah-clock-tower-guinness-highest-museum-observation-deck.jpg","/articles/bali-ganesha-synthetic-rattan-sculpture-world-record.jpg","/articles/mauritius-telecom-innovation-award-africa-tech-festival-2026.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/bts-mama-awards-2026-five-wins-two-grand-prizes.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/levi-mcconaughey-hollywood-films-lost-bus-warrior-kid.jpg","/articles/brahim-diaz-real-madrid-contract-2031-report.jpg","/articles/keanu-reeves-arch-motorcycle-gard-hollinger-business.jpg","/articles/gerard-pique-kings-league-entrepreneur-kosmos.jpg","/articles/didier-drogba-africa-education-health-foundation-legacy.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/bruno-mars-father-peter-hernandez-death-tribute.jpg","/articles/chris-brown-temporary-12000-monthly-child-support.jpg","/articles/kylie-jenner-timothee-chalamet-lakers-kiss-november-2026.jpg","/articles/faouzia-original-supplied-hero.jpg","/articles/the-rock-survivor-series-2026-appearance-anniversary.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/david-beckham-billion-dollar-fortune-business-empire.jpg","/articles/george-weah-ballon-dor-liberia-president-history.jpg","/articles/serena-williams-starfire-ventures-200-million-fund-target.jpg","/articles/anthropic-record-ipo-employee-paper-wealth-2026.jpg","/articles/db-cooper-hijacking-1971-ransom-unsolved-mystery.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/turkiye-cop31-26-billion-investment-deals-plans.jpg","/articles/gareth-bale-retirement-golf-business-par59.jpg","/articles/andrea-pirlo-pratum-coller-family-wine-business.jpg","/articles/divock-origi-harvard-crossover-business-retirement.jpg","/articles/eden-hazard-signature-wine-fabio-cordella-retirement.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/essex-whale-sank-ship-1820.jpg","/articles/antikythera-mechanism-ancient-analog-computer.jpg","/articles/uber-eats-zipline-drone-delivery-houston-2026.jpg","/articles/snapchat-easy-lens-cli-ai-coding-tools-2026.jpg","/articles/nike-formula-1-apparel-uniform-partner-2027.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/potatoes-simulated-lunar-soil-oregon-state-2026.jpg","/articles/moroccan-zellige-geometry-color-craft.jpg","/articles/griezmann-mls-newcomer-year-2026.jpg","/articles/gordon-ramsay-hollywood-walk-fame-star-2026.jpg","/articles/marco-reus-la-galaxy-player-year-2026.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/trump-xi-putin-shenzhen-three-way-summit-2026.jpg","/articles/gta-vi-launch-november-19-2026-13-years.jpg","/articles/south-korea-one-trillion-exports-2026.jpg","/articles/formula-1-lego-22-driver-minifigures-2027.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/turkey-constitutional-court-prostitution-law-article-128-2026.jpg","/articles/achraf-hakimi-foundation-lwalida-mothers-kenitra.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/morocco-independence-day-71-years-1955-2026.jpg","/articles/egypt-saqqara-250-ancient-coffins-discovery.jpg","/articles/battle-vertieres-haiti-napoleon-army-1803.jpg","/articles/merida-roman-wall-paintings-huerta-otero-2026.jpg","/articles/bagan-myanmar-ancient-kingdom-thousands-temples.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/kindertransport-trains-saved-10000-children.jpg","/articles/night-witches-soviet-women-night-bombers.jpg","/articles/bangladesh-floating-schools-flood-classrooms.jpg","/articles/shibam-yemen-mud-brick-skyscrapers.jpg","/articles/rjukan-norway-sun-mirrors-winter-sunlight.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/derinkuyu-hidden-underground-city-turkey.jpg","/articles/ouarzazate-morocco-africas-hollywood.jpg","/articles/ota-benga-african-man-exhibited-bronx-zoo.jpg","/articles/zanzibar-slave-market-history-abolition.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/robert-pattinson-new-james-bond-007.jpg","/articles/romania-merry-cemetery-sapanta.jpg","/articles/up-helly-aa-lerwick-shetland-viking-fire-festival.jpg","/articles/great-smog-london-1952-clean-air-act.jpg","/articles/lalibela-ethiopia-rock-hewn-churches.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/rapa-nui-moai-statues-mystery.jpg","/articles/kukur-tihar-nepal-festival-honoring-dogs.jpg","/articles/ethiopia-13-month-calendar-pagume-enkutatash.jpg","/articles/iceland-geothermal-district-heating-homes.jpg","/articles/chandrayaan-3-india-historic-moon-landing.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/ghana-fantasy-coffins-funeral-art.jpg","/articles/uae-hope-probe-first-arab-mars-mission.jpg","/articles/72-days-andes-flight-571-survival.jpg","/articles/finland-three-million-saunas-sauna-culture.jpg","/articles/1904-olympic-marathon-st-louis.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/japan-aging-population-over-65.jpg","/articles/uruguay-98-percent-renewable-electricity.jpg","/articles/svalbard-global-seed-vault-world-food.jpg","/articles/himba-namibia-red-ochre-pastoralism.jpg","/articles/ainu-indigenous-japan-history.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/alibaba-qwen4-max-ai-model-illustration.jpg","/articles/china-ai-education-classroom-robotics.jpg","/articles/ultrasound-patch-rem-sleep-editorial-illustration.jpg","/articles/christmas-island-red-crab-migration-road.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/samsung-ai-data-center-server-racks.jpg","/articles/apple-smart-glasses-siri-ai-concept.jpg","/articles/johnny-depp-red-carpet-ebenezer-box-office.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/human-dna-shared-ancestry-species-illustration.jpg","/articles/morocco-bou-regreg-sale-corsair-ships-illustration.jpg","/articles/baghdad-1258-mongol-siege-editorial-reconstruction.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/las-bolas-diquis-stone-sphere-excavation-illustration.jpg","/articles/wow-signal-6equj5-radio-telescope-illustration.jpg","/articles/diquis-culture-stone-spheres-village-illustration.jpg","/articles/unesco-world-heritage-archaeological-sites-editorial-montage.jpg","/articles/mesopotamia-tigris-euphrates-ziggurat-editorial-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/protein-restriction-aging-nutrition-research.jpg","/articles/chalcatzingo-cave-teotihuacan-warrior-ritual-illustration.jpg","/articles/reuters-175-paul-julius-reuter-pigeon-newsroom.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/tesla-cybercab-gold-butterfly-doors.jpg","/articles/gavin-bear-hynam-cars-4-youth-workshop.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/meta-facebook-android-italy-photo-privacy-fine.jpg","/articles/trump-xi-putin-shenzhen-trilateral-talks.jpg","/articles/turkiye-qatar-mutual-defence-agreement-signing.jpg","/articles/amazon-howler-monkey-species-tropical-forest.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/yassine-bounou-morocco-tribute-illustration.jpg","/articles/richard-dawkins-42-tales-modern-bestiary-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/rubiks-cube-erno-rubik-hungary-production.jpg","/articles/asian-elephants-calf-udawalawe-sri-lanka.jpg","/articles/nazca-lines-peru-desert-geoglyphs-ceramics.jpg","/articles/mauricio-pochettino-manchester-united-crest.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/spain-housing-wage-protests-madrid.jpg","/articles/spacex-tesla-elon-musk-merger-illustration.jpg","/articles/agile-robots-softbank-nvidia-humanoid.jpg","/articles/harry-kane-england-126-wembley-banner.jpg","/articles/ariana-grande-ricky-alvarez-premiere-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/lord-of-sipan-moche-royal-tomb-peru-ai-illustration.jpg","/articles/crusades-medieval-jerusalem-ai-illustration.jpg","/articles/hermes-harness-luxury-handbag-history-ai-illustration.jpg","/articles/peugeot-coffee-grinder-classic-car-ai-illustration.jpg","/articles/greek-fire-byzantine-naval-history-ai-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/jensen-huang-nvidia-ceo-transition-ai-illustration.jpg","/articles/amazon-ring-drone-cam-indoor-security-ai-illustration.jpg","/articles/daniel-naroditsky-chess-memorial-ai-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/cadaver-synod-897-pope-formosus-ai-illustration.jpg","/articles/alexander-the-great-lost-tomb-alexandria-ai-illustration.jpg","/articles/first-atm-barclays-enfield-1967-ai-illustration.jpg","/articles/lacoste-rene-crocodile-logo-ai-editorial-montage.jpg","/articles/siege-of-mecca-1979-grand-mosque-ai-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/london-beer-flood-1814-horse-shoe-brewery-ai-historical-illustration.jpg","/articles/voyager-golden-record-spacecraft-message-ai-editorial-illustration.jpg","/articles/constantinople-1453-mehmed-ii-siege-ai-historical-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/kia-rafael-nadal-ev4-gt-tennis-court-clay-sculpture-tribute.jpg","/articles/mikhail-tal-chess-family-scene-supplied-editorial-image.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (source === "/articles/zodiac-signs-vs-science-landscape-editorial-illustration.jpg") return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/san-southern-africa-heritage-rock-art-ai-editorial-illustration.jpg","/articles/hbo-1972-launch-54th-anniversary-ai-editorial-illustration.jpg","/articles/carlos-alcaraz-paris-masters-trophy-supplied-editorial-image.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/red-bull-energy-drink-sports-empire-ai-editorial-illustration.jpg","/articles/1925-nome-serum-run-sled-dogs-ai-historical-reconstruction.jpg","/articles/first-sms-merry-christmas-1992-ai-historical-reconstruction.jpg","/articles/terracotta-army-qin-shi-huang-ai-historical-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/boca-juniors-2026-annual-league-title-ai-editorial-illustration.jpg","/articles/yangwang-u9-xtreme-503-kmh-cockpit-ai-illustration.jpg","/articles/xinhua-ubtech-humanoid-news-anchors-ai-editorial-illustration.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved editorial reconstructions; no unsupported photographer or licence attribution.
  if (["/articles/great-emu-war-australia-1932-historical-reconstruction.jpg","/articles/ghost-army-inflatable-tank-wwii-historical-reconstruction.jpg","/articles/caral-supe-peru-pyramids-sunken-circular-plaza.jpg","/articles/adidas-puma-dassler-brothers-shoemaking-editorial-reconstruction.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/mark-zuckerberg-meta-building-approved.jpg","/articles/samsung-historic-shop-modern-building-approved.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  if (["/articles/peter-margaret-dolphin-pool-telephone-approved.jpg", "/articles/history-of-gold-open-vault-gold-bars-approved.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // Approved supplied Green March image; photographer and licence were not provided.
  if (source === "/articles/morocco-green-march-1975-51st-anniversary.jpg") return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved conceptual images; original creator and licence were not supplied.
  if (["/articles/cristiano-ronaldo-portugal-retirement-editorial-nov2026.jpg","/articles/napoleon-short-emperor-myth-editorial.png","/articles/napoleon-short-emperor-myth-approved-portrait.jpg","/articles/atlantis-plato-imagined-underwater-city-editorial.jpg","/articles/romeo-juliet-literary-romance-conceptual-editorial.jpg","/articles/valentines-day-saint-romance-conceptual-editorial.jpg","/articles/mona-lisa-lisa-gherardini-conceptual-editorial.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved conceptual images; original creator and licence were not supplied.
  if (["/articles/ai-consciousness-human-robot-conceptual-editorial.jpg","/articles/free-will-decisions-diverging-paths-conceptual-editorial.jpg","/articles/why-anything-exists-cosmos-human-conceptual-editorial.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; original creator and licence were not supplied.
  if (["/articles/android-google-mobile-platform-history-editorial.jpg","/articles/flying-frog-webbed-feet-rainforest-gliding-editorial.jpg","/articles/flamingo-pink-adult-gray-chick-editorial.jpg","/articles/el-dorado-muisca-ritual-raft-conceptual-illustration.jpg","/articles/pele-brazil-football-legacy-editorial-collage.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; original creator and licence were not supplied.
  if (["/articles/cappadocia-fairy-chimneys-balloons-turkey-editorial.jpg","/articles/ninja-shinobi-castle-historical-illustration.jpg","/articles/samurai-armour-japan-historical-editorial-illustration.jpg","/articles/quokka-australia-smiling-marsupial-editorial.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; original creator and licence were not supplied.
  if (["/articles/red-lipped-batfish-walking-seafloor-editorial.jpg","/articles/giant-flying-fox-philippines-spread-wings-editorial.jpg","/articles/hypatia-alexandria-teaching-historical-reconstruction.jpg","/articles/zheng-he-ming-fleet-historical-reconstruction.jpg","/articles/qr-code-history-phone-scanning-editorial.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; original creator and licence were not supplied.
  if (["/articles/cats-of-istanbul-street-cats-galata-editorial.jpg","/articles/dancing-plague-1518-strasbourg-historical-reconstruction.jpg","/articles/blood-falls-antarctica-red-ice-editorial.jpg","/articles/pamukkale-white-travertine-terraces-turkey-editorial.jpg","/articles/ibn-battuta-moroccan-traveler-editorial-reconstruction.jpg"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; no original creator or licence supplied.
  if (["/articles/milka-2013-chain-of-tenderness-campaign-editorial.webp","/articles/catatumbo-lightning-lake-maracaibo-editorial.webp","/articles/aye-aye-madagascar-primate-editorial.webp","/articles/eye-of-sahara-richat-structure-editorial.webp"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved editorial images; no original creator or licence supplied.
  if (["/articles/denisovans-ancient-proteins-ai-concept.webp","/articles/electronic-skin-robot-touch-ai-concept.webp","/articles/glass-octopus-vitreledonella-richardi-ai-illustration.webp","/articles/lev-yashin-ballon-dor-1963-ai-editorial.webp","/articles/eternal-flame-falls-natural-gas-ai-illustration.webp"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  // User-approved editorial images; no original creator or licence supplied.
  if (["/articles/infernogallus-fruit-eating-dinosaur-editorial.webp","/articles/leopardus-tilcayo-new-wild-cat-editorial.webp","/articles/cretodorus-noonoo-cretaceous-amber-insect-editorial.webp","/articles/sperm-whales-vertical-sleep-editorial.webp","/articles/carlos-alcaraz-vienna-open-2026-editorial.webp"].includes(source)) return { creditText: "Editorial image supplied for PRESDA" };
  // User-approved conceptual artwork. No creator or reuse licence was supplied.
  if (["/articles/why-zebras-black-white-stripes-ai-editorial.webp","/articles/ai-city-traffic-lights-ai-editorial.webp","/articles/hidden-world-beneath-antarctica-ice-ai-concept.webp"].includes(source)) return { creditText: "AI-generated editorial illustration supplied for PRESDA" };
  // Supplied for this publication. Creator, copyright and reuse terms were not provided.
  if (["/articles/johan-cruyff-total-football-netherlands-editorial.webp","/articles/white-dwarf-j1328-1450-two-debris-rings-illustration.webp","/articles/youtube-history-three-founders-online-video-editorial.webp"].includes(source)) return { creditText: "Image supplied for PRESDA" };
  if (source === "/articles/tiger-mother-cubs-editorial.webp") {
    // Supplied by the user; photographer, location and reuse terms not inferred.
    return { creditText: "User-supplied editorial image" };
  }
  if (["/articles/business-oct25-skims-hero.jpg", "/images/editorial/yassine-bounou.jpg"].includes(source)) {
    // Original code-drawn replacement graphics, not the retired photographs.
    return { creditText: "PRESDA editorial graphic" };
  }
  if (source === "/favicon-dark.png") {
    // Existing Terms explicitly cover logos, permission and a contact channel.
    // This applies only to the official brand asset, never to article images.
    return {
      creditText: "PRESDA",
      license: "https://presda.com/terms/",
      acquireLicensePage: "https://presda.com/terms/"
    };
  }

  if (source === "/articles/rj-mitte-gage-skidmore-2018.jpg") {
    return {
      creditText: "Gage Skidmore / Wikimedia Commons",
      license: "https://creativecommons.org/licenses/by-sa/2.0/",
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:RJ_Mitte_at_San_Diego_Con.jpg#Licensing"
    };
  }
  if (getImageCreator(source)?.name === "PRESDA" || publishedPresdaCredits.has(source)) {
    return { creditText: "PRESDA" };
  }
  // Creation credits do not establish copyright ownership or reuse terms.
  // No publisher, generic contact-page or blanket site-license fallback.
  return {};
}

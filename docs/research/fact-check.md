# Fact check before launch

Date: 2026-12-29.

This is a source check, not a specialist review: no doctor, anatomist or engineer has approved the text.
The 20 corrections it recommends have been made in the site's text.
A second pass on 2026-12-30 read the texts of all 246 light models and made 24 more changes, listed under "Second pass".

It covers the human heart, the human eye, the light models about the body, and the About page.
It also covers a few claims in the other light models that had a number, a superlative or a doubtful wording.

Each claim was compared with the page the site cites, and where possible with a source better than Wikipedia.
Those were mainly OpenStax textbooks, the US National Eye Institute (NEI), the National Heart, Lung, and Blood Institute (NHLBI), NASA and research papers.
"Abstract" means only the summary of the paper was read.
"Wikipedia only" means the cited page says it, and no better source was opened.

All 24 source links in the heart and eye exhibits opened (HTTP 200).
All 24 are Wikipedia pages.
StatPearls, NCBI Bookshelf and, late in the check, PubMed Central asked for a browser check, which was not worked around.
No verdict here rests on a page that did not open.
Paper abstracts were read through NCBI's public data service, and the links go to the matching pages.

## Needs changing

Ordered by severity.
Rows 1 to 6 are wrong or misleading, 7 to 14 are partly wrong or credited to a page that does not say it, and 15 to 20 are too broad.
Where a replacement uses a new mark such as `[^photoreceptors]`, add that source to the exhibit's `sources` with the link in the last column.
Each source also needs a title, a publisher and a licence, which were not looked up here.

| # | File and part | Current wording | Problem | Suggested wording | Source |
| --- | --- | --- | --- | --- | --- |
| 1 | `src/things/body.ts`, kidney, `pyramids` | `Cones of tiny tubes. They take most of the water back.` | Most water is taken back earlier: about 67% in the first tubule, which lies mainly in the cortex. | `Cones of tiny tubes. They take back more water and make the urine stronger.` | [OpenStax 25.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-6-tubular-reabsorption) |
| 2 | `src/exhibits/human-eye/manifest.ts`, `optic-nerve`, rationale | `There are far fewer fibres than light-sensing cells, so the retina must sum up what it sees first. At the fovea, one fibre may serve as few as 5 cells. Elsewhere it may serve thousands.[^optic-nerve]` | The cited page says this, but better sources disagree. At the fovea each cone has at least one output cell of its own. | `There are far fewer fibres than light-sensing cells, so the retina must sum up what it sees first.[^optic-nerve] At the fovea each cone has a line of its own. Towards the edge, many cells share one fibre.[^vision]` | [OpenStax 14.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception), [Webvision](https://www.webvision.pitt.edu/book/part-ii-anatomy-and-physiology-of-the-retina/the-architecture-of-the-human-fovea/) |
| 3 | `src/exhibits/human-eye/manifest.ts`, `retina`, purpose | `About 7 million cones see colour and detail in good light. Between 75 and 150 million rods see in the dark.[^retina]` | The cited page says this, but the standard count found 4.6 million cones (4.08 to 5.29) and 92 million rods (77.9 to 107.3). | `About 5 million cones see colour and detail in good light. About 90 million rods see in the dark.[^photoreceptors]` | [Curcio 1990, abstract](https://pubmed.ncbi.nlm.nih.gov/2324310/) |
| 4 | `src/things/planet.ts`, voyager, summary | `It left the Solar System behind, and it is still calling home.` | NASA says the Voyagers have not left the Solar System by its scientific definition. They are in interstellar space. | `It has reached the space between the stars, and it is still calling home.` | [NASA Voyager FAQ](https://science.nasa.gov/mission/voyager/frequently-asked-questions/) |
| 5 | `src/things/physics.ts`, diamond structure, summary | `Every atom holds four others, in every direction. There is no easy place to break it.` | Diamond has four cleavage directions and splits along flat planes. | `Every atom holds four others, all around it. It is very hard, but it can still be split along flat planes.` | [GIA 2025](https://www.gia.edu/gems-gemology/fall-2025-diamond-reflections), [GIA 2015](https://www.gia.edu/gems-gemology/fall-2015-microworld-cleavage-system-pink-diamond) |
| 6 | `src/pages/about.astro`, How the text is made | `Facts that were taken from a source carry a numbered link to it. Sentences without a number are general engineering reasoning, written to connect the sourced facts.` | Not true of the repo. In light models only the opening description has a link, not the summary or part lines. Uncited sentences in the heart and eye also state medical facts. | `In the exhibits covered in depth, facts that were taken from a source carry a numbered link to it. In a light model only the opening description does. The short line on each part has no link of its own. Treat any sentence without a number as unsourced.` | `src/things/expand.ts`; uncited examples in "Not checked" |
| 7 | `src/exhibits/human-heart/manifest.ts`, `left-ventricle`, process | `Heart muscle cells are renewed only slowly. In a four-year-old about a fifth are replaced each year, and the rate falls with age.[^muscle]` | Wikipedia only for the figure of a fifth. The 2009 paper it leads to does not give it in the text read. The adult rate is known. | `Heart muscle cells are renewed only slowly. The rate is highest in early childhood, and in adults fewer than about one in a hundred are replaced each year.[^renewal]` | [Bergmann 2015, abstract](https://doi.org/10.1016/j.cell.2015.05.026), [Bergmann 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2991140/) |
| 8 | `src/things/physics.ts`, voltaic pile, what | `Alessandro Volta published his experiments in 1799.` | The paper describing the pile was published in 1800. | `Alessandro Volta described it in a paper published in 1800.` | [Lehigh University](https://exhibits.lib.lehigh.edu/exhibits/show/royalsociety/rd/volta) |
| 9 | `src/exhibits/human-heart/manifest.ts`, `pulmonary-veins`, process | `They take up their full work within seconds of the first breaths.[^heart]` | The source says the opening closes within seconds. It does not say the veins reach full work that fast. | `That opening is pushed shut within seconds of birth, and blood then has to go by way of the lungs.[^heart]` | [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy) |
| 10 | `src/exhibits/human-eye/manifest.ts`, `ciliary-body`, failure | `If fluid is made faster than it drains, pressure in the eye rises, which is linked to glaucoma.` | It suggests that making too much fluid is the usual cause. The usual trouble is poor drainage. | `If the fluid drains too slowly, pressure in the eye rises, which can lead to glaucoma.` | [Buffault 2020, abstract](https://pubmed.ncbi.nlm.nih.gov/32561029/) |
| 11 | `src/exhibits/human-heart/manifest.ts`, `papillary-muscles`, rationale | `The cords themselves do not stretch.[^cords]` | Too absolute. It also sits badly with the same part's "a little elastin". The cords are about 80% collagen, and the rest includes elastic fibres. | `The cords themselves barely stretch.[^cords]` | [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy) (for the make-up; no measurement of stretch was opened) |
| 12 | `src/exhibits/human-heart/manifest.ts`, overview, how | `which adds up to roughly five litres a minute.[^cycle]` | The number is right, but the cited page does not contain it. The Heart page does. | `which adds up to roughly five litres a minute.[^heart]` | [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology), [Heart](https://en.wikipedia.org/wiki/Heart) |
| 13 | `src/exhibits/human-heart/manifest.ts`, `right-ventricle`, rationale | `It moves the same amount of blood per beat as the left, only at lower pressure.[^cycle]` | True, but the cited page does not say it. The Heart page does. | `It moves the same amount of blood per beat as the left, only at lower pressure.[^heart]` | [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy), [Heart](https://en.wikipedia.org/wiki/Heart) |
| 14 | `src/exhibits/human-eye/manifest.ts`, `choroid`, material | `Layers of blood vessels coloured by the dark pigment melanin. It is only 0.1 to 0.2 millimetres thick, and drawn thicker here.[^choroid]` | The cited page says this, but scans of healthy living eyes give about 0.3 to 0.4 millimetres under the fovea. | `Layers of blood vessels coloured by the dark pigment melanin.[^choroid] It is less than half a millimetre thick, and drawn thicker here.[^choroid-thickness]` | [Vural 2022, abstract](https://doi.org/10.1177/11206721211029470), [Sharudin 2020, abstract](https://pubmed.ncbi.nlm.nih.gov/32011579/) |
| 15 | `src/things/body.ts`, stent, `plaque` | `Fat that had built up and narrowed the vessel.` | Plaque is more than fat. | `Fat, cholesterol and calcium that had built up and narrowed the vessel.` | [NHLBI](https://www.nhlbi.nih.gov/health/atherosclerosis) |
| 16 | `src/things/body.ts`, long bone, `marrow` | `Fills the hollow. Blood cells are made in bone marrow.` | The hollow holds mostly yellow, fatty marrow. Blood cells are made in red marrow, in the spongy bone. | `Fills the hollow. In adults it is mostly fat here. Blood cells are made in the red marrow, in spongy bone.` | [OpenStax 6.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure) |
| 17 | `src/things/body.ts`, bacterium, summary | `One cell, no nucleus, and a tail to swim with.` | Only some bacteria have a tail (flagellum). | `One cell, no nucleus and, in many kinds, a tail to swim with.` | [OpenStax Microbiology 3.3](https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells) |
| 18 | `src/things/body.ts`, mushroom, summary | `The rest of it is a web of threads underground.` | Fungi also grow through dead wood, on surfaces and in living tissue. | `The rest of it is a web of threads, in the soil or in dead wood.` | [OpenStax Biology 24.1](https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi) |
| 19 | `src/things/body.ts`, inhaler, summary | `Press, breathe in, and exactly one dose goes with you.` | A large share lands in the mouth and throat. In one small study only 24% to 55% reached the lungs. | `Press, and it lets out one measured dose for you to breathe in.` | [Leach 2016, abstract](https://pubmed.ncbi.nlm.nih.gov/26061801/) |
| 20 | `src/pages/about.astro`, How the models are made | `and each exhibit says what has been simplified.` | Light models all share one general note, which does not say what was simplified in each. | `and each exhibit covered in depth says what has been simplified.` | `src/things/expand.ts` |

## Second pass

Every sentence of all 246 light models was read.
Only the ones that looked doubtful were matched to a source.
The rest were judged from general knowledge, which is weaker than a source check.
"Search summary" means a search tool's summary of the page was read, not the page itself.

| Text | Problem | Now says | Basis |
| --- | --- | --- | --- |
| Roller chain, summary | "Hundreds" of joints: a bicycle chain has about 114 to 126 links | More than a hundred | [Bike24](https://www.bike24.com/cycling/parts/drivetrain/bike-chains), search summary |
| Bolted joint, spring washer | Said it stops the nut from loosening | Meant to, but does little once squeezed flat | [NASA RP-1228](https://ntrs.nasa.gov/citations/19900009424), as quoted by other sites |
| Toothbrush, summary | "A few hundred bristles": no source for any number | Tufts of fine bristles | Number removed |
| Windmill, description | "All through the Middle Ages": in Europe they came in the 12th century | Common in northern Europe since the late Middle Ages | [Historic England](https://historicengland.org.uk/services-skills/education/educational-images/windmill-brass-st-margarets-church-kings-lynn-10460), search summary |
| Fire hydrant, main valve | "Closes against the water pressure": most common hydrants close with it | Shuts off the water below the frost | [Fire Engineering](https://www.fireengineering.com/firefighting/the-fire-hydrant/), search summary |
| Fire extinguisher, agent | Only named smothering | Breaks up the reaction and coats the fuel | [HowStuffWorks](https://home.howstuffworks.com/home-improvement/home-diy/question346.htm), search summary |
| Sailboat, jib | "Guides the wind across the other one" repeats a disputed explanation | The two sails change the wind for each other | Arvel Gentry's articles on the slot effect, search summary |
| Hubble, Voyager 1 | "Still at work" and "still calling home" can go out of date | Launch facts only | Wording |
| Metronome, pendulum | Clicks "at each end" | A click for every swing | Wording |
| Tower of Hanoi, fourth disk | "Hardly gets any rest": it moves 8 times out of 31 | Moves twice as often as the disk below it | Arithmetic |
| Candle, flame | "Not the wick itself" | The wick burns away slowly | General knowledge |
| Water molecule, hydrogen | "Smallest" depends on how size is measured | Lightest | General knowledge |
| Atom, neutrons | "As heavy as protons" | About as heavy | General knowledge |
| Mushroom, mycelium | Only named soil | Soil or dead wood | Row 18 |
| Spinal disc, spinal cord | The cord ends near the first lumbar vertebra | Adds that only nerve roots go on low in the back | [Nakashima 2021, abstract](https://pubmed.ncbi.nlm.nih.gov/34300348/) |
| Pacemaker, circuit | One mode described as the only one | "In a common setting" | [NHLBI](https://www.nhlbi.nih.gov/health/pacemakers) |
| Bacteriophage, DNA | Some phages first join the cell's own DNA | "Can make" | [OpenStax Microbiology 6.2](https://openstax.org/books/microbiology/pages/6-2-the-viral-life-cycle) |
| Long bone, description | The load was given to every long bone | Those in the legs | General knowledge |
| Dental implant, jaw bone | "For good" is a promise | Firmly | Wording |
| Eye, lens | "15 dioptres" for a child holds for the usual push-up test, and objective tests give about 8 | "By the usual test" | [Amplitude in schoolchildren](https://ppgsp.furg.br/images/artigospublicados/2016/Amplitude_of_Accommodation_in_Schoolchildren.pdf) and Anderson and Stuebing, search summaries |
| Eye, retinal vessels | "The only small vessels a doctor can see directly" was not settled | A doctor can look straight at them through the pupil | Wording |
| Heart, left ventricle | No source found that the wall between the ventricles belongs mostly to the left | Only says which side it is modelled with | Claim removed |
| About page | "Every model is original" cannot be proved from the repo | The models are made for this site, with shapes generated by code | Wording |

## Imprecise but acceptable

- Skin: OpenStax calls the skin with its accessory structures the "largest organ system" ([chapter 5](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-introduction)).
  "Largest organ" is the usual phrase.
- Eye, optic nerve: 770,000 to 1.7 million fibres is a wide range.
  One count of 16 nerves averaged about 1.24 million ([Balazsi 1984, abstract](https://pubmed.ncbi.nlm.nih.gov/6731540/)).
- Eye, choroid: poor sight in albinism goes closely with an underdeveloped fovea ([Talsma 2023, abstract](https://pubmed.ncbi.nlm.nih.gov/38133506/)).
  The sentence is true, but next to the stray light sentence it may suggest that stray light is the whole cause.
- Heart, conduction system: `material` and `process` say the same thing twice ("Not nerves" and "It is not nerve").
  Both are right, but `process` should say how it forms.

## Confirmed

### Heart, better source opened

- Fist-sized; 250 to 350 grams in adults; three papillary muscles on the right; papillary muscles tension the cords; most comb-like muscle in the right atrium; coronary flow is greatest when the heart relaxes; few and small links between coronary arteries: [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy).
- Upper vena cava drains the head, arms and chest, the lower one drains what lies below: [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy).
- Left wall thicker, same volume on both sides: [OpenStax 19.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy).
- About 70 millilitres a beat and 5 litres a minute: [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology).
- Signal is carried by special heart muscle and delayed on the way to the ventricles; plentiful mitochondria; the junction can set a slower beat: [OpenStax 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity).
- Pressure opens and shuts the valves, two heart sounds, last push from the atria: [OpenStax 19.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle).
- First working organ, beating at about three weeks, formed from tubes that join: [OpenStax 19.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-5-development-of-the-heart).
- Arteries and veins have three coats, and arteries have thicker walls: [OpenStax 20.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels).
- Ibn al-Nafis rejected Galen's idea of blood crossing the wall between the ventricles: [West 2008, abstract](https://pubmed.ncbi.nlm.nih.gov/18845773/).

### Heart, Wikipedia only

- Harvey's full circuit in 1628: [Heart](https://en.wikipedia.org/wiki/Heart).
- Cusps, rheumatic fever, narrowed and leaking valves: [Heart valve](https://en.wikipedia.org/wiki/Heart_valve).
- A snapped cord makes the valve leak: [Chordae tendineae](https://en.wikipedia.org/wiki/Chordae_tendineae).
- Aorta branches, recoil, aneurysm, dissection and shared origin: [Aorta](https://en.wikipedia.org/wiki/Aorta).
- Embolism and the duct before birth: [Pulmonary artery](https://en.wikipedia.org/wiki/Pulmonary_artery).
- Upper vena cava 24 millimetres wide, with no valve: [Superior vena cava](https://en.wikipedia.org/wiki/Superior_vena_cava).

### Eye, better source opened

- Three coats; no vessels at the fovea; blind spot; four straight (rectus) muscles; choroid feeds the retina; jobs of the ciliary body, zonule and iris: [OpenStax 14.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception).
- Cornea bends light, iris controls it, lens focuses it: [NEI](https://www.nei.nih.gov/eye-health-information/).
- Cataract is clouding of the lens; a detached retina is an emergency; glaucoma damages the optic nerve: [NEI](https://www.nei.nih.gov/eye-health-information/).
- Floaters are strands in the vitreous that cast shadows: [NEI floaters](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/floaters).

### Eye, Wikipedia only

- About 24 millimetres from front to back, and 6.5 millilitres: [Human eye](https://en.wikipedia.org/wiki/Human_eye).
- Cornea: about two-thirds of the focusing power, 43 dioptres, 0.5 to 0.6 millimetres, oxygen through the tears: [Cornea](https://en.wikipedia.org/wiki/Cornea).
- Sclera thickness, irregular fibres, bluish in children: [Sclera](https://en.wikipedia.org/wiki/Sclera).
- Vitreous 98 to 99% water, turning to liquid with age: [Vitreous body](https://en.wikipedia.org/wiki/Vitreous_body).
- Lens size: [Lens](https://en.wikipedia.org/wiki/Lens_(vertebrate_anatomy)).
- Fibrillin and Marfan syndrome: [Zonule of Zinn](https://en.wikipedia.org/wiki/Zonule_of_Zinn).
- Straight muscles about 40 millimetres long: [Extraocular muscles](https://en.wikipedia.org/wiki/Extraocular_muscles).
- Focusing range largely gone soon after 50: [Accommodation](https://en.wikipedia.org/wiki/Accommodation_(vertebrate_eye)).
- Helmholtz in 1851, and his students' question about the pupil: [Ophthalmoscopy](https://en.wikipedia.org/wiki/Ophthalmoscopy).
  The same page says Babbage built one in 1847, and the site does not claim that Helmholtz was first.

### Light models

- Stent is a small mesh tube: [NHLBI](https://www.nhlbi.nih.gov/health/stents).
- Spinal cord runs in a tunnel of bone; discs have a tough ring and a gel centre: [OpenStax 7.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column).
- Phage sheath shortens, and only the genome goes in: [OpenStax Microbiology 6.2](https://openstax.org/books/microbiology/pages/6-2-the-viral-life-cycle).
- Saturn's core is thought to be metal and rock: [NASA](https://science.nasa.gov/saturn/facts/).

### About page

- Read against the code: every light model names a Wikipedia article, can be cut in half, and the in-depth sources are listed on the page.

### Second pass, search summaries only

- The right ventricle wraps around the left and is a crescent in cross-section: [Ho and Nihoyannopoulos 2006](https://heart.bmj.com/content/92/suppl_1/i2.abstract).
- The vitreous is not renewed: [Healthline](https://www.healthline.com/human-body-maps/vitreous-humor).
- Unwanted vessels from the choroid can grow and bleed under the retina: [American Society of Retina Specialists](https://www.asrs.org/patients/retinal-diseases/44/age-related-macular-degeneration-wet-forms-including-macular-neovascularization).
- Scars and changes of shape in the cornea harm sight: [NEI](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/corneal-conditions/other-types-corneal-disease).

## Not checked

- Heart: "a round chamber holds pressure evenly" is reasoning, not a sourced statement.
- Eye: what goes wrong with the iris and the sclera, and the reasoning for the ciliary body, vitreous and straight muscles.
- Light models: every line not named in this file.
  They were read and nothing looked wrong, but they were not matched to a source.
  This includes the dates for Tesla, Daniell and Sputnik.
- Nothing here replaces a review by a specialist.

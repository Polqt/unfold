import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'human-heart',
  order: 6,
  title: 'Human heart',
  category: 'Biology and Anatomy',
  summary: 'Two pumps grown into one muscle, with four doors that open and shut on pressure alone.',
  fidelity:
    'A teaching model of an adult heart, not a scan of a person. The chambers are turned slightly from life so that one flat cut opens all four. The sac around the heart, the surface fat, the cardiac veins and the smaller coronary branches are left out. The valves, cords and signal paths are drawn thicker than they are, and the beat is slowed to about a quarter of a resting pulse.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: 14, elevation: 8, portrait: 'same', ground: -2.7 },
  cutaway: { normal: [0, 0, 1], from: 1.6, to: -0.15, initial: 0 },
  motion: {
    title: 'Heartbeat',
    control: 'Speed',
    text: 'The heart opens down the front. The upper chambers squeeze and top up the lower ones. The signal waits, then runs down both sides at once, and the ventricles squeeze together. Blue beads are blood on its way to the lungs, red beads are blood on its way to the body, and amber marks the signal. Nothing drives the valves except the blood pushing on them.',
  },
  overview: {
    what: 'A muscular pump about the size of a closed fist, weighing 250 to 350 grams in an adult.[^heart] It has four chambers. Two atria collect blood and two ventricles send it out.[^heart]',
    why: 'Cells need a steady supply of oxygen and food, and something to carry their waste away. In a body as large as ours that means moving blood through two loops: a short one past the lungs and a long one past everything else.[^heart]',
    how: 'The right side takes in used blood and sends it to the lungs. The left side takes it back, full of oxygen, and sends it round the body.[^heart] Both sides beat together. At rest each beat moves about 70 millilitres from each ventricle, which adds up to roughly five litres a minute.[^heart]',
    making:
      'It is the first organ to work. Two small tubes form in the embryo and fuse into one, which lengthens and folds into an S. It is already beating about three weeks after conception, before the chambers have been divided from one another.[^heart]',
    materials:
      'Mostly cardiac muscle, held in a mesh of collagen. The muscle cells branch and join end to end, and their joints pass electrical current so easily that a whole chamber contracts almost as one cell.[^muscle] The valves are thin flaps with no muscle to move them.[^valves]',
    science:
      'Blood moves from high pressure to low, and a valve is a door that only swings one way. When a ventricle squeezes, its pressure rises above the pressure in the atrium and the inlet shuts. When it rises above the pressure in the artery, the outlet opens.[^cycle]',
    history:
      'In the 2nd century Galen taught that blood seeped between the ventricles through pores in the wall. Ibn al-Nafis argued that it must go round by the lungs instead. In 1628 William Harvey described the whole circuit, with the heart as the force that drives it.[^heart]',
    details:
      'The two sounds of a heartbeat are doors closing. The first is the pair of inlet valves shutting as the ventricles squeeze, and the second is the pair of outlet valves shutting as they relax.[^valves] The pulmonary trunk is an artery that carries used blood, and the pulmonary veins are veins that carry fresh blood.[^trunk]',
  },
  components: [
    {
      id: 'left-ventricle',
      name: 'Left ventricle',
      finish: 'muscle',
      explode: [1.5, 0, 0],
      stage: [0.1, 0.8],
      anchor: [1.7, -0.9, 0.5],
      summary: 'The strongest chamber. It drives blood round the whole body.',
      purpose:
        'It takes in fresh blood from the left atrium and pushes it into the aorta with enough pressure to reach every other organ.[^heart]',
      material:
        'Cardiac muscle, far thicker here than in the right ventricle.[^heart] The wall between the two ventricles is modelled with this side.',
      process:
        'It grows from the folded heart tube, and a wall rises to divide the two ventricles.[^heart] Heart muscle cells are renewed only slowly. The rate is highest in early childhood, and in adults fewer than about one in a hundred are replaced each year.[^renewal]',
      rationale:
        'Its opening is nearly round, and a round chamber holds pressure evenly. The muscle is packed with mitochondria, so it can work for a lifetime without tiring.[^muscle]',
      failure:
        'If the artery feeding part of it is blocked, that muscle is starved of oxygen and dies. This is a heart attack.[^coronary]',
      relations: [
        { to: 'mitral-valve', how: 'fills through it' },
        { to: 'aortic-valve', how: 'empties through it' },
        { to: 'right-ventricle', how: 'shares a dividing wall with it' },
      ],
    },
    {
      id: 'right-ventricle',
      name: 'Right ventricle',
      finish: 'muscle',
      explode: [-1.5, 0, 0.5],
      stage: [0.1, 0.8],
      anchor: [-0.6, -0.7, 1.25],
      summary: 'The front chamber. It pushes used blood the short distance to the lungs.',
      purpose:
        'It takes in used blood from the right atrium and sends it up the pulmonary trunk to pick up oxygen.[^heart]',
      material:
        'Cardiac muscle in a thinner wall than the left, because it works against less pressure.[^heart]',
      process:
        'It is divided from the left ventricle early in development, when a wall grows up between them.[^heart]',
      rationale:
        'It wraps around the side of the left ventricle, so in cross-section it is a crescent. It moves the same amount of blood per beat as the left, only at lower pressure.[^heart]',
      failure:
        'It copes badly with extra pressure. When the arteries of the lungs are narrowed or blocked, it has to push harder than its thin wall was built for.[^trunk]',
      relations: [
        { to: 'tricuspid-valve', how: 'fills through it' },
        { to: 'pulmonary-valve', how: 'empties through it' },
      ],
    },
    {
      id: 'left-atrium',
      name: 'Left atrium',
      finish: 'muscle-pale',
      explode: [1.7, 1.7, -0.2],
      stage: [0.2, 0.85],
      anchor: [1.6, 1.4, 0.15],
      summary: 'The waiting room for blood coming back from the lungs.',
      purpose:
        'It collects fresh blood from four pulmonary veins while the mitral valve is shut, then passes it down to the left ventricle.[^heart]',
      material: 'A thin wall of cardiac muscle. It only has to move blood to the chamber below.[^heart]',
      process:
        'Before birth it is joined to the right atrium by an opening called the foramen ovale, which lets blood skip the unused lungs. The opening normally closes after birth.[^heart]',
      rationale:
        'Without it, blood in the veins would have to stop each time the ventricle squeezed. An atrium keeps the flow coming in and gives the ventricle a last push of blood before the beat.[^cycle]',
      failure:
        'The flap that closed the old opening does not always seal. Blood can then pass between the two atria without going through the lungs.[^heart]',
      relations: [
        { to: 'pulmonary-veins', how: 'is filled by them' },
        { to: 'mitral-valve', how: 'empties through it' },
      ],
    },
    {
      id: 'right-atrium',
      name: 'Right atrium',
      finish: 'muscle-pale',
      explode: [-1.7, 1.5, 0],
      stage: [0.2, 0.85],
      anchor: [-1.5, 1, 0.5],
      summary: 'The waiting room for used blood from the body, and the home of the pacemaker.',
      purpose:
        'It collects blood from the two great veins and from the heart itself, and passes it to the right ventricle.[^heart]',
      material:
        'A thin wall of cardiac muscle, ridged on the inside by bands called pectinate muscles.[^heart]',
      process:
        'It keeps a trace of life before birth: a shallow dent in the wall it shares with the left atrium, where the foramen ovale used to be.[^heart]',
      rationale:
        'There is no valve between it and the vein above, so it fills all the time the muscle is slack.[^cava] The heartbeat starts in its wall, at the top.[^conduction]',
      failure:
        'The spot that starts the heartbeat is here. If it fails, a lower part of the wiring takes over and sets the pace instead.[^conduction]',
      relations: [
        { to: 'venae-cavae', how: 'is filled by them' },
        { to: 'tricuspid-valve', how: 'empties through it' },
        { to: 'conduction-system', how: 'holds the pacemaker in its wall' },
      ],
    },
    {
      id: 'aorta',
      name: 'Aorta',
      finish: 'artery',
      explode: [0, 2.9, -0.3],
      stage: [0.3, 1],
      anchor: [0.5, 3, -0.5],
      summary: 'The largest artery in the body. Every other artery that feeds the body branches from it.',
      purpose:
        'It carries fresh blood up from the left ventricle, over an arch, and down through the chest. Three branches on top of the arch supply the head and arms.[^aorta]',
      material:
        'A wall in three coats. The middle one is layer upon layer of elastic fibre and smooth muscle.[^aorta]',
      process:
        'It starts as one vessel with the pulmonary trunk, and a wall grows down to divide them.[^aorta]',
      rationale:
        'It stretches as each beat arrives and springs back between beats. That keeps blood moving while the ventricle refills and turns a series of jolts into a smoother flow.[^aorta]',
      failure:
        'A stretch of the wall can balloon outwards, which is an aneurysm. The layers of the wall can also split apart, which is a dissection.[^aorta]',
      relations: [
        { to: 'aortic-valve', how: 'is sealed from the ventricle by it between beats' },
        { to: 'coronary-arteries', how: 'gives them off just above the valve' },
      ],
    },
    {
      id: 'pulmonary-trunk',
      name: 'Pulmonary trunk',
      finish: 'vein',
      explode: [0.2, 2.0, 1.3],
      stage: [0.3, 1],
      anchor: [0.6, 1.9, 0.5],
      summary: 'The way to the lungs. It splits into a branch for each one.',
      purpose: 'It carries used blood from the right ventricle and divides it between the two lungs.[^trunk]',
      material:
        'An elastic artery wall. It is shown blue because of the blood inside, not the colour of the vessel.[^trunk]',
      process:
        'Before birth a short channel, the ductus arteriosus, joins it to the aorta, so most blood bypasses the lungs.[^trunk]',
      rationale:
        'It is an artery because it leads away from the heart. It is one of the few that carries blood low in oxygen.[^trunk]',
      failure:
        'A clot carried here from elsewhere can lodge in its branches and cut off part of a lung. This is a pulmonary embolism.[^trunk]',
      relations: [
        { to: 'pulmonary-valve', how: 'is sealed from the ventricle by it between beats' },
        { to: 'aorta', how: 'passes beneath its arch' },
      ],
    },
    {
      id: 'venae-cavae',
      name: 'Venae cavae',
      finish: 'vein',
      explode: [-2.9, 1.9, -0.3],
      stage: [0.35, 1],
      anchor: [-1, 2.4, -0.2],
      summary: 'The two great veins that bring used blood back to the heart.',
      purpose:
        'The superior vena cava drains the head, arms and chest. The inferior vena cava drains everything below.[^cava]',
      material:
        'A three-coated wall, thinner than an artery of the same size. The upper one is about 24 millimetres across.[^cava]',
      process:
        'The superior vena cava is formed where two smaller veins, one from each side, run together.[^cava]',
      rationale:
        'They are wide and short because there is little pressure left to push the blood. No valve guards the way from the upper vein to the atrium.[^cava]',
      failure:
        'A growth in the chest can block the upper vein. The veins of the head and neck then swell, and breathing and swallowing become difficult.[^cava]',
      relations: [{ to: 'right-atrium', how: 'open straight into it, from above and below' }],
    },
    {
      id: 'pulmonary-veins',
      name: 'Pulmonary veins',
      finish: 'artery',
      explode: [3.0, 2.3, -0.6],
      stage: [0.35, 1],
      anchor: [2.1, 1.3, -1],
      summary: 'Four veins that bring fresh blood back from the lungs, two from each.',
      purpose: 'They deliver blood that has just taken on oxygen to the left atrium.[^heart]',
      material:
        'Thin vein walls. They are shown red because the blood inside them is rich in oxygen.[^heart]',
      process:
        'Before birth they carry little, because an opening between the atria lets blood skip the lungs. That opening is pushed shut within seconds of birth, and blood then has to go by way of the lungs.[^heart]',
      rationale:
        'They enter at the back, two on each side, because the lungs lie on both sides and the left atrium is the rearmost chamber.[^heart]',
      failure:
        'In heart failure the heart cannot pump enough blood to meet demand. Breathlessness, above all when lying flat, is a common sign.[^heart]',
      relations: [{ to: 'left-atrium', how: 'open into its back wall' }],
    },
    {
      id: 'mitral-valve',
      name: 'Mitral valve',
      finish: 'fibrous',
      enclosed: true,
      explode: [1.6, 0.9, 0.3],
      stage: [0, 0.75],
      anchor: [1.15, 0.2, -0.1],
      summary: 'The inlet to the left ventricle, and the only one of the four valves with two flaps.',
      purpose:
        'It lets blood down from the left atrium and stops it going back when the ventricle squeezes.[^valves]',
      material:
        'Two thin, tough flaps, an anterior and a posterior, anchored to a ring at the opening.[^valves]',
      process:
        'It develops before birth beside the tricuspid valve, around the two channels that join the atria to the ventricles.[^valves]',
      rationale:
        'It has to hold against the highest pressure in the heart. Cords tie its edges to the wall below so that they cannot be blown inside out.[^cords]',
      failure:
        'Rheumatic fever can leave it thick and narrow.[^valves] It leaks if the muscles holding its cords stop working properly, as they may after a heart attack.[^coronary]',
      relations: [
        { to: 'papillary-muscles', how: 'is held shut by their cords' },
        { to: 'left-ventricle', how: 'guards the way in' },
      ],
    },
    {
      id: 'tricuspid-valve',
      name: 'Tricuspid valve',
      finish: 'fibrous',
      enclosed: true,
      explode: [-1.6, 0.9, 0.3],
      stage: [0, 0.75],
      anchor: [-0.8, -0.25, 0.3],
      summary: 'The inlet to the right ventricle, closed by three flaps.',
      purpose:
        'It lets blood down from the right atrium and stops it going back when the ventricle squeezes.[^valves]',
      material: 'Three thin flaps, named anterior, posterior and septal after where they sit.[^valves]',
      process:
        'Like the other valves it opens and closes about 100,000 times a day at a resting pulse of 72.[^heart]',
      rationale:
        'The opening is wider than the mitral, so three flaps share it. Cords hold their edges here too.[^cords]',
      failure: 'It can leak, letting blood back into the atrium, or narrow as its flaps thicken.[^valves]',
      relations: [
        { to: 'papillary-muscles', how: 'is held shut by their cords' },
        { to: 'right-ventricle', how: 'guards the way in' },
      ],
    },
    {
      id: 'aortic-valve',
      name: 'Aortic valve',
      finish: 'fibrous',
      enclosed: true,
      explode: [0, 2.0, 0.2],
      stage: [0.05, 0.8],
      anchor: [0.1, 0.95, 0],
      summary:
        'The outlet from the left ventricle: three pockets that blood flattens on the way out and fills on the way back.',
      purpose:
        'It opens when the ventricle squeezes and stops blood falling back from the aorta afterwards.[^valves]',
      material: 'Three thin half-moon cusps, which give this kind of valve the name semilunar.[^valves]',
      process:
        'It begins as swellings at the end of a single large vessel. When that vessel divides in two, the swellings divide as well, leaving three cusps on each side.[^valves]',
      rationale:
        'It needs no cords. Each cusp is a pocket, so blood trying to run back fills all three and presses their edges together.[^valves]',
      failure:
        'The cusps can thicken until the opening is too narrow, which is stenosis. If they no longer meet, blood runs back into the ventricle.[^valves]',
      relations: [
        { to: 'left-ventricle', how: 'guards the way out' },
        { to: 'aorta', how: 'sits at its root' },
      ],
    },
    {
      id: 'pulmonary-valve',
      name: 'Pulmonary valve',
      finish: 'fibrous',
      enclosed: true,
      explode: [0.2, 1.4, 1.3],
      stage: [0.05, 0.8],
      anchor: [0.45, 1, 0.9],
      summary: 'The outlet from the right ventricle, built like the aortic valve.',
      purpose:
        'It opens when the ventricle squeezes and stops blood falling back from the lungs afterwards.[^valves]',
      material: 'Three thin half-moon cusps, named left, right and anterior.[^valves]',
      process:
        'It forms as a pair with the aortic valve, when one large vessel is divided into two.[^valves]',
      rationale:
        'It works at a lower pressure than its twin but shuts at almost the same moment. Together they make the second sound of the heartbeat.[^valves]',
      failure: 'Like the others it can thicken and narrow, or fail to close and let blood run back.[^valves]',
      relations: [
        { to: 'right-ventricle', how: 'guards the way out' },
        { to: 'pulmonary-trunk', how: 'sits at its root' },
      ],
    },
    {
      id: 'papillary-muscles',
      name: 'Papillary muscles and cords',
      finish: 'muscle',
      enclosed: true,
      explode: [0, 0.1, 0.4],
      stage: [0, 0.7],
      anchor: [1.1, -0.9, 0],
      summary: 'Small pillars of muscle, tied to the inlet valves by cords like the lines of a parachute.',
      purpose:
        'They tighten the cords as the ventricle squeezes, so the valve flaps close and go no further.[^cords] They do not pull the valves open.',
      material:
        'Muscle pillars that rise from the ventricle wall, with cords of tough fibrous tissue and a little elastin.[^cords]',
      process: 'There are usually three in the right ventricle and two in the left.[^heart]',
      rationale:
        'The cords themselves barely stretch.[^cords] Making their lower ends out of muscle means the pull on the flaps arrives with the beat, just when it is needed.',
      failure: 'If a cord snaps, the flap it held can flip back into the atrium and the valve leaks.[^cords]',
      relations: [
        { to: 'mitral-valve', how: 'holds its two flaps' },
        { to: 'tricuspid-valve', how: 'holds its three flaps' },
      ],
    },
    {
      id: 'coronary-arteries',
      name: 'Coronary arteries',
      finish: 'artery',
      explode: [0, 0, 2.8],
      stage: [0.4, 1],
      anchor: [0.75, -0.6, 1.05],
      summary: 'The heart feeds itself first. These are the first branches off the aorta.',
      purpose:
        'They supply the heart muscle, which cannot live on the blood passing through its chambers.[^coronary]',
      material: 'Small arteries that lie in grooves on the surface and send branches inwards.[^coronary]',
      process:
        'The two main vessels, left and right, start from small openings just above the aortic valve.[^coronary]',
      rationale:
        'The beat squeezes the deepest vessels shut, so the muscle is fed mostly while the heart is relaxed.[^coronary]',
      failure:
        'The links between their branches are very small, so one can rarely stand in for another. Muscle beyond a blockage is starved.[^coronary]',
      relations: [
        { to: 'aorta', how: 'branch from its root' },
        { to: 'left-ventricle', how: 'feed its wall' },
      ],
    },
    {
      id: 'conduction-system',
      name: 'Conduction system',
      finish: 'light',
      enclosed: true,
      explode: [0, 1.0, 1.4],
      stage: [0.05, 0.85],
      anchor: [0.05, -0.2, 0.2],
      summary: 'The wiring. It starts each beat and times one part of the heart against another.',
      purpose:
        'A patch at the top of the right atrium fires by itself and sets the pace. The signal crosses the atria, pauses, then runs to the tip of the heart.[^conduction]',
      material:
        'Not nerves. It is made of heart muscle cells specialised to start and carry a signal.[^conduction]',
      process:
        'It is heart muscle with another job: it starts and passes on a signal instead of squeezing.[^conduction]',
      rationale:
        'The atria are insulated from the ventricles except at one node, which holds the signal back briefly. That gives the ventricles time to fill.[^conduction]',
      failure:
        'If the first node stops, the junction between atria and ventricles can take over as pacemaker.[^conduction]',
      relations: [
        { to: 'right-atrium', how: 'starts the beat in its wall' },
        { to: 'left-ventricle', how: 'spreads through its inner surface' },
        { to: 'right-ventricle', how: 'spreads through its inner surface' },
      ],
    },
  ],
  sources: {
    heart: wiki('Heart', 'Heart'),
    cycle: wiki('Cardiac cycle', 'Cardiac_cycle'),
    muscle: wiki('Cardiac muscle', 'Cardiac_muscle'),
    valves: wiki('Heart valve', 'Heart_valve'),
    cords: wiki('Chordae tendineae', 'Chordae_tendineae'),
    aorta: wiki('Aorta', 'Aorta'),
    trunk: wiki('Pulmonary artery', 'Pulmonary_artery'),
    cava: wiki('Superior vena cava', 'Superior_vena_cava'),
    coronary: wiki('Coronary circulation', 'Coronary_circulation'),
    conduction: wiki('Cardiac conduction system', 'Cardiac_conduction_system'),
    renewal: {
      title: 'Dynamics of Cell Generation and Turnover in the Human Heart',
      publisher: 'Cell, 2015',
      url: 'https://doi.org/10.1016/j.cell.2015.05.026',
      licence: 'Only the abstract was read',
    },
  },
} satisfies ExhibitInput;

import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'suspension-bridge',
  order: 8,
  title: 'Suspension bridge',
  category: 'Infrastructure',
  summary:
    'A road hung from two cables. See the wires inside them, the tower cells and the blocks that hold the ends.',
  fidelity:
    'The parts follow large steel suspension bridges such as the Golden Gate Bridge, but this is not a model of one bridge. The main span is shortened, the cables are drawn much too thick, and there are far fewer wires, hangers and panels than on a real bridge.',
  modes: ['unfold', 'cutaway', 'motion', 'build'],
  view: {
    azimuth: 28,
    elevation: 11,
    portrait: 'same',
    ground: -2.76,
  },
  cutaway: {
    normal: [0, 0, 1],
    from: 1.7,
    to: 0,
    initial: 0.62,
  },
  motion: {
    title: 'A truck crosses',
    control: 'Speed',
    text: 'Watch the deck under the truck. It sinks there and rises further along, because the cable changes its shape much more easily than its length. The blue beads follow the pull in the cables to the anchorages. The red beads follow the push down the towers.[^suspension] The sag is exaggerated so that you can see it.',
  },
  steps: [
    {
      title: 'Foundations and anchorages',
      text: 'Caissons sink through the soft river bed to firm ground and are filled with concrete.[^caisson] The anchorages are cast on the banks.',
    },
    {
      title: 'Towers',
      text: 'The towers rise from the piers, one storey after another.[^suspension]',
    },
    {
      title: 'Saddles and cables',
      text: 'Workers cross on temporary catwalks and the wires are spun from bank to bank. The strands are then pressed into a round cable.[^suspension]',
    },
    {
      title: 'Bands and hangers',
      text: 'Bands are clamped round the cables, and pairs of wire ropes hang from them.[^suspension]',
    },
    {
      title: 'Deck frame',
      text: 'The deck is hung one section at a time. Its trusses and beams make it stiff.[^suspension]',
    },
    {
      title: 'Road and wrapping',
      text: 'The road surface goes down. The cables are wrapped in wire and painted.[^suspension]',
    },
  ],
  overview: {
    what: 'A suspension bridge hangs its road from cables. Two main cables run over tall towers and are held in the ground at both ends. Rows of vertical ropes hang from the cables and carry the deck.[^suspension]',
    why: 'A beam gets heavier as it gets longer, until it can hardly carry itself. A cable is only pulled, and steel is very strong when it is pulled. That is why the longest spans in the world hang from cables, over deep water where piers would be hard to build.',
    how: 'The deck pulls down on the hangers and the hangers pull down on the cables. The cables pass that load to the towers, which push it into the ground, and to the anchorages, which hold the ends.[^suspension]',
    making:
      'The order matters. First come the foundations, then the towers, then the cables. Only then is there something to hang the deck from.[^suspension] On the Golden Gate Bridge a safety net under the work saved 19 men. Ten others were killed in one accident in February 1937.[^golden-gate]',
    materials:
      'High-strength steel wire in the cables, steel plate in the towers and deck, and concrete in the foundations and anchorages. The Brooklyn Bridge, opened in 1883, uses galvanised steel wire and stone towers. Each of its cables is 40 cm thick and holds 5,282 wires.[^brooklyn]',
    science:
      'A cable that carries only its own weight hangs in a curve called a catenary. When it carries a level deck, the curve becomes a parabola.[^suspension] A flatter curve needs more tension to hold the same weight, so tall towers make the cables easier to build.',
    history:
      'The first suspension bridges were ropes across a gorge.[^suspension] The first Tacoma Narrows Bridge opened in July 1940 and fell four months later. Its deck began to twist in the wind, and the wind fed the twisting until the deck tore.[^tacoma] Later decks were either open trusses or, from the 1960s, streamlined boxes.[^suspension]',
    details:
      'The engineers of the Golden Gate Bridge let the deck bend in the wind on purpose, so that the cables would pass the force to the towers.[^golden-gate] Look inside the anchorage as well. The cable spreads out into strands there, and each one is held by its own bars.[^suspension]',
  },
  components: [
    {
      id: 'ground',
      name: 'River bed and banks',
      finish: 'rock',
      explode: [0, -4.6, 0],
      stage: [0, 0.55],
      anchor: [7.6, -1.5, 1.55],
      summary: 'Rock at the bottom, silt and soil on top, water above.',
      purpose:
        'Everything the bridge carries ends up here. The towers press down on the ground and the anchorages hold on to it.[^suspension]',
      material:
        'Rock is drawn under a layer of softer silt and soil. The layers are thicker or thinner at every real site.',
      process:
        'Soft material on the river bed is dug away until the foundations can stand on something firm.[^suspension]',
      rationale:
        'Good rock is worth digging for. On the Brooklyn Bridge the Manhattan anchorage stands on bedrock, while the Brooklyn anchorage stands on clay.[^brooklyn]',
      failure:
        'A foundation that settles more on one side tilts the tower above it. Fast water can also carry away the bed around a pier.',
      relations: [
        {
          to: 'caissons',
          how: 'Holds up the foundations of the towers.',
        },
        {
          to: 'anchorages',
          how: 'Keeps the anchorages from sliding towards the river.',
        },
      ],
    },
    {
      id: 'caissons',
      name: 'Caissons',
      count: 2,
      step: 0,
      finish: 'oak-dark',
      explode: [0, -2.5, 0],
      stage: [0.05, 0.6],
      anchor: [5, -1.6, 1.05],
      summary: 'Huge boxes with no bottom that sink through the river bed until they reach firm ground.',
      purpose:
        'A caisson gives workers a dry place to dig under water. Compressed air inside the box keeps the water and mud out.[^caisson]',
      material:
        'Timber filled with concrete is drawn here. The Brooklyn Bridge stands on caissons of southern yellow pine.[^brooklyn]',
      process:
        'Workers dig inside the box and it sinks as they go. When it reaches rock they leave through an airlock and the box is filled with concrete.[^caisson]',
      rationale:
        'The box is a tool first and a foundation afterwards, so nothing has to be pulled out again. The two Brooklyn caissons went down 13.6 m and 23.9 m below high water.[^brooklyn]',
      failure:
        'Work in compressed air was dangerous. People who came back to normal pressure too quickly fell ill with what was then called caisson disease.',
      relations: [
        {
          to: 'piers',
          how: 'Carries the concrete pier.',
        },
        {
          to: 'ground',
          how: 'Stands on the rock under the silt.',
        },
      ],
    },
    {
      id: 'piers',
      name: 'Piers',
      count: 2,
      step: 0,
      finish: 'concrete',
      explode: [0, -1.1, 0],
      stage: [0.1, 0.65],
      anchor: [5, -0.1, 1.05],
      summary: 'Solid concrete blocks that rise from the caissons to just above the water.',
      purpose:
        'They lift the feet of the steel towers clear of the water and spread the load over the foundation below.[^suspension]',
      material:
        'Concrete, which is strong when it is squeezed. A pier under a tower is squeezed all the time.',
      process:
        'The pier is built up from the foundation until it stands above the water. It is then capped with a base for the tower.[^suspension]',
      rationale:
        'A wide, heavy block keeps the pressure on the ground low. It is also hard for a drifting ship to move.',
      failure:
        'Ships can strike it, and currents can wash out the ground beside it. Salt water that reaches the steel inside makes it rust and split the concrete.',
      relations: [
        {
          to: 'towers',
          how: 'Holds the base plates of the two legs.',
        },
        {
          to: 'caissons',
          how: 'Passes the load down.',
        },
      ],
    },
    {
      id: 'anchorages',
      name: 'Anchorages',
      count: 2,
      step: 0,
      finish: 'concrete',
      explode: [0, -0.5, 0],
      stage: [0.05, 0.7],
      anchor: [10.8, 1.38, 1.05],
      summary: 'Blocks of concrete so heavy that the cables cannot drag them away.',
      purpose:
        'Each main cable pulls towards the river with great force. The anchorage holds its end still.[^suspension]',
      material:
        'Reinforced concrete, or a tunnel into good rock.[^suspension] Masonry was used on the Brooklyn Bridge, where each anchorage weighs about 54,000 tonnes.[^brooklyn]',
      process:
        'The block is cast around the steel that will hold the cable. An open chamber is left so that the wires can be fastened and inspected later.[^suspension]',
      rationale:
        'Weight is the simplest way to resist a pull. The cable enters low, so its pull tries to slide the block more than tip it.',
      failure:
        'If the block creeps towards the river, the cables sag and the deck sinks. Damp air in the chamber can rust the bare wires.',
      relations: [
        {
          to: 'eyebars',
          how: 'Grips the steel bars that hold the cable.',
        },
        {
          to: 'cable-wires',
          how: 'Shelters the place where the cable fans out.',
        },
      ],
    },
    {
      id: 'eyebars',
      name: 'Eyebars and anchor plates',
      count: 2,
      step: 0,
      finish: 'steel',
      explode: [0, 1.3, 0],
      stage: [0.15, 0.8],
      anchor: [11.2, 0.45, 0.62],
      summary: 'Steel bars cast into the anchorage. The strands of the cable loop round their ends.',
      purpose:
        'They turn one thick cable into many small pulls, and carry each of them deep into the concrete.[^suspension]',
      material: 'Steel, because the bars are pulled and concrete is weak in tension.',
      process:
        'The bars are fixed to large plates and cast into the block. The Brooklyn Bridge has four anchor plates in each anchorage.[^brooklyn]',
      rationale:
        'The plate sits at the far end of the bars. The whole weight of the block is then in front of it, so the pull presses the plate against concrete.',
      failure: 'Rust at the place where a bar enters the concrete is hard to see and hard to repair.',
      relations: [
        {
          to: 'cable-wires',
          how: 'Holds the end of every strand.',
        },
        {
          to: 'anchorages',
          how: 'Pulls against the full weight of the block.',
        },
      ],
    },
    {
      id: 'towers',
      name: 'Towers',
      count: 2,
      step: 1,
      finish: 'paint-red',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [5, 3.4, 0.74],
      summary: 'Two pairs of hollow steel legs that hold the cables high above the road.',
      purpose:
        'The cables press down on the towers, and the towers pass that load to the foundations in compression.[^suspension]',
      material:
        'Steel plates riveted into tall cells. Towers can also be concrete or stone.[^suspension] Each Golden Gate tower has about 600,000 rivets.[^golden-gate]',
      process: 'The tower is built upwards, one storey at a time. The leg gets narrower towards the top.',
      rationale:
        'A tower full of cells is stiff without being solid. Height helps too: a deeper cable curve needs less tension. The Golden Gate towers rise 227 m above the water.[^golden-gate]',
      failure:
        'A slender leg can buckle if it is pushed sideways. Paint has to be renewed for as long as the bridge stands, because sea air rusts bare steel.',
      relations: [
        {
          to: 'saddles',
          how: 'Carries a saddle on top of each leg.',
        },
        {
          to: 'piers',
          how: 'Stands on the pier.',
        },
        {
          to: 'trusses',
          how: 'The deck passes between its legs.',
        },
      ],
    },
    {
      id: 'saddles',
      name: 'Cable saddles',
      count: 4,
      step: 2,
      finish: 'steel',
      explode: [0, 0.75, 0],
      stage: [0.1, 0.7],
      anchor: [5, 4.12, 0.72],
      summary: 'Smooth curved seats that carry the cables over the tops of the towers.',
      purpose:
        'The saddle lets the cable change direction without a sharp bend, and passes its weight into the tower.[^suspension]',
      material: 'A heavy block of steel with a round groove for the cable.',
      process:
        'The groove is shaped to a gentle curve, then the finished block is hoisted to the top of the tower.',
      rationale:
        'The cable pulls almost equally hard on both sides, so the two pulls cancel. What is left is a push straight down.',
      failure:
        'If the cable slips in its groove, or the groove is too tight a curve, individual wires wear and break.',
      relations: [
        {
          to: 'cable-wires',
          how: 'Holds the bundle of wires in its groove.',
        },
        {
          to: 'towers',
          how: 'Presses straight down on the leg.',
        },
      ],
    },
    {
      id: 'cable-wires',
      name: 'Main cable wires',
      count: 2,
      step: 2,
      finish: 'nickel',
      explode: [0, 1.9, 0],
      stage: [0.05, 0.8],
      anchor: [0, 1.8, 0.62],
      summary: 'Thousands of parallel steel wires that carry the whole deck.',
      purpose:
        'The cable is only ever pulled. It takes the weight of the deck and the traffic to the towers and the anchorages.[^suspension]',
      material:
        'Galvanised steel wire. Each Golden Gate cable has 27,572 wires, and the two cables together contain about 130,000 km of wire.[^golden-gate]',
      process:
        'Spinning wheels carry wires back and forth across the river, a few at a time. The strands are then pressed together into a tight cylinder.[^suspension]',
      rationale:
        'Many thin wires are safer than one thick bar. A crack in one wire stops at the edge of that wire.',
      failure:
        'Water that gets inside the bundle rusts the wires where nobody can see them. Broken wires leave more load for the rest.',
      relations: [
        {
          to: 'saddles',
          how: 'Rides over the towers in the saddles.',
        },
        {
          to: 'eyebars',
          how: 'Ends in strands looped round the eyebars.',
        },
        {
          to: 'bands',
          how: 'Is squeezed by the bands.',
        },
      ],
    },
    {
      id: 'wrapping',
      name: 'Cable wrapping',
      count: 2,
      step: 5,
      finish: 'paint-red',
      explode: [0, 2.9, 0],
      stage: [0, 0.7],
      anchor: [-1.6, 2.1, 0.67],
      summary: 'A skin of wire and paint around the finished cable.',
      purpose: 'It keeps rain and salt air away from the thousands of wires inside.',
      material:
        'More steel wire, wound round the bundle, under a coat of paint.[^suspension] The Golden Gate colour is called international orange.[^golden-gate]',
      process:
        'The bundle is squeezed round first. A machine then winds the wrapping wire tightly around it.[^suspension]',
      rationale:
        'The skin carries none of the bridge. It can be opened, inspected and replaced while traffic keeps moving.',
      failure:
        'Paint cracks as the cable moves. Water then runs down inside the skin to the lowest point of the cable.',
      relations: [
        {
          to: 'cable-wires',
          how: 'Covers the wires between the saddles and the anchorages.',
        },
      ],
    },
    {
      id: 'bands',
      name: 'Cable bands',
      step: 3,
      finish: 'paint-red',
      explode: [0, 1.25, 0],
      stage: [0.1, 0.75],
      anchor: [-2.1, 2.14, 0.7],
      summary: 'Steel collars clamped around the main cable.',
      purpose:
        'Each band gives a pair of hangers something to hold. Without it they would slide down the slope of the cable.',
      material: 'Two halves of steel, held together with bolts.',
      process:
        'The halves are bolted round the pressed cable at measured points. The bolts are tightened again as the cable settles.',
      rationale:
        'Only friction holds a band in place, so it has to be tight. Bands near the towers sit on the steepest part of the cable. One suspension bridge collapse was blamed largely on a hanger clamp that failed.[^suspension]',
      failure: 'Bolts lose their grip over time. A loose band slips downhill and its hangers go slack.',
      relations: [
        {
          to: 'cable-wires',
          how: 'Grips the cable by friction.',
        },
        {
          to: 'suspenders',
          how: 'Carries a pair of hangers.',
        },
      ],
    },
    {
      id: 'suspenders',
      name: 'Suspender ropes',
      step: 3,
      finish: 'steel',
      explode: [0, 0.75, 0],
      stage: [0.15, 0.8],
      anchor: [-1.2, 1.65, 0.62],
      summary: 'Vertical wire ropes that hang the deck from the cable.',
      purpose:
        'They lift the deck at many evenly spaced points. The Golden Gate Bridge has 250 pairs of them.[^golden-gate]',
      material: 'Wire rope: strands of steel wire laid together in a helix around a core.[^wire-rope]',
      process:
        'Each rope is cut to its own length. The end is spread out inside a cone-shaped socket and fixed there with a poured filling.[^suspension]',
      rationale:
        'Rope is flexible, so it bends when the deck moves instead of cracking. The even spacing also spreads the load, which is why the cable hangs close to a parabola.[^suspension]',
      failure:
        'Wear and rust are worst at the sockets, where water collects. Ropes can be replaced one pair at a time.',
      relations: [
        {
          to: 'bands',
          how: 'Hangs from the band above.',
        },
        {
          to: 'floor-beams',
          how: 'Holds the end of a floor beam.',
        },
      ],
    },
    {
      id: 'trusses',
      name: 'Stiffening trusses',
      count: 2,
      step: 4,
      finish: 'paint-red',
      explode: [0, -0.55, 0],
      stage: [0.1, 0.8],
      anchor: [1.5, 1.1, 0.53],
      summary: 'Two long triangulated girders along the edges of the deck.',
      purpose:
        'They stop the deck from sagging under each truck. The load is shared between many hangers instead of a few.',
      material:
        'Steel sections joined at every corner. Each bar is mostly pulled or pushed along its length.',
      process:
        'Sections are lifted from barges, or added one by one by a crane that moves out from the towers.[^suspension]',
      rationale:
        'Wind can blow through an open truss. The first Tacoma Narrows Bridge used solid girders 2.4 m deep in place of trusses 7.6 m deep. It twisted itself apart in a 64 km/h wind in 1940.[^tacoma]',
      failure:
        'Joints crack after many years of repeated loading. A deck that is too light or too easy to twist can start to swing in the wind.',
      relations: [
        {
          to: 'floor-beams',
          how: 'Supports the ends of the beams.',
        },
        {
          to: 'lateral-bracing',
          how: 'Is joined to the other truss by the bracing.',
        },
        {
          to: 'towers',
          how: 'Runs between the legs of the towers.',
        },
      ],
    },
    {
      id: 'lateral-bracing',
      name: 'Lateral bracing',
      parent: 'trusses',
      step: 4,
      finish: 'paint-red',
      explode: [0, -0.6, 0],
      stage: [0.3, 0.9],
      anchor: [2.4, 0.94, 0.1],
      summary: 'Flat crosses of steel between the bottom edges of the two trusses.',
      purpose:
        'They close the bottom of the deck. Two separate trusses then act as one tube, which is much harder to twist.[^golden-gate]',
      material: 'Light steel bars joined to the lower chords.',
      process:
        'The Golden Gate Bridge opened without this layer. It was added in 1953 and 1954, after a storm made the deck sway and roll.[^golden-gate]',
      rationale:
        'Twisting is the movement that destroys bridges in wind. A closed shape resists it far better than an open one.',
      failure: 'A loose or cracked brace gives the deck back some of its freedom to twist.',
      relations: [
        {
          to: 'trusses',
          how: 'Ties the two lower chords together.',
        },
      ],
    },
    {
      id: 'floor-beams',
      name: 'Floor beams',
      step: 4,
      finish: 'paint-red',
      explode: [0, 0.1, 0],
      stage: [0.1, 0.8],
      anchor: [0.3, 1.34, 0.6],
      summary: 'Steel beams that cross the bridge under the road.',
      purpose: 'They take the weight of the traffic sideways to the trusses and the suspender ropes.',
      material:
        'Steel beams with an I-shaped section. Most of the metal is at the top and bottom, where bending is strongest.',
      process: 'Made in a workshop, then lifted into place as part of the deck sections.[^suspension]',
      rationale:
        'There is one beam at every pair of hangers, so the load goes straight up and does not have to travel along the deck first.',
      failure: 'Salt water that drips through the road joints attacks the beams first.',
      relations: [
        {
          to: 'roadway',
          how: 'Carries the road.',
        },
        {
          to: 'suspenders',
          how: 'Hangs from a pair of ropes at each end.',
        },
        {
          to: 'trusses',
          how: 'Is joined to both trusses.',
        },
      ],
    },
    {
      id: 'roadway',
      name: 'Roadway',
      step: 5,
      finish: 'asphalt',
      explode: [0, 0.55, 0],
      stage: [0, 0.75],
      anchor: [-0.6, 1.49, 0.2],
      summary: 'A thin steel deck with ribs underneath and asphalt on top.',
      purpose: 'It gives vehicles a smooth surface and spreads the weight of their wheels.',
      material:
        'Asphalt on an orthotropic steel deck, which is a plate with ribs welded below it. The Golden Gate Bridge changed to this kind of deck between 1982 and 1986. It is about 40% lighter than the concrete it replaced.[^golden-gate]',
      process:
        'On the Golden Gate Bridge the new deck was fitted in 747 sections over 401 nights.[^golden-gate]',
      rationale:
        'Every tonne saved in the road is a tonne that the cables, towers and anchorages do not have to carry.',
      failure:
        'The ribs crack at their welds after many heavy axles. The asphalt wears out and is replaced many times in the life of the bridge.',
      relations: [
        {
          to: 'floor-beams',
          how: 'Rests on the beams.',
        },
        {
          to: 'trusses',
          how: 'Is kept level by the trusses.',
        },
      ],
    },
  ],
  sources: {
    'golden-gate': wiki('Golden Gate Bridge', 'Golden_Gate_Bridge'),
    suspension: wiki('Suspension bridge', 'Suspension_bridge'),
    brooklyn: wiki('Brooklyn Bridge', 'Brooklyn_Bridge'),
    caisson: wiki('Caisson (engineering)', 'Caisson_(engineering)'),
    tacoma: wiki('Tacoma Narrows Bridge (1940)', 'Tacoma_Narrows_Bridge_(1940)'),
    'wire-rope': wiki('Wire rope', 'Wire_rope'),
  },
} satisfies ExhibitInput;

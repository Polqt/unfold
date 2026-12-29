import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'timber-frame-house',
  order: 3,
  title: 'Timber-frame house',
  category: 'Architecture',
  summary:
    'A skeleton of heavy timbers, pinned together with wooden pegs. The walls only keep the weather out.',
  fidelity:
    'A small, simplified box frame in the northern European manner, not a survey of a real building. Joints are shown closed, so the tenons inside them are not modelled. Door and window openings are framed but left empty, and the chimney, stairs and inner walls are left out. Sizes are plausible, not calculated, so do not build from them.',
  modes: ['unfold', 'cutaway', 'build'],
  cutaway: { normal: [0, 0, 1], from: 2.9, to: -2.4, initial: 0.55 },
  view: { azimuth: 32, elevation: 16, ground: 0 },
  steps: [
    {
      title: 'Foundation',
      text: 'A low stone wall marks out the plan. Its main job is to hold the timber up out of the wet.[^sill]',
    },
    {
      title: 'Sills and floor',
      text: 'Heavy sill beams are laid on the stone and joined at the corners. Joists span between them.[^sill][^joist] Boards go on here so that you can see the floor before the walls rise.',
    },
    {
      title: 'Posts, studs and braces',
      text: 'The uprights are stood in mortises cut in the sill. Diagonal braces go in at the same time, because their ends will be trapped by the beam above.[^framing]',
    },
    {
      title: 'Plates, ties and pegs',
      text: 'Wall plates drop onto the posts, and tie beams cross from wall to wall. Pegs are then driven through each joint to lock it.[^framing][^treenail]',
    },
    {
      title: 'Rafters',
      text: 'Rafters go up in pairs from plate to ridge, and a collar beam links each pair.[^rafter] A green branch is traditionally fixed to the peak once the frame is complete.[^framing]',
    },
    {
      title: 'Battens and shingles',
      text: 'Battens are fixed across the rafters. Shingles are laid from the eaves upward, so that each course covers the joints in the one below.[^shingle]',
    },
    {
      title: 'Wattle',
      text: 'With the frame carrying the roof, the walls can be filled. Thin rods are woven between upright stakes in every panel.[^wattle]',
    },
    {
      title: 'Daub',
      text: 'A sticky mix based on clay is pressed into the wattle from both sides and smoothed. The timbers are left showing, a style known as half-timbering.[^wattle][^framing]',
    },
  ],
  overview: {
    what: 'A house whose weight is carried by a frame of large squared timbers. The frame is joined by cutting the wood itself and locking it with wooden pegs. The panels between the timbers hold nothing up.[^framing]',
    why: 'It makes a strong building from a local material with hand tools and very little metal. Because the frame carries the roof, walls can be opened, moved or filled with whatever is at hand.[^framing]',
    how: 'Weight runs down a chain. Shingles rest on battens, battens on rafters, rafters on wall plates, plates on posts, posts on sills and sills on stone. Two forces need special parts. Rafters try to push the walls apart, so tie beams hold them together. Wind tries to lean the frame over, so diagonal braces stiffen its corners.[^framing][^tie]',
    making:
      'Trees were squared with axes and adzes, and joints were cut with chisels, augers and saws.[^framing] In scribe carpentry each joint is fitted to its own partner, so every piece is numbered. Under the later square rule, parts became interchangeable.[^framing] Modern frames are often cut by computer-controlled machines.[^framing]',
    materials:
      'Oak is a typical choice for pegs, and for many frames too.[^treenail] The rest usually came from nearby: stone below, clay, straw and sticks for the walls, and split wood on the roof.[^wattle][^shingle]',
    science:
      'Wood is strongest along its grain, and it shrinks across the grain as it dries. Joints must allow for both. German carpenters pegged a joint with about 25 mm to spare, let the wood season, then drove the beam home.[^framing] Triangles do the rest: a braced corner cannot fold unless one of its sides changes length.',
    history:
      'Pegged mortise and tenon joints are about 7,000 years old. Early examples come from Hemudu in China and from Neolithic wells near Leipzig.[^mortise] The oldest known half-timbered house, the House of opus craticum, was buried at Herculaneum in 79 AD.[^framing] Quedlinburg in Germany has more than 1,200 half-timbered houses from five centuries.[^framing]',
    details:
      'The peg holes are misaligned on purpose. The hole through the tenon is drilled slightly closer to its shoulder, so the peg pulls the joint tight as it is hammered in. Carpenters call this draw-boring.[^treenail]',
  },
  components: [
    {
      id: 'foundation',
      name: 'Stone foundation',
      finish: 'stone',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [-2, 0.3, 2.2],
      step: 0,
      summary: 'A low stone wall that spreads the weight of the house and keeps its timber dry.',
      purpose:
        'It gives the sills a level bed and lifts them clear of splashing rain, damp soil and insects.',
      material: 'Whatever stone was local. Brick does the same work.[^sill]',
      process:
        'Stones are laid in courses, with joints staggered so that no crack can run straight up through the wall.',
      rationale:
        'Height matters more than strength here. Modern building codes still ask for a gap of about 150 to 200 mm between soil and wood, because of rot and termites.[^sill]',
      failure: 'Uneven settling. If one corner sinks, the frame above is twisted and its joints open.',
      relations: [{ to: 'sills', how: 'carries them along their whole length' }],
    },
    {
      id: 'frame',
      name: 'Frame',
      finish: 'oak',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 2, 2],
      summary: 'The skeleton. Remove everything else and the house still stands.',
      purpose:
        'It gathers the weight of roof and floor and takes it down to the foundation through a few strong lines.',
      material: 'Large timbers in place of the many thin studs of a modern house.[^framing]',
      process:
        'Cut and trial-fitted on the ground, marked, taken apart, then raised on the foundation.[^framing]',
      rationale:
        'Few, large members mean fewer joints to cut by hand, and each is big enough to survive having holes cut in it.',
      failure: 'Trouble starts at the joints, where wood has been cut away and where water collects.',
      relations: [
        { to: 'foundation', how: 'stands on it' },
        { to: 'roof', how: 'holds it up and stops it spreading' },
        { to: 'infill', how: 'surrounds and supports each panel' },
      ],
    },
    {
      id: 'sills',
      name: 'Sill beams',
      parent: 'frame',
      count: 4,
      finish: 'oak-dark',
      explode: [0, 0.4, 0],
      stage: [0, 0.7],
      anchor: [2.2, 0.6, 2.1],
      step: 1,
      summary: 'The lowest timbers. They lie flat on the stone and tie the feet of the posts together.',
      purpose:
        'They receive every post, stud and joist and spread the load evenly along the wall below.[^sill]',
      material: 'Large solid timbers.[^sill] It pays to use the most rot-resistant wood available here.',
      process:
        'Hewn or sawn square, joined at the corners and mortised along the top for the uprights.[^sill]',
      rationale:
        'Without a sill, each post would press on one small spot and could move by itself. The sill makes the base act as one ring.',
      failure: 'Rot. They are the timbers closest to the damp, and the first to be replaced in old houses.',
      relations: [
        { to: 'foundation', how: 'rest on it' },
        { to: 'posts', how: 'hold their feet in mortises' },
        { to: 'joists', how: 'support both of their ends' },
      ],
    },
    {
      id: 'posts',
      name: 'Posts',
      parent: 'frame',
      count: 6,
      finish: 'oak',
      explode: [0, 1.9, 0],
      stage: [0.1, 0.85],
      anchor: [-2.9, 1.5, 2.1],
      step: 2,
      summary: 'The main uprights. Six of them carry the whole roof.',
      purpose: 'They take the load from the plates and tie beams and carry it straight down to the sill.',
      material:
        'Oak or another strong timber, used with its grain running vertically, the direction in which wood is strongest.',
      process: 'Squared, then cut with a tenon at each end and mortises for the braces.[^framing]',
      rationale:
        'They stand in pairs, front and back, and each pair with its tie beam forms a cross-frame. The spaces between cross-frames are called bays.',
      failure:
        'The foot decays if the sill stays wet. A mortise cut too large leaves too little wood around it.',
      relations: [
        { to: 'sills', how: 'stand in them on tenons' },
        { to: 'plates', how: 'carry them on top' },
        { to: 'braces', how: 'are kept upright by them' },
      ],
    },
    {
      id: 'plates',
      name: 'Wall plates',
      parent: 'frame',
      count: 2,
      finish: 'oak',
      explode: [0, 2.6, 0],
      stage: [0.15, 0.9],
      anchor: [1.5, 3.05, 2.1],
      step: 3,
      summary: 'Long beams along the top of the side walls, where the roof meets the frame.',
      purpose: 'They collect the load from every rafter and pass it to the posts.[^framing]',
      material:
        'The longest straight timbers in the house, because every joint along their length is a weak spot.',
      process: 'Mortised underneath for posts, studs and braces, and notched on top where the rafters sit.',
      rationale:
        'Rafters are closely spaced and posts are far apart. The plate lets one spacing work with the other.',
      failure: 'If the roof spreads, it rolls the plate outward and lifts it off its tenons.',
      relations: [
        { to: 'posts', how: 'sit on their tenons' },
        { to: 'rafters', how: 'support their lower ends' },
        { to: 'tie-beams', how: 'are held at a fixed distance by them' },
      ],
    },
    {
      id: 'tie-beams',
      name: 'Tie beams',
      parent: 'frame',
      count: 3,
      finish: 'oak',
      explode: [0, 3.2, 0],
      stage: [0.2, 0.95],
      anchor: [0, 3.2, 2.2],
      step: 3,
      summary: 'Beams that cross the house from wall to wall and stop the roof from pushing the walls apart.',
      purpose:
        'A tie is a member that resists being stretched.[^tie] These hold the tops of the walls in place against the outward push of the rafters.',
      material: 'Oak or similar, chosen for straight grain because it works in tension.',
      process: 'Cut to sit over the plate and locked to it with a shaped joint, so that it cannot slide.',
      rationale:
        'Two leaning rafters press outward at the feet. Joining the feet turns the pair into a triangle, and only the vertical load is left for the wall to carry.',
      failure:
        'The joint at the end pulls apart, or a later owner cuts the beam to gain headroom and the walls begin to lean.',
      relations: [
        { to: 'plates', how: 'hold the pair together' },
        { to: 'posts', how: 'link each front post with the one behind it' },
        { to: 'rafters', how: 'resist their outward thrust' },
      ],
    },
    {
      id: 'braces',
      name: 'Braces',
      parent: 'frame',
      count: 14,
      finish: 'oak-pale',
      explode: [0, 1.9, 0],
      stage: [0.1, 0.85],
      anchor: [0.45, 2.5, 2.05],
      step: 2,
      summary: 'Short diagonals that turn weak square corners into rigid triangles.',
      purpose:
        'They stop the frame racking, which means leaning over into a parallelogram when the wind pushes it.[^framing]',
      material: 'Oak offcuts, or naturally curved branches in many historic frames.',
      process: 'Tenoned at both ends at an angle. They have to be in place before the beam above is lowered.',
      rationale:
        'A square with pinned corners folds easily. A triangle cannot fold unless one side gets longer or shorter, so a small piece of wood does a great deal of work.',
      failure:
        'As the wood shrinks the joint loosens, and the brace works only when it is pushed, not when it is pulled.',
      relations: [
        { to: 'posts', how: 'spring from them below the top' },
        { to: 'plates', how: 'meet them to form a triangle' },
        { to: 'tie-beams', how: 'stiffen their joint with the posts' },
      ],
    },
    {
      id: 'studs',
      name: 'Studs and rails',
      parent: 'frame',
      finish: 'oak-pale',
      explode: [0, 1.9, 0],
      stage: [0.1, 0.85],
      anchor: [1.95, 1.2, 2.07],
      step: 2,
      summary: 'Lighter timbers between the posts. They divide the wall into panels and frame its openings.',
      purpose:
        'They give the wall panels something to hold on to and form the sides, tops and sills of doors and windows.',
      material: 'The same wood as the frame, in smaller sizes.',
      process: 'Tenoned into the sill below and the plate above, as the posts are.[^framing]',
      rationale: 'A panel of clay can span only so far before it cracks. Studs keep each panel small.',
      failure: 'Damp trapped between timber and infill rots the hidden faces first.',
      relations: [
        { to: 'sills', how: 'stand on them' },
        { to: 'plates', how: 'reach up to them' },
        { to: 'wattle', how: 'hold the ends of its stakes and rods' },
      ],
    },
    {
      id: 'pegs',
      name: 'Pegs',
      parent: 'frame',
      finish: 'oak-pale',
      explode: [0, 1.9, 0],
      stage: [0.1, 0.85],
      anchor: [-2.9, 2.83, 2.15],
      step: 3,
      summary: 'Wooden pins, also called treenails, that lock the joints without any metal.',
      purpose:
        'A peg passes through both sides of the mortise and the tenon inside it, so the joint cannot slide apart.[^treenail]',
      material:
        'Dry, straight-grained hardwood. Red oak is typical, at 32 to 38 mm across in modern large frames.[^treenail]',
      process:
        'Split from a block with a froe, not sawn, then shaped with a drawknife on a shaving horse.[^treenail]',
      rationale:
        'Splitting follows the grain, so no weak spot runs across the peg. The holes are slightly offset, and the peg bends a little and pulls the shoulders of the joint tight.[^treenail]',
      failure:
        'It shears off, or the wood between hole and end grain splits out. Unlike an iron nail, it never rusts.',
      relations: [
        { to: 'posts', how: 'pin their tenons at top and bottom' },
        { to: 'studs', how: 'pin them in the same way' },
        { to: 'braces', how: 'hold their lower ends' },
      ],
    },
    {
      id: 'floor',
      name: 'Floor',
      finish: 'oak-pale',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 0.7, 0],
      summary: 'Joists and boards: a raised, dry surface, separate from the ground.',
      purpose: 'It carries people and furniture and passes their weight sideways to the sills.',
      material: 'Softwood or hardwood, depending on what was available.',
      process: 'Joists are set first, then boards are fixed across them at right angles.[^joist]',
      rationale:
        'Crossing the two layers lets thin boards span short gaps while deeper joists span the room.',
      failure: 'It bounces or sags if the joists are too shallow for their span.',
      relations: [{ to: 'sills', how: 'rests on them at both ends' }],
    },
    {
      id: 'joists',
      name: 'Joists',
      parent: 'floor',
      count: 9,
      finish: 'oak',
      explode: [0, 0.85, 0],
      stage: [0.03, 0.75],
      anchor: [-1.5, 0.65, 1.8],
      step: 1,
      summary: 'Parallel beams that span the room and carry the floorboards.',
      purpose: 'They carry the load of the floor across open space to the sills.[^joist]',
      material: 'Sawn or hewn timber, set on edge.',
      process: 'Cut to length and dropped into notches or mortises in the sills.',
      rationale:
        'They stand on edge because depth counts far more than width. Double the depth of a beam and it becomes about eight times as stiff. Double its width and it is only twice as stiff.',
      failure: 'Sagging, and splits that start from square notches cut in the underside.',
      relations: [
        { to: 'sills', how: 'rest in them at each end' },
        { to: 'floorboards', how: 'support them from below' },
      ],
    },
    {
      id: 'floorboards',
      name: 'Floorboards',
      parent: 'floor',
      count: 18,
      finish: 'oak-pale',
      explode: [0, 1.3, 0],
      stage: [0.06, 0.8],
      anchor: [1.2, 0.72, 1.8],
      step: 1,
      summary: 'The planks that you walk on.',
      purpose: 'They spread each footstep over several joists and close the floor.',
      material: 'Planks of any durable wood, laid across the joists.[^joist]',
      process: 'Sawn, planed on the upper face and fixed down at every joist.',
      rationale: 'Narrow boards move less than wide ones as they dry, so the gaps between them stay small.',
      failure: 'They cup, shrink and squeak as they rub on their fixings.',
      relations: [{ to: 'joists', how: 'lie across them at right angles' }],
    },
    {
      id: 'roof',
      name: 'Roof',
      finish: 'shingle',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 4.8, 0.6],
      summary: 'A steep, layered cover that sheds water faster than it can soak in.',
      purpose: 'It keeps rain and snow off everything below, including the frame that holds it up.',
      material:
        'Timber structure under a covering of split wood. Tile, slate and thatch are common alternatives.',
      process:
        'Built from the inside out: rafters, then battens, then shingles from the bottom course upward.[^shingle]',
      rationale:
        'No single shingle is waterproof at its edges. The slope and the overlaps keep water moving downward and outward.',
      failure:
        'Neglect. One missing shingle can rot the timbers beneath it long before anyone notices from inside.',
      relations: [{ to: 'frame', how: 'stands on it, and would push it apart without the tie beams' }],
    },
    {
      id: 'rafters',
      name: 'Rafters',
      parent: 'roof',
      count: 14,
      finish: 'oak',
      explode: [0, 3.9, 0],
      stage: [0.25, 1],
      anchor: [-2.9, 4.3, 1.1],
      step: 4,
      summary: 'Sloping timbers that run from the wall plate up to the ridge.',
      purpose:
        'They set the pitch of the roof and carry its covering and any snow down to the walls.[^rafter]',
      material: 'Straight timbers, lighter than the frame because the load is shared among many.',
      process: 'Cut in matching pairs, called couples, and joined to each other at the top.[^rafter]',
      rationale:
        'Here every rafter pair does the same job. The earliest surviving roofs in Europe work this way, with common rafters over tie beams.[^rafter]',
      failure: 'They sag in mid-span, or their feet slip outward if the tie below them gives way.',
      relations: [
        { to: 'plates', how: 'stand on them' },
        { to: 'collar-beams', how: 'are propped apart by them' },
        { to: 'battens', how: 'support them' },
      ],
    },
    {
      id: 'collar-beams',
      name: 'Collar beams',
      parent: 'roof',
      count: 7,
      finish: 'oak-pale',
      explode: [0, 3.45, 0],
      stage: [0.22, 0.97],
      anchor: [2.9, 4.4, 0.3],
      step: 4,
      summary: 'Short horizontal beams that link each pair of rafters high up.',
      purpose: 'They stiffen the rafters where they would otherwise bend inward under load.[^rafter]',
      material: 'Light timber, the same as the rafters.',
      process: 'Lapped or tenoned to both rafters and pegged.',
      rationale:
        'They look like tie beams but usually do the opposite job. A tie stops the feet spreading, while a collar props the middle apart.',
      failure:
        'If the ties are missing, the collar has to act as one. It is placed too high for that, and its joints pull out.',
      relations: [{ to: 'rafters', how: 'brace each pair against bending' }],
    },
    {
      id: 'battens',
      name: 'Battens',
      parent: 'roof',
      count: 22,
      finish: 'oak-pale',
      explode: [0, 4.2, 0],
      stage: [0.28, 1],
      anchor: [3.2, 4, 1.4],
      step: 5,
      summary: 'Thin strips across the rafters that give the shingles something to hang on.',
      purpose:
        'They turn widely spaced rafters into a close grid to which each shingle can be fixed.[^shingle]',
      material: 'Narrow softwood or split strips. They only have to span from one rafter to the next.',
      process: 'Set out with a gauge stick so that every course has the same spacing, then nailed.',
      rationale:
        'Gaps between battens let air reach the back of the shingles, so they can dry on both sides.',
      failure: 'Rot or rusted nails let whole rows of shingles slide.',
      relations: [
        { to: 'rafters', how: 'cross them at right angles' },
        { to: 'shingles', how: 'carry them course by course' },
      ],
    },
    {
      id: 'shingles',
      name: 'Shingles',
      parent: 'roof',
      finish: 'shingle',
      explode: [0, 4.45, 0],
      stage: [0.3, 1],
      anchor: [0.8, 4.2, 1.6],
      step: 5,
      summary: 'Thin overlapping pieces of split wood that form the weatherproof skin.',
      purpose: 'They pass rain from one course to the next until it drips clear of the walls.',
      material:
        'Wood that splits cleanly. Natural oils protect it at first, but sun and rain wash them out over the years.[^shingle]',
      process:
        'Split or sawn, then laid from the bottom edge up, with each course covering the joints of the one below.[^shingle]',
      rationale:
        'Small pieces can swell and shrink without tearing the roof, and a broken one is easy to replace.',
      failure: 'They curl, split and grow moss as their oils are lost. Fire is the other risk.',
      relations: [{ to: 'battens', how: 'are fixed to them in overlapping rows' }],
    },
    {
      id: 'infill',
      name: 'Wall panels',
      finish: 'daub',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 1.8, 2],
      summary: 'What fills the gaps between the timbers. It carries no load at all.',
      purpose:
        'It keeps out wind, rain and cold, and hides or displays the frame as fashion requires.[^framing]',
      material: 'Wattle and daub here. Brick was a common later choice.[^framing]',
      process: 'Added last, when the roof is on and the work is sheltered.',
      rationale:
        'Separating structure from enclosure means that a damaged panel can be renewed without touching the frame.',
      failure: 'As the timber shrinks, a gap opens around each panel and lets in draughts and water.',
      relations: [{ to: 'frame', how: 'fits inside its openings' }],
    },
    {
      id: 'wattle',
      name: 'Wattle',
      parent: 'infill',
      finish: 'oak-pale',
      explode: [7.2, 0, 0],
      stage: [0.3, 1],
      anchor: [-0.5, 1.4, 2],
      step: 6,
      summary: 'A basket woven into the wall: upright stakes with thin rods passed in and out of them.',
      purpose: 'It gives the wet daub something to grip and holds the panel together once it dries.[^wattle]',
      material: 'Branches or split strips of flexible wood, often cut from the same woodland as the frame.',
      process:
        'Stakes are sprung into the timbers above and below, then rods are woven between them.[^wattle]',
      rationale:
        'Weaving needs no nails, and friction locks it. The same method also makes fences and baskets.',
      failure: 'Beetles and damp attack it, but only once the daub has cracked and exposed it.',
      relations: [
        { to: 'studs', how: 'is wedged between them' },
        { to: 'daub', how: 'is buried inside it' },
      ],
    },
    {
      id: 'daub',
      name: 'Daub',
      parent: 'infill',
      finish: 'daub',
      explode: [7.2, 0, 0],
      stage: [0.3, 1],
      anchor: [-0.5, 2, 2.05],
      step: 7,
      summary: 'An earthen plaster pressed onto the wattle by hand.',
      purpose:
        'It seals the wall against wind and water and adds mass, which evens out changes of temperature.',
      material:
        'A binder such as clay or lime, an aggregate such as sand or crushed chalk, and straw or hair to hold it together.[^wattle]',
      process:
        'Mixed wet, pressed into the wattle, left to dry, then often whitewashed to help it shed rain.[^wattle]',
      rationale:
        'Clay shrinks as it dries. Straw and hair share out the shrinkage, so that it forms many tiny cracks and not one large one.[^wattle]',
      failure:
        'Rain washes it away where the roof does not overhang far enough. Hard modern cement traps damp behind it.',
      relations: [
        { to: 'wattle', how: 'grips it from both sides' },
        { to: 'studs', how: 'finishes flush with their faces' },
      ],
    },
  ],
  sources: {
    framing: wiki('Timber framing', 'Timber_framing'),
    mortise: wiki('Mortise and tenon', 'Mortise_and_tenon'),
    treenail: wiki('Treenail', 'Treenail'),
    sill: wiki('Sill plate', 'Sill_plate'),
    rafter: wiki('Rafter', 'Rafter'),
    joist: wiki('Joist', 'Joist'),
    tie: wiki('Tie (engineering)', 'Tie_(engineering)'),
    shingle: wiki('Roof shingle', 'Roof_shingle'),
    wattle: wiki('Wattle and daub', 'Wattle_and_daub'),
  },
} satisfies ExhibitInput;

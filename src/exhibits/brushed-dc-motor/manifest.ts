import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'brushed-dc-motor',
  order: 1,
  title: 'Brushed DC motor',
  category: 'Electrical Engineering',
  summary:
    'Two wires go in, rotation comes out. A switch on the shaft keeps the motor chasing its own magnetic field.',
  fidelity:
    'A generic three-pole motor of the kind found in toys and small appliances, not a copy of any product. Proportions are chosen for legibility, windings are drawn as solid bundles instead of hundreds of turns, and the arrows compare forces without giving their values.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: -35, elevation: 18, portrait: 'upright', ground: -1.55 },
  cutaway: { normal: [0, 0, 1], from: 1.25, to: -0.45, initial: 0 },
  motion: {
    title: 'Run',
    control: 'Speed',
    text: 'The can is lifted away so you can watch the switching. A winding turns red or blue with the direction of its current, and each arrow shows the push on that tooth. All the pushes agree, so the shaft always turns the same way.',
  },
  overview: {
    what: 'A machine that turns direct current into rotation. Its outer half stands still and holds permanent magnets. Its inner half carries coils of wire and spins. Small carbon blocks called brushes pass current across the gap between the two.[^motor]',
    why: 'It was the first commercially important way to turn electrical power into mechanical work.[^motor] It still has one great convenience: connect it to a battery and it runs, with no electronics. Change the voltage and the speed changes.[^motor]',
    how: 'A coil carrying current in a magnetic field feels a torque that tries to line it up with the field.[^torque] Left alone, it would swing into line and stop. The commutator prevents that. As the coil arrives, the commutator reverses its current, the pull becomes a push, and the coil is sent round again.[^torque]',
    making:
      'Steel sheet is punched into thin profiles that are stacked to form the rotor core.[^steel] Insulated copper wire is wound around each tooth. The commutator is moulded or crimped as one unit in small motors, which makes it cheap but impossible to repair.[^commutator] Brushes are pressed from powder and sintered.[^brush]',
    materials:
      'Silicon steel carries the magnetic field, copper carries the current, ferrite supplies the permanent field, and carbon makes the sliding contact. Each is there because no other common material does that one job as cheaply.[^steel][^wire][^ferrite][^brush]',
    science:
      'A spinning motor is also a generator. Its moving coils produce a voltage that opposes the supply, called back EMF, so the current is only (V − back EMF) / R.[^emf] At standstill there is no back EMF and the current is at its highest. Load the shaft and it slows, back EMF falls, and the motor draws the extra current it needs without being told to.[^emf]',
    history:
      'In 1832 Hippolyte Pixii built a hand-cranked generator and, following a suggestion by André-Marie Ampère, fitted it with a commutator so that it delivered direct current.[^commutator] Early brushes were bundles of copper wire that scratched the commutator they rubbed against. Carbon replaced them.[^brush]',
    details:
      'Why three teeth and not two? A two-pole motor can stop in a position where it has no torque at all, and its brushes can short the supply. With three poles the motor starts from any position, and a brush can touch two segments at once without shorting the supply.[^motor]',
  },
  components: [
    {
      id: 'can',
      name: 'Can',
      finish: 'steel',
      explode: [4.3, 0, 0],
      stage: [0, 0.6],
      anchor: [0.3, 1.2, 0],
      summary: 'The steel shell. It holds everything in line and doubles as part of the magnetic circuit.',
      purpose:
        'The can locates the magnets and the front bearing on one axis. Because it is steel, it also gives the magnetic field an easy path from the back of one magnet round to the back of the other.',
      material: 'Low-carbon steel sheet in most small motors: strong, cheap to form and easy to magnetise.',
      process:
        'A deep-drawn cup. A punch pushes a flat blank into a die, and the metal flows into a seamless shell. The term applies once the part is deeper than it is wide.[^drawing]',
      rationale:
        'One drawn part replaces a tube, a front plate and their fasteners. The bearing seat is formed in the same piece, so it cannot drift out of line with the magnets.',
      failure:
        'It rarely fails by itself. A dent can close the narrow air gap until the rotor rubs, and wrinkling is the classic defect when a cup is drawn badly.[^drawing]',
      relations: [
        { to: 'magnets', how: 'holds them, and links their outer faces magnetically' },
        { to: 'bushings', how: 'carries the drive-end bushing in its nose' },
        { to: 'end-cap', how: 'is closed by it at the back' },
      ],
    },
    {
      id: 'magnets',
      name: 'Field magnets',
      parent: 'can',
      count: 2,
      finish: 'ferrite',
      explode: [-1.9, 0, 0],
      stage: [0.35, 0.95],
      anchor: [0.05, 1.1, 0],
      summary: 'Two curved ceramic magnets. They make the steady field that the rotor pushes against.',
      purpose:
        'One presents a north pole to the rotor and the other a south pole. The field between them is the fixed half of the motor, and it uses no power.',
      material:
        'Hard ferrite, a ceramic made from iron oxide with strontium or barium. It has high coercivity, meaning it is difficult to demagnetise.[^ferrite]',
      process:
        'Iron oxide and a strontium or barium carbonate are fired together, milled to powder, pressed to shape and sintered like pottery.[^ferrite]',
      rationale:
        'The curve matches the rotor so that the air gap stays small and even. Ferrite is weaker than rare-earth magnets, but it is cheap and does not rust.',
      failure:
        'Ferrite is brittle and can chip or crack if the motor is dropped. Heavy rotor current also distorts the field, an effect called armature reaction.[^armature]',
      relations: [
        { to: 'can', how: 'fixed to its inner wall, which completes the magnetic circuit' },
        { to: 'laminations', how: 'pull and push on the teeth across a narrow air gap' },
      ],
    },
    {
      id: 'bushings',
      name: 'Bushings',
      count: 2,
      finish: 'brass',
      explode: [0, 0, 0],
      stage: [0.1, 0.8],
      anchor: [-1.6, 0.23, 0],
      summary: 'Plain sleeves that the shaft spins in, one at each end. They have no moving parts.',
      purpose: 'They hold the shaft on the centreline and let it turn with little friction and little play.',
      material:
        'Often a porous sintered metal. Its walls soak up oil and release it when they warm or are pressed.[^bearing]',
      process:
        'Metal powder is pressed and sintered, leaving pores that hold the oil. The finished sleeve is pressed into its housing as a separate, replaceable bearing.[^bearing]',
      rationale:
        'A plain bearing is the simplest kind there is: a shaft turning in a hole.[^bearing] For a small, lightly loaded motor, balls or rollers would add cost and noise for little gain.',
      failure:
        'Once the oil has gone, friction rises, the bore wears oval and the shaft begins to rattle. Side load from a tight belt or gear speeds this up.',
      relations: [
        { to: 'shaft', how: 'support it at both ends' },
        { to: 'can', how: 'one bushing is seated in the nose' },
        { to: 'end-cap', how: 'the other is seated in its centre' },
      ],
    },
    {
      id: 'end-cap',
      name: 'End cap',
      finish: 'plastic-ivory',
      explode: [-2.7, 0, 0],
      stage: [0.05, 0.65],
      anchor: [-1.55, 1.18, 0],
      summary: 'The insulating back plate. It closes the can and positions the brushes.',
      purpose:
        'It carries every electrical part that stands still, holds the rear bushing and keeps the live brushes away from the steel can.',
      material:
        'A moulded plastic, chosen because it insulates and because complex shapes cost no more than plain ones.',
      process:
        'Injection moulding: molten plastic is forced into a cavity and sets in its shape.[^moulding] Slots, bearing seat and brush guides all come out of the tool together.',
      rationale:
        'The brush positions decide exactly when the current reverses. Putting them in the same part as the bearing keeps that timing consistent from motor to motor.',
      failure:
        'Heat. A stalled motor can warm the brushes enough to soften the plastic around them, and the timing drifts as they move.',
      relations: [
        { to: 'brushes', how: 'holds them at a fixed angle to the magnets' },
        { to: 'terminals', how: 'lets them pass through while insulating them' },
        { to: 'bushings', how: 'carries the rear one' },
      ],
    },
    {
      id: 'brushes',
      name: 'Brushes',
      parent: 'end-cap',
      count: 2,
      finish: 'carbon',
      explode: [0.95, 0, 0],
      stage: [0.4, 1],
      anchor: [-1.2, 0.58, 0],
      summary: 'Two sprung carbon blocks that rub on the commutator and feed it current as it spins.',
      purpose:
        'They are the only electrical link between the part that stands still and the part that turns. A spring keeps each one in contact as it wears.[^brush]',
      material:
        'Carbon, often with copper powder mixed in to carry more current. Some small toy motors use metal brushes instead.[^brush]',
      process:
        'Graphite and copper powders are mixed with a binder, pressed into blocks, baked in a hydrogen or nitrogen atmosphere, then ground to shape.[^brush]',
      rationale:
        'They are softer than the commutator on purpose, so the cheap part wears and the difficult one survives.[^motor] Each is also wider than the gap between segments, which keeps the circuit closed.[^commutator]',
      failure:
        'Wear is certain. When a brush is used up, contact turns intermittent, sparks grow and the motor stops. This is the main reason brushless motors have replaced this type in many uses.[^motor]',
      relations: [
        { to: 'commutator', how: 'press on it and slide across its segments' },
        { to: 'terminals', how: 'receive current from them through spring strips' },
      ],
    },
    {
      id: 'terminals',
      name: 'Terminals',
      parent: 'end-cap',
      count: 2,
      finish: 'brass',
      explode: [-0.75, 0, 0],
      stage: [0.4, 1],
      anchor: [-1.95, 0.6, 0],
      summary: 'The two metal tabs where the wires are attached.',
      purpose:
        'They bring current through the insulating cap to the brushes. Swap the two wires and the motor turns the other way, because the current reverses while the magnets do not.[^torque]',
      material: 'Brass or a similar copper alloy, which conducts well, resists corrosion and takes solder.',
      process:
        'Stamped from strip. The hole is for the wire, so that a soldered joint is also hooked mechanically.',
      rationale:
        'A flat tab suits both a soldered wire and a push-on connector, and it stays put in a simple slot.',
      failure:
        'Repeated bending cracks the tab at the root. Too much soldering heat loosens it in the plastic.',
      relations: [
        { to: 'brushes', how: 'feed them current' },
        { to: 'end-cap', how: 'are held in slots in its face' },
      ],
    },
    {
      id: 'rotor',
      name: 'Rotor',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 0.86, 0],
      summary: 'Everything that spins: shaft, steel core, windings and commutator, locked together.',
      purpose:
        'It turns magnetic force into torque and delivers it to the shaft. In this motor it is also the armature, the part that carries the working current.[^armature]',
      material: 'An assembly of silicon steel, copper, carbon steel and plastic.',
      process:
        'The core and commutator are pressed onto the shaft, then the teeth are wound and the wire ends are joined to the commutator.',
      rationale: 'Three teeth are the fewest that let the motor start from any position.[^motor]',
      failure:
        'If the shaft is jammed there is no back EMF, so current is limited only by the resistance of the wire. The heat can destroy the windings.[^emf]',
      relations: [
        { to: 'magnets', how: 'spins in the field between them' },
        { to: 'bushings', how: 'turns in the pair of them' },
      ],
    },
    {
      id: 'shaft',
      name: 'Shaft',
      parent: 'rotor',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [2.2, 0.11, 0],
      uncut: true,
      summary: 'The straight steel rod that carries the rotor and takes the rotation out of the motor.',
      purpose: 'It keeps the spinning parts on one axis and passes their torque to a gear, wheel or fan.',
      material: 'Hardened or ground carbon steel, stiff enough to keep the rotor clear of the magnets.',
      process:
        'Cut from bar and ground to a close, smooth diameter, because it is one half of each bearing.[^bearing]',
      rationale:
        'It runs right through the motor so that both ends are supported. A smooth, plain cylinder is the easiest shape to make accurately.',
      failure:
        'A knock can bend it. Even a slight bend shows up as vibration and wears the bushings unevenly.',
      relations: [
        { to: 'laminations', how: 'is gripped by the bore of the stack' },
        { to: 'bushings', how: 'runs in them on a film of oil' },
      ],
    },
    {
      id: 'laminations',
      name: 'Laminated core',
      parent: 'rotor',
      finish: 'steel-lamination',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0.5, 0.86, 0],
      summary:
        'A stack of thin steel sheets, cut with three teeth. The windings turn each tooth into an electromagnet.',
      purpose:
        'Steel concentrates the field of the windings and carries it to the wide faces at the tips of the teeth, close to the magnets.',
      material:
        'Electrical steel: iron with up to about 3% silicon in common grades. The silicon raises electrical resistance and so reduces wasted current in the core.[^steel]',
      process:
        'Profiles are punched from strip less than 2 mm thick, given an insulating coating and stacked.[^steel]',
      rationale:
        'As the rotor turns, its field keeps changing, which would drive swirling eddy currents through a solid block. Thin insulated sheets break up their path and cut the heat they make.[^steel]',
      failure:
        'Burrs or damaged coating let neighbouring sheets touch. Eddy currents return, and the core runs hotter than it should.',
      relations: [
        { to: 'windings', how: 'gives them a shape to wrap around and a path for their field' },
        { to: 'magnets', how: 'is pushed and pulled by them' },
      ],
    },
    {
      id: 'windings',
      name: 'Windings',
      parent: 'rotor',
      count: 3,
      finish: 'copper-wire',
      explode: [0, 0, 0],
      stage: [0.5, 1],
      anchor: [0.3, 0.6, 0.35],
      summary: 'Three coils of insulated copper wire, one on each tooth.',
      purpose:
        'Current in a coil magnetises its tooth. Which end becomes north depends on the direction of the current, and the commutator controls that.[^commutator]',
      material:
        'Magnet wire: annealed copper with a very thin film of insulation, usually a polymer although the trade still calls it enamel.[^wire]',
      process: 'Wound directly onto the insulated teeth by machine, then joined to the commutator tabs.',
      rationale:
        'Thin insulation leaves more room for copper. Aluminium would need 1.6 times the cross-section for the same resistance, and space here is scarce.[^wire]',
      failure:
        'Overheating. A stalled motor draws its highest current, the insulation breaks down, turns short together and the coil burns out.[^emf]',
      relations: [
        { to: 'commutator', how: 'join to neighbouring segments, forming one closed loop' },
        { to: 'laminations', how: 'magnetise the tooth that they surround' },
      ],
    },
    {
      id: 'commutator',
      name: 'Commutator',
      parent: 'rotor',
      count: 3,
      finish: 'copper',
      explode: [-1.0, 0, 0],
      stage: [0.4, 1],
      anchor: [-1.15, 0.36, 0],
      summary: 'A split copper ring on the shaft. It is a rotary switch that the motor operates by turning.',
      purpose:
        'It reverses the current in each winding at the right moment in every turn, so the torque keeps the same direction.[^commutator]',
      material:
        'Copper segments, separated by an insulator. Large machines traditionally used mica between them. Small ones use plastic.[^commutator]',
      process:
        'In small motors the segments are moulded or crimped into place as a single unit that is never serviced.[^commutator]',
      rationale:
        'Three segments are the practical minimum. With them, a brush can bridge a gap without connecting the supply straight across itself.[^commutator][^motor]',
      failure:
        'Carbon dust and copper debris can fill the gaps and short the segments. Sparking pits the surface, and a rough surface eats brushes faster.',
      relations: [
        { to: 'brushes', how: 'slides beneath them, passing current to whichever segment they touch' },
        { to: 'windings', how: 'connects to their ends and reverses their current' },
        { to: 'shaft', how: 'is fixed to it, so switching always follows position' },
      ],
    },
  ],
  sources: {
    motor: wiki('Brushed DC electric motor', 'Brushed_DC_electric_motor'),
    commutator: wiki('Commutator (electric)', 'Commutator_(electric)'),
    brush: wiki('Brush (electric)', 'Brush_(electric)'),
    armature: wiki('Armature (electrical)', 'Armature_(electrical)'),
    steel: wiki('Electrical steel', 'Electrical_steel'),
    ferrite: wiki('Ferrite (magnet)', 'Ferrite_(magnet)'),
    wire: wiki('Magnet wire', 'Magnet_wire'),
    bearing: wiki('Plain bearing', 'Plain_bearing'),
    drawing: wiki('Deep drawing', 'Deep_drawing'),
    moulding: wiki('Injection moulding', 'Injection_moulding'),
    torque: {
      title: 'University Physics Volume 2, 11.5: Force and Torque on a Current Loop',
      publisher: 'OpenStax',
      url: 'https://openstax.org/books/university-physics-volume-2/pages/11-5-force-and-torque-on-a-current-loop',
      licence: 'CC BY-NC-SA 4.0',
    },
    emf: {
      title: 'University Physics Volume 2, 13.6: Electric Generators and Back EMF',
      publisher: 'OpenStax',
      url: 'https://openstax.org/books/university-physics-volume-2/pages/13-6-electric-generators-and-back-emf',
      licence: 'CC BY-NC-SA 4.0',
    },
  },
} satisfies ExhibitInput;

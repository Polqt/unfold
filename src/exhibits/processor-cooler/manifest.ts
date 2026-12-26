import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'processor-cooler',
  order: 7,
  title: 'Processor and cooler',
  category: 'Electronics and Computing',
  summary: 'A chip the size of a fingernail, and the tower of copper, water and air that keeps it alive.',
  fidelity:
    'A generic desktop processor with a four-pipe tower cooler, not a copy of any product. The layers inside the processor are drawn several times thicker than life so that they can be seen, and there are far fewer pins, bumps and tracks than in a real one. The tiles on the chip are illustrative. The resin around the solder bumps and the cables are left out.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: 52, elevation: 16, portrait: 'same', ground: -0.18 },
  cutaway: { normal: [1, 0, 0], from: 2.6, to: -0.6, initial: 0.22 },
  motion: {
    title: 'Run',
    control: 'Speed',
    text: 'The cooler opens along one heat pipe. Red beads are heat and vapour: they leave the chip, cross the lid and race up the hollow pipe. Blue beads are water, creeping back down the lining. The fan pushes cool air in and warm air comes out.',
  },
  overview: {
    what: 'The processor of a desktop computer, the socket that holds it and the cooler that sits on top. The cooler is much the larger, yet it has no part in the computing. Its one job is to carry heat away.[^cooling]',
    why: 'A processor turns almost all the electricity it uses into heat, in an area about the size of a fingernail. If it grows too hot it slows itself down, and past a limit it shuts off.[^cooling]',
    how: 'Heat takes a path of many short steps. It leaves the chip through solder, lid, paste and copper base, then boils water inside the heat pipes. The vapour carries it up to the fins, where it condenses.[^pipe] A fan blows the heat away.[^fan]',
    making:
      'The chip starts as a slice of one large silicon crystal.[^wafer] Its circuits are printed in many layers with light and masks.[^litho] The chip is then flipped onto a small wiring board and soldered.[^flip] The cooler is ordinary metalwork by comparison: bent tubes, a machined block and punched sheet.',
    materials:
      'Silicon for the circuits, copper wherever heat must move quickly and aluminium for the fins, where a large, light surface matters more.[^sink] A few drops of water do most of the carrying.[^pipe]',
    science:
      'Boiling takes in heat without a rise in temperature, and condensing gives it back. That is why a hollow pipe with a little water in it can beat solid copper many times over.[^pipe] The rest is contact and surface: fill the gaps with paste, and spread the metal thin.[^sink]',
    history:
      'Jack Kilby showed the first working integrated circuit at Texas Instruments in September 1958.[^ic] IBM brought in flip-chip mounting for its large computers in the 1960s.[^flip] Richard Gaugler of General Motors patented the idea of the heat pipe in 1942, but it was not developed. George Grover worked it out again at Los Alamos in 1963, and NASA took it up for spacecraft.[^pipe]',
    details:
      'The circuits are on the underside of the chip, so the heat leaves through its back.[^flip] The heat pipes have no moving parts and need no power. And the paste, the part people argue over most, is the worst conductor in the whole path. It is there only because air would be worse.[^paste]',
  },
  components: [
    {
      id: 'fan',
      name: 'Fan',
      finish: 'carbon',
      explode: [-1.3, 6.4, 0],
      stage: [0.05, 0.5],
      anchor: [-2, 5, 1.2],
      summary: 'A small ducted propeller that keeps cool air moving through the fins.',
      purpose:
        'Still air is a poor way to carry heat off. The fan pushes a steady stream between the fins, so the air touching them is always fresh.[^fan]',
      material: 'Plastic frame and blades around a motor of steel, copper and magnets.[^bldc]',
      process: 'The frame, rotor and motor are made separately and joined by a single shaft in a bearing.',
      rationale:
        'For the same airflow a large slow fan is quieter than a small fast one. Noise climbs with roughly the fifth power of speed, so halving the speed removes about 15 decibels.[^fan]',
      failure:
        'Dust builds up on the blades and between the fins. It insulates the metal and slows the air.[^cooling]',
      relations: [{ to: 'fins', how: 'blows air between them' }],
    },
    {
      id: 'fan-frame',
      name: 'Fan frame',
      parent: 'fan',
      finish: 'carbon',
      explode: [0, 0, 0],
      stage: [0.5, 0.9],
      anchor: [-1.6, 4.9, 1.9],
      summary: 'A round duct in a square body.',
      purpose:
        'It holds the motor in the middle on thin struts and keeps the air from slipping round the tips of the blades.[^fan]',
      material: 'Rigid plastic, usually black or grey.',
      process:
        'Injection moulded: molten plastic is forced into a mould and hardens to its shape.[^moulding]',
      rationale:
        'Pressure matters here as well as flow. A fan that must force air through closely spaced fins needs higher static pressure than one that only stirs the air in a case.[^fan]',
      failure: 'Loose screws or hard mounts pass the hum of the motor into the fins and the case.',
      relations: [
        { to: 'fan-rotor', how: 'surrounds it' },
        { to: 'fan-motor', how: 'carries it on four struts' },
      ],
    },
    {
      id: 'fan-rotor',
      name: 'Fan rotor',
      parent: 'fan',
      finish: 'plastic-ivory',
      explode: [-2.9, 0, 0],
      stage: [0.5, 1],
      anchor: [-1.9, 4.4, 0.6],
      summary: 'Seven twisted blades on a cup lined with a ring magnet.',
      purpose:
        'It turns the push of the motor into moving air. The magnet inside the cup is what the motor pulls on.[^bldc]',
      material: 'Plastic blades, with a permanent magnet ring inside the hub.[^bldc]',
      process:
        'The blades and hub are injection moulded in one piece, then the magnet and shaft are fitted.[^moulding]',
      rationale:
        'The tip of a blade travels much further each turn than its root. The blade is twisted so that every part of it meets the air at a sensible angle.',
      failure: 'A chipped or dusty blade throws the rotor off balance, and the vibration wears the bearing.',
      relations: [
        { to: 'fan-motor', how: 'is spun by it' },
        { to: 'fan-frame', how: 'turns inside its duct' },
      ],
    },
    {
      id: 'fan-motor',
      name: 'Fan motor',
      parent: 'fan',
      finish: 'steel-lamination',
      explode: [-1.4, 0, 0],
      stage: [0.5, 0.95],
      anchor: [-1.75, 3.7, 0.3],
      summary: 'Four fixed coils that chase the magnet round without touching it.',
      purpose:
        'It drives the fan. A small circuit switches current from coil to coil, so the magnetic field turns and the magnet follows.[^bldc]',
      material:
        'Copper wire on thin steel plates, with a lubricated sleeve or ball bearing for the shaft.[^fan]',
      process: 'Steel plates are stacked into a core, wound with copper and pressed over the bearing tube.',
      rationale:
        'Switching the current electronically does away with brushes, which would wear and spark.[^bldc] Here the magnet turns outside the coils, a layout called an outrunner.[^bldc]',
      failure:
        'The bearing usually goes first. In a sleeve bearing the surfaces wear and the lubricant dries out, faster when it is hot.[^fan]',
      relations: [
        { to: 'fan-rotor', how: 'turns its magnet' },
        { to: 'fan-frame', how: 'is fixed to its struts' },
      ],
    },
    {
      id: 'fins',
      name: 'Fins',
      finish: 'aluminium',
      explode: [0, 7.5, 0],
      stage: [0, 0.6],
      anchor: [1, 4.2, 1.2],
      summary: 'Thirty thin plates that give the heat somewhere to leave.',
      purpose:
        'Heat passes from metal to air only where the two touch. The fins multiply that surface many times over in the same space.[^sink]',
      material:
        'Aluminium. It conducts less well than copper but still carries heat easily, at up to about 229 watts per metre-kelvin.[^sink]',
      process:
        'Thin sheets are punched with holes, then stacked onto the pipes and pressed or soldered to grip them.',
      rationale:
        'More fins mean more surface, but fins set too close together choke the airflow. The spacing is a compromise.[^sink]',
      failure: 'Dust packs the gaps, acts as insulation and blocks the air.[^cooling]',
      relations: [
        { to: 'heat-pipes', how: 'take heat from them' },
        { to: 'fan', how: 'is cooled by its air' },
      ],
    },
    {
      id: 'heat-pipes',
      name: 'Heat pipes',
      finish: 'copper',
      explode: [0, 5.5, 0],
      stage: [0.1, 0.75],
      anchor: [0.22, 1.15, 1.62],
      summary: 'Sealed copper tubes that move heat by boiling and condensing a little water.',
      purpose:
        'They carry heat from the base up to the fins far faster than solid metal could. Water boils at the hot end, the vapour rushes to the cool end and gives its heat back as it condenses.[^pipe]',
      material:
        'Usually copper with water inside, a pair that works between about 20 and 150 degrees Celsius.[^pipe]',
      process:
        'A tube is lined, part filled with water and heated until the steam drives out the air. It is sealed while still hot.[^pipe]',
      rationale:
        'Boiling water soaks up a great deal of heat without getting hotter. A long pipe can act like a solid with an effective conductivity near 100 kilowatts per metre-kelvin, against about 0.4 for copper.[^pipe]',
      failure:
        'The wrong pairing ruins it. Water in an aluminium pipe makes hydrogen gas within hours or days, and the gas blocks the vapour.[^pipe]',
      relations: [
        { to: 'base', how: 'collect heat inside it' },
        { to: 'fins', how: 'give heat to them' },
        { to: 'wick', how: 'are lined by it' },
      ],
    },
    {
      id: 'wick',
      name: 'Wick',
      parent: 'heat-pipes',
      finish: 'copper-wire',
      explode: [2.3, 0, 0],
      stage: [0.45, 1],
      anchor: [0.22, 2.4, 1.6],
      enclosed: true,
      summary: 'A porous lining that carries the water home, uphill if it has to.',
      purpose:
        'Condensed water has to get back to the hot end or the pipe runs dry. The fine pores draw it along, as a paper towel draws up a spill.[^pipe]',
      material:
        'Copper powder sintered to the wall in many pipes. Others use a fine screen or grooves cut in the tube.[^pipe]',
      process:
        'Powder is packed against the wall and heated until the grains bond to one another without melting.',
      rationale:
        'Capillary action needs no pump and no power, and it works in any position. Gravity can help or hinder it.[^pipe]',
      failure:
        'If water boils away faster than the wick can return it, the hot end dries out and the pipe stops working.',
      relations: [{ to: 'heat-pipes', how: 'lines the inside of them' }],
    },
    {
      id: 'mount',
      name: 'Mounting bar',
      finish: 'steel',
      explode: [0, 6.3, 0],
      stage: [0.15, 0.7],
      anchor: [1.5, 1.45, 0.1],
      summary: 'A steel bar and two sprung screws that press the cooler down.',
      purpose:
        'It holds the base hard and evenly against the processor. Modern sockets are designed together with the system that mounts the cooler.[^socket]',
      material: 'Steel bar, steel screws and coiled spring wire.',
      process: 'The bar is cut from sheet. The screws are turned and the springs are wound from wire.',
      rationale:
        'The springs set the force, not the strength of your hand. Turned right down, each screw gives the same push every time.',
      failure: 'Tightened on one side only, it tilts the base and leaves a wedge of paste on the other side.',
      relations: [
        { to: 'base', how: 'presses it down' },
        { to: 'backplate', how: 'screws into it' },
      ],
    },
    {
      id: 'base',
      name: 'Base',
      finish: 'copper',
      explode: [0, 4.75, 0],
      stage: [0.2, 0.75],
      anchor: [0.95, 0.75, 0.6],
      summary: 'The block that gathers heat from the lid and hands it to the pipes.',
      purpose:
        'It sits flat on the processor and grips the pipes. Heat crosses it in a few millimetres and enters the water.[^spreader]',
      material: 'Copper, chosen because it conducts heat so well.[^spreader]',
      process:
        'It is machined, drilled for the pipes and finished flat on the underside. The pipes are soldered into it.',
      rationale:
        'The lid is hottest in the middle. A thick block evens that out, so all four pipes share the work.[^spreader]',
      failure: 'A warped or scratched face leaves gaps, and air in the gaps is a good insulator.[^paste]',
      relations: [
        { to: 'paste', how: 'rests on it' },
        { to: 'heat-pipes', how: 'holds them' },
        { to: 'mount', how: 'is clamped by it' },
      ],
    },
    {
      id: 'paste',
      name: 'Thermal paste',
      finish: 'paint-white',
      explode: [0, 4.15, 0],
      stage: [0.25, 0.8],
      anchor: [0.6, 0.56, 0.6],
      summary: 'A thin grey-white smear that replaces air with something better.',
      purpose:
        'Two flat metal faces really touch at only a few points. Paste fills the rest and drives out the air, which insulates.[^paste]',
      material:
        'A soft polymer loaded with fine powder such as zinc oxide or aluminium nitride. The powder makes up 70 to 80 percent of the mass.[^paste]',
      process:
        'The powder is mixed into the liquid. The builder squeezes on a small amount and the cooler spreads it flat.',
      rationale:
        'Paste conducts only about 4 watts per metre-kelvin at best, a hundredth of copper.[^paste] It helps because it replaces air, not metal, so the thinnest layer is the best one.',
      failure: 'Too little leaves gaps. Too much makes a thick layer that slows the heat.',
      relations: [
        { to: 'heat-spreader', how: 'fills the gaps above it' },
        { to: 'base', how: 'fills the gaps under it' },
      ],
    },
    {
      id: 'load-plate',
      name: 'Load plate',
      finish: 'steel',
      explode: [0, 3.7, 0],
      stage: [0.3, 0.8],
      anchor: [1.1, 0.5, 1],
      summary: 'A steel frame, locked by a lever, that holds the processor down.',
      purpose:
        'The pins in the socket only make contact under pressure. The frame bears on the edges of the lid and supplies it.[^socket]',
      material: 'Stamped steel sheet, stiff enough to press evenly.',
      process: 'Pressed from sheet, with a bent wire lever at the side.',
      rationale: 'It pushes on the shoulders of the lid and leaves the middle clear for the cooler.',
      failure: 'Uneven pressure can leave some pins without good contact, and the computer may not start.',
      relations: [
        { to: 'heat-spreader', how: 'presses on its shoulders' },
        { to: 'socket', how: 'latches to it' },
      ],
    },
    {
      id: 'processor',
      name: 'Processor',
      finish: 'substrate',
      explode: [0, 1.5, 0],
      stage: [0.35, 0.85],
      anchor: [0.95, 0.2, -0.4],
      summary: 'A chip, its wiring board and its metal lid, sealed into one replaceable part.',
      purpose:
        'It carries out the instructions of a program. A control unit fetches and decodes them and directs the units that do the arithmetic.[^cpu]',
      material: 'Silicon, copper, solder and layers of glass-reinforced resin.',
      process:
        'The chip is made first, then mounted face down on the wiring board and covered with a lid.[^flip]',
      rationale:
        'The chip alone is too small and too fragile to handle. The package spreads its thousands of connections out to a size a socket can meet.[^flip]',
      failure:
        'Too much heat makes it slow itself down. If that is not enough, it shuts off to save itself.[^cooling]',
      relations: [
        { to: 'socket', how: 'plugs into it' },
        { to: 'regulators', how: 'is fed by them' },
      ],
    },
    {
      id: 'heat-spreader',
      name: 'Heat spreader',
      parent: 'processor',
      finish: 'nickel-plate',
      explode: [0, 1.45, 0],
      stage: [0.4, 0.8],
      anchor: [0.8, 0.45, 0.2],
      summary: 'The metal lid, and the only part of a processor most people ever see.',
      purpose:
        'It takes heat from a chip the size of a fingernail and spreads it over a wider area for the cooler to collect.[^spreader]',
      material: 'Copper with a thin coat of nickel, which keeps the surface from tarnishing.',
      process: 'Pressed to shape, plated, then glued round its rim to the wiring board.',
      rationale: 'Bare silicon chips easily. The lid lets a cooler press down hard without touching it.',
      failure: 'If the bond underneath cracks or dries, the chip runs hot however good the cooler is.',
      relations: [
        { to: 'inner-solder', how: 'takes heat through it' },
        { to: 'paste', how: 'passes heat through it' },
      ],
    },
    {
      id: 'inner-solder',
      name: 'Solder layer',
      parent: 'processor',
      finish: 'nickel',
      explode: [0, 1.1, 0],
      stage: [0.45, 0.85],
      anchor: [0.4, 0.36, 0.25],
      enclosed: true,
      summary: 'A film of metal that joins the chip to the lid.',
      purpose:
        'It passes heat from the back of the chip into the lid. Some processors use paste here instead.[^paste]',
      material: 'A soft metal alloy. Metals carry heat much better than paste does.[^paste]',
      process: 'A thin sheet is laid on the chip and melted as the lid goes on.',
      rationale:
        'This joint is the narrowest part of the path. All the heat passes through an area no bigger than the chip, so it pays to use metal.',
      failure:
        'Silicon and copper grow by different amounts when they warm. Years of heating and cooling can crack the joint.',
      relations: [
        { to: 'die', how: 'covers its back' },
        { to: 'heat-spreader', how: 'is bonded to it' },
      ],
    },
    {
      id: 'die',
      name: 'Silicon die',
      parent: 'processor',
      finish: 'silicon',
      explode: [0, 0.75, 0],
      stage: [0.5, 0.9],
      anchor: [0.45, 0.31, 0.1],
      enclosed: true,
      summary: 'The chip itself, lying face down with its circuits underneath.',
      purpose:
        'Everything the processor does happens in a layer on its lower face. The pale tiles mark where cores and shared memory might sit.[^cpu]',
      material:
        'A slice of a single silicon crystal, at least 99.9999999 percent pure before other elements are added.[^wafer]',
      process:
        'A crystal is pulled slowly from molten silicon and sliced into wafers.[^wafer] Light shone through a mask then prints each layer of the circuit in a light-sensitive film.[^litho]',
      rationale:
        'A chip can hold many billions of transistors in the area of a fingernail.[^ic] Much of that area goes to cache, memory kept close by because fetching from further away is slow.[^cpu]',
      failure:
        'Nearly all the electrical power it uses ends up as heat, and too much heat makes it throttle or stop.[^cooling]',
      relations: [
        { to: 'bumps', how: 'connects through them' },
        { to: 'inner-solder', how: 'loses heat through it' },
      ],
    },
    {
      id: 'bumps',
      name: 'Solder bumps',
      parent: 'processor',
      finish: 'nickel',
      explode: [0, 0.38, 0],
      stage: [0.55, 0.95],
      anchor: [0.4, 0.243, 0.25],
      enclosed: true,
      summary: 'Hundreds of tiny balls that wire the chip and hold it in place.',
      purpose:
        'Each one is a connection. They carry power and signals between the chip and the board below it.[^flip]',
      material: 'Solder, surrounded by a hard resin called underfill, which is left out here.[^flip]',
      process:
        'Bumps are formed on the finished wafer. The chip is cut out, flipped over, lined up and heated until the solder melts and joins.[^flip]',
      rationale:
        'Connections straight down are far shorter than wires looped from the edge. Short paths carry faster signals.[^flip]',
      failure:
        'The chip and the board expand by different amounts, which strains the bumps. The underfill spreads that strain so they do not crack.[^flip]',
      relations: [
        { to: 'die', how: 'join its circuit face' },
        { to: 'substrate', how: 'are soldered to it' },
      ],
    },
    {
      id: 'substrate',
      name: 'Package substrate',
      parent: 'processor',
      finish: 'substrate',
      explode: [0, 0, 0],
      stage: [0.6, 1],
      anchor: [0.9, 0.17, 0.7],
      summary: 'A small circuit board that fans the connections out.',
      purpose:
        'It takes the tightly packed bumps on top and leads them to the wider grid of gold pads underneath.[^lga]',
      material: 'Layers of copper tracks in glass and resin, with gold-coated pads.',
      process:
        'Built up like other circuit boards: copper is bonded to an insulating sheet and the unwanted metal is etched away, layer after layer.[^pcb]',
      rationale:
        'In a land grid array the processor has flat pads and the socket has the pins.[^lga] There is nothing on the processor to bend.',
      failure: 'Dirt or grease on a pad can break the contact. It should be held by its edges.',
      relations: [
        { to: 'bumps', how: 'is soldered to them' },
        { to: 'socket', how: 'rests its pads on the pins' },
      ],
    },
    {
      id: 'socket',
      name: 'Socket',
      finish: 'plastic-ivory',
      explode: [0, 0.75, 0],
      stage: [0.4, 0.95],
      anchor: [1.1, 0.2, 0.5],
      summary: 'A bed of springy gold pins that the processor lies on.',
      purpose:
        'It connects the processor to the board without solder, so the processor can be swapped.[^socket]',
      material: 'A plastic body with sprung metal pins, plated with gold.',
      process:
        'The body is moulded and the pins are pressed into it. The socket is then soldered to the board.',
      rationale:
        'The processor is laid in, not pushed. The pins bend slightly under the load plate, which avoids the risk of bending legs as the processor goes in.[^socket]',
      failure: 'The pins are fragile. One that is bent by a dropped tool may cost the whole motherboard.',
      relations: [
        { to: 'substrate', how: 'touches its pads' },
        { to: 'motherboard', how: 'is soldered to it' },
        { to: 'load-plate', how: 'is closed by it' },
      ],
    },
    {
      id: 'regulators',
      name: 'Voltage regulators',
      finish: 'ferrite',
      explode: [0, 0.55, 0],
      stage: [0.35, 0.9],
      anchor: [2, 0.3, -1.1],
      summary: 'Rows of switches, coils and capacitors that turn 12 volts into something a chip can use.',
      purpose: 'They step the supply down to the low voltage the processor needs.[^vrm]',
      material:
        'Transistors in black packages, coils in grey blocks and capacitors in aluminium cans.[^buck]',
      process: 'Placed by machine and soldered to the surface of the board.',
      rationale:
        'They work by switching the supply on and off very fast, often hundreds of thousands of times a second. A coil and a capacitor smooth the pulses. This wastes far less than burning off the extra voltage as heat.[^buck]',
      failure:
        'Electrolytic capacitors slowly dry out, and they do it faster when hot.[^board] An ageing one lets the voltage wobble.',
      relations: [
        { to: 'processor', how: 'feeds it power' },
        { to: 'motherboard', how: 'is soldered to it' },
      ],
    },
    {
      id: 'motherboard',
      name: 'Motherboard',
      finish: 'plastic-ink',
      explode: [0, 0, 0],
      stage: [0.5, 1],
      anchor: [-1.8, 0, 2.4],
      summary: 'The board that carries every wire between the processor and the rest.',
      purpose:
        'It holds the parts in place and joins them electrically. Only the corner around the processor is shown.[^board]',
      material: 'Sheets of glass cloth and resin with copper tracks between and on top of them.[^pcb]',
      process:
        'Copper sheet is bonded to an insulating board, then etched so that only the tracks are left. Several such layers are pressed together.[^pcb]',
      rationale:
        'Printed tracks replaced the hand-laid copper wiring of older machines.[^board] Many layers let thousands of tracks cross without touching.',
      failure:
        'Bending can crack a track or a joint. A heavy cooler pulls on it, which is why there is a plate behind.',
      relations: [
        { to: 'socket', how: 'carries it' },
        { to: 'regulators', how: 'carries them' },
        { to: 'backplate', how: 'is stiffened by it' },
      ],
    },
    {
      id: 'backplate',
      name: 'Backplate',
      finish: 'steel',
      explode: [0, -0.9, 0],
      stage: [0.5, 1],
      anchor: [1.3, -0.15, 0.3],
      summary: 'A stiff plate behind the board that takes the pull of the screws.',
      purpose:
        'It gives the mounting screws something solid to hold. The board is squeezed between it and the cooler.[^socket]',
      material: 'Steel, with threaded posts and an insulating film where it faces the board.',
      process: 'Stamped from sheet. The posts are pressed in.',
      rationale:
        'The force goes round the board, from bar to screw to plate, so the board itself does not bow.',
      failure: 'Left out or fitted loosely, it lets the board flex under the weight of the cooler.',
      relations: [
        { to: 'mount', how: 'anchors its screws' },
        { to: 'motherboard', how: 'supports it from behind' },
      ],
    },
  ],
  sources: {
    cpu: wiki('Central processing unit', 'Central_processing_unit'),
    ic: wiki('Integrated circuit', 'Integrated_circuit'),
    wafer: wiki('Wafer (electronics)', 'Wafer_(electronics)'),
    litho: wiki('Photolithography', 'Photolithography'),
    flip: wiki('Flip chip', 'Flip_chip'),
    lga: wiki('Land grid array', 'Land_grid_array'),
    socket: wiki('CPU socket', 'CPU_socket'),
    board: wiki('Motherboard', 'Motherboard'),
    pcb: wiki('Printed circuit board', 'Printed_circuit_board'),
    vrm: wiki('Voltage regulator module', 'Voltage_regulator_module'),
    buck: wiki('Buck converter', 'Buck_converter'),
    spreader: wiki('Heat spreader', 'Heat_spreader'),
    paste: wiki('Thermal paste', 'Thermal_paste'),
    sink: wiki('Heat sink', 'Heat_sink'),
    pipe: wiki('Heat pipe', 'Heat_pipe'),
    fan: wiki('Computer fan', 'Computer_fan'),
    bldc: wiki('Brushless DC electric motor', 'Brushless_DC_electric_motor'),
    moulding: wiki('Injection moulding', 'Injection_moulding'),
    cooling: wiki('Computer cooling', 'Computer_cooling'),
  },
} satisfies ExhibitInput;

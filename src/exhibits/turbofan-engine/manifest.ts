import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});
const nasa = (title: string, url: string) => ({
  title,
  publisher: 'NASA',
  url,
  licence: 'US Government work, public domain',
});

export default {
  slug: 'turbofan-engine',
  order: 4,
  title: 'Turbofan engine',
  category: 'Aerospace',
  summary: 'Two engines on one axis: a small, fierce furnace whose main job is to turn a very large fan.',
  fidelity:
    'A generic two-spool, high-bypass engine of the kind hung under airliner wings, not a copy of any product. It has fewer blades and stages than a real one, thicker walls, and no pipes, bearings, gearbox or accessories. The coloured arrows show where air goes, not how fast.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: -35, elevation: 18, portrait: 'upright', ground: -1.95 },
  cutaway: { normal: [0, 0, 1], from: 1.95, to: 0, initial: 0 },
  motion: {
    title: 'Run',
    control: 'Speed',
    text: 'The engine opens along its axis. Blue air enters: most slips round the outside, the rest goes through the core and leaves hot. Watch the two shafts. The inner one, with the fan, turns slowly. The outer one turns much faster.',
  },
  overview: {
    what: 'A jet engine with a large fan on the front. Some of the air it swallows goes through a core, where fuel is burned. The rest goes round the core and never meets the flame.[^nasa-turbofan] The ratio between the two flows is called the bypass ratio.[^nasa-turbofan]',
    why: 'Pushing a lot of air gently wastes less energy than pushing a little air violently. The fan adds a great deal of thrust while the core burns almost the same fuel, which is why airliners use turbofans.[^nasa-turbofan] The slower jet is also quieter.[^turbofan]',
    how: 'The compressor squeezes the core air, the combustor heats it, and the hot gas expands through turbines. The first turbine drives the compressor. The second drives the fan, through a shaft that runs inside the first one.[^nasa-turbofan]',
    making:
      'It is an assembly of very different crafts. Fan blades are hollow titanium or carbon-fibre composite.[^turbofan] Most turbine blades are cast by the lost-wax method, in some engines as a single crystal of metal.[^turbine-blade]',
    materials:
      'The material changes with the temperature from front to back. Light titanium or composite does the cool work of the fan.[^turbofan] Nickel superalloys, cooled from inside and coated with ceramic, stand in the gas behind the flame.[^turbine-blade]',
    science:
      'Thrust is a matter of momentum: mass flow times the change in speed. The kinetic energy left behind in the air grows with the square of that change. So for the same thrust, a bigger and slower stream costs less power. A turbofan is that sentence made out of metal.[^bga]',
    history:
      'The Daimler-Benz DB 670 was the first turbofan to run, on 27 May 1943, and was abandoned with its problems unsolved.[^turbofan] The Rolls-Royce Conway was the first bypass engine in production, sending about 30 per cent of its air round the core.[^conway] Later engines moved the balance far towards the bypass.[^turbofan]',
    details:
      'The turbine blades sit in gas hot enough to melt them. They survive because cooler air is fed through the inside of each blade while a thin ceramic coat insulates the outside. In one analysis the coat was near 1100 °C and the metal beneath it near 930 °C.[^coatings]',
  },
  components: [
    {
      id: 'inlet',
      name: 'Inlet lip',
      finish: 'aluminium',
      explode: [-4.6, 0, 0],
      stage: [0.3, 0.9],
      anchor: [-3.2, 1.45, 0],
      summary: 'The smooth, rounded mouth of the engine. It delivers calm air to the fan.',
      purpose:
        'Air reaches the engine at the speed of the aircraft and from awkward angles. The inlet turns it straight and spreads it evenly before it meets the blades.[^inlet]',
      material: 'Drawn here as bare aluminium, the bright ring seen at the front of many airliner engines.',
      process:
        'A ring of sheet metal is formed to a smooth aerofoil curve, then joined to the duct behind it.',
      rationale:
        'The lip is thick and round so that air can turn the corner without breaking away, even at take-off when the engine sucks air in from the sides.[^inlet]',
      failure:
        'Ice is the enemy. If it builds up on the lip it spoils the flow, and pieces that break off are swallowed by the fan. Dents spoil the flow too.',
      relations: [
        { to: 'cowl', how: 'forms the front edge of it' },
        { to: 'fan', how: 'feeds it even, straightened air' },
      ],
    },
    {
      id: 'cowl',
      name: 'Fan cowl',
      count: 2,
      finish: 'paint-white',
      explode: [-1.5, 0, 0],
      stage: [0, 0.45],
      anchor: [-1.2, 1.72, 0],
      summary: 'The streamlined outer skin. Its two halves open like doors.',
      purpose:
        'It is part of the nacelle, the streamlined container that holds an engine outside the airframe.[^nacelle] Outside it gives the wind a smooth surface. Inside it forms the wall of the bypass duct.',
      material:
        'Light panels, shown painted. Modern nacelles carry acoustic liners on their inner walls to absorb noise.[^turbofan]',
      process:
        'Panels are made separately, given their acoustic lining, then hinged around the finished engine.',
      rationale:
        'Making it in two opening halves means mechanics can reach the engine without taking it off the wing.',
      failure: 'A latch left undone can let a door tear away in flight. Worn liners make the engine louder.',
      relations: [
        { to: 'inlet', how: 'continues the line of it backwards' },
        { to: 'fan-case', how: 'covers it' },
        { to: 'core-cowl', how: 'forms the bypass duct together with it' },
      ],
    },
    {
      id: 'fan-case',
      name: 'Fan case',
      finish: 'composite',
      explode: [-2.5, 0, 0],
      stage: [0.3, 1],
      anchor: [-2, 1.42, 0],
      summary: 'The strong ring around the fan. It has to catch a blade that comes loose.',
      purpose:
        'It holds the fan duct to its true shape so that the gap at the blade tips stays small. It also has to contain a broken blade, so that it cannot strike the aircraft.[^faa-containment]',
      material: 'Metal, or fibre and resin, drawn here as dark composite.',
      process:
        'Metal cases are forged as a ring and machined. Composite ones are laid or wound over a drum and cured.',
      rationale:
        'A small tip gap stops air leaking back round the ends of the blades. Containment decides how thick the ring must be, and only at the fan.',
      failure:
        'Tip rubs wear a groove into the soft lining and open the gap. Catching a blade does its job once, after which the case is scrap.',
      relations: [
        { to: 'fan', how: 'surrounds its tips with a small gap' },
        { to: 'guide-vanes', how: 'carries their outer ends' },
      ],
    },
    {
      id: 'guide-vanes',
      name: 'Outlet guide vanes',
      finish: 'aluminium',
      explode: [-1.6, 0, 0],
      stage: [0.3, 1],
      anchor: [-1.35, 1.1, 0],
      summary: 'Still blades behind the fan. They take the swirl out of the bypass air.',
      purpose:
        'Fan air leaves the blades spinning. Stationary vanes slow the swirl and turn that motion into pressure.[^axial]',
      material: 'Light alloy, drawn here as aluminium. The air is still cool at this point.',
      process: 'Each vane is formed as an aerofoil, then fixed between an inner and an outer ring.',
      rationale:
        'They stand well back from the fan on purpose. Leaving space between a blade and the vane behind it reduces the noise its wake makes.[^turbofan]',
      failure: 'Fatigue from the beat of the fan wakes, and nicks from debris that the fan throws outward.',
      relations: [
        { to: 'fan', how: 'straightens the air that leaves it' },
        { to: 'fan-case', how: 'ties it to the core' },
      ],
    },
    {
      id: 'lp-spool',
      name: 'Low-pressure spool',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0.3, 1],
      anchor: [-1.6, 0.5, 0],
      uncut: true,
      summary: 'The slow shaft and everything on it: fan, booster and the last turbine.',
      purpose:
        'It carries power from the low-pressure turbine at the back to the fan at the front, through the middle of the other shaft.[^nasa-turbofan]',
      material: 'Titanium or composite at the cool end, steel in the middle, nickel alloy at the hot end.',
      process: 'Discs, blades and shaft are made separately, joined, and then balanced as one rotor.',
      rationale:
        'The fan is wide, so it must turn slowly or its tips go too fast. A small compressor wants the opposite. Two separate shafts let each run at the speed that suits it.[^turbofan]',
      failure: 'Imbalance is felt first, as vibration. A broken shaft would let the turbine run away.',
      relations: [{ to: 'hp-spool', how: 'runs through the hollow middle of it, with no mechanical link' }],
    },
    {
      id: 'fan',
      name: 'Fan',
      parent: 'lp-spool',
      finish: 'titanium',
      explode: [-3.6, 0, 0],
      stage: [0.3, 1],
      anchor: [-2.05, 1.1, 0],
      uncut: true,
      summary: 'The great wheel at the front. In a high-bypass engine it makes most of the thrust.',
      purpose:
        'It pushes back all the air that enters. The outer part goes down the bypass duct and makes most of the thrust. The inner part feeds the core.[^bga]',
      material:
        'Titanium, often hollow, or carbon-fibre composite. Rolls-Royce introduced wide hollow titanium blades in the 1980s, and General Electric composite ones on the GE90 in 1995.[^turbofan]',
      process:
        'Hollow blades are joined from titanium sheets. Composite ones are built up from layers or woven fibre, then moulded.[^turbofan]',
      rationale:
        'Each blade twists from root to tip, because the tip travels much faster than the root and must meet the air at a flatter angle. Wide blades resist damage from swallowed objects better.[^turbofan]',
      failure:
        'Birds and stones. At take-off the tips can pass the speed of sound, and small differences between their shock waves make the rasp known as buzz-saw noise.[^turbofan]',
      relations: [
        { to: 'lp-shaft', how: 'is turned by it' },
        { to: 'fan-case', how: 'runs inside it' },
        { to: 'booster', how: 'feeds its inner air to it' },
      ],
    },
    {
      id: 'spinner',
      name: 'Spinner',
      parent: 'lp-spool',
      finish: 'paint-white',
      explode: [-4, 0, 0],
      stage: [0.3, 1],
      anchor: [-2.6, 0.25, 0],
      uncut: true,
      summary: 'The nose cone. It turns with the fan and parts the air for the blades.',
      purpose:
        'It covers the hub, where blades would do little good, and leads the air smoothly outward to them.[^turbofan]',
      material: 'A light shell, shown here painted white.',
      process: 'Moulded or spun as one thin cone and bolted to the fan hub.',
      rationale:
        'It turns with the fan, so whatever lands on it is thrown outward. That sends it towards the bypass duct and away from the core.',
      failure: 'Erosion by rain and grit, and ice that sheds unevenly and shakes the fan.',
      relations: [{ to: 'fan', how: 'is bolted to the hub of it' }],
    },
    {
      id: 'booster',
      name: 'Booster',
      parent: 'lp-spool',
      finish: 'titanium',
      explode: [-0.7, 0, 0],
      stage: [0.3, 1],
      anchor: [-1.1, 0.6, 0],
      uncut: true,
      summary: 'Extra compressor stages that ride behind the fan and warm up the core air.',
      purpose:
        'These stages see only core air. They raise its pressure before it enters the high-pressure compressor, which raises the pressure ratio of the whole engine.[^turbofan]',
      material: 'Drawn here as titanium. The air is still cool enough for light alloys.',
      process: 'Rows of blades are set into the rim of a drum bolted behind the fan.',
      rationale:
        'It must turn at the slow speed of the fan, so each stage does little work. Adding stages here is still simpler than adding a third shaft, which is what Rolls-Royce chose to do.[^turbofan]',
      failure:
        'Stall: if the air slows too much against the blades, the flow breaks down and can reverse.[^axial]',
      relations: [
        { to: 'fan', how: 'turns with it, and receives its inner air' },
        { to: 'hp-compressor', how: 'hands it air that is already squeezed' },
      ],
    },
    {
      id: 'lp-shaft',
      name: 'Low-pressure shaft',
      parent: 'lp-spool',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0.3, 1],
      anchor: [0.3, 0.12, 0],
      uncut: true,
      summary: 'A long, thin shaft from the rearmost turbine to the fan.',
      purpose:
        'It carries the whole power of the fan from one end of the engine to the other.[^nasa-turbofan]',
      material: 'High-strength steel: the shaft must be slim, yet carry a very large torque.',
      process: 'Forged, bored, and machined to a close tolerance so that it runs true.',
      rationale:
        'It must fit inside the high-pressure shaft, and that space is tight. Everything about the core is shaped by this one shaft passing through it.',
      failure: 'Fatigue, or rubbing against the outer shaft if a bearing fails.',
      relations: [
        { to: 'lp-turbine', how: 'is driven by it' },
        { to: 'fan', how: 'drives it' },
        { to: 'hp-shaft', how: 'passes through it' },
      ],
    },
    {
      id: 'lp-turbine',
      name: 'Low-pressure turbine',
      parent: 'lp-spool',
      finish: 'nickel',
      explode: [3.8, 0, 0],
      stage: [0.3, 1],
      anchor: [2.2, 0.75, 0],
      uncut: true,
      summary: 'The last set of wheels. It takes what energy is left in the gas and gives it to the fan.',
      purpose:
        'It extracts energy from gas that has already passed the first turbine, and drives the fan with it.[^nasa-turbofan]',
      material: 'Nickel superalloy, drawn here as uncooled blades.[^turbine-blade]',
      process: 'Blades are usually investment cast, then slotted into forged discs.[^turbine-blade]',
      rationale:
        'It turns slowly, like the fan, so one wheel cannot do much work. Several larger wheels share the job, and each is wider than the last because the gas keeps expanding.',
      failure: 'Vibration fatigue and creep, the slow stretching of hot metal under load.[^turbine-blade]',
      relations: [
        { to: 'lp-shaft', how: 'turns it' },
        { to: 'hp-turbine', how: 'uses the gas that leaves it' },
        { to: 'lpt-case', how: 'spins inside it' },
      ],
    },
    {
      id: 'hp-spool',
      name: 'High-pressure spool',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0.3, 1],
      anchor: [0, 0.4, 0],
      uncut: true,
      summary: 'The fast shaft: a compressor at one end, the turbine that drives it at the other.',
      purpose:
        'It keeps the core running. Its turbine takes just enough from the hot gas to keep its compressor supplied.[^nasa-turbofan]',
      material: 'Titanium and steel in front, nickel alloy behind, changing as the air gets hotter.',
      process: 'Bladed discs are bolted or welded into a drum, joined to the shaft, and balanced.',
      rationale:
        'It is a complete gas turbine on its own. Everything added around it, fan included, lives on what it does not use.',
      failure:
        'The most heavily loaded turning part of the engine: hot, fast, and full of blades that must all survive.',
      relations: [{ to: 'lp-spool', how: 'spins around it at a higher speed' }],
    },
    {
      id: 'hp-compressor',
      name: 'High-pressure compressor',
      parent: 'hp-spool',
      finish: 'titanium',
      explode: [-0.2, 0, 0],
      stage: [0.3, 1],
      anchor: [-0.3, 0.6, 0],
      uncut: true,
      summary: 'Row after row of small blades that pack the air tighter and tighter.',
      purpose:
        'Each row speeds the air up, and the still row after it turns that speed into pressure. One rotating row and one still row make a stage.[^axial]',
      material:
        'Light titanium in front. Compressing air heats it, so the last rows need steel or nickel alloy.',
      process: 'Blades are forged and machined, then fixed into the rim of a drum.',
      rationale:
        'A stage typically raises the pressure by only 15 to 60 per cent, so many are needed.[^axial] The passage narrows from front to back because the same air takes up less and less room.[^axial]',
      failure:
        'Stall and surge, when the flow breaks down and high pressure escapes forwards.[^axial] Adjustable vanes and bleed valves help prevent it.[^axial]',
      relations: [
        { to: 'compressor-case', how: 'works against the still vanes inside it' },
        { to: 'combustor', how: 'supplies its air' },
        { to: 'hp-turbine', how: 'is driven by it' },
      ],
    },
    {
      id: 'hp-shaft',
      name: 'High-pressure shaft',
      parent: 'hp-spool',
      finish: 'steel',
      explode: [0, 0, 0],
      stage: [0.3, 1],
      anchor: [0.9, 0.25, 0],
      uncut: true,
      summary: 'A short, wide tube that links the first turbine to the compressor.',
      purpose:
        'It passes the power of the first turbine forward to the compressor, past the inside of the flame.[^nasa-turbofan]',
      material: 'High-strength steel or nickel alloy, able to stay strong close to the combustor.',
      process: 'Forged as a tube and machined inside and out.',
      rationale:
        'It is hollow so that the fan shaft can pass through. A wide tube is also far stiffer than a solid rod of the same weight.',
      failure: 'Loss of cooling or lubrication nearby lets it grow and rub.',
      relations: [
        { to: 'hp-turbine', how: 'is turned by it' },
        { to: 'lp-shaft', how: 'surrounds it without touching' },
      ],
    },
    {
      id: 'hp-turbine',
      name: 'High-pressure turbine',
      parent: 'hp-spool',
      finish: 'nickel',
      explode: [2.3, 0, 0],
      stage: [0.3, 1],
      anchor: [1.35, 0.72, 0],
      uncut: true,
      summary: 'The first wheel behind the flame, and the hardest-working metal in the engine.',
      purpose: 'It takes energy out of the hottest gas and drives the compressor with it.[^turbine-blade]',
      material:
        'Nickel superalloy with a ceramic thermal barrier coating, cooled by air passed through the inside.[^turbine-blade]',
      process:
        'Most blades are cast by the lost-wax method.[^turbine-blade] In the most demanding engines each blade is grown as one crystal, aligned along its length.[^turbine-blade]',
      rationale:
        'Hot metal under load creeps, and much of that happens where crystals meet. A blade that is one crystal has no such boundaries.[^nasa-crystal]',
      failure:
        'Creep, fatigue and loss of coating. If the ceramic flakes away, the bare metal can overheat and melt.[^coatings]',
      relations: [
        { to: 'hp-nozzle', how: 'is struck by the gas it aims' },
        { to: 'hp-shaft', how: 'drives the compressor through it' },
      ],
    },
    {
      id: 'compressor-case',
      name: 'Compressor case and vanes',
      count: 2,
      finish: 'steel',
      explode: [-0.2, 0, 0],
      stage: [0.3, 1],
      anchor: [-0.3, 0.85, 0],
      summary: 'A tapering tube, split along its length, with a row of still vanes for every row of blades.',
      purpose:
        'The vanes, or stators, are fixed to this tube. They slow the swirling air, turn its motion into pressure, and aim it at the next row of blades.[^axial]',
      material: 'Drawn here as steel. The case must hold pressure and keep its shape as it warms.',
      process:
        'Forged or cast rings are machined, then split so that they can close around a finished rotor.',
      rationale:
        'Blades and vanes interlock, so the rotor cannot slide in from one end. Splitting the case lengthwise solves that.',
      failure:
        'If the case grows faster than the rotor, the tip gaps open and the compressor moves closer to stall.',
      relations: [
        { to: 'hp-compressor', how: 'closes around it, vane between blade' },
        { to: 'combustor-case', how: 'is bolted to the front of it' },
      ],
    },
    {
      id: 'combustor-case',
      name: 'Combustor case',
      finish: 'nickel',
      explode: [1.65, 0, 0],
      stage: [0.3, 1],
      anchor: [0.8, 1, 0],
      summary: 'The pressure vessel around the fire.',
      purpose:
        'It holds the pressure of the compressed air. The flame itself is kept away from it by a second, inner wall.[^combustor]',
      material:
        'High-temperature alloy, though cooler air behind the liner keeps it well below the flame temperature.',
      process: 'Welded or forged rings, machined, with openings for each fuel nozzle.',
      rationale:
        'Two jobs, two walls. This one is strong and cool. The liner inside it is hot but carries little pressure.[^combustor]',
      failure:
        'It generally needs little maintenance.[^combustor] A burned-through liner can let flame reach it.',
      relations: [
        { to: 'combustor', how: 'surrounds it with a jacket of air' },
        { to: 'fuel-nozzles', how: 'is pierced by them' },
      ],
    },
    {
      id: 'combustor',
      name: 'Combustor liner',
      finish: 'nickel',
      explode: [0.75, 0, 0],
      stage: [0.3, 1],
      anchor: [0.8, 0.7, 0],
      summary: 'A ring-shaped fireplace, full of holes, that burns without stopping.',
      purpose:
        'It contains the flame and lets air in at the right places: some to burn, some to finish the burning, and some to cool the gas before it reaches the turbine.[^combustor]',
      material:
        'Superalloy sheet, sometimes with a thermal barrier coating. It would not survive without a film of cooling air.[^combustor]',
      process: 'Rings are formed and welded, and the many small holes are drilled.',
      rationale:
        'This is the annular type, one continuous ring rather than separate cans.[^combustor] The swirl at its front end mixes fuel with air and holds the flame in place.[^combustor]',
      failure: 'Cracks and burned patches, usually where a cooling hole is blocked or the spray is uneven.',
      relations: [
        { to: 'fuel-nozzles', how: 'takes fuel from them at its front' },
        { to: 'hp-nozzle', how: 'delivers hot gas to it' },
      ],
    },
    {
      id: 'fuel-nozzles',
      name: 'Fuel nozzles',
      finish: 'steel',
      explode: [0.2, 0, 0],
      stage: [0.3, 1],
      anchor: [0.4, 1.05, 0],
      summary: 'Small injectors around the ring that turn liquid fuel into fine mist.',
      purpose: 'Fuel burns only as vapour mixed with air. Fine droplets vaporise quickly.[^combustor]',
      material: 'Heat-resistant steel or nickel alloy, cooled by the fuel that runs through them.',
      process: 'Precise small parts, machined and joined.',
      rationale:
        'Some designs spray at high pressure. Others let a fast stream of air tear the fuel sheet apart, which led to the first combustors without smoke.[^combustor]',
      failure: 'Carbon deposits block or tilt the spray, and the flame then heats one patch of the liner.',
      relations: [
        { to: 'combustor', how: 'spray into the front of it' },
        { to: 'combustor-case', how: 'pass through it' },
      ],
    },
    {
      id: 'hp-nozzle',
      name: 'Turbine nozzle guide vanes',
      finish: 'nickel',
      explode: [1.95, 0, 0],
      stage: [0.3, 1],
      anchor: [1.15, 0.72, 0],
      summary: 'A still ring of vanes that aims the hot gas at the first turbine wheel.',
      purpose:
        'It speeds the gas up and turns it, so that it strikes the turbine blades from the side and pushes them round.[^nasa-parts]',
      material:
        'Nickel superalloy, cooled. Some newer engines use ceramic matrix composites, which stand more heat at a third of the weight.[^turbofan]',
      process: 'Cast hollow, in segments, with small holes added to let cooling air out.',
      rationale:
        'It does not spin, so it carries no centrifugal load. That is why it can stand in the very hottest gas.',
      failure: 'Oxidation, burning and cracks from being heated and cooled on every flight.',
      relations: [
        { to: 'combustor', how: 'receives its gas' },
        { to: 'hp-turbine', how: 'aims the gas at it' },
      ],
    },
    {
      id: 'lpt-case',
      name: 'Turbine case and vanes',
      finish: 'nickel',
      explode: [2.8, 0, 0],
      stage: [0.3, 1],
      anchor: [2, 1, 0],
      summary: 'A widening tube with still vanes between the wheels of the last turbine.',
      purpose: 'Each ring of vanes turns the gas back on course, ready to push the next wheel.[^nasa-parts]',
      material: 'Nickel alloy, because the gas is still very hot.',
      process: 'A machined ring, with cast vane segments hooked inside it.',
      rationale: 'It opens out towards the rear because the gas needs more room as its pressure falls.',
      failure: 'Distortion from uneven heating, which opens the tip gaps and wastes energy.',
      relations: [
        { to: 'lp-turbine', how: 'encloses it, vane between wheel' },
        { to: 'nozzle', how: 'leads the gas on to it' },
      ],
    },
    {
      id: 'core-cowl',
      name: 'Core cowl',
      count: 2,
      finish: 'aluminium',
      explode: [1.5, 0, 0],
      stage: [0.1, 0.6],
      anchor: [1, 1.2, 0],
      summary: 'The inner skin. Cool bypass air flows over it, and the furnace is underneath.',
      purpose:
        'It is the inner wall of the bypass duct and gives the cool stream a smooth path to the rear.[^turbofan]',
      material: 'Light heat-resistant panels, drawn here as aluminium.',
      process: 'Formed panels, hinged in two halves like the fan cowl.',
      rationale:
        'The duct narrows towards its exit, so the bypass air gains speed there. That nozzle is formed by this skin and the fan cowl.[^nozzle]',
      failure: 'Heat damage where hot air leaks from the core below it.',
      relations: [
        { to: 'cowl', how: 'forms the bypass duct with it' },
        { to: 'compressor-case', how: 'covers it' },
      ],
    },
    {
      id: 'nozzle',
      name: 'Core nozzle',
      finish: 'nickel',
      explode: [4.2, 0, 0],
      stage: [0.3, 1],
      anchor: [3, 0.82, 0],
      summary: 'The narrowing pipe at the end, where pressure becomes speed.',
      purpose: 'It turns the energy left in the gas into a fast jet, and so into thrust.[^nozzle]',
      material: 'Nickel or titanium alloy sheet, able to live in the exhaust.',
      process: 'Formed from sheet and welded to its flange.',
      rationale:
        'It only narrows. A converging nozzle cannot push the jet past the speed of sound, and an airliner engine has no need to.[^nozzle]',
      failure: 'Cracks from heat and noise, both of which shake thin sheet.',
      relations: [
        { to: 'tail-cone', how: 'forms a ring-shaped passage with it' },
        { to: 'lpt-case', how: 'is attached to the rear of it' },
      ],
    },
    {
      id: 'tail-cone',
      name: 'Exhaust cone',
      finish: 'nickel',
      explode: [5.4, 0, 0],
      stage: [0.3, 1],
      anchor: [3.1, 0.3, 0],
      summary: 'The pointed plug at the back. It closes the hole behind the last wheel.',
      purpose:
        'Turbine blades leave a hollow at their centre. The cone fills it gradually, so the gas closes in without swirling.[^nozzle]',
      material: 'Thin nickel alloy sheet.',
      process: 'Formed and welded as a hollow cone.',
      rationale:
        'With the nozzle around it, it sets the area through which the gas must leave. That area controls how the engine behaves.[^nozzle]',
      failure: 'Cracked welds, from heat and vibration.',
      relations: [
        { to: 'nozzle', how: 'sits in the middle of it' },
        { to: 'lp-turbine', how: 'smooths the gas that leaves its hub' },
      ],
    },
  ],
  sources: {
    'nasa-turbofan': nasa('Turbofan Engine', 'https://www.grc.nasa.gov/www/k-12/BGP/aturbf.html'),
    bga: nasa(
      'Turbofan Engine, Beginners Guide to Aeronautics',
      'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/turbofan-engine/',
    ),
    'nasa-parts': nasa('Engines', 'https://www.grc.nasa.gov/www/k-12/UEET/StudentSite/engines.html'),
    inlet: nasa('Inlets', 'https://www.grc.nasa.gov/www/k-12/BGP/inlet.html'),
    'nasa-crystal': nasa(
      'Single crystal nickel superalloys for turbine blades',
      'https://ntrs.nasa.gov/api/citations/20110016124/downloads/20110016124.pdf',
    ),
    'faa-containment': {
      title: '14 CFR 33.94, Blade containment and rotor unbalance tests',
      publisher: 'US Code of Federal Regulations, via Cornell Law School',
      url: 'https://www.law.cornell.edu/cfr/text/14/33.94',
      licence: 'US Government work, public domain',
    },
    coatings: {
      title: 'Coatings for turbine blades',
      publisher: 'University of Cambridge',
      url: 'https://www.phase-trans.msm.cam.ac.uk/2003/Superalloys/coatings/index.html',
      licence: 'Cited for facts only',
    },
    conway: {
      title: 'Rolls-Royce Conway RCo.12 Mark 509 turbofan engine',
      publisher: 'Smithsonian National Air and Space Museum',
      url: 'https://airandspace.si.edu/collection-objects/rolls-royce-conway-rco12-mark-509-turbofan-engine/nasm_A19870225000',
      licence: 'Cited for facts only',
    },
    turbofan: wiki('Turbofan', 'Turbofan'),
    axial: wiki('Axial compressor', 'Axial_compressor'),
    combustor: wiki('Combustor', 'Combustor'),
    'turbine-blade': wiki('Turbine blade', 'Turbine_blade'),
    nozzle: wiki('Propelling nozzle', 'Propelling_nozzle'),
    nacelle: wiki('Nacelle', 'Nacelle'),
  },
} satisfies ExhibitInput;

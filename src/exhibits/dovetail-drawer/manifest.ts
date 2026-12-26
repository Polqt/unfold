import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'dovetail-drawer',
  order: 9,
  title: 'Dovetail drawer',
  category: 'Carpentry and Tools',
  summary:
    'Every pull tries to tear the front off a drawer. Wedges cut in the wood hold it on, with no nails or screws.',
  fidelity:
    'A simplified drawer drawn from general descriptions of the joint, not from one piece of furniture. The boards are thicker than usual, and there are fewer and larger tails, so that the joints can be read. The gaps between boards are drawn wider than a cabinetmaker would leave.',
  modes: ['unfold', 'cutaway', 'motion', 'build'],
  view: { azimuth: 38, elevation: 24, portrait: 'same', ground: -0.26 },
  cutaway: { normal: [0, 1, 0], from: 1.6, to: 0, initial: 0.76 },
  motion: {
    title: 'Pulling it open',
    control: 'Speed',
    text: 'The top is cut away at the height of a tail. Red beads follow the pull from the knob, across the front, through the joint and back along the sides. When the drawer is pushed shut they run the other way.',
  },
  steps: [
    {
      title: 'Lay down the runners',
      text: 'Two rails are fixed inside the cabinet. The drawer will rest on them and nothing else.',
    },
    {
      title: 'Cut the tails',
      text: 'The ends of both sides are sawn and chiselled into tails. A groove is cut along the foot of each side for the bottom.',
    },
    {
      title: 'Fit the back',
      text: 'The pins of the back slide into the rear tails from the end. The back stops above the groove, so the way in for the bottom stays open.',
    },
    {
      title: 'Close the front',
      text: 'The front goes on with glue in the joint. Its sockets stop short of the show face, so the tails disappear.',
    },
    {
      title: 'Slide in the bottom',
      text: 'The panel goes in from behind, under the back, and along the grooves. It is left without glue.',
    },
    {
      title: 'Fit the knob',
      text: 'The turned knob goes on last. From now on every pull is carried by the joints at the front corners.',
    },
  ],
  overview: {
    what: 'A drawer is an open box that slides out of a piece of furniture. In this one the corners are held by dovetail joints: fan-shaped tails on the end of one board, locked between pins on the end of the other.[^dovetail][^drawer]',
    why: 'A drawer is opened by its front and stopped by its contents, so each pull works to separate the front from the sides. The dovetail joint is known above all for resisting being pulled apart, which is why it is so often used at this corner.[^dovetail]',
    how: 'A tail is wider at its tip than at its root. When the front is pulled, the sloping cheeks of the pins press on the sloping cheeks of the tails, and the wood itself has to break before the joint can open that way. The joint only comes apart in the direction it went together: here, by sliding the sides out sideways.[^dovetail]',
    making:
      'The maker scribes the depth of the joint with a marking gauge, saws the slopes with a fine-toothed saw and clears the waste with chisels. Joints are hard to cut well by hand. The box is then glued, and the bottom slides in from behind.[^gauge][^backsaw][^chisel][^dovetail]',
    materials:
      'This drawer has a dark walnut front, where it is seen, and oak for the parts behind it. Black walnut is prized for its dark, straight-grained heartwood. Oak is strong and hard, and is widely used in furniture.[^walnut][^oak]',
    science:
      'Wood is strong along its fibres and moves across them. It swells and shrinks with the humidity of the air, mostly across the grain. That is why the bottom is left loose in its grooves: a wide panel glued on all sides would push the box apart or split.[^panel][^wood]',
    history:
      'Dovetails are ancient. They have been found in furniture buried with Egyptians of the First Dynasty and in the tombs of Chinese emperors. The idea has also left the workshop: the stones of the Eddystone and Fastnet lighthouses are dovetailed together.[^dovetail]',
    details:
      'The slope is a compromise. By custom it is about 1 in 6 for softwood and 1 in 8 for hardwood, though the exact angle makes no difference to the strength. This model uses 1 in 6 so the wedge is easy to see. The same shape holds turbine blades to their shafts and guides the slides of lathes and milling machines.[^dovetail]',
  },
  components: [
    {
      id: 'front',
      name: 'Drawer front',
      step: 3,
      finish: 'walnut',
      explode: [1.35, 0, 0],
      stage: [0.25, 0.75],
      anchor: [2.1, 1.15, 0.75],
      summary: 'The one board that is meant to be seen, and the one that takes every pull.',
      purpose:
        'It closes the opening in the cabinet and carries the knob. Its two ends hold the sides together at the front.[^drawer]',
      material: 'Walnut in this model, chosen for its dark, straight-grained heartwood.[^walnut]',
      process:
        'The board is cut to length and planed. Sockets for the tails are then marked and chiselled into its ends, and a groove for the bottom is cut along the inside.[^dovetail][^groove]',
      rationale:
        'The front is thicker than the sides. That leaves wood in front of the sockets, so that the joint can be deep and still not show.[^dovetail]',
      failure:
        'If the glue gives way and the pins are worn or badly cut, the front works loose and starts to lean outwards when it is pulled.',
      relations: [
        { to: 'blind-tails', how: 'Its sockets take the tails of both sides' },
        { to: 'bottom', how: 'A groove inside holds the front edge of the panel' },
        { to: 'knob', how: 'Carries the pull from the hand into the joints' },
      ],
    },
    {
      id: 'front-pins',
      name: 'Front pins',
      parent: 'front',
      step: 3,
      finish: 'walnut',
      explode: [0, 0, 0],
      stage: [0.25, 0.75],
      anchor: [2.1, 0.52, 1.35],
      summary: 'What is left at the end of the front once the sockets for the tails are cut out.',
      purpose:
        'The pins fill the spaces between the tails. Their sloping faces are what the tails bear on when the drawer is pulled.[^dovetail]',
      material: 'The same piece of walnut as the front. The pins are not separate parts.',
      process:
        'The lines are scribed, sawn at an angle and cleared with a chisel. A bevel-edged chisel is used because its thin sides reach into the sharp corners.[^chisel]',
      rationale:
        'There is a narrow pin at the very top and bottom, called a half pin. It keeps the outermost tails trapped on both sides.',
      failure:
        'A pin that is cut too thin at its narrow side can split off along the grain when the joint is driven together.',
      relations: [
        { to: 'front', how: 'Cut from the end of the same board' },
        { to: 'blind-tails', how: 'Locks between the tails of each side' },
      ],
    },
    {
      id: 'sides',
      name: 'Sides',
      count: 2,
      step: 1,
      finish: 'oak',
      explode: [0, 0, 0],
      stage: [0, 0.5],
      anchor: [0.1, 1.2, 1.5],
      summary: 'The two long boards that join front to back and slide on the runners.',
      purpose:
        'They tie the front to the back, carry the bottom in their grooves and take the wear of sliding.[^drawer][^groove]',
      material: 'Oak in this model, a strong and hard timber long used for furniture.[^oak]',
      process:
        'The boards are sawn and planed, with the grain running from front to back. A groove is cut along each one before the box is glued.[^groove]',
      rationale:
        'The grain has to run lengthways, because wood is far stronger along its fibres. The tails are then long-grained too, and cannot easily snap off.[^wood]',
      failure:
        'The lower edges rub on the runners each time the drawer moves. Over many years they wear down, and the drawer begins to tilt and stick.',
      relations: [
        { to: 'blind-tails', how: 'End in tails at the front' },
        { to: 'through-tails', how: 'End in tails at the back' },
        { to: 'bottom', how: 'Hold the panel in a groove' },
        { to: 'runners', how: 'Slide along the rails' },
      ],
    },
    {
      id: 'blind-tails',
      name: 'Half-blind tails',
      parent: 'sides',
      step: 1,
      finish: 'oak',
      explode: [0, 0, 0],
      stage: [0, 0.5],
      anchor: [1.83, 0.75, 1.5],
      summary: 'Three wedges on the front of each side, hidden from anyone looking at the drawer.',
      purpose:
        'They hook the side to the front. Because each tail widens towards its tip, it cannot be drawn straight out of its socket.[^dovetail]',
      material: 'The same oak board as the side, with the fibres running along each tail.',
      process:
        'A line is scribed across the board to mark how deep the joint goes. The slopes are cut with a dovetail saw, a small backed saw with about 15 to 20 teeth to the inch, and the waste is chiselled away.[^gauge][^backsaw]',
      rationale:
        'A dovetail that ran right through would show end grain on the front. Stopping the sockets short keeps the front clean. Another way is to cut through dovetails and attach a false front over them.[^dovetail]',
      failure:
        'If the slope is too steep, the sharp corners of the tail are short-grained and can crumble. If it is too shallow, the joint relies on its glue.',
      relations: [
        { to: 'front-pins', how: 'Trapped between the pins of the front' },
        { to: 'sides', how: 'Cut from the front end of each side' },
      ],
    },
    {
      id: 'through-tails',
      name: 'Through tails',
      parent: 'sides',
      step: 1,
      finish: 'oak',
      explode: [0, 0, 0],
      stage: [0, 0.5],
      anchor: [-1.95, 1.22, 1.5],
      summary: 'The rear tails, which run right through the joint and show their ends.',
      purpose:
        'They hold the back between the sides and keep the box square when it is loaded or pushed shut.[^dovetail]',
      material: 'The same oak board as the side.',
      process:
        'They are marked and sawn like the front tails. With nothing left in front of them, the waste can be cleared from both faces, which makes them quicker to cut.',
      rationale:
        'In a through dovetail the end grain of both boards is visible. That does not matter at the back of a drawer, so the simpler joint is used here.[^dovetail]',
      failure:
        'Gaps from careless cutting leave the glue to do the work that the wood should do, and the back can start to rack.',
      relations: [
        { to: 'back-pins', how: 'Lock with the pins of the back' },
        { to: 'sides', how: 'Cut from the rear end of each side' },
      ],
    },
    {
      id: 'back',
      name: 'Back',
      step: 2,
      finish: 'oak-pale',
      explode: [-1.2, 0, 0],
      stage: [0.25, 0.75],
      anchor: [-1.8, 1.25, 0],
      summary: 'A shorter board that closes the box and leaves a way in underneath.',
      purpose:
        'It keeps the sides parallel and stops things from falling out behind. It takes much less load than the front.[^drawer]',
      material: 'Pale oak in this model. The back is rarely seen, so plain timber is enough.[^oak]',
      process: 'Sawn and planed to size, then cut with pins at both ends to match the rear tails.[^dovetail]',
      rationale:
        'It stops just above the groove. The bottom can therefore be slid in after the box has been glued, and it can be taken out again for repair.',
      failure:
        'If the drawer is slammed, whatever is inside hits the back and tries to knock it off the sides.',
      relations: [
        { to: 'back-pins', how: 'Ends in pins on both sides' },
        { to: 'bottom', how: 'The panel passes underneath it' },
      ],
    },
    {
      id: 'back-pins',
      name: 'Back pins',
      parent: 'back',
      step: 2,
      finish: 'oak-pale',
      explode: [0, 0, 0],
      stage: [0.25, 0.75],
      anchor: [-2.1, 0.92, -1.35],
      summary: 'The ends of the back, shaped to fill the gaps between the rear tails.',
      purpose:
        'They wedge between the tails so that the sides cannot be pulled away from the box.[^dovetail]',
      material: 'The same board as the back.',
      process:
        'Often marked directly from the finished tails, so each pin is made to fit its own neighbours. They are then sawn and pared with a chisel.[^chisel]',
      rationale:
        'Seen from behind, pins show as tapered shapes; seen from the side, they show as plain rectangles. That is the quickest way to tell which board has the pins.',
      failure:
        'A pin cut too full can split the side when the joint is knocked together. One cut too small leaves a gap that glue fills poorly.[^glue]',
      relations: [
        { to: 'through-tails', how: 'Lock between the rear tails' },
        { to: 'back', how: 'Cut from the ends of the same board' },
      ],
    },
    {
      id: 'bottom',
      name: 'Bottom panel',
      step: 4,
      finish: 'oak-pale',
      explode: [0, -1.25, 0],
      stage: [0.45, 1],
      anchor: [0, 0.31, 0],
      summary: 'A loose panel, held in grooves on three sides and glued on none of them.',
      purpose:
        'It carries whatever is in the drawer and passes the weight to the sides through the grooves.[^groove]',
      material: 'A solid oak panel in this model, with its grain running from side to side.[^oak]',
      process:
        'Boards are joined edge to edge, planed to thickness and cut to fit the grooves with some room to move. The finished panel is slid in from the back.',
      rationale:
        'Solid wood swells and shrinks across its grain with the seasons, and a wide panel can change by as much as half an inch. With the grain running across the drawer, that movement goes towards the open back and not into the sides.[^panel]',
      failure:
        'A panel fixed on all its edges cannot move, so it cracks or forces the corner joints open.[^panel]',
      relations: [
        { to: 'sides', how: 'Slides in their grooves' },
        { to: 'front', how: 'Its front edge sits in a groove' },
        { to: 'back', how: 'Passes beneath it' },
      ],
    },
    {
      id: 'knob',
      name: 'Knob',
      step: 5,
      finish: 'oak-dark',
      explode: [2.15, 0, 0],
      stage: [0.2, 0.8],
      anchor: [2.45, 0.75, 0],
      uncut: true,
      summary: 'A turned handle that puts the pull in the middle of the front.',
      purpose: 'It gives the hand something to hold, and spreads the pull evenly to both corners.[^drawer]',
      material: 'Oak in this model.[^oak]',
      process:
        'Turned on a lathe: the wood spins while a hand-held tool shapes it. Knobs and handles are typical turned parts.[^turning]',
      rationale:
        'It narrows behind the head so that fingers can close around it. One central knob loads the two sides alike, so the drawer is less likely to twist and jam.',
      failure: 'A knob that is only glued to the surface pulls off. Many are fixed right through the front.',
      relations: [{ to: 'front', how: 'Fixed to the middle of the front' }],
    },
    {
      id: 'runners',
      name: 'Runners',
      count: 2,
      step: 0,
      finish: 'oak-dark',
      explode: [0, -2.3, 0],
      stage: [0, 0.7],
      anchor: [1.2, 0.2, 1.64],
      summary: 'Two rails fixed in the cabinet. The drawer rests on them and slides between them.',
      purpose:
        'The flat part of each rail carries the drawer. The raised part guides it, so that it cannot wander sideways.[^drawer]',
      material: 'Oak in this model, which is hard enough to resist wear.[^oak]',
      process: 'Sawn and planed straight, then fixed to the inside of the cabinet.',
      rationale:
        'Wood sliding on wood is the simplest kind of drawer slide. Its limit is that the drawer cannot be opened completely without coming out, because the back has to stay on the rails.[^drawer]',
      failure:
        'Wear, dust and swelling in damp weather all make the drawer drag. Metal slides with ball bearings avoid most of this.[^drawer]',
      relations: [{ to: 'sides', how: 'Carry and guide the lower edges' }],
    },
  ],
  sources: {
    dovetail: wiki('Dovetail joint', 'Dovetail_joint'),
    drawer: wiki('Drawer', 'Drawer'),
    groove: wiki('Groove (joinery)', 'Groove_(joinery)'),
    panel: wiki('Frame and panel', 'Frame_and_panel'),
    gauge: wiki('Marking gauge', 'Marking_gauge'),
    backsaw: wiki('Backsaw', 'Backsaw'),
    chisel: wiki('Chisel', 'Chisel'),
    glue: wiki('Wood glue', 'Wood_glue'),
    turning: wiki('Woodturning', 'Woodturning'),
    wood: wiki('Wood', 'Wood'),
    oak: wiki('Oak', 'Oak'),
    walnut: wiki('Juglans nigra', 'Juglans_nigra'),
  },
} satisfies ExhibitInput;

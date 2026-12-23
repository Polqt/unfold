import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'ballpoint-pen',
  order: 2,
  title: 'Ballpoint pen',
  category: 'Everyday Objects',
  summary:
    'A sphere about a millimetre wide seals a tube of thick ink, then rolls it onto the page one thin film at a time.',
  fidelity:
    'A generic capped stick pen, not a copy of any product. The length is shortened and the ball is drawn slightly large. The seat behind the ball is a plain ring here, while real points have channels cut into it. In the unfolded view the barrel lifts sideways to save space. A real refill slides out of the front.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: -14, elevation: 20, portrait: 'upright', ground: -1.3 },
  cutaway: { normal: [0, 0, 1], from: 0.45, to: -0.2, initial: 0 },
  motion: {
    title: 'Write',
    control: 'Speed',
    text: 'The tip is cut open and enlarged. As the paper moves past, friction turns the ball. The top of the ball is always bathed in ink, and the bottom is always leaving some behind. Follow the pits on its surface.',
  },
  overview: {
    what: 'A pen that carries its own supply of paste-like ink and delivers it with a small hard ball. The ball sits in a socket at the tip, free to roll but unable to fall out.[^pen]',
    why: 'Fountain pen ink is thin and slow to dry, so it smudges. László Bíró, a newspaper editor, noticed that printing ink dried quickly and wanted to write with something like it. It was too thick to flow through a fountain pen, so it needed a different kind of point.[^pen]',
    how: 'Ink moves down the tube and coats the back of the ball. When you write, friction with the paper rolls the ball, and the coated side comes round to the page. Lift the pen and the ball stops, sealing the ink from the air.[^pen] No spring or valve is involved.',
    making:
      'The balls are made by specialists and bought in. The point is formed in metal, the ball is set into it, and the refill is filled with ink. Plastic tubes are extruded, while caps and plugs are injection moulded.[^making]',
    materials:
      'Most balls are tungsten carbide, though steel and brass have been used.[^pen] Points are often brass, which is easy to form and does not rust.[^making] The ink is roughly a quarter to two fifths dye, in a mixture of solvents and fatty acids.[^pen]',
    science:
      'Everything depends on viscosity and on a very small gap. If the socket is too tight or the ink too thick, nothing flows. If the socket is too loose or the ink too thin, the pen leaks.[^pen] In channels this narrow, surface tension helps to hold and feed the ink. Bíró’s patent calls for a feed of capillary size.[^biro]',
    history:
      'John J. Loud patented a rolling-ball pen in 1888 for marking rough surfaces such as wood and coarse wrapping paper. It was too coarse for letters.[^loud][^pen] Bíró filed a British patent in 1938 and an American one in 1943.[^pen][^biro] A rival pen went on sale at Gimbels in New York on 29 October 1945, for $12.50.[^pen]',
    details:
      'Most ballpoints stop writing when held upside down, because gravity pulls the ink away from the ball. They do work in orbit, where nothing pulls the ink either way. The astronaut Pedro Duque confirmed it in 2003 with an ordinary pen.[^pen]',
  },
  components: [
    {
      id: 'cap',
      name: 'Cap',
      finish: 'plastic-ink',
      explode: [-0.9, 1.35, 0],
      stage: [0, 0.6],
      anchor: [-4.2, 0.52, 0],
      summary: 'Covers the point and clips the pen to a pocket.',
      purpose:
        'It keeps dirt off the ball and ink off your clothes. The ball already seals the ink, so the cap is for protection and not to stop the pen drying out.',
      material: 'A slightly flexible plastic, so that the clip can bend and the skirt can grip the barrel.',
      process:
        'Injection moulded with its clip in one piece.[^moulding] Its colour usually matches the ink, which makes it a label too.',
      rationale:
        'Look at the closed end: there is a small hole through it. It lets air pass if someone inhales the cap, a safety measure against choking.[^pen]',
      failure:
        'The clip snaps at its root after being bent back too often. A stretched skirt no longer grips.',
      relations: [
        { to: 'barrel', how: 'grips its front end by friction' },
        { to: 'socket', how: 'covers it without touching the ball' },
      ],
    },
    {
      id: 'barrel',
      name: 'Barrel',
      finish: 'plastic-clear',
      explode: [0, 1.35, 0],
      stage: [0, 0.6],
      anchor: [0.4, 0.44, 0],
      summary: 'The clear outer tube that you hold. Its six flat sides come from the wooden pencil.',
      purpose:
        'It is much wider than the refill, which gives your fingers something to hold and keeps the thin tube straight.',
      material:
        'A stiff, transparent plastic. In the best-known pen of this kind, it is clear so that you can see how much ink is left.[^pen]',
      process:
        'Extruded as a long tube and cut, or injection moulded, depending on the maker.[^making][^moulding]',
      rationale:
        'The hexagon stops the pen rolling off a desk and helps your grip. The Bic Cristal, which has this shape, is in the permanent collection of the Museum of Modern Art in New York.[^pen]',
      failure:
        'Clear, stiff plastics are also brittle. The barrel cracks lengthwise if it is bitten, bent or stepped on.',
      relations: [
        { to: 'tip-holder', how: 'receives its shoulder as a push fit' },
        { to: 'end-plug', how: 'is closed by it at the back' },
        { to: 'ink-tube', how: 'surrounds it, leaving an air gap' },
      ],
    },
    {
      id: 'end-plug',
      name: 'End plug',
      parent: 'barrel',
      finish: 'plastic-ink',
      explode: [0.8, 0, 0],
      stage: [0.35, 0.8],
      anchor: [2.6, 0.4, 0],
      summary: 'A small stopper in the back of the barrel, in the colour of the ink.',
      purpose:
        'It closes the open end of the barrel neatly and tells you the ink colour when the pen is standing in a cup.',
      material: 'The same kind of plastic as the cap, and usually the same colour.',
      process: 'Injection moulded many at a time and pressed into the barrel.[^moulding]',
      rationale:
        'It must not make the pen airtight. Air has to reach the back of the ink as it is used up, or a vacuum would hold the ink in place.[^biro]',
      failure: 'Chewed, lost or worked loose. The pen writes perfectly well without it.',
      relations: [{ to: 'barrel', how: 'is pressed into its open end' }],
    },
    {
      id: 'refill',
      name: 'Refill',
      finish: 'plastic-tube',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [0, 0.16, 0],
      summary: 'The actual pen: reservoir, ink, point and ball in one unit. All the rest is a handle.',
      purpose: 'It holds the ink and meters it out. It would write by itself if you could grip it.',
      material: 'A plastic tube with a metal point.',
      process:
        'The point and ball are assembled first and attached to the tube, then the ink is injected.[^making]',
      rationale:
        'Replacing a refill replaces the reservoir, the socket and the ball together, so every part that wears is renewed at once.[^pen]',
      failure: 'It runs dry, or the ball wears loose and the line becomes patchy.',
      relations: [
        { to: 'barrel', how: 'sits inside it, held at the front only' },
        { to: 'cap', how: 'has its point protected by it' },
      ],
    },
    {
      id: 'ink-tube',
      name: 'Reservoir tube',
      parent: 'refill',
      finish: 'plastic-tube',
      explode: [0, 0, 0],
      stage: [0, 1],
      anchor: [1.6, 0.16, 0],
      summary: 'A thin tube, open at the back, that stores the ink.',
      purpose: 'It holds a long, narrow column of ink directly behind the point.',
      material: 'A translucent, flexible plastic that the solvents in the ink do not attack.',
      process: 'Extruded continuously, then cut to length.[^making]',
      rationale:
        'The back is open so that air can follow the ink down.[^biro] The bore is narrow enough that the thick ink clings to the wall and does not run out of the open end.',
      failure:
        'An air bubble trapped in the column can break the flow, and the pen stops writing with ink still inside.',
      relations: [
        { to: 'ink', how: 'contains it, open to the air behind' },
        { to: 'tip-holder', how: 'is pushed onto its rear spigot' },
      ],
    },
    {
      id: 'ink',
      name: 'Ink',
      parent: 'refill',
      finish: 'ink',
      explode: [0, -0.75, 0],
      stage: [0.5, 1],
      anchor: [-0.8, -0.119, 0],
      summary: 'A dense, oily paste, much thicker than fountain pen ink.',
      purpose: 'It marks the page, and on the way it lubricates the ball that delivers it.[^pen]',
      material:
        'About 25 to 40% dye, dissolved in solvents such as benzyl alcohol or phenoxyethanol, with fatty acids that keep the ball turning smoothly.[^pen]',
      process: 'Mixed to a controlled viscosity, then injected into the refill.[^making]',
      rationale:
        'Thick ink stays put when the ball is still and is dragged out only when it turns. Bíró’s patent asks for a dense, very adhesive ink for this reason.[^biro]',
      failure:
        'Cold thickens it and heat thins it, so a pen can skip or blob. Once dry it resists water, but alcohol or acetone will dissolve it.[^pen]',
      relations: [
        { to: 'ball', how: 'coats and lubricates its hidden side' },
        { to: 'ink-tube', how: 'moves down it as it is used' },
      ],
    },
    {
      id: 'tip-holder',
      name: 'Tip holder',
      parent: 'refill',
      finish: 'plastic-ink',
      explode: [-0.35, 0, 0],
      stage: [0.3, 0.85],
      anchor: [-3.4, 0.35, 0],
      summary: 'A tapered plastic plug that joins metal point, ink tube and barrel.',
      purpose:
        'It connects three parts of different sizes, passes ink through its centre and gives the barrel a tapered nose.',
      material: 'Moulded plastic, soft enough to seal against both tube and metal without glue.',
      process: 'Injection moulded, then pressed onto the metal point.[^moulding]',
      rationale:
        'The awkward shape is made in cheap plastic, so the precise metal part can stay small and simple.',
      failure:
        'If the fit loosens, ink creeps out around the point and the refill can slide back into the barrel.',
      relations: [
        { to: 'socket', how: 'holds its stem' },
        { to: 'ink-tube', how: 'plugs into its front end' },
        { to: 'barrel', how: 'wedges into its nose' },
      ],
    },
    {
      id: 'socket',
      name: 'Point and socket',
      parent: 'refill',
      finish: 'brass',
      explode: [-1.0, 0, 0],
      stage: [0.35, 0.95],
      anchor: [-4.1, 0.17, 0],
      summary: 'The metal cone that holds the ball, and the most precise part of the pen.',
      purpose:
        'It feeds ink to the back of the ball, lets the ball turn freely and keeps it from falling out.',
      material:
        'Commonly brass, an alloy of copper and zinc that is strong, easily formed and does not rust.[^making] Others use steel.',
      process:
        'Stamped and formed in dies, then joined to its ball.[^making] The rim has to be closed last, because the ball must pass through the opening first.',
      rationale:
        'The rim reaches past the widest part of the ball, so the ball is trapped but still sticks out far enough to touch the paper. In Bíró’s patent, ink arrives through three grooves set between three small seats.[^biro]',
      failure:
        'Wear opens the gap and the pen begins to blob. A drop onto a hard floor can dent the rim, and then the ball no longer turns.',
      relations: [
        { to: 'ball', how: 'traps it with a rim folded past its equator' },
        { to: 'ink', how: 'channels it through a narrow bore' },
        { to: 'tip-holder', how: 'is pressed into it' },
      ],
    },
    {
      id: 'ball',
      name: 'Ball',
      parent: 'refill',
      finish: 'carbide',
      explode: [-1.3, 0, 0],
      stage: [0.45, 1],
      anchor: [-4.75, 0.07, 0],
      uncut: true,
      summary: 'A tiny, very hard sphere that acts as valve, pump and nib.',
      purpose:
        'It blocks the ink when still. When rolling, it carries ink from inside to outside and lays it on the page.',
      material:
        'Usually tungsten carbide, a very hard compound that wears slowly even against abrasive paper.[^pen][^carbide]',
      process:
        'Ground and polished to a near-perfect sphere. The surface is not smooth at microscopic scale: it has tens of thousands of tiny pits, linked by grooves, that hold ink.[^making]',
      rationale:
        'Common sizes are 0.7 mm for a fine point and 1.0 mm for a medium one. The written line is not the same width as the ball, because only part of it meets the paper.[^pen]',
      failure:
        'Dried ink or grease from a fingerprint stops it gripping the page, so it slides instead of rolling, and the line skips.',
      relations: [
        { to: 'socket', how: 'rolls inside it with almost no play' },
        { to: 'ink', how: 'picks it up behind and leaves it in front' },
      ],
    },
  ],
  sources: {
    pen: wiki('Ballpoint pen', 'Ballpoint_pen'),
    carbide: wiki('Tungsten carbide', 'Tungsten_carbide'),
    moulding: wiki('Injection moulding', 'Injection_moulding'),
    biro: {
      title: 'US 2,390,636: Writing Instrument, L. J. Biro',
      publisher: 'United States Patent Office, via Google Patents',
      url: 'https://patents.google.com/patent/US2390636A/en',
      licence: 'Patent text, public record',
    },
    loud: {
      title: 'US 392,046: Pen, J. J. Loud',
      publisher: 'United States Patent Office, via Google Patents',
      url: 'https://patents.google.com/patent/US392046A/en',
      licence: 'Patent text, public domain',
    },
    making: {
      title: 'Ballpoint Pen, in How Products Are Made',
      publisher: 'Encyclopedia.com',
      url: 'https://www.encyclopedia.com/manufacturing/news-wires-white-papers-and-books/ballpoint-pen',
      licence: 'All rights reserved. Cited for facts only',
    },
  },
} satisfies ExhibitInput;

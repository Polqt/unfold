import type { ExhibitInput } from '../schema';

const wiki = (title: string, page: string) => ({
  title,
  publisher: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${page}`,
  licence: 'CC BY-SA 4.0',
});

export default {
  slug: 'human-eye',
  order: 5,
  title: 'Human eye',
  category: 'Biology and Anatomy',
  summary: 'A ball of clear jelly that holds a window, a shutter and a lens in front of a living screen.',
  fidelity:
    'A teaching model of a right eye, not a scan of a person. The section is horizontal, seen from above. The retina and choroid are drawn thicker than life, and the fovea sits exactly on the axis. The oblique muscles, eyelids, conjunctiva and the watery fluid behind the cornea are left out. In the animation the near object is not at a true distance.',
  modes: ['unfold', 'cutaway', 'motion'],
  view: { azimuth: -40, elevation: 20, portrait: 'inverted', ground: -2.6 },
  cutaway: { normal: [0, 0, 1], from: 2.2, to: 0, initial: 0 },
  motion: {
    title: 'Focus',
    control: 'Speed',
    text: 'The eye opens along the horizontal. Light from a distant object arrives almost parallel and the lens is pulled flat. When the object comes near, the ciliary muscle closes in, the fibres slacken and the lens rounds up to bend the light harder. The pupil narrows at the same time.',
  },
  overview: {
    what: 'An organ that turns light into nerve signals. An adult eye is about 24 millimetres from front to back and holds about 6.5 millilitres.[^eye] It has three coats: a tough white wall, a dark layer of blood vessels, and the retina, where light is detected.[^eye]',
    why: 'Bare light-sensitive cells can tell day from night. To see shapes, light from each point in the world has to land on its own point in the eye. Everything in front of the retina exists to make that happen, and everything behind it exists to feed it and carry the result away.[^eye]',
    how: 'The cornea does about two-thirds of the bending of light.[^cornea] The iris sets how much gets in.[^iris] The lens adds the final, adjustable part of the focus.[^accommodation] Rods and cones in the retina turn the image into signals, which leave through the optic nerve.[^retina]',
    making:
      'It is grown, from two directions at once. The retina and optic nerve begin as an outgrowth of the developing brain.[^retina] That outgrowth prompts the skin over it to thicken, sink inwards and pinch off as a small hollow ball, which becomes the lens.[^lens]',
    materials:
      'Mostly water, collagen and living cells. The white of the eye and the cornea are both built largely from collagen and run into each other without a seam, yet one is opaque and the other clear.[^sclera] The jelly inside is mostly water, held in shape by fine collagen fibrils and hyaluronan.[^vitreous]',
    science:
      'Light bends where it passes into a material with a different refractive index, and most where that change is greatest. That is why the front of the cornea, where air meets tissue, does more than the lens, which sits in fluid. The image on the retina is upside down.[^cornea]',
    history:
      'In 1851 Hermann von Helmholtz developed the ophthalmoscope, a way to look at the retina of a living person. He wanted to show his students why a pupil sometimes looks black and sometimes light.[^ophthalmoscopy] He also refined the account of focusing that this animation follows.[^accommodation]',
    details:
      'The retina is built back to front. Its light-sensing cells are at the back, so light has to pass through the nerve layers to reach them. At the fovea, where vision is sharpest, those layers are pushed aside and there are no blood vessels in the way.[^retina]',
  },
  components: [
    {
      id: 'cornea',
      name: 'Cornea',
      finish: 'cornea',
      explode: [-6.6, 0, 0],
      stage: [0.35, 1],
      anchor: [-2.05, 0, 0.35],
      summary: 'The clear window at the front, and the strongest lens in the eye.',
      purpose:
        'It lets light in and does most of the focusing, with a power of about 43 dioptres. It also seals the front of the eye.[^cornea]',
      material:
        'A layered, living tissue about 11.5 millimetres across and half a millimetre thick at the centre.[^eye] It has no blood vessels, which would cast shadows.[^cornea]',
      process: 'Its outermost cells grow fast and are easily replaced, so small scratches can heal.[^cornea]',
      rationale:
        'Its curve is fixed, so it can be strong but cannot refocus. With no blood supply it takes oxygen straight from the air, dissolved in tears.[^cornea]',
      failure:
        'If it clouds or changes shape the whole image suffers, because so much of the focusing happens here. An uneven curve blurs some directions more than others, which is one cause of astigmatism.',
      relations: [
        { to: 'sclera', how: 'continues into it at a ring called the limbus' },
        { to: 'lens', how: 'hands over light that is already converging' },
      ],
    },
    {
      id: 'iris',
      name: 'Iris',
      finish: 'iris',
      explode: [-5.7, 0, 0],
      stage: [0.3, 0.9],
      anchor: [-1.5, 0.55, 0.45],
      summary: 'The coloured ring. The black pupil is simply the hole in it.',
      purpose:
        'It controls the size of the pupil, and so the amount of light that reaches the retina.[^iris]',
      material:
        'Thin muscle and connective tissue, backed with pigment dense enough to stop light passing anywhere but the pupil.[^iris]',
      process:
        'Two sets of muscle work against each other. One runs round the pupil and closes it, the other runs outwards and opens it.[^iris]',
      rationale:
        'A smaller pupil gives a dimmer but sharper image, with more of the scene in focus. That is why it also narrows when you look at something close.[^accommodation]',
      failure:
        'A pupil that does not react to light, or two that react differently, can be a sign of trouble in the nerves behind it as well as in the iris.',
      relations: [
        { to: 'lens', how: 'lies just in front of it, like a shutter' },
        { to: 'ciliary-body', how: 'grows from its front edge' },
      ],
    },
    {
      id: 'ciliary-body',
      name: 'Ciliary body',
      finish: 'muscle-pale',
      explode: [-4.9, 0, 0],
      stage: [0.25, 0.85],
      anchor: [-1.2, 0.95, 0.75],
      summary: 'A folded ring of muscle that focuses the lens and makes the fluid at the front of the eye.',
      purpose:
        'Its muscle controls the shape of the lens. Its folded inner surface produces the aqueous humour, the clear fluid that fills the space behind the cornea.[^ciliary-body]',
      material:
        'Smooth muscle covered by a thin, folded skin of cells. The folds are called ciliary processes.[^ciliary-body]',
      process:
        'When the muscle contracts, the ring gets smaller and moves towards the lens. That loosens the fibres it holds.[^accommodation]',
      rationale:
        'Folding gives a large surface for making fluid in a small space. The ring shape means one muscle pulls evenly on every side of the lens.',
      failure:
        'If the fluid drains too slowly, pressure in the eye rises, which can lead to glaucoma. Many glaucoma drugs work here, by slowing production.[^ciliary-body]',
      relations: [
        { to: 'zonules', how: 'holds their outer ends' },
        { to: 'choroid', how: 'continues backwards into it' },
      ],
    },
    {
      id: 'zonules',
      name: 'Zonular fibres',
      finish: 'fibrous',
      enclosed: true,
      explode: [-3.9, 0, 0],
      stage: [0.2, 0.8],
      anchor: [-1.1, 0.88, 0.2],
      summary: 'Hundreds of fine threads that hang the lens in the middle of the ciliary ring.',
      purpose: 'They hold the lens in place and carry the pull that flattens it for distant vision.[^zonule]',
      material: 'Slightly stretchy fibres made mainly of a protein called fibrillin.[^zonule]',
      process:
        'They run from the folds of the ciliary body to the capsule round the edge of the lens.[^zonule]',
      rationale:
        'It works backwards from what you might expect. The threads are tight when the muscle rests, so the eye relaxes on the horizon and works to see close up.[^accommodation]',
      failure:
        'In Marfan syndrome the gene for fibrillin is altered, the fibres are weak, and the lens can slip out of place.[^zonule]',
      relations: [
        { to: 'ciliary-body', how: 'slacken when its muscle contracts' },
        { to: 'lens', how: 'pull on the edge of its capsule' },
      ],
    },
    {
      id: 'lens',
      name: 'Lens',
      finish: 'lens',
      enclosed: true,
      explode: [-3.0, 0, 0],
      stage: [0.15, 0.75],
      anchor: [-1.1, 0.3, 0.5],
      summary: 'A clear, flexible body that gives the eye its adjustable focus.',
      purpose:
        'The cornea gets the light most of the way. The lens changes shape to finish the job for near or far objects.[^lens]',
      material:
        'Long transparent cells packed in layers inside an elastic capsule. It is about 10 millimetres wide and 4 thick.[^lens]',
      process:
        'It grows all through life, adding new layers on the outside. The oldest part, at the centre, dates from before birth. Mature fibres lose their nuclei, which keeps them clear.[^lens]',
      rationale:
        'Left alone it would be rounder. Distant focus is made by stretching it and near focus by letting it go.[^lens]',
      failure:
        'It loses its power to refocus. By the usual test a child may have 15 dioptres of adjustment, and by about 50 fewer than 2 are left, hence reading glasses.[^accommodation] If it turns cloudy, that is a cataract.',
      relations: [
        { to: 'zonules', how: 'is held and stretched by them' },
        { to: 'vitreous', how: 'rests in a hollow in its front face' },
      ],
    },
    {
      id: 'vitreous',
      name: 'Vitreous body',
      finish: 'vitreous',
      enclosed: true,
      uncut: true,
      explode: [-0.7, 0, 0],
      stage: [0.05, 0.7],
      anchor: [0.2, 0.8, 1.2],
      summary: 'The clear gel that fills most of the eye.',
      purpose: 'It fills the space between lens and retina and lets light cross it undisturbed.[^vitreous]',
      material:
        'Almost all water, with salts, sugars, hyaluronan and a sparse net of collagen fibrils that makes it a gel.[^vitreous]',
      process:
        'It is not replaced like the fluid in front of the lens. Its gel slowly turns to liquid with age.[^vitreous]',
      rationale:
        'A gel needs very little solid matter to keep its shape, so there is almost nothing in it to scatter light.',
      failure:
        'Clumps in the gel cast shadows that are seen as floaters. If the gel shrinks and pulls away it can tug on the retina and tear it.[^vitreous]',
      relations: [
        { to: 'retina', how: 'touches the whole inner surface of it' },
        { to: 'lens', how: 'cups its back face' },
      ],
    },
    {
      id: 'retinal-vessels',
      name: 'Retinal vessels',
      finish: 'artery',
      enclosed: true,
      explode: [1.15, 0, 0],
      stage: [0, 0.65],
      anchor: [1.2, -0.75, 0.75],
      summary: 'Arteries and veins that spread from the optic disc across the inner face of the retina.',
      purpose:
        'They supply the inner part of the retina. The outer part is fed separately, from the choroid behind it.[^retina]',
      material:
        'Fine blood vessels, shown here thicker than they are. Arteries are red and veins blue by convention.',
      process:
        'One artery and one vein run inside the optic nerve, then branch as they fan out from the disc.[^retina]',
      rationale:
        'They lie in front of the light-sensing cells. They arch round the fovea, which has no vessels at all, and leave the sharpest spot clear.[^retina]',
      failure:
        'A doctor can look straight at them through the pupil, so changes in their width or shape are used as a sign of disease elsewhere in the body.[^retina]',
      relations: [
        { to: 'retina', how: 'feed its inner layers' },
        { to: 'optic-nerve', how: 'enter and leave the eye through it' },
      ],
    },
    {
      id: 'retina',
      name: 'Retina',
      finish: 'retina',
      enclosed: true,
      explode: [2.2, 0, 0],
      stage: [0.1, 0.8],
      anchor: [1.25, 0.55, 0.95],
      summary: 'The living screen at the back, where light becomes a nerve signal.',
      purpose:
        'About 5 million cones see colour and detail in good light. About 90 million rods see in the dark.[^photoreceptors]',
      material: 'Several thin layers of nerve cells with the rods and cones at the back.[^retina]',
      process:
        'Rods and cones pass their signals to other nerve cells, which begin to process the image before it leaves the eye.[^retina]',
      rationale:
        'Detail is not spread evenly. A small pit called the fovea is packed with cones for sharp central vision, which is why your eyes keep moving as you read.[^retina]',
      failure:
        'If it comes away from the layer behind, it loses part of its supply and sight goes with it. A detached retina is an emergency.',
      relations: [
        { to: 'optic-nerve', how: 'sends its signals out through it' },
        { to: 'choroid', how: 'takes oxygen for its outer layers from it' },
      ],
    },
    {
      id: 'choroid',
      name: 'Choroid',
      finish: 'choroid',
      enclosed: true,
      explode: [3.6, 0, 0],
      stage: [0.2, 0.9],
      anchor: [0.9, 1.1, 0.9],
      summary: 'A dark, blood-rich coat between the retina and the white of the eye.',
      purpose: 'It brings oxygen and nourishment to the outer layers of the retina.[^choroid]',
      material:
        'Layers of blood vessels coloured by the dark pigment melanin.[^choroid] It is less than half a millimetre thick, and drawn thicker here.[^choroid-thickness]',
      process:
        'Larger vessels lie on the outside and finer ones nearer the retina, so the blood is spread into a thin sheet where it is needed.[^choroid]',
      rationale:
        'The dark pigment soaks up stray light. Without it, reflections inside the eye would confuse the image, for the same reason a camera is black inside.[^choroid]',
      failure:
        'Where melanin is missing, as in albinism, vision is often poor.[^choroid] The choroid can also bleed or grow unwanted vessels under the retina.',
      relations: [
        { to: 'retina', how: 'feeds it from behind' },
        { to: 'sclera', how: 'lines the inside of it' },
      ],
    },
    {
      id: 'sclera',
      name: 'Sclera',
      finish: 'sclera',
      explode: [5.2, 0, 0],
      stage: [0.3, 1],
      anchor: [0.3, 1.2, 1.45],
      summary: 'The white of the eye: a tough shell that keeps everything in shape.',
      purpose:
        'It holds the pressure of the eye, keeps its parts in line and gives the muscles something to pull on.[^sclera]',
      material:
        'Dense collagen, about 1 millimetre thick at the back and 0.3 just behind where the straight muscles attach.[^sclera]',
      process:
        'In children it is thinner and lets some of the pigment beneath show through, so it can look slightly blue.[^sclera]',
      rationale:
        'Its collagen fibres are uneven and tangled, which scatters light and looks white. Those in the cornea are regular, which lets light through.[^sclera]',
      failure:
        'If the eye grows too long, the image falls in front of the retina and distant things blur. That is short sight.',
      relations: [
        { to: 'cornea', how: 'becomes clear and turns into it at the front' },
        { to: 'rectus-muscles', how: 'anchors their tendons' },
      ],
    },
    {
      id: 'optic-nerve',
      name: 'Optic nerve',
      finish: 'fibrous',
      explode: [6.6, 0, 0],
      stage: [0.35, 1],
      anchor: [2.7, -0.75, 0.2],
      summary: 'The cable that carries the picture to the brain.',
      purpose:
        'It gathers the output of the retina into one bundle and takes it out through the back of the eye.[^optic-nerve]',
      material:
        'Between 770,000 and 1.7 million nerve fibres, insulated with myelin and wrapped in the same membranes as the brain.[^optic-nerve]',
      process:
        'The fibres run across the inner face of the retina, meet at the optic disc and turn out through the wall together.[^optic-nerve]',
      rationale:
        'There are far fewer fibres than light-sensing cells, so the retina must sum up what it sees first.[^optic-nerve] At the fovea each cone has a line of its own. Towards the edge, many cells share one fibre.[^vision]',
      failure:
        'Where it leaves there are no rods or cones, which gives every healthy eye a blind spot. Glaucoma damages the fibres themselves, and they do not grow back.[^optic-nerve]',
      relations: [
        { to: 'retina', how: 'is made of fibres from its cells' },
        { to: 'sclera', how: 'passes through its back wall' },
      ],
    },
    {
      id: 'rectus-muscles',
      name: 'Rectus muscles',
      count: 4,
      finish: 'muscle',
      explode: [5.2, 0, 0],
      stage: [0.4, 1],
      anchor: [0.6, 1.95, 0.4],
      summary: 'Four flat straps that aim the eye up, down, left and right.',
      purpose:
        'Each one pulls its side of the eye backwards, so the eye turns to face that way. Two oblique muscles, not drawn, add roll.[^muscles]',
      material:
        'Muscle about 40 millimetres long, ending in a flat tendon.[^muscles] Shortened here at the back.',
      process:
        'All four start from one ring of tendon at the back of the eye socket and spread forwards round the globe.[^muscles]',
      rationale:
        'They work in opposing pairs. One can only turn the eye if its opposite lets go, which makes the movement fast and exact.',
      failure:
        'If the muscles of the two eyes do not work together, the eyes point in different directions. This is called strabismus, or a squint.[^muscles]',
      relations: [
        { to: 'sclera', how: 'attach to it in front of its widest part' },
        { to: 'optic-nerve', how: 'surround it behind the eye' },
      ],
    },
  ],
  sources: {
    eye: wiki('Human eye', 'Human_eye'),
    cornea: wiki('Cornea', 'Cornea'),
    iris: wiki('Iris (anatomy)', 'Iris_(anatomy)'),
    'ciliary-body': wiki('Ciliary body', 'Ciliary_body'),
    zonule: wiki('Zonule of Zinn', 'Zonule_of_Zinn'),
    lens: wiki('Lens (vertebrate anatomy)', 'Lens_(vertebrate_anatomy)'),
    accommodation: wiki('Accommodation (vertebrate eye)', 'Accommodation_(vertebrate_eye)'),
    vitreous: wiki('Vitreous body', 'Vitreous_body'),
    retina: wiki('Retina', 'Retina'),
    choroid: wiki('Choroid', 'Choroid'),
    sclera: wiki('Sclera', 'Sclera'),
    'optic-nerve': wiki('Optic nerve', 'Optic_nerve'),
    muscles: wiki('Extraocular muscles', 'Extraocular_muscles'),
    ophthalmoscopy: wiki('Ophthalmoscopy', 'Ophthalmoscopy'),
    vision: {
      title: 'Anatomy and Physiology 2e, 14.1 Sensory Perception',
      publisher: 'OpenStax',
      url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception',
      licence: 'CC BY-NC-SA 4.0',
    },
    photoreceptors: {
      title: 'Human photoreceptor topography',
      publisher: 'The Journal of Comparative Neurology, 1990',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2324310/',
      licence: 'Only the abstract was read',
    },
    'choroid-thickness': {
      title: 'Evaluation of choroidal thickness in light-coloured eyes',
      publisher: 'European Journal of Ophthalmology, 2022',
      url: 'https://doi.org/10.1177/11206721211029470',
      licence: 'Only the abstract was read',
    },
  },
} satisfies ExhibitInput;

import { hasProjectTitle } from './projectSearch.js';

export const workDisciplines = ['Robotics', 'Propulsion', 'Avionics', 'Vibrations', 'Software', 'Aerodynamics', 'Structures', 'Thermal', 'Mechanisms', 'Fluid Systems', 'CFD'];

// Personal profile; project details and contact fields can be filled in later.
export const initialContent = {
  name: 'Ashira Sahunalu',
  role: 'Mechanical Engineering',
  institution: 'University of Georgia',
  degree: 'B.S. in Mechanical Engineering',
  standing: 'Sophomore',
  gpa: '3.81 / 4.00',
  citizenship: 'U.S. Citizen',
  introduction: '',
  // Your personal introduction, displayed in the About me section. Use \n between paragraphs.
  about: 'Hello, my name is Ashira Sahunalu. I’m a sophomore studying mechanical engineering at the University of Georgia. I love engineering, especially working on structures and fluid systems, designing parts, and running simulations. I hope you enjoy my portfolio!',
  currently: 'Sophomore · Mechanical Engineering student',
  currentWork: 'I work on chassis and aerodynamics for the UGA Motorsports Formula SAE IC team. I’m also working on IREC with AIAA at UGA.',
  skills: ['SolidWorks', 'Autodesk Inventor', 'Ansys Fluent', 'Ansys Mechanical', 'Python', 'MATLAB / Simulink'],
  location: '', portrait: '/images/ashira-sahunalu-portrait.jpg',
  landingPhotos: [], resumeUrl: '/ashira-sahunalu-resume.pdf', email: 'ash1ra@icloud.com', schoolEmail: 'as76896@uga.edu', linkedinUrl: 'https://www.linkedin.com/in/ashira-sahunalu/', githubUrl: '',
  // date: YYYY-MM-DD (or YYYY-MM / YYYY); hero selects the newest titled project.
  // If dates are empty, array order is used. Unfilled project fields stay blank.
  // Project span: startDate/endDate accept YYYY-MM-DD, YYYY-MM, or YYYY.
  // Set ongoing: true for an end label of Present. Keep these blank until ready.
  // disciplines supports multiple tags. parentId links a subproject to its main project.
  // Blank Software slot 07 demonstrates a subproject of blank Robotics slot 05.
  // derivedFrom: [{ projectId: 'older-main-id', type: 'continuation' or 'inspiration' }].
  // Add only explicit main-project origins; no relationships are inferred.
  // tags: optional project-specific skills/methods; add these when configuring real projects.
  // resultMetrics: [{ label, value }]; label the conditions and evidence type with each value.
  // files: [{ name, url, size?, description? }]; fileGroups: [{ id, name, notes, files: [...] }].
  // Published URLs point to assets in public/ or an external file host. Browser imports stay local.
  projects: [
    {
      id: 'g26-intake-v1',
      title: 'G26 Intake Internal Flow',
      disciplines: ['Fluid Systems', 'CFD'],
      summary: 'I used Ansys Fluent to map static pressure, velocity, and turbulence intensity through the UGA Motorsports G26 intake as a baseline for the next Formula SAE car.',
      date: '2026-11',
      startDate: '2026-10',
      ongoing: true,
      contribution: 'Hand calculations, fluid-domain meshing, Fluent setup, and post-processing',
      tools: 'Ansys Meshing · Ansys Fluent · Steady-state CFD',
      image: '/projects/g26-intake/velocity-pathlines.webp',
      imageAlt: 'Velocity pathlines showing acceleration through the G26 intake restrictor and circulation in the plenum.',
      imageFit: 'contain',
      coverImages: [
        '/projects/g26-intake/velocity-pathlines.webp',
        '/projects/g26-intake/static-pressure-pathlines.webp',
        '/projects/g26-intake/turbulence-intensity-pathlines.webp'
      ],
      images: [
        {
          src: '/projects/g26-intake/velocity-pathlines.webp',
          detailSrc: '/projects/g26-intake/velocity-pathlines-detail.webp',
          coverSrc: '/projects/g26-intake/velocity-pathlines-cover.webp',
          alt: 'Velocity pathlines showing acceleration through the G26 intake restrictor and circulation in the plenum.',
          caption: 'Velocity pathlines',
          description: 'The flow accelerates through the restrictor, slows as it enters the plenum, and turns down into the four runners.'
        },
        {
          src: '/projects/g26-intake/static-pressure-pathlines.webp',
          detailSrc: '/projects/g26-intake/static-pressure-pathlines-detail.webp',
          coverSrc: '/projects/g26-intake/static-pressure-pathlines-cover.webp',
          alt: 'Intake pathlines colored by static pressure, showing a drop across the restrictor and recovery into the plenum.',
          caption: 'Static-pressure pathlines'
        },
        {
          src: '/projects/g26-intake/turbulence-intensity-pathlines.webp',
          detailSrc: '/projects/g26-intake/turbulence-intensity-pathlines-detail.webp',
          coverSrc: '/projects/g26-intake/turbulence-intensity-pathlines-cover.webp',
          alt: 'Turbulence-intensity pathlines through the restrictor, diffuser, plenum, and four runners.',
          caption: 'Turbulence-intensity pathlines'
        },
        {
          src: '/projects/g26-intake/intake-fluid-domain.webp',
          detailSrc: '/projects/g26-intake/intake-fluid-domain-detail.webp',
          coverSrc: '/projects/g26-intake/intake-fluid-domain-cover.webp',
          alt: 'Intake fluid domain showing the restrictor, diffuser, plenum, and four runners.',
          caption: 'G26 intake fluid domain'
        },
        {
          src: '/projects/g26-intake/intake-fluid-mesh.webp',
          detailSrc: '/projects/g26-intake/intake-fluid-mesh-detail.webp',
          alt: 'External view of the meshed fluid domain, from the restrictor inlet through all four runner exits.',
          caption: 'Full intake mesh'
        },
        {
          src: '/projects/g26-intake/mesh-skewness.webp',
          detailSrc: '/projects/g26-intake/mesh-skewness-detail.webp',
          alt: 'Ansys skewness summary for the intake mesh.',
          caption: 'Mesh skewness statistics'
        },
        {
          src: '/projects/g26-intake/mesh-orthogonal-quality.webp',
          detailSrc: '/projects/g26-intake/mesh-orthogonal-quality-detail.webp',
          alt: 'Ansys orthogonal quality summary for the intake mesh.',
          caption: 'Mesh orthogonal quality statistics'
        },
        {
          src: '/projects/g26-intake/mesh-transition.webp',
          detailSrc: '/projects/g26-intake/mesh-transition-detail.webp',
          alt: 'Annotated mesh cross-section showing the transition from near-wall inflation layers to the core mesh.',
          caption: 'Near-wall mesh transition flagged for review'
        }
      ],
      documents: [{
        id: 'v1-report',
        title: 'V1 report',
        url: '/projects/g26-intake/g26-internal-flow-intake-simulation-v1.pdf',
        pages: [
          '/projects/g26-intake/report/page-01.webp',
          '/projects/g26-intake/report/page-02.webp',
          '/projects/g26-intake/report/page-03.webp',
          '/projects/g26-intake/report/page-04.webp',
          '/projects/g26-intake/report/page-05.webp',
          '/projects/g26-intake/report/page-06.webp',
          '/projects/g26-intake/report/page-07.webp',
          '/projects/g26-intake/report/page-08.webp'
        ],
        textUrl: '/projects/g26-intake/report/text.json'
      }],
      problem: 'Before changing the intake for next season’s car, I wanted to understand how air moved through the current design. The powertrain team can use these results to compare design changes once it decides on the next car’s priorities.',
      approach: 'I meshed the full air passage with near-wall inflation layers and a tetrahedral core, then ran a steady-state SST k–ω simulation in Ansys Fluent. I used the specified total outlet flow of 0.0705 kg/s across the four runners. For the inlet, I used hand calculations to estimate 3.6% turbulence intensity, paired it with a 32 mm hydraulic diameter, and entered an assumed −3.30 kPa in Fluent’s Supersonic/Initial Gauge Pressure field.',
      analysis: 'I compared pathlines colored by static pressure, velocity magnitude, and turbulence intensity on the 32.83-million-element V1 mesh. I also checked inlet and grouped outlet mass-flow and total-pressure monitors alongside the solver residuals.',
      results: 'Flow accelerated through the restrictor, then slowed and circulated in the plenum. Static pressure dropped at the restriction and partly recovered downstream. Turbulence intensity was higher near the throat and along the expanding jet. Continuity residuals still oscillated after 500 iterations, so I’m treating the reported pressure loss as preliminary.',
      resultMetrics: [
        { label: 'Preliminary total-pressure drop', value: '5.40 kPa' },
        { label: 'Reported inlet mass flow', value: '0.07032 kg/s' },
        { label: 'Mass-flow imbalance', value: '0.249%' }
      ],
      reflection: 'For the next revision I flagged the transition between the inflation layers and the core mesh. I also want to check mesh sensitivity and track each runner separately so I can compare the flow distribution across the four outlets.',
      tags: ['Formula SAE', 'Ansys Fluent', 'Internal flow']
    },
    {
      id: 'g27-nosecone',
      title: 'G27 Nosecone Aerodynamics',
      disciplines: ['Aerodynamics', 'CFD'],
      summary: 'I simulated airflow around the G26 Formula SAE nosecone at 20 m/s in Ansys Fluent, then used those results to guide my analysis of the G27 nosecone. The goal is to reduce drag and tune downforce while keeping the nosecone compatible with the chassis.',
      startDate: '2026-11',
      ongoing: true,
      workInProgress: true,
      contribution: 'Nosecone baseline CFD and aerodynamic analysis',
      tools: 'Ansys Fluent',
      tags: ['Formula SAE', 'Ansys Fluent']
    },
    {
      id: 'rafiki-liquid-rocket-engine',
      title: 'Rafiki Liquid Rocket Engine',
      disciplines: ['Propulsion', 'CFD'],
      summary: 'I’m working on injector and nozzle CFD for Rafiki, the liquid bipropellant engine for UGA IREC’s Church rocket.',
      startDate: '2026-11',
      ongoing: true,
      workInProgress: true,
      contribution: 'Injector and nozzle CFD',
      tools: 'Ansys Fluent',
      tags: ['UGA IREC', 'Ansys Fluent']
    },
    {
      id: 'cubesat-4u',
      title: '4U CubeSat Chassis Design',
      disciplines: ['Structures'],
      summary: 'I designed a 4U CubeSat chassis in Autodesk Inventor for UGA’s Small Satellite Research Laboratory take-home project. Two identical aluminum halves form the frame, with bolt-on panels for access to each bay.',
      image: '/projects/cubesat-4u/assembled-chassis.webp',
      imageAlt: 'Isometric CAD view of the assembled aluminum CubeSat chassis.',
      imageFit: 'contain',
      coverImages: ['/projects/cubesat-4u/assembled-chassis.webp', '/projects/cubesat-4u/exploded-assembly.webp'],
      images: [
        {
          src: '/projects/cubesat-4u/assembled-chassis.webp',
          coverSrc: '/projects/cubesat-4u/assembled-chassis-cover.webp',
          alt: 'Isometric CAD view of the assembled aluminum CubeSat chassis with four corner rails.',
          caption: 'Assembled 4U chassis'
        },
        {
          src: '/projects/cubesat-4u/exploded-assembly.webp',
          alt: 'Exploded CAD drawing with the two half-frames, plates, and panels laid out around the chassis centerline.',
          caption: 'Exploded assembly showing how the midplates and endplates join the two half-frames'
        },
        {
          src: '/projects/cubesat-4u/half-frame.webp',
          alt: 'One longitudinal half-frame with integral corner rails and four open bays.',
          caption: 'Half-frame with integrated rails'
        },
        {
          src: '/projects/cubesat-4u/midplate.webp',
          alt: 'Square midplate with four diagonal ribs and a central mounting boss.',
          caption: 'Midplate and equipment mount'
        },
        {
          src: '/projects/cubesat-4u/endplate.webp',
          alt: 'Endplate with raised corner pads and an open center.',
          caption: 'Endplate with dispenser contact pads'
        },
        {
          src: '/projects/cubesat-4u/end-bay-panel.webp',
          alt: 'Removable end-bay panel with diagonal ribs.',
          caption: 'End-bay panel'
        },
        {
          src: '/projects/cubesat-4u/side-panel.webp',
          alt: 'Removable side panel with diagonal ribs around the central opening.',
          caption: 'Side panel'
        }
      ],
      date: '2026-09-21',
      timeframe: 'Sep 2026',
      contribution: 'Chassis design and CAD assembly',
      tools: 'Autodesk Inventor 2024 · CubeSat Design Specification Rev. 14.1',
      problem: 'The project called for a 4U chassis with at least five unique parts, designed for manufacturing. I used a 100 × 100 × 454 mm envelope, keeping the cross-section at 100 × 100 mm and estimating the length by interpolating between the 3U and 6U reference sizes.',
      approach: 'I split the 6061-T6 aluminum chassis lengthwise into two identical halves so the inside faces would be easier to machine and reach during assembly. The midplates and endplates fasten to both halves, and removable panels bolt to the frame so each bay can be opened on its own. I used fillets at inside corners and chamfers along outside edges.',
      analysis: 'I used Cal Poly’s CubeSat Design Specification Rev. 14.1 to guide the dispenser interface. I modeled continuous corner rails with 8.5 mm-wide contact faces and 1 mm edge radii, plus 8 × 8 mm end pads. I recessed the panels inside the rail faces and left openings in the frame for venting.',
      results: 'The finished CAD assembly uses five unique custom parts and two standard screw sizes. Inventor estimated the chassis mass at 1.728 kg with fasteners.',
      resultMetrics: [
        { label: 'CAD mass with fasteners', value: '1.728 kg' },
        { label: 'Unique custom parts', value: '5' },
        { label: 'Standard screw sizes', value: '2' }
      ],
      reflection: 'Splitting the frame made the inside easier to reach and left a long seam to tie together. The three midplates join the halves and give me equipment mounting points without separate brackets. I overbuilt parts of the frame, and the chassis came in above the mass target I estimated from reference designs. Next time, I’d set a mass budget early and weigh it alongside stiffness, machining, dispenser fit, and access during assembly.',
      tags: ['Autodesk Inventor', 'CAD', 'Mechanical packaging', 'Design for manufacture']
    },
    {
      id: 'cadathon-suspension',
      title: 'CSM Suspension System',
      disciplines: ['Mechanisms', 'Vibrations', 'Structures'],
      summary: 'Our team won Best Automobile Design at the UGAHacks CADathon with a passive, variable-stiffness end link for a MacPherson suspension. The design used a countersnapping mechanism to explore how the suspension could adapt to changing loads.',
      image: '/projects/cadathon/suspension-assembly.jpg',
      imageAlt: 'CAD rendering of the MacPherson suspension assembly with the orange countersnapping end link.',
      imageFit: 'contain',
      coverImages: ['/projects/cadathon/suspension-assembly.jpg', '/projects/cadathon/cartridge-section.jpg'],
      images: [
        {
          src: '/projects/cadathon/suspension-assembly.jpg',
          coverSrc: '/projects/cadathon/suspension-assembly-cover.webp',
          alt: 'Three-quarter CAD view of the wheel, strut, and orange end link.',
          caption: 'MacPherson assembly with the countersnapping end link',
          description: 'The orange cartridge sits in the load path between the strut and anti-roll bar.'
        },
        {
          src: '/projects/cadathon/suspension-front.jpg',
          alt: 'Front CAD view of the strut and the end link connecting it to the anti-roll bar.',
          caption: 'Front view of the suspension assembly',
          description: 'We used the assembly to check how the cartridge fit alongside the wheel, strut, and anti-roll bar.'
        },
        {
          src: '/projects/cadathon/cartridge-section.jpg',
          alt: 'Cross-section of the end link showing the spring elements inside the orange cartridge.',
          caption: 'Countersnapping cartridge cross-section',
          description: 'The section shows the internal elastic elements and the attachment eyes at each end.'
        }
      ],
      modelUrl: '/projects/cadathon/macpherson-csm.glb',
      modelFormat: 'glb',
      modelPreviewUrl: '/projects/cadathon/macpherson-csm-preview.glb',
      date: '2026-10',
      timeframe: 'Oct 2026 · 30-hour CADathon',
      contribution: 'CADathon team member · Suspension concept and CAD submission',
      tools: 'Onshape · Literature review · CAD assembly and cross-sections',
      problem: 'An anti-roll bar helps keep a car level in a turn, but it also couples the left and right suspension. That can be a downside when one wheel hits a bump. We wanted to see whether the end link could change its stiffness on its own as the load changed, without sensors, motors, or electronic controls.',
      approach: 'We started by reading about countersnapping structures. These are elastic mechanisms that can switch configurations and briefly shorten as tension increases. We sketched how to package that behavior into a cartridge that could replace the standard anti-roll-bar end link.\n\nIn Onshape, we integrated the cartridge into a right-front MacPherson assembly. We used section and exploded views to work through how the elastic elements fit together, how the connection articulates, and how the load travels through the cartridge. We selected 17-7 PH stainless spring strip in the CH900 condition as a candidate material.',
      analysis: 'We looked at how switching between configurations would change the end link’s tangent stiffness, or how much it resists a small movement at a given load. A change in stiffness can shift a vibration mode’s natural frequency. Whether that shift matters at the vehicle level also depends on the stiffness of the anti-roll bar and the rest of the suspension.\n\nThe CAD study covered the packaging and load path. Nonlinear structural analysis and a vehicle dynamics model would be the next steps to quantify the stiffness change and its effect on ride response.',
      results: 'We submitted the suspension assembly, the cartridge design, and a demo within the 30-hour CADathon. Our team won Best Automobile Design at the first UGAHacks CADathon.',
      resultMetrics: [
        { label: 'CADathon duration', value: '30 hours' },
        { label: 'Award', value: 'Best Automobile Design' }
      ],
      reflection: 'This project got me thinking about how much you can do with geometry alone. The end link changes how the suspension responds to load, while the damper still handles energy dissipation. Taking the idea from a paper into a real suspension layout made me pay more attention to packaging, joint motion, and how the rest of the assembly affects what the mechanism can do.',
      collaborators: [
        { name: 'Darren Chen', role: 'CADathon teammate', profileUrl: 'https://www.linkedin.com/in/darrenchen-/' },
        { name: 'Zion Park', role: 'CADathon teammate', profileUrl: 'https://www.linkedin.com/in/zion-park1/' },
        { name: 'Samson Lee', role: 'CADathon teammate', profileUrl: 'https://www.linkedin.com/in/samson-lee-uga/' }
      ],
      links: [
        { label: 'Watch the demo', url: 'https://www.youtube.com/watch?v=3luUk7rhz4s' },
        { label: 'Read the CADathon post', url: 'https://lnkd.in/p/g8hYUtAf' }
      ],
      tags: ['Onshape', 'CAD', 'Vehicle dynamics', 'Passive vibration control']
    },
    { id: '05', disciplines: ['Robotics'], parentId: '', title: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '06', disciplines: ['Propulsion'], parentId: '', title: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '08', disciplines: ['Avionics'], parentId: '', title: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '09', disciplines: ['Vibrations'], parentId: '', title: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '07', disciplines: ['Software'], parentId: '05', title: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '01', title: '', disciplines: ['Aerodynamics'], parentId: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    {
      "id": "02",
      "title": "Optimization of Geometries in Lunar Rovers",
      "disciplines": [
        "Structures",
        "Thermal",
        "Mechanisms"
      ],
      "parentId": "",
      "summary": "Designed a bio-inspired lunar rover wheel and evaluated its geometry through structural and thermal simulations, alongside physical load testing of a 3D-printed prototype.",
      "image": "/projects/lunar-rover/wheel-exploded.jpg",
      "imageFit": "contain",
      "imageAlt": "Exploded CAD view of the lunar rover wheel, showing the compliant exterior, treads, eight-spoke hub, rods, and fasteners.",
      "images": [
        {
          "src": "/projects/lunar-rover/wheel-exploded.jpg",
          "alt": "Exploded CAD assembly of the lunar rover wheel.",
          "caption": "Wheel assembly — exploded view",
          "description": "CAD figure from the AIAA Region II conference presentation. The intended design combines an Aluminum 6061-T6 eight-spoke hub with a Ti-Al-Cr shape memory alloy exterior."
        },
        {
          "src": "/projects/lunar-rover/wheel-front-view.png",
          "alt": "Assembled wheel CAD model with external treads and an eight-spoke central hub.",
          "caption": "Assembled wheel geometry",
          "description": "Front view of the wheel geometry from the conference presentation."
        },
        {
          "src": "/projects/lunar-rover/hub-deformation.jpg",
          "alt": "Ansys total deformation contour of the simplified eight-spoke hub.",
          "caption": "Structural and thermal analysis",
          "description": "Ansys total deformation plot from the presentation. The analysis used a simplified hub model; the outer shell and bolts were removed."
        },
        {
          "src": "/projects/lunar-rover/ansys-total-deformation.jpg",
          "alt": "Ansys total deformation contour of the wheel hub, with a maximum of 2.2825e-5 metres.",
          "caption": "Ansys — total deformation",
          "description": "Static structural result. Maximum total deformation: 2.2825 × 10⁻⁵ m (22.825 μm)."
        },
        {
          "src": "/projects/lunar-rover/ansys-elastic-strain.jpg",
          "alt": "Ansys equivalent elastic strain contour of the wheel hub, with a maximum of 0.00010217 metres per metre.",
          "caption": "Ansys — equivalent elastic strain",
          "description": "Static structural result. Maximum equivalent elastic strain: 0.00010217 m/m."
        },
        {
          "src": "/projects/lunar-rover/ansys-von-mises-stress.jpg",
          "alt": "Ansys equivalent von Mises stress contour of the wheel hub, with a maximum of 6.6752e6 pascals.",
          "caption": "Ansys — equivalent stress",
          "description": "Static structural result. Maximum equivalent (von Mises) stress: 6.6752 × 10⁶ Pa (6.6752 MPa)."
        },
        {
          "src": "/projects/lunar-rover/prototype-test.jpg",
          "alt": "Blue and black printed wheel prototype on a test bench beside a force gauge reading 40.0.",
          "caption": "Prototype test setup",
          "description": "Physical load test of the PETG/TPU half-wheel prototype. The assembly supported 40 lbf with no visible or audible damage; its exterior deformed as load increased. The printed materials were surrogates for the proposed metal/SMA construction."
        }
      ],
      "date": "2026-03",
      "modelUrl": "/projects/lunar-rover/lunar-rover-wheel-assembly.glb",
      "modelFormat": "glb",
      "modelPreviewUrl": "/projects/lunar-rover/lunar-rover-wheel-preview.glb",
      "year": "2026",
      "contribution": "Lead Design & Simulation Engineer; lead author of the final engineering optimization paper.",
      "organization": "University of Georgia AIAA",
      "tools": "Onshape · Ansys Mechanical · SolidWorks Simulation",
      "timeframe": "",
      "startDate": "2025-10",
      "endDate": "2026-03",
      "ongoing": false,
      "problem": "NASA’s Rock and Roll with NASA Challenge called for a lightweight, compliant rover wheel that could absorb obstacle loads and maintain traction over jagged rocks and loose, abrasive regolith. Key performance targets included operation at speeds up to 24 km/h, a minimum load capacity of 256 N per wheel, and a service life of 1,000 km. The concept also needed to fit the MicroChariot hub interface and accommodate the Moon’s temperature extremes. These requirements framed the project’s design and evaluation.",
      "approach": "My team and I researched existing rover wheels and looked at how animals move through loose soil. We wanted the wheel to grip loose lunar soil without sinking or kicking up too much dust. We chose a camel hoof shape with a concave profile to guide soil inward and compact it under the wheel. We took inspiration from ostrich toes for the treads, which were designed to grip loose soil and uneven terrain.\n\nWe looked at how changing the spoke count and tread count would affect the wheel. We went with eight spokes instead of six to shorten the unsupported spans and keep the wheel’s stiffness more consistent as it rolls. We also went from an early design with more than 56 treads to 28. Too many treads would keep the outer shell from flexing as intended, and too few would reduce traction.",
      "analysis": "In Ansys Mechanical, we isolated the Aluminum 6061-T6 eight-spoke hub by removing the exterior shell and bolts. A 256 N load represented the rover load transferred through the axle, with supports at the spoke connections. We evaluated the hub at −130 °C and 120 °C, comparing equivalent stress, elastic strain, and total deformation under cold and hot temperature conditions. These were prescribed-temperature structural cases, rather than a complete lunar heat-transfer model.\n\nIn SolidWorks Simulation, we represented obstacle contact using static bump-load cases. We varied the contact-patch angle from 20° to 60° at 400 N, then held it at 30° while increasing the bump force from 400 N to 8,000 N. The model included the 256 N rover load and lunar gravity; we examined stress, displacement, and factor of safety.\n\nWe also physically tested a printed half-wheel prototype, using PETG for the rigid hub and TPU for the compliant exterior. We leveled the assembly, applied controlled weights in 5 lbf increments through a beam at the hub, and used a force gauge to assess the load response and visible deformation.",
      "results": "The Ansys load-and-temperature cases returned reported factors of safety of 45.09 at −130 °C and 16.07 at 120 °C under the 256 N load. The SolidWorks 8,000 N static bump-load case returned a factor of safety of 1.669.\n\nDuring physical testing, the PETG/TPU half-wheel prototype supported 40 lbf with no visible or audible damage. The compliant exterior visibly deformed as load increased, while the central hub showed no observed cracking or yielding. This provided preliminary evidence of the geometry’s load response; the printed materials were surrogates for the proposed metal/SMA construction. Full-wheel traction, speed, and service-life testing remained future work.\n\nThe project culminated in a published engineering paper and selection to present the team’s findings at the AIAA Region II Student Conference.",
      "resultMetrics": [
        { "label": "Factor of safety at −130 °C and 256 N", "value": "45.09" },
        { "label": "Factor of safety at 120 °C and 256 N", "value": "16.07" },
        { "label": "Factor of safety at an 8,000 N static bump load", "value": "1.669" },
        { "label": "Physical load on the printed half-wheel", "value": "40 lbf" }
      ],
      "reflection": "This was my first research paper. I learned the basics of Ansys Mechanical, got better at Onshape, and got a feel for the research and development process. I also learned how to check a design in different ways. Simulations helped us study different loads and temperatures, and testing the printed prototype let us see how the wheel actually deformed under load.\n\nWriting the paper taught me how to document our decisions and explain the work. Presenting it at the AIAA Region II Student Conference gave me practice talking through what we did and why.",
      "collaborators": [
        {
          "name": "Preston Jude Wissler",
          "role": "Co-author",
          "profileUrl": "https://www.linkedin.com/in/preston-wissler/"
        },
        {
          "name": "Connor Everette James",
          "role": "Co-author",
          "profileUrl": "https://www.linkedin.com/in/connor--james/"
        },
        {
          "name": "Lee Whaley Graber",
          "role": "Co-author",
          "profileUrl": "https://www.linkedin.com/in/lee-graber-70bbb1380/"
        },
        {
          "name": "Brooklyn Schnupp",
          "role": "Principal Investigator (PI)",
          "profileUrl": "https://www.linkedin.com/in/brooklyn-schnupp/"
        }
      ],
      "codeSnippets": [],
      "files": [],
      "fileGroups": [],
      "tags": [
        "CAD",
        "FEA",
        "Structural analysis",
        "Thermal analysis",
        "Bio-inspired design",
        "Onshape",
        "Ansys Mechanical",
        "SolidWorks Simulation"
      ],
      "derivedFrom": [],
      "publicationUrl": "https://arc.aiaa.org/doi/10.2514/6.2026-112794",
      "documents": [
        {
          "id": "conference-slides",
          "title": "Conference slides",
          "kind": "slides",
          "url": "/projects/lunar-rover/aiaa-2026-presentation.pdf",
          "pages": [
            "/projects/lunar-rover/conference-slides/page-01.webp",
            "/projects/lunar-rover/conference-slides/page-02.webp",
            "/projects/lunar-rover/conference-slides/page-03.webp",
            "/projects/lunar-rover/conference-slides/page-04.webp",
            "/projects/lunar-rover/conference-slides/page-05.webp",
            "/projects/lunar-rover/conference-slides/page-06.webp",
            "/projects/lunar-rover/conference-slides/page-07.webp",
            "/projects/lunar-rover/conference-slides/page-08.webp",
            "/projects/lunar-rover/conference-slides/page-09.webp",
            "/projects/lunar-rover/conference-slides/page-10.webp",
            "/projects/lunar-rover/conference-slides/page-11.webp",
            "/projects/lunar-rover/conference-slides/page-12.webp",
            "/projects/lunar-rover/conference-slides/page-13.webp",
            "/projects/lunar-rover/conference-slides/page-14.webp",
            "/projects/lunar-rover/conference-slides/page-15.webp",
            "/projects/lunar-rover/conference-slides/page-16.webp",
            "/projects/lunar-rover/conference-slides/page-17.webp",
            "/projects/lunar-rover/conference-slides/page-18.webp",
            "/projects/lunar-rover/conference-slides/page-19.webp",
            "/projects/lunar-rover/conference-slides/page-20.webp",
            "/projects/lunar-rover/conference-slides/page-21.webp",
            "/projects/lunar-rover/conference-slides/page-22.webp",
            "/projects/lunar-rover/conference-slides/page-23.webp",
            "/projects/lunar-rover/conference-slides/page-24.webp",
            "/projects/lunar-rover/conference-slides/page-25.webp"
          ],
          "textUrl": "/projects/lunar-rover/conference-slides/text.json"
        }
      ],
      "coverImages": [
        "/projects/lunar-rover/wheel-front-view.png",
        "/projects/lunar-rover/wheel-exploded.jpg",
        "/projects/lunar-rover/ansys-von-mises-stress.jpg"
      ]
    },
    { id: '03', title: '', disciplines: ['Thermal'], parentId: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] },
    { id: '04', title: '', disciplines: ['Mechanisms'], parentId: '', summary: '', image: '', imageAlt: '', images: [], date: '', modelUrl: '', modelFormat: '', year: '', contribution: '', tools: '', timeframe: '', startDate: '', endDate: '', ongoing: false, problem: '', approach: '', analysis: '', results: '', reflection: '', collaborators: [], codeSnippets: [], files: [], fileGroups: [], tags: [], derivedFrom: [] }
  ],
  languages: [
    { name: 'English', proficiency: 'Native' },
    { name: 'Thai', proficiency: 'Native' },
    { name: 'Japanese', proficiency: 'Elementary proficiency' },
    { name: 'German', proficiency: 'Elementary proficiency' }
  ],
  coursework: [
    { code: 'ENGR 2130', title: 'Dynamics', url: 'https://bulletin.uga.edu/Course/Details/4053' },
    { code: 'ENGR 3160', title: 'Fluid Mechanics', url: 'https://bulletin.uga.edu/Course/Details/2533' },
    { code: 'ENGR 3140', title: 'Engineering Thermodynamics', url: 'https://bulletin.uga.edu/Course/Details/2805' },
    { code: 'ENGR 2120', title: 'Statics', url: 'https://bulletin.uga.edu/Course/Details/3044' }
  ],
  certifications: [
    { name: 'SOLIDWORKS Design Professional', issuer: 'SolidWorks Designer', date: 'Aug 2026', credentialId: 'C-TA2U47JHEW' },
    { name: 'Fundamentals of Remote Sensing', issuer: 'NASA', date: 'Oct 2026', credentialId: '5950984074AS' },
    {
      name: 'Theories of Material Failure',
      issuer: 'Ansys',
      date: 'Aug 2026',
      verificationUrl: 'https://innovation.ansys.com/badges/badge/dGhlb3JpZXMtb2YtbWF0ZXJpYWwtZmFpbHVyZS0xNQ%3D%3D'
    },
    { name: 'SOLIDWORKS Simulation Associate', issuer: 'SolidWorks Designer', date: 'Aug 2026', credentialId: 'C-T4EY9QWF2N' }
  ],
  // One organization groups consecutive positions; list the most recent role first.
  experience: [
    { id: 'uga-motorsports', organization: 'UGA Motorsports', organizationUrl: '', logo: '', roles: [
      { id: 'ic-chassis-aerodynamics', title: 'Chassis & Aerodynamics Engineer, Formula SAE Internal Combustion (FSAE IC)', startDate: '2025-08', endDate: '', ongoing: true, description: '' }
    ] },
    { id: 'aiaa-uga', organization: 'AIAA at UGA', organizationUrl: '', logo: '', roles: [
      { id: 'irec-propulsion-engineer', title: 'Propulsion Engineer, International Rocket Engineering Competition (IREC)', startDate: '2026-08', endDate: '', ongoing: true, description: '' },
      { id: 'beginner-rocketry', title: 'Beginner Rocketry Member', startDate: '2026-02', endDate: '2026-05', ongoing: false, description: '' }
    ] },
    { id: 'org-01', organization: '', organizationUrl: '', logo: '', roles: [
    { id: 'role-01', title: '', startDate: '', endDate: '', ongoing: false, description: '' },
    { id: 'role-02', title: '', startDate: '', endDate: '', ongoing: false, description: '' }
  ] }],
  milestones: [ { id: '01', date: '', year: '', projectId: '', title: '', description: '' }, { id: '02', date: '', year: '', projectId: '', title: '', description: '' }, { id: '03', date: '', year: '', projectId: '', title: '', description: '' } ]
};

const courseNumber = course => Number(course.code?.trim().match(/(\d+)[a-z]*$/i)?.[1] ?? 0);

// Keep unfilled templates in the source for future projects, but exclude them
// from every public project surface, including direct links and the journey.
export const portfolioContent = {
  ...initialContent,
  coursework: [...initialContent.coursework].sort((a, b) => courseNumber(b) - courseNumber(a)),
  projects: initialContent.projects.filter(hasProjectTitle),
  milestones: initialContent.milestones.filter(hasProjectTitle),
  experience: initialContent.experience
    .map(group => ({ ...group, roles: group.roles.filter(hasProjectTitle) }))
    .filter(group => group.roles.length)
};

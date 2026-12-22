export type Shot = { src: string; width: number; height: number; alt: string; caption?: string };

export type Project = {
  slug: string;
  name: string;
  /** Short label on the box spine and above the case study title */
  kind: string;
  role: string;
  summary: string;
  stack: string[];
  links: { label: string; href: string }[];
  /** Colours come from the project's own branding */
  color: string;
  ink: string;
  /** Archivo width (62 to 125), so each name fills its spine */
  spineWidth: number;
  cover: Shot & { fit: "phone" | "screen" | "object" };
  about: string;
  built: string[];
  note?: string;
  shots: Shot[];
};

const screen = (name: string, alt: string, caption?: string, height = 900): Shot => ({
  src: `/work/${name}.webp`,
  width: 1440,
  height,
  alt,
  caption,
});

const phone = (name: string, alt: string, caption?: string): Shot => ({
  src: `/work/${name}.webp`,
  width: 585,
  height: 1266,
  alt,
  caption,
});

const render = (name: string, alt: string, caption?: string): Shot => ({
  src: `/work/${name}.webp`,
  width: 1200,
  height: 900,
  alt,
  caption,
});

/** The shelf shows these in order. Add an entry to add a project. */
export const projects: Project[] = [
  {
    slug: "ganapps",
    name: "Ganapps",
    kind: "Event platform",
    role: "Co-founder and full-stack developer",
    summary:
      "An app for finding events nearby, with a web workspace where organizers publish them and check people in.",
    stack: ["Web app", "iOS and Android app", "Backend services"],
    links: [{ label: "Visit ganapps.com", href: "https://ganapps.com" }],
    color: "#a5d30c",
    ink: "#04222c",
    spineWidth: 100,
    cover: {
      src: "/work/ganapps-cover.webp",
      width: 256,
      height: 498,
      alt: "Ganapps on a phone, showing a map of Iloilo City and a nearby food festival",
      fit: "phone",
    },
    about:
      "People browse a map of events around them, save the ones they like and join from their phone. Organizers run the same events from a web workspace. The team won the Mayor’s Innovation Cup, a startup competition in Iloilo City.",
    built: [
      "The server infrastructure and backend services",
      "The organizer web app and the attendee mobile app",
      "Event publishing, registration, QR check-in, announcements and attendee feedback",
    ],
    shots: [
      screen("ganapps", "Ganapps home page with the headline All the ganaps, in one app"),
      screen(
        "ganapps-organizer",
        "The organizer overview with registrations and check-ins over two weeks",
        "Organizers follow registrations and check-ins from the web workspace.",
        499,
      ),
    ],
  },
  {
    slug: "amihan",
    name: "Amihan",
    kind: "Booking website",
    role: "Developer, client project",
    summary:
      "The website for a beach resort and six condo residences across the Philippines, with a booking system behind it.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Vitest", "Playwright", "Vercel"],
    links: [{ label: "Visit theamihan.com", href: "https://www.theamihan.com" }],
    color: "#2b5b43",
    ink: "#f3eee5",
    spineWidth: 122,
    cover: { ...screen("amihan", "Amihan home page listing places to stay beside a map of the Philippines"), fit: "screen" },
    about:
      "Amihan Luxury Estate Collection rents out seven places from Pampanga to Davao. Guests compare them on one page, then book on Airbnb.",
    built: [
      "The public site, from the list of places to each place’s own page",
      "A direct booking flow where guests send a request and staff accept or decline it",
      "Calendar sync with Airbnb and Booking.com, run from Postgres every 15 minutes",
      "A staff dashboard with magic-link sign-in for requests and calendars",
      "Private storage for guests’ ID photos, with consent and scheduled deletion under the Data Privacy Act of 2012",
    ],
    note: "The live site currently sends guests to Airbnb. Direct booking, calendar sync and the dashboard are built and tested, but are not visible on the public site.",
    shots: [screen("amihan", "Amihan home page listing places to stay beside a map of the Philippines")],
  },
  {
    slug: "floyd",
    name: "Floyd",
    kind: "Fish feeder and app",
    role: "Web, iOS and firmware developer, FeedFrendz",
    summary: "A pond feeder that runs on a schedule, and the app that controls it over Bluetooth.",
    stack: ["React", "TypeScript", "Vite", "Capacitor", "Web Bluetooth", "ESP32 (C++)", "Vitest", "Playwright"],
    links: [{ label: "View the code", href: "https://github.com/Jezerwel/floyd-web-app" }],
    color: "#1b1391",
    ink: "#a9e8ff",
    spineWidth: 125,
    cover: { ...phone("floyd-dashboard", "Floyd app dashboard while the feeder’s motors are running"), fit: "phone" },
    about:
      "Floyd drops feed into a fish pond at set times. The same React code runs as a web app and an iOS app, and both talk directly to the ESP32-S3 board inside the feeder.",
    built: [
      "The app: live dashboard, motor controls, feeding schedules, and sensor and feed logs",
      "A typed layer for the firmware’s JSON protocol, with chunked schedule writes, clock sync and automatic reconnection",
      "Firmware work in C++, including Bluetooth pairing that must succeed before the feeder accepts motor, schedule or clock commands",
      "42 unit tests, plus browser checks in Playwright",
    ],
    shots: [
      render("floyd-iso", "3D model of the feeder: a steel drum on a four-legged frame", "The engineering model for the next feeder. It has not been built yet."),
      render("floyd-section", "Cutaway of the feeder showing the hopper, auger and electronics", "A cutaway shows the hopper, the auger and the electronics bay."),
      phone("floyd-dashboard", "Dashboard showing both motors running forward", "Dashboard"),
      phone("floyd-schedule", "Schedule screen with morning, noon and evening feeds", "Schedule"),
      phone("floyd-controls", "Controls screen with a large stop button and speed dial", "Controls"),
    ],
    note: "The app screens show a simulated feeder.",
  },
  {
    slug: "impact-80",
    name: "Impact 80",
    kind: "Keyboard software",
    role: "Solo developer",
    summary: "A small Windows app that changes the lights, keys and macros on an Impact 80 keyboard.",
    stack: ["Rust", "JavaScript", "USB HID (VIA protocol)", "Windows"],
    links: [{ label: "View the code", href: "https://github.com/Jezerwel/impact80-customizer" }],
    color: "#19181d",
    ink: "#bda4ff",
    spineWidth: 82,
    cover: { ...screen("impact80", "Impact 80 lighting page with a 3D keyboard glowing violet", undefined, 964), fit: "screen" },
    about:
      "The keyboard on screen shows lighting changes as you make them. Lights can follow music or the colours on the display, and keep running after the window closes. The first version used Electron. I rewrote it in Rust to make it lighter.",
    built: [
      "Lighting, key remapping, 16 on-board macros, per-app presets and a key tester",
      "Music sync that reacts in 8 ms, down from 35 ms in Electron",
      "60 MB of memory in the tray with music sync, down from 386 MB",
      "A 1.0 MB installer, down from 107.6 MB",
    ],
    note: "Measured on one PC and keyboard with the benchmark script in the repository. The Rust version opens slightly slower and uses about as much memory while its window is open. This is an unofficial project, not made or endorsed by the keyboard’s maker.",
    shots: [
      screen("impact80", "Lighting page with a 3D keyboard, presets and a colour picker", "Lighting", 964),
      screen("impact80-effects", "Live effects page with music sync running", "Music sync and screen match", 964),
    ],
  },
  {
    slug: "amlig",
    name: "AMLIG",
    kind: "Clinic records",
    role: "Full-stack developer, 3-day team hackathon",
    summary: "A desktop prototype for keeping patient records at a provincial clinic, built in three days.",
    stack: ["Electron", "React", "TypeScript", "NestJS", "PostgreSQL", "Prisma", "Vitest", "Playwright"],
    links: [{ label: "View the code", href: "https://github.com/aandremillan10/health-ier" }],
    color: "#1f5fe8",
    ink: "#ffffff",
    spineWidth: 125,
    cover: { ...screen("amlig", "AMLIG patient details page for a fictional patient"), fit: "screen" },
    about:
      "Clinic staff sign in, find a patient and work from one shared record. What each person can see and change depends on their role.",
    built: [
      "Patient summaries, appointments, laboratory orders and results, referrals and family eligibility",
      "Roles and record revisions enforced on the server, with every change logged as an append-only audit event",
      "Date-range CSV reports that refuse to export stale data",
      "A typed bridge between Electron and the backend, with tests for authorization, record history and exports",
    ],
    note: "All patients shown are fictional.",
    shots: [
      screen("amlig", "Patient details page with tabs for vital signs and charts", "A patient record"),
      screen("amlig-list", "Patient search with a warning that two records share a name", "Search warns staff when two patients share a name."),
    ],
  },
  {
    slug: "produkta",
    name: "ProdukTa",
    kind: "Business directory",
    role: "Lead full-stack developer, team project",
    summary: "A public directory of small businesses in Iloilo, for the Department of Trade and Industry.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "Supabase"],
    links: [{ label: "View the code", href: "https://github.com/Team-Errorists-Soft-Dev-Lab/ProdukTa" }],
    color: "#8c430f",
    ink: "#ffe7b0",
    spineWidth: 92,
    cover: {
      src: "/work/produkta-cover.webp",
      width: 900,
      height: 788,
      alt: "ProdukTa artwork with Iloilo landmarks and a Dinagyang dancer",
      fit: "screen",
    },
    about:
      "Visitors browse, search and filter local micro, small and medium enterprises. Staff at DTI Iloilo keep the records up to date.",
    built: [
      "Led full-stack development of the directory",
      "Administrator sign-in and account validation, with session and login error handling",
      "Image management and pagination",
    ],
    note: "The directory screenshot uses sample businesses.",
    shots: [
      screen("produkta", "ProdukTa home page", undefined, 795),
      screen("produkta-directory", "Directory page with search, sector filters and business cards", "Search and sector filters"),
    ],
  },
  {
    slug: "tippost",
    name: "TipPost",
    kind: "Ethereum social app",
    role: "Solo developer",
    summary: "A social app where every like sends the creator a small tip in test ETH.",
    stack: ["Solidity", "Hardhat", "ethers.js", "React", "TypeScript", "Vite", "Tailwind CSS"],
    links: [
      { label: "Open the app", href: "https://tippost-grino.vercel.app" },
      { label: "View the code", href: "https://github.com/Jezerwel/tippost-dapp" },
    ],
    color: "#0b0b0b",
    ink: "#ff5233",
    spineWidth: 112,
    cover: { ...screen("tippost", "TipPost landing page in black and red"), fit: "screen" },
    about:
      "People post images and earn from likes. A smart contract on the Sepolia test network passes each tip straight to the creator.",
    built: [
      "A contract that blocks liking your own post or liking the same post twice",
      "Image posts, MetaMask login and a running total of what each creator has earned",
      "Deployment of both the contract and the web app",
    ],
    shots: [screen("tippost", "TipPost landing page with the line Post content. Get tipped in ETH.")],
  },
  {
    slug: "mathbounty",
    name: "MathBounty",
    kind: "Ethereum bounties",
    role: "Full-stack developer, team of four",
    summary: "Post a math problem with a reward in test ETH. The contract pays whoever solves it.",
    stack: ["Next.js", "TypeScript", "Solidity", "Hardhat", "ethers.js"],
    links: [
      { label: "Open the app", href: "https://math-bounty-web.vercel.app" },
      { label: "View the code", href: "https://github.com/Wisdomous20/MathBounty" },
    ],
    color: "#ff4b14",
    ink: "#140a05",
    spineWidth: 76,
    cover: { ...screen("mathbounty", "MathBounty landing page with the headline Solve math. Earn ETH."), fit: "screen" },
    about:
      "A reward is held in a smart contract on the Sepolia test network until someone submits the right answer or the deadline passes.",
    built: [
      "Live on-chain statistics on the landing page",
      "Recovery of bounty details and wallet state",
      "Feedback when an answer is submitted",
      "Refunds for bounties that expire",
    ],
    shots: [
      screen("mathbounty", "MathBounty landing page with a grid background"),
      screen("mathbounty-list", "Open bounties listed as cards with their rewards", "Open bounties", 648),
    ],
  },
];

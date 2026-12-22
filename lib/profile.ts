export const profile = {
  name: "Jezerwel Griño",
  email: "jezerwel.grino@gmail.com",
  github: "https://github.com/Jezerwel",
  linkedin: "https://www.linkedin.com/in/jezerwel-gri%C3%B1o",
  resume: "/jezerwel-grino-resume.pdf",
};

export const jobs = [
  {
    company: "Allutional",
    about: "Insurance enrollment platform",
    roles: [
      {
        title: "Full Stack Developer",
        dates: "Aug – Oct 2026",
        points: [
          "Built admin dashboard and customer directory features, including phone-number search, association management and automated Business Sense accounts.",
          "Added switching between credit card and ACH payments, and fixed billing displays and membership workflows. Every change went through QA, UAT and production release.",
          "Standardized API errors so users get clear, consistent messages across the platform.",
        ],
      },
      {
        title: "Intern",
        dates: "May – Jul 2026",
        points: [
          "Built responsive pages from Figma designs: chat and contact forms, account activation, and email and SMS notification flows.",
          "Tested whole workflows and fixed bugs tracked in Jira, comparing staging with production.",
        ],
      },
    ],
  },
  {
    company: "Gump.gg",
    about: "",
    roles: [
      {
        title: "Web Developer Intern",
        dates: "Jun – Aug 2025",
        points: [
          "Built a help center with a translation system covering five languages.",
          "Documented features for onboarding while working in Agile sprints with other teams.",
        ],
      },
    ],
  },
];

export const skills = [
  ["Languages", "TypeScript, JavaScript, SQL, Python, Java, C#, C++ (Arduino), Rust, Solidity, HTML, CSS"],
  ["Frontend and mobile", "React, Next.js, React Native, Expo, Capacitor, Electron, Tailwind CSS, Vite"],
  ["Backend and data", "Node.js, Express, NestJS, REST APIs, PostgreSQL, SQLite, Prisma, Drizzle, Supabase, Firebase, Turso"],
  ["Testing and DevOps", "Vitest, Jest, Playwright, Selenium, Git, GitHub Actions, Docker, Vercel"],
  ["AI-assisted work", "Agentic coding with Claude Code, Model Context Protocol, prompt engineering"],
  ["Hardware and other", "Bluetooth LE, MQTT, ESP32, Ethereum (Hardhat, ethers.js), Figma, Jira"],
] as const;

export const awards = [
  ["Champion, Mayor’s Innovation Cup", "Startup competition in Iloilo City, with Ganapps"],
  ["National Champion, DisruptorX 2025", "Serial Disruptors, as software developer for Kuray Innovations"],
  ["TOPCIT Level 2", "Test of Practical Competency in IT, Korea"],
  ["CPUGAD startup incubatee", "Kuray Innovations, FeedFrendz and BayloCentral"],
] as const;

/** The short version for someone skimming. Every line links to its evidence. */
export const proof = [
  {
    claim: "Shipped payment and billing features at an insurance platform.",
    detail: "At Allutional I added switching between credit card and ACH. Every change went through QA, UAT and production release.",
    href: "/#experience",
    link: "See my experience",
  },
  {
    claim: "Co-founded an events app for web, iOS and Android.",
    detail: "Ganapps won the Mayor’s Innovation Cup, a startup competition in Iloilo City.",
    href: "/work/ganapps",
    link: "Read about Ganapps",
  },
  {
    claim: "Cut a desktop app from 386 MB of memory to 60 MB.",
    detail: "I rewrote my Impact 80 keyboard app from Electron to Rust. Measured in the tray with music sync on.",
    href: "/work/impact-80",
    link: "Read about Impact 80",
  },
  {
    claim: "Connected a phone app to a machine in a fish pond.",
    detail: "I built Floyd’s app and worked on the firmware inside the feeder. They talk over Bluetooth.",
    href: "/work/floyd",
    link: "Read about Floyd",
  },
];

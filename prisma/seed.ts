import { PrismaClient, Department, OperationCategory, OperationStatus, ProjectStatus, AnnouncementType, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Gradient Descendants database...");

  // 1. Seed Admin User (syncs passwordHash when ADMIN_PASSWORD is configured)
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@gradientdescendants.org"
  )
    .toLowerCase()
    .trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe!GD2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: process.env.ADMIN_PASSWORD
      ? { passwordHash, active: true }
      : {},
    create: {
      email: adminEmail,
      name: "Gradient Descendants Command",
      passwordHash,
      role: UserRole.CO_FOUNDER,
      active: true,
    },
  });

  // 2. Seed Founders (no fabricated personal info — editable placeholders)
  await prisma.founder.upsert({
    where: { slug: "harsh-trivedi" },
    update: {},
    create: {
      slug: "harsh-trivedi",
      name: "Harsh Trivedi",
      roleTitle: "Co-Founder",
      displayOrder: 1,
      photoUrl: "/images/founders/harsh-trivedi.jpg",
      bio: "[Editable Placeholder] Co-Founder of Gradient Descendants. Focused on software engineering, artificial intelligence, cybersecurity, and building real-world systems. Full biography can be updated anytime via the Admin Dashboard.",
      skills: ["Software Architecture", "AI / ML", "Full-Stack Engineering", "Cybersecurity"],
      technicalInterests: ["Artificial Intelligence", "Distributed Systems", "Cyber Defense", "Hackathons"],
      projectsSummary: "Contributor across Gradient Descendants flagship initiatives including SehatSetu, Campus Connect, and IOT Security.",
      contributionsSummary: "[Editable Placeholder] Add verified leadership contributions and technical milestones via Admin Dashboard.",
      isPlaceholderBio: true,
    },
  });

  await prisma.founder.upsert({
    where: { slug: "ayush-saxena" },
    update: {},
    create: {
      slug: "ayush-saxena",
      name: "Ayush Saxena",
      roleTitle: "Co-Founder",
      displayOrder: 2,
      bio: "[Editable Placeholder] Co-Founder of Gradient Descendants. Focused on engineering innovation, applied research, hackathons, and scalable technology solutions. Full biography can be updated anytime via the Admin Dashboard.",
      skills: ["Full-Stack Development", "System Design", "AI Applications", "Research"],
      technicalInterests: ["Software Engineering", "Product Innovation", "Applied AI", "Entrepreneurship"],
      projectsSummary: "Co-architect of core Gradient Descendants projects and hackathon engineering sprints.",
      contributionsSummary: "[Editable Placeholder] Add verified leadership contributions and technical milestones via Admin Dashboard.",
      isPlaceholderBio: true,
    },
  });

  // 3. Seed Initial Team Members (only known real Co-Founders; admins add additional members)
  const harshMember = await prisma.teamMember.upsert({
    where: { slug: "harsh-trivedi" },
    update: {},
    create: {
      slug: "harsh-trivedi",
      name: "Harsh Trivedi",
      imageUrl: "/images/founders/harsh-trivedi.jpg",
      designation: "Co-Founder & Systems Architect",
      department: Department.AI_ML,
      roleType: "Co-Founder",
      skills: ["Next.js", "TypeScript", "Python", "AI/ML", "Cybersecurity"],
      bio: "[Editable Placeholder] Co-Founder of Gradient Descendants. Update full member details in Admin Dashboard.",
      badgeCode: "GD-001",
      featured: true,
      active: true,
    },
  });

  const ayushMember = await prisma.teamMember.upsert({
    where: { slug: "ayush-saxena" },
    update: {},
    create: {
      slug: "ayush-saxena",
      name: "Ayush Saxena",
      designation: "Co-Founder & Engineering Lead",
      department: Department.DEVELOPMENT,
      roleType: "Co-Founder",
      skills: ["React", "Node.js", "System Design", "Cloud", "AI Systems"],
      bio: "[Editable Placeholder] Co-Founder of Gradient Descendants. Update full member details in Admin Dashboard.",
      badgeCode: "GD-002",
      featured: true,
      active: true,
    },
  });

  // 4. Seed Projects (SehatSetu, Campus Connect, IOT Security)
  await prisma.project.upsert({
    where: { slug: "sehatsetu" },
    update: {},
    create: {
      slug: "sehatsetu",
      title: "SehatSetu",
      tagline: "AI-powered healthcare coordination and intelligent patient triage platform.",
      overview:
        "SehatSetu is an AI-powered healthcare coordination initiative engineered to streamline communication between patients, healthcare responders, and medical facilities.",
      problemStatement:
        "Fragmented healthcare coordination leads to delayed triage, information silos between clinics, and bottlenecks during urgent care workflows.",
      solution:
        "A unified coordination interface pairing intelligent symptom/priority routing with structured patient handoff records and real-time operational visibility.",
      techStack: ["Next.js", "TypeScript", "Python", "AI/ML", "PostgreSQL", "Tailwind CSS"],
      features: [
        "AI-assisted triage and care coordination workflows",
        "Structured patient-to-facility routing",
        "Real-time operational status monitoring",
        "Accessible responsive web interface",
      ],
      status: ProjectStatus.BETA,
      category: "AI & Healthcare",
      contributorsList: ["Harsh Trivedi", "Ayush Saxena"],
      featured: true,
    },
  });

  await prisma.project.upsert({
    where: { slug: "campus-connect" },
    update: {},
    create: {
      slug: "campus-connect",
      title: "Campus Connect",
      tagline: "Unified campus management, student collaboration, and community operations platform.",
      overview:
        "Campus Connect brings campus communities, announcements, academic resources, and student innovation groups into one cohesive digital ecosystem.",
      problemStatement:
        "Campus updates, technical clubs, peer collaboration, and administrative notices are scattered across disconnected messaging channels.",
      solution:
        "A modular full-stack campus platform offering centralized feeds, community spaces, event tracking, and role-aware management tools.",
      techStack: ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "Prisma"],
      features: [
        "Centralized campus announcements and event streams",
        "Community & technical club collaboration channels",
        "Role-based access for students and organizers",
        "Clean mobile-first interface",
      ],
      status: ProjectStatus.IN_DEVELOPMENT,
      category: "Platform Engineering",
      contributorsList: ["Harsh Trivedi", "Ayush Saxena"],
      featured: true,
    },
  });

  await prisma.project.upsert({
    where: { slug: "iot-security" },
    update: {},
    create: {
      slug: "iot-security",
      title: "IOT Security",
      tagline: "Real-time IoT threat detection, network anomaly telemetry, and device monitoring.",
      overview:
        "IOT Security focuses on monitoring connected IoT edge devices, identifying suspicious behavioral patterns, and surfacing actionable security alerts.",
      problemStatement:
        "Proliferating IoT hardware often ships with weak defaults and minimal runtime visibility, creating blind spots across local and institutional networks.",
      solution:
        "An observability and threat-detection pipeline combining network telemetry ingestion, anomaly heuristics, and a live security command dashboard.",
      techStack: ["Python", "TypeScript", "Next.js", "Network Telemetry", "Anomaly Detection"],
      features: [
        "Continuous IoT device telemetry and posture monitoring",
        "Automated anomaly and threat flagging",
        "Security alert severity classification",
        "Extensible sensor & node integration architecture",
      ],
      status: ProjectStatus.IN_DEVELOPMENT,
      category: "Cybersecurity & IoT",
      contributorsList: ["Harsh Trivedi", "Ayush Saxena"],
      featured: true,
    },
  });

  // 5. Seed Known Hackathons (7 records — strictly participation only unless admin verifies a win)
  const hackathonsData = [
    {
      slug: "hackindia",
      eventName: "HackIndia",
      organizer: "HackIndia",
      location: "India (Editable)",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add project developed",
      description:
        "Official Gradient Descendants participation record for HackIndia. Edit problem statement, photos, certificate, and verified outcome in the Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: true,
    },
    {
      slug: "hack-sky",
      eventName: "Hack Sky",
      organizer: "Hack Sky",
      location: "Editable Location",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add project developed",
      description:
        "Official Gradient Descendants participation record for Hack Sky. Update event documentation, team roster, and verified results via Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: true,
    },
    {
      slug: "inceptrix-3-0",
      eventName: "Inceptrix 3.0",
      organizer: "Inceptrix",
      location: "Editable Location",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add project developed",
      description:
        "Official Gradient Descendants participation record for Inceptrix 3.0. Add certificate, gallery photos, and final outcome in the Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: false,
    },
    {
      slug: "13th-protocola",
      eventName: "13th Protocola",
      organizer: "13th Protocola (24-Hour AI Hackathon)",
      location: "Editable Location",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      problemStatement: "24-hour intensive AI engineering challenge.",
      projectDeveloped: "[Editable] Add AI prototype built",
      description:
        "Participated in 13th Protocola — a 24-hour AI hackathon focused on rapid artificial intelligence prototyping and real-world problem solving.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: true,
    },
    {
      slug: "innovate-and-elevate-aktu",
      eventName: "Innovate and Elevate AKTU",
      organizer: "AKTU",
      location: "Uttar Pradesh, India",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add project developed",
      description:
        "Official participation record for Innovate and Elevate AKTU. Edit full submission details, certificates, and verified outcome in the Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: false,
    },
    {
      slug: "hackindia-cybertech-hackathon",
      eventName: "HackIndia CyberTech Hackathon",
      organizer: "HackIndia CyberTech",
      location: "India (Editable)",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add cybersecurity/tech build",
      description:
        "Official Gradient Descendants participation record for HackIndia CyberTech Hackathon. Edit full details via Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: true,
    },
    {
      slug: "axis-hacksprint",
      eventName: "Axis HackSprint",
      organizer: "Axis",
      location: "Editable Location",
      teamMembersList: ["Harsh Trivedi", "Ayush Saxena"],
      projectDeveloped: "[Editable] Add sprint project",
      description:
        "Official Gradient Descendants participation record for Axis HackSprint. Update project link, photos, and verified results via Admin Dashboard.",
      results: "Participated — Editable in Admin Dashboard",
      verifiedWinner: false,
      featured: false,
    },
  ];

  for (const h of hackathonsData) {
    await prisma.hackathon.upsert({
      where: { slug: h.slug },
      update: {},
      create: h,
    });
  }

  // 6. Seed Operations (Operations Control Center)
  const now = new Date();
  const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const in35Days = new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000);
  const ago20Days = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
  const ago45Days = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

  const opUpcoming = await prisma.operation.upsert({
    where: { slug: "op-vanguard-sprint-2027" },
    update: {},
    create: {
      slug: "op-vanguard-sprint-2027",
      name: "Operation Vanguard: Next-Gen AI & Cyber Sprint",
      category: OperationCategory.UPCOMING,
      status: OperationStatus.PLANNED,
      description:
        "Upcoming multi-track engineering sprint preparing new applied AI and IoT security modules for upcoming national hackathons and public demos.",
      startDate: in14Days,
      endDate: in35Days,
      progress: 25,
      goals: [
        "Finalize sprint architecture & squad assignments",
        "Benchmark real-time inference and anomaly detection pipelines",
        "Publish open technical documentation after deployment",
      ],
      documentation:
        "### Mission Briefing\nOperation Vanguard aligns our AI/ML, Cybersecurity, and Full-Stack squads ahead of the upcoming hackathon cycle. Edit dates, goals, and documentation anytime in the Admin Dashboard.",
      location: "Gradient Descendants Command Hub",
      featured: true,
    },
  });

  const opActive = await prisma.operation.upsert({
    where: { slug: "op-sehatsetu-coordination-core" },
    update: {},
    create: {
      slug: "op-sehatsetu-coordination-core",
      name: "Operation Pulse: SehatSetu Core Expansion",
      category: OperationCategory.ACTIVE,
      status: OperationStatus.IN_PROGRESS,
      description:
        "Active engineering operation focused on hardening SehatSetu triage workflows, API reliability, and responsive coordination dashboards.",
      startDate: ago20Days,
      endDate: in35Days,
      progress: 68,
      goals: [
        "Complete AI-assisted triage routing module",
        "Harden API validation and audit logging",
        "Conduct end-to-end usability testing",
      ],
      documentation:
        "### Active Engineering Log\nCore coordination endpoints and UI modules are actively iterated by the Development and AI/ML teams.",
      location: "Distributed / Hybrid",
      featured: true,
    },
  });

  await prisma.operation.upsert({
    where: { slug: "op-sentinel-iot-research" },
    update: {},
    create: {
      slug: "op-sentinel-iot-research",
      name: "Operation Sentinel: Edge IoT Telemetry Lab",
      category: OperationCategory.RESEARCH,
      status: OperationStatus.IN_PROGRESS,
      description:
        "Applied cybersecurity research operation investigating lightweight anomaly detection for constrained IoT network nodes.",
      startDate: ago20Days,
      progress: 52,
      goals: [
        "Collect baseline traffic signatures for simulated edge sensors",
        "Evaluate low-overhead classification heuristics",
        "Integrate findings into the IOT Security platform",
      ],
      documentation:
        "### Research Track\nFocused on edge packet metadata analysis and zero-trust IoT device registration.",
      location: "Innovation Lab",
      featured: true,
    },
  });

  await prisma.operation.upsert({
    where: { slug: "op-foundation-launch" },
    update: {},
    create: {
      slug: "op-foundation-launch",
      name: "Operation Genesis: Team Architecture & Platform Launch",
      category: OperationCategory.COMPLETED,
      status: OperationStatus.COMPLETED,
      description:
        "Foundational internal operation establishing Gradient Descendants engineering standards, repository workflows, and unified digital command platform.",
      startDate: ago45Days,
      endDate: ago20Days,
      progress: 100,
      goals: [
        "Establish core team charter and department structure",
        "Deploy unified Operations Control Center architecture",
        "Launch public recruitment and hackathon archive systems",
      ],
      results:
        "Completed core architecture specification and deployed the full-stack Gradient Descendants platform.",
      location: "Command HQ",
      featured: false,
    },
  });

  // Link founders to initial operations
  await prisma.operationAssignment.upsert({
    where: {
      operationId_teamMemberId: {
        operationId: opUpcoming.id,
        teamMemberId: harshMember.id,
      },
    },
    update: {},
    create: {
      operationId: opUpcoming.id,
      teamMemberId: harshMember.id,
      roleInOperation: "Mission Lead",
    },
  });

  await prisma.operationAssignment.upsert({
    where: {
      operationId_teamMemberId: {
        operationId: opActive.id,
        teamMemberId: ayushMember.id,
      },
    },
    update: {},
    create: {
      operationId: opActive.id,
      teamMemberId: ayushMember.id,
      roleInOperation: "Engineering Lead",
    },
  });

  // 7. Seed Public Announcements
  const existingAnnouncements = await prisma.announcement.count();
  if (existingAnnouncements === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: "Recruitment Portal Open",
          message:
            "Gradient Descendants is accepting applications across Development, AI/ML, Cybersecurity, Research, Design, and Operations.",
          type: AnnouncementType.RECRUITMENT,
          linkUrl: "/join",
          linkLabel: "Apply Now",
          active: true,
          pinned: true,
        },
        {
          title: "Operations Control Center Live",
          message:
            "Track active missions, upcoming sprint countdowns, and R&D initiatives in real time.",
          type: AnnouncementType.OPERATION,
          linkUrl: "/operations",
          linkLabel: "View Operations",
          active: true,
          pinned: false,
        },
      ],
    });
  }

  // 8. Seed Blog Posts
  await prisma.blogPost.upsert({
    where: { slug: "engineering-the-future-gradient-descendants" },
    update: {},
    create: {
      slug: "engineering-the-future-gradient-descendants",
      title: "We Don't Follow the Future. We Engineer It.",
      excerpt:
        "Introducing Gradient Descendants — our mission across software engineering, artificial intelligence, cybersecurity, and rapid hackathon innovation.",
      content: `Gradient Descendants was founded with a clear conviction: impactful technology comes from relentless building, rigorous experimentation, and multidisciplinary collaboration.

### Our Core Pillars
- **Software Development**: Production-grade web platforms, distributed backends, and resilient developer tooling.
- **Artificial Intelligence**: Practical machine learning and intelligent coordination systems such as SehatSetu.
- **Cybersecurity**: Defensive tooling, network telemetry, and proactive threat detection through projects like IOT Security.
- **Research & Hackathons**: High-velocity 24-hour and 36-hour engineering sprints where ideas become working prototypes.

### Open Operations
Through our Operations Control Center, our team maintains complete transparency on what we are building, researching, and preparing for next.`,
      category: "Vision",
      tags: ["Gradient Descendants", "Engineering", "Innovation"],
      authorName: "Gradient Descendants Core",
      authorId: adminUser.id,
      published: true,
      publishedAt: now,
      readingTime: 3,
      featured: true,
    },
  });

  await prisma.blogPost.upsert({
    where: { slug: "inside-our-innovation-lab-ai-iot-security" },
    update: {},
    create: {
      slug: "inside-our-innovation-lab-ai-iot-security",
      title: "Inside Our Innovation Lab: Bridging Applied AI and IoT Security",
      excerpt:
        "How our R&D tracks connect rapid hackathon experimentation with long-term software architecture.",
      content: `Every flagship project at Gradient Descendants begins in our Innovation Lab as an experimental hypothesis.

### From Sprint Prototype to Real-World System
During hackathons like 13th Protocola and HackIndia, constraints force extreme clarity. Teams must validate architecture, build functional APIs, and ship a working experience under tight deadlines.

After a sprint concludes, promising prototypes move into structured Research or Active Operations—where we refine security posture, normalize databases, and validate real-world edge cases.`,
      category: "Engineering",
      tags: ["AI", "Cybersecurity", "Innovation Lab"],
      authorName: "Gradient Descendants Core",
      authorId: adminUser.id,
      published: true,
      publishedAt: ago20Days,
      readingTime: 4,
      featured: false,
    },
  });

  // 9. Seed Site Settings
  const defaultSettings = [
    { key: "teamName", value: "GRADIENT DESCENDANTS", group: "brand" },
    {
      key: "heroTagline",
      value: "We Don't Follow the Future. We Engineer It.",
      group: "brand",
    },
    { key: "commandStatus", value: "OPERATIONAL", group: "operations" },
    { key: "recruitmentOpen", value: "true", group: "recruitment" },
    {
      key: "recruitmentNotice",
      value:
        "Cohort applications are open for builders, researchers, designers, and security enthusiasts.",
      group: "recruitment",
    },
    {
      key: "contactEmail",
      value: "contact@gradientdescendants.org",
      group: "contact",
    },
    { key: "locationHub", value: "India • Global Remote", group: "contact" },
    { key: "githubOrgUrl", value: "https://github.com", group: "social" },
    { key: "linkedinUrl", value: "https://linkedin.com", group: "social" },
    { key: "xUrl", value: "https://x.com", group: "social" },
  ];

  for (const s of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

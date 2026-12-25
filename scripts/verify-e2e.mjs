import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function runSyncSpawn(cmd, args, label) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: ["ignore", "pipe", "pipe"],
      shell: true,
      env: process.env,
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d.toString()));
    child.stderr.on("data", (d) => (err += d.toString()));
    child.on("close", (code) => {
      if (code === 0) resolve({ out, err });
      else reject(new Error(`${label} exited with ${code}:\n${out}\n${err}`));
    });
  });
}

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  console.log("1. Starting local PGlite PostgreSQL wire server...");
  const pgProc = spawn("node", ["scripts/local-pg.mjs"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Timed out starting local-pg.mjs")),
      15000
    );
    pgProc.stdout.on("data", (d) => {
      const text = d.toString();
      if (process.env.DEBUG_PG) console.log("[local-pg]", text.trim());
      if (text.includes("listening on")) {
        clearTimeout(timer);
        resolve();
      }
    });
    pgProc.stderr.on("data", (d) => console.error("[local-pg]", d.toString()));
  });

  let nextProc;
  try {
    console.log("2. Seeding database...");
    await runSyncSpawn("npx", ["tsx", "prisma/seed.ts"], "db seed");

    console.log("4. Starting Next.js production server on port", PORT);
    nextProc = spawn("npx", ["next", "start", "-p", String(PORT)], {
      stdio: ["ignore", "pipe", "pipe"],
      shell: true,
      env: process.env,
    });

    await waitForHttp(`${BASE_URL}/api/stats`);

    console.log("5. Verifying all public pages...");
    const pages = [
      ["/", "GRADIENT"],
      ["/about", "Innovation Timeline"],
      ["/founders", "Harsh Trivedi"],
      ["/team", "Our Team"],
      ["/operations", "Operations"],
      ["/operations/upcoming", "Upcoming Operations"],
      ["/operations/past", "Past Operations"],
      ["/operations/op-vanguard-sprint-2027", "Operation Vanguard"],
      ["/hackathons", "13th Protocola"],
      ["/events", "Events, Sprints"],
      ["/projects", "SehatSetu"],
      ["/projects/sehatsetu", "SehatSetu"],
      ["/innovation-lab", "Innovation Lab"],
      ["/innovation-lab?track=cybersecurity", "Cybersecurity"],
      ["/achievements", "Achievements"],
      ["/gallery", "Media"],
      ["/join", "Join Our Team"],
      ["/contact", "Contact Us"],
      ["/blog", "Public Announcements"],
      ["/blog/engineering-the-future-gradient-descendants", "Gradient Descendants"],
      ["/admin/login", "Portal Sign In"],
    ];

    for (const [path, expectedText] of pages) {
      const res = await fetch(`${BASE_URL}${path}`);
      assert.equal(res.status, 200, `Expected 200 on ${path}, got ${res.status}`);
      const html = await res.text();
      assert.ok(
        html.includes(expectedText),
        `Expected '${expectedText}' on ${path}`
      );
      console.log(`   PASS ${path}`);
    }

    console.log("6. Verifying live stats & search APIs...");
    const statsRes = await fetch(`${BASE_URL}/api/stats`);
    const stats = await statsRes.json();
    assert.equal(stats.teamMembers, 2);
    assert.equal(stats.projects, 3);
    assert.equal(stats.hackathons, 7);
    assert.equal(stats.achievements, 0);
    console.log("   PASS /api/stats:", stats);

    const searchRes = await fetch(`${BASE_URL}/api/search?q=SehatSetu`);
    const searchData = await searchRes.json();
    assert.ok(searchData.results.length >= 1, "Search should find SehatSetu");
    console.log("   PASS /api/search");

    console.log("7. Verifying RBAC protection & admin CRUD flow...");
    const unauthAdmin = await fetch(`${BASE_URL}/api/admin/overview`);
    assert.equal(unauthAdmin.status, 401, "Unauthenticated admin API must return 401");

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL || "admin@gradientdescendants.org",
        password: process.env.ADMIN_PASSWORD || "ChangeMe!GD2026",
      }),
    });
    assert.equal(loginRes.status, 200, "Admin login should succeed");
    const setCookie = loginRes.headers.get("set-cookie");
    assert.ok(setCookie, "Login must issue session cookie");
    const cookieHeader = setCookie.split(";")[0];

    const authedOverview = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(authedOverview.status, 200, "Authenticated admin overview should return 200");

    // Test creating and deleting a TeamMember
    const createTeamRes = await fetch(`${BASE_URL}/api/team`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
      },
      body: JSON.stringify({
        name: "E2E Verification Member",
        designation: "QA Engineer",
        department: "DEVELOPMENT",
        roleType: "Core Member",
        skills: ["TypeScript", "Playwright"],
      }),
    });
    assert.equal(createTeamRes.status, 201, "Admin create team member should return 201");
    const createdTeam = await createTeamRes.json();

    // Test creating a MEMBER login linked to this TeamMember & verifying strict RBAC
    const createMemberLoginRes = await fetch(`${BASE_URL}/api/admin/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
      },
      body: JSON.stringify({
        name: "E2E Verification Member",
        email: "member-verify@gradientdescendants.org",
        password: "MemberPass2026!",
        role: "MEMBER",
        teamMemberId: createdTeam.member.id,
      }),
    });
    assert.equal(createMemberLoginRes.status, 201, "Create MEMBER login should return 201");
    const memberUserJson = await createMemberLoginRes.json();

    const memberLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "member-verify@gradientdescendants.org",
        password: "MemberPass2026!",
      }),
    });
    assert.equal(memberLoginRes.status, 200, "MEMBER login should succeed");
    const memberCookie = memberLoginRes.headers.get("set-cookie").split(";")[0];

    // MEMBER must get 403 on admin endpoints (applications, overview)
    const memberAdminOverview = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: memberCookie },
    });
    assert.equal(memberAdminOverview.status, 403, "MEMBER must be blocked from admin overview");
    const memberApps = await fetch(`${BASE_URL}/api/applications`, {
      headers: { Cookie: memberCookie },
    });
    assert.equal(memberApps.status, 403, "MEMBER must be blocked from applications");

    // MEMBER can edit their own profile via /api/member/me
    const memberPut = await fetch(`${BASE_URL}/api/member/me`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: memberCookie,
      },
      body: JSON.stringify({
        name: "E2E Verification Member",
        imageUrl: "/images/founders/harsh-trivedi.jpg",
        bio: "Updated self-service bio",
        skills: ["TypeScript", "QR Verification"],
      }),
    });
    assert.equal(memberPut.status, 200, "MEMBER should update own profile");

    // Verify public QR Digital ID verification page
    const verifyBadgePage = await fetch(
      `${BASE_URL}/team/id/${encodeURIComponent(createdTeam.member.badgeCode)}`
    );
    assert.equal(verifyBadgePage.status, 200, "Public QR verify page must return 200");
    const verifyHtml = await verifyBadgePage.text();
    assert.ok(verifyHtml.includes("E2E Verification Member"), "Verify page should render member");

    await fetch(`${BASE_URL}/api/admin/users/${memberUserJson.user.id}`, {
      method: "DELETE",
      headers: { Cookie: cookieHeader },
    });

    const delTeamRes = await fetch(
      `${BASE_URL}/api/team/${createdTeam.member.id}`,
      { method: "DELETE", headers: { Cookie: cookieHeader } }
    );
    assert.equal(delTeamRes.status, 200, "Admin delete team member should return 200");

    // Test creating, logging in as, and deleting a second admin user
    const createAdmin2Res = await fetch(`${BASE_URL}/api/admin/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
      },
      body: JSON.stringify({
        name: "Ayush Saxena",
        email: "ayush-verify@gradientdescendants.org",
        password: "VerifyPass2026!",
        role: "CO_FOUNDER",
      }),
    });
    assert.equal(createAdmin2Res.status, 201, "Create second admin should return 201");
    const admin2Json = await createAdmin2Res.json();

    const login2Res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ayush-verify@gradientdescendants.org",
        password: "VerifyPass2026!",
      }),
    });
    assert.equal(login2Res.status, 200, "Second admin should log in cleanly");

    const delAdmin2Res = await fetch(
      `${BASE_URL}/api/admin/users/${admin2Json.user.id}`,
      { method: "DELETE", headers: { Cookie: cookieHeader } }
    );
    assert.equal(delAdmin2Res.status, 200, "Delete second admin should return 200");
    console.log("   PASS Admin Auth + Team CRUD + Multi-Admin CRUD");

    console.log("8. Verifying public Application, Contact, and Newsletter forms...");
    const appRes = await fetch(`${BASE_URL}/api/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Verification Applicant",
        email: "verify@example.com",
        phone: "+919999999999",
        departmentPreference: "AI_ML",
        skills: ["Python", "PyTorch"],
        experience: "Built ML prototypes and web apps.",
        motivation: "Excited to contribute to Gradient Descendants projects.",
      }),
    });
    assert.equal(appRes.status, 201);
    const appJson = await appRes.json();

    // Test approving application -> automatically adds member to Team Directory
    const approveRes = await fetch(
      `${BASE_URL}/api/applications/${appJson.application.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader,
        },
        body: JSON.stringify({
          status: "APPROVED",
          designation: "ML Research Engineer",
        }),
      }
    );
    assert.equal(approveRes.status, 200);
    const approveJson = await approveRes.json();
    assert.ok(approveJson.addedTeamMember, "Approving application must auto-create TeamMember");
    assert.equal(approveJson.addedTeamMember.name, "Verification Applicant");
    await fetch(`${BASE_URL}/api/team/${approveJson.addedTeamMember.id}`, {
      method: "DELETE",
      headers: { Cookie: cookieHeader },
    });

    await fetch(`${BASE_URL}/api/applications/${appJson.application.id}`, {
      method: "DELETE",
      headers: { Cookie: cookieHeader },
    });

    const contactRes = await fetch(`${BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Verification Sender",
        email: "sender@example.com",
        subject: "E2E Check",
        category: "General",
        message: "Automated verification test message.",
      }),
    });
    assert.equal(contactRes.status, 201);
    const contactJson = await contactRes.json();
    await fetch(`${BASE_URL}/api/contact/${contactJson.record.id}`, {
      method: "DELETE",
      headers: { Cookie: cookieHeader },
    });
    console.log("   PASS Forms + Cleanup");

    console.log("\nALL E2E VERIFICATIONS PASSED!");
  } finally {
    if (nextProc?.pid) {
      try {
        if (process.platform === "win32") {
          spawn("taskkill", ["/pid", String(nextProc.pid), "/T", "/F"], {
            stdio: "ignore",
          });
        } else {
          nextProc.kill();
        }
      } catch {}
    }
    pgProc.kill();
  }
  process.exit(0);
}

main().catch((err) => {
  console.error("\nE2E VERIFICATION FAILED:", err);
  process.exit(1);
});

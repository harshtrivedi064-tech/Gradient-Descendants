import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { execFileSync } from "node:child_process";

const prisma = new PrismaClient();

async function ensureSeed() {
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      console.log("Empty database detected — running initial seed...");
      await prisma.$disconnect();
      execFileSync(
        process.execPath,
        ["./node_modules/tsx/dist/cli.mjs", "prisma/seed.ts"],
        { stdio: "inherit" }
      );
      return;
    }

    // If ADMIN_EMAIL and ADMIN_PASSWORD are provided via env, keep that admin credentials in sync
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envEmail && envPass) {
      const passwordHash = await bcrypt.hash(envPass, 12);
      await prisma.user.upsert({
        where: { email: envEmail },
        update: { passwordHash, active: true },
        create: {
          email: envEmail,
          name: "Gradient Descendants Command",
          passwordHash,
          role: UserRole.CO_FOUNDER,
          active: true,
        },
      });
    }

    // Optional second admin synced via ADMIN_2_EMAIL and ADMIN_2_PASSWORD env vars
    const envEmail2 = process.env.ADMIN_2_EMAIL?.toLowerCase().trim();
    const envPass2 = process.env.ADMIN_2_PASSWORD;
    if (envEmail2 && envPass2) {
      const passwordHash2 = await bcrypt.hash(envPass2, 12);
      await prisma.user.upsert({
        where: { email: envEmail2 },
        update: { passwordHash: passwordHash2, active: true },
        create: {
          email: envEmail2,
          name: process.env.ADMIN_2_NAME || "Co-Founder Admin",
          passwordHash: passwordHash2,
          role: UserRole.CO_FOUNDER,
          active: true,
        },
      });
    }

    // Ensure Harsh Trivedi's default photo is populated if unset
    await prisma.founder.updateMany({
      where: { slug: "harsh-trivedi", photoUrl: null },
      data: { photoUrl: "/images/founders/harsh-trivedi.jpg" },
    });
    await prisma.teamMember.updateMany({
      where: { slug: "harsh-trivedi", imageUrl: null },
      data: { imageUrl: "/images/founders/harsh-trivedi.jpg" },
    });
  } catch (err) {
    console.error("Startup seed check warning:", err);
  } finally {
    await prisma.$disconnect();
  }
}

ensureSeed();

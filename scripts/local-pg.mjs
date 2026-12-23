import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { PGlite } from "@electric-sql/pglite";

const PORT = Number(process.env.LOCAL_PG_PORT || 5433);
const DATA_DIR = process.env.LOCAL_PG_DATA || ".local-pg-data";

function pgPacket(typeChar, payload) {
  const buf = Buffer.allocUnsafe(1 + 4 + payload.length);
  buf.writeUInt8(typeChar.charCodeAt(0), 0);
  buf.writeInt32BE(4 + payload.length, 1);
  payload.copy(buf, 5);
  return buf;
}

function paramStatus(name, value) {
  const payload = Buffer.concat([
    Buffer.from(name + "\0", "utf8"),
    Buffer.from(value + "\0", "utf8"),
  ]);
  return pgPacket("S", payload);
}

async function start() {
  const db = new PGlite(DATA_DIR);
  await db.waitReady;

  const check = await db.query(`SELECT to_regclass('public."User"') AS tbl`);
  if (!check.rows[0]?.tbl) {
    const migrationPath = path.join(
      process.cwd(),
      "prisma",
      "migrations",
      "20261221000000_init",
      "migration.sql"
    );
    if (fs.existsSync(migrationPath)) {
      const sql = fs.readFileSync(migrationPath, "utf8").replace(/^\uFEFF/, "");
      await db.exec(sql);
      console.log("Applied initial Prisma PostgreSQL migration to local PGlite.");
    }
  }

  const colCheck = await db.query(
    `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='User' AND column_name='teamMemberId'`
  );
  if (colCheck.rows.length === 0) {
    const memberMigPath = path.join(
      process.cwd(),
      "prisma",
      "migrations",
      "20261223000000_member_portal",
      "migration.sql"
    );
    if (fs.existsSync(memberMigPath)) {
      const sql2 = fs.readFileSync(memberMigPath, "utf8").replace(/^\uFEFF/, "");
      await db.exec(sql2);
      console.log("Applied member_portal migration to local PGlite.");
    }
  }

  const server = net.createServer((socket) => {
    let buffer = Buffer.alloc(0);
    let extendedQueue = [];
    let hasStarted = false;
    let processing = Promise.resolve();

    const EXTENDED_CMDS = new Set([80, 66, 68, 69, 67, 72]); // P, B, D, E, C, H

    const processBuffer = async () => {
      while (true) {
        if (!hasStarted) {
          if (buffer.length < 8) break;
          const len = buffer.readInt32BE(0);
          if (buffer.length < len) break;
          const code = buffer.readInt32BE(4);
          buffer = buffer.subarray(len);

          if (len === 8 && code === 80877103) {
            socket.write(Buffer.from("N"));
            continue;
          }

          const authOkPayload = Buffer.alloc(4);
          authOkPayload.writeInt32BE(0, 0);
          socket.write(
            Buffer.concat([
              pgPacket("R", authOkPayload),
              paramStatus("server_version", "16.4"),
              paramStatus("server_encoding", "UTF8"),
              paramStatus("client_encoding", "UTF8"),
              paramStatus("DateStyle", "ISO, MDY"),
              paramStatus("standard_conforming_strings", "on"),
              pgPacket("Z", Buffer.from("I")),
            ])
          );
          hasStarted = true;
          continue;
        }

        if (buffer.length < 5) break;
        const msgType = buffer[0];
        const msgLen = buffer.readInt32BE(1);
        const frameLen = 1 + msgLen;
        if (buffer.length < frameLen) break;

        const frame = Buffer.from(buffer.subarray(0, frameLen));
        buffer = buffer.subarray(frameLen);

        if (msgType === 88) {
          socket.end();
          return;
        }

        const res = await db.runExclusive(() => db.execProtocolRaw(frame));
        if (res && res.length > 0 && !socket.destroyed) {
          let out = Buffer.from(res);
          // PGlite appends ReadyForQuery ('Z', 6 bytes) to individual extended-protocol messages;
          // real PostgreSQL only sends ReadyForQuery on Sync ('S') and simple Query ('Q').
          if (
            EXTENDED_CMDS.has(msgType) &&
            out.length >= 6 &&
            out[out.length - 6] === 90 &&
            out[out.length - 5] === 0 &&
            out[out.length - 4] === 0 &&
            out[out.length - 3] === 0 &&
            out[out.length - 2] === 5
          ) {
            out = out.subarray(0, out.length - 6);
          }
          if (out.length > 0) {
            socket.write(out);
          }
        }
      }
    };

    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      processing = processing.then(processBuffer).catch((err) => {
        console.error("PG wire error:", err);
      });
    });

    socket.on("error", () => {});
  });

  server.listen(PORT, "127.0.0.1", () => {
    console.log(
      `Local PostgreSQL (PGlite) listening on postgresql://postgres:postgres@127.0.0.1:${PORT}/gradient_descendants`
    );
  });
}

start().catch((err) => {
  console.error("Failed to start local PostgreSQL server:", err);
  process.exit(1);
});

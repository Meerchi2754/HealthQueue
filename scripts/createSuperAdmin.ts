// Creates a superadmin login in the database that .env points to.
// Usage: npm run create:superadmin
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import pg from "pg";

async function ask(question: string) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

async function askHidden(question: string) {
  process.stdout.write(question);
  const muted = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  const rl = createInterface({
    input: process.stdin,
    output: muted,
    terminal: true,
  });
  const answer = await rl.question("");
  rl.close();
  process.stdout.write("\n");
  return answer;
}

// The longest password bcrypt reads in full is 72 bytes
function passwordProblem(password: string) {
  if (password.length < 12) return "must be at least 12 characters";
  if (Buffer.byteLength(password) > 72) return "is too long";
  return null;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set in .env");
  if (!process.stdin.isTTY) throw new Error("Run this in a terminal");

  console.log(`Database: ${new URL(connectionString).hostname}\n`);

  const name = await ask("Name: ");
  if (!name) throw new Error("Name is required");

  // Emails are stored in lowercase, as in validation/emailField.ts
  const email = (await ask("Email: ")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("That is not a valid email");

  const password = await askHidden("Password (hidden): ");
  const problem = passwordProblem(password);
  if (problem) throw new Error(`Password ${problem}`);
  if (password !== (await askHidden("Repeat password: ")))
    throw new Error("Passwords do not match");

  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const result = await client.query(
      `INSERT INTO "SuperAdmin" (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [name, email, await bcrypt.hash(password, 10)],
    );
    if (result.rowCount === 0)
      throw new Error("That email is already a superadmin. Nothing was changed");
  } finally {
    await client.end();
  }

  console.log(`\nSuperadmin created for ${email}. Log in at /superadmin/login.`);
}

main().catch((error: unknown) => {
  console.error(`\n${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});

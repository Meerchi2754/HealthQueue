// Creates a clinic login in the database that .env points to.
// Usage: npm run create:clinic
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

// Same rules as validation/loginFormSchema.ts, otherwise login would reject it
function passwordProblem(password: string) {
  if (password !== password.trim()) return "must not start or end with a space";
  if (password.length < 8 || password.length > 12)
    return "must be 8 to 12 characters";
  if (!/[a-z]/.test(password)) return "needs a lowercase letter";
  if (!/[A-Z]/.test(password)) return "needs an uppercase letter";
  if (!/[0-9]/.test(password)) return "needs a number";
  if (!/[^a-zA-Z0-9]/.test(password)) return "needs a special character";
  return null;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set in .env");
  if (!process.stdin.isTTY) throw new Error("Run this in a terminal");

  console.log(`Database: ${new URL(connectionString).hostname}\n`);

  const name = await ask("Clinic name: ");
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
      `INSERT INTO "Users" (name, email, password, role)
       VALUES ($1, $2, $3, 'CLINIC')
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [name, email, await bcrypt.hash(password, 10)],
    );
    if (result.rowCount === 0)
      throw new Error("That email already has an account. Nothing was changed");
  } finally {
    await client.end();
  }

  console.log(`\nClinic account created for ${email}. Log in at /login.`);
}

main().catch((error: unknown) => {
  console.error(`\n${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});

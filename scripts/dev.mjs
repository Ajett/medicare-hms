import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");
const isWin = process.platform === "win32";
const useMysql = process.argv.includes("--mysql") || process.env.USE_MYSQL === "true";

function startProcess(name, command, args, cwd, color) {
  const child = spawn(command, args, {
    cwd,
    shell: isWin,
    stdio: ["inherit", "pipe", "pipe"],
  });

  const prefix = `${color}[${name}]\x1b[0m `;
  child.stdout.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) process.stdout.write(`${prefix}${line}\n`);
    }
  });
  child.stderr.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) process.stderr.write(`${prefix}${line}\n`);
    }
  });

  return child;
}

const backendMode = useMysql ? "mysql" : "local";
const backendArgs = useMysql
  ? ["spring-boot:run"]
  : ["spring-boot:run", "-Dspring-boot.run.profiles=local"];

console.log(
  `\x1b[36mStarting MediCare HMS (Backend :8081 [${backendMode}] + Patient Portal :5173 + Admin Console :5174)...\x1b[0m`
);

const backend = startProcess(
  "backend",
  isWin ? "mvn.cmd" : "mvn",
  backendArgs,
  backendDir,
  "\x1b[32m"
);

const patientFrontend = startProcess(
  "patient-ui",
  isWin ? "npm.cmd" : "npm",
  ["run", "dev"],
  frontendDir,
  "\x1b[36m"
);

const adminFrontend = startProcess(
  "admin-ui",
  isWin ? "npm.cmd" : "npm",
  ["run", "dev:admin"],
  frontendDir,
  "\x1b[35m"
);

function shutdown() {
  backend.kill("SIGINT");
  patientFrontend.kill("SIGINT");
  adminFrontend.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

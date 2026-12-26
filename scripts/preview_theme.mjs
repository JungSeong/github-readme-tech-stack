import { execFile, spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

let theme = process.argv[2]?.trim();
if (!theme) {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  theme = (await prompt.question("Theme name > ")).trim();
  prompt.close();
}

if (!/^[\w.-]+$/.test(theme)) {
  console.error("Use a theme name from docs/THEMES.md, such as github_dark.");
  process.exit(1);
}

const port = "3000";
const params = new URLSearchParams({
  theme,
  title: theme,
  lineCount: "1",
  line1: "typescript,typescript,auto;express,express.js,61DAFB",
});
const url = `http://localhost:${port}/api/cards?${params}`;
console.log(`Preview: ${url}

<tr>
  <td align="center"><code>${theme}</code></td>
  <td>
    <img src="https://github-readme-tech-stack.vercel.app/api/cards?${params}">
  </td>
</tr>
`);

const next = fileURLToPath(import.meta.resolve("next/dist/bin/next"));
const server = spawn(process.execPath, [next, "dev", "--port", port], {
  stdio: ["inherit", "pipe", "inherit"],
});
server.stdout.pipe(process.stdout);
server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});

function openPreview(chunk) {
  if (!chunk.toString().includes("Ready in")) return;
  server.stdout.off("data", openPreview);

  const [command, ...args] = {
    win32: ["rundll32.exe", "url.dll,FileProtocolHandler"],
    darwin: ["open"],
  }[process.platform] ?? ["xdg-open"];
  execFile(command, [...args, url], (error) => {
    if (error) console.warn(`Open the preview manually: ${url}`);
  });
}

server.stdout.on("data", openPreview);

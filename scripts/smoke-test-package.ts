// scripts/smoke-test-package.ts
// 배포할 패키지를 임시 폴더에 설치하고 bin으로 실행해 MCP 응답을 확인한다.
// `node dist/index.js`로 실행하면 shebang을 거치지 않으므로 npx처럼 bin을 실행한다.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const RESPONSE_TIMEOUT_MS = 15_000;

function installPackedPackage(dir: string): string {
  execFileSync("npm", ["pack", "--pack-destination", dir], { stdio: "pipe" });

  const tarball = readdirSync(dir).find((name) => name.endsWith(".tgz"));
  if (!tarball) throw new Error("npm pack produced no tarball");

  execFileSync("npm", ["install", "--prefix", dir, join(dir, tarball)], {
    stdio: "pipe",
  });

  return join(dir, "node_modules", ".bin", "korea-stock-mcp");
}

async function main() {
  const dir = mkdtempSync(join(tmpdir(), "korea-stock-mcp-"));
  process.on("exit", () => rmSync(dir, { recursive: true, force: true }));

  const client = new Client({ name: "smoke-test", version: "1.0.0" });

  try {
    const command = installPackedPackage(dir);
    await client.connect(new StdioClientTransport({ command, cwd: dir }), {
      timeout: RESPONSE_TIMEOUT_MS,
    });

    const { tools } = await client.listTools();
    if (tools.length === 0) throw new Error("Server registered no tools");

    console.log(`Packaged server started and listed ${tools.length} tools`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Packaged server smoke test failed:", error);
  // process.exit()은 SDK가 멈춘 서버를 종료하기 전에 끝나 프로세스를 남긴다.
  process.exitCode = 1;
});

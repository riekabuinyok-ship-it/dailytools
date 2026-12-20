/**
 * CLI SEO audit: crawls every public page and prints the issues found.
 *
 *   npm run seo:audit                       # audits http://localhost:3000
 *   npm run seo:audit -- https://example.com
 *   npm run seo:audit -- https://example.com --json
 */
import { runSeoAudit } from "../src/lib/seo-audit";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const base = args.find(a => !a.startsWith("--")) ?? "http://localhost:3000";

async function main() {
  const report = await runSeoAudit(base);
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  console.log(`Audited ${report.summary.pages} pages at ${report.baseUrl} (${report.generatedAt})`);
  console.log(`Errors: ${report.summary.errors}  Warnings: ${report.summary.warnings}  Broken links: ${report.summary.brokenLinks}`);
  console.log("");
  const order = { error: 0, warning: 1, info: 2 } as const;
  for (const issue of [...report.issues].sort((a, b) => order[a.severity] - order[b.severity])) {
    console.log(`[${issue.severity.toUpperCase()}] ${issue.check}: ${issue.message} — ${issue.url}`);
  }
  if (!report.issues.length) console.log("No issues found.");
}

main().catch(e => { console.error(e); process.exit(1); });

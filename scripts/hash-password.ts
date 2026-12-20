import { hashPassword } from "../src/lib/auth";
async function main() {
  const pw = process.argv[2];
  if (!pw) { console.error("Usage: npm run admin:hash -- <password>"); process.exit(1); }
  console.log(await hashPassword(pw));
}
main();

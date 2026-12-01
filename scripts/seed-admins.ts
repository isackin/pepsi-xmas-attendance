import { hash } from "bcryptjs";
import { replaceAdmins } from "../src/lib/sheets/admins";

async function main() {
  const passwordHash = await hash("pepsi-pata", 12);

  await replaceAdmins([
    {
      email: "pepsiadmin@gmail.com",
      passwordHash,
      name: "Pepsi Admin",
      active: true,
    },
  ]);

  console.log("Seeded Admins sheet with pepsiadmin@gmail.com (bcrypt hash).");
}

main().catch((error) => {
  console.error("seed:admins failed");
  console.error(error);
  process.exit(1);
});

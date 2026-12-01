import { replaceEmployees } from "../src/lib/sheets/employees";
import { setMeta } from "../src/lib/sheets/meta";
import { slugifyName } from "../src/lib/slug";

const PEOPLE = [
  "Maria Santos",
  "Juan Dela Cruz",
  "Angela Reyes",
  "Carlo Mendoza",
  "Sofia Villanueva",
  "Miguel Ramirez",
  "Patricia Gomez",
  "Andre Bautista",
  "Liza Fernandez",
  "Rico Navarro",
];

async function main() {
  const employees = PEOPLE.map((fullName, index) => ({
    id: `emp_${String(index + 1).padStart(3, "0")}`,
    fullName,
    slug: slugifyName(fullName),
    status: "" as const,
    checkedInAt: "",
    checkedInVia: "" as const,
    notes: "",
  }));

  await replaceEmployees(employees);
  await setMeta({
    eventName: "PCPPI Christmas Party Attendance",
    eventActive: true,
    lastResetAt: "",
  });

  console.log(
    `Seeded ${employees.length} employees with blank status + Meta sheet.`,
  );
  for (const employee of employees) {
    console.log(`- ${employee.id} ${employee.fullName} (/e/${employee.slug})`);
  }
}

main().catch((error) => {
  console.error("seed:employees failed");
  console.error(error);
  process.exit(1);
});

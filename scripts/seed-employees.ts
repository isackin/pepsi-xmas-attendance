import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { replaceEmployees } from "../src/lib/sheets/employees";
import { setMeta } from "../src/lib/sheets/meta";
import { slugifyName } from "../src/lib/slug";

type ParsedEmployee = {
  id: string;
  fullName: string;
  source?: string;
};

function loadEmployeesFromXlsx(): ParsedEmployee[] {
  const script = resolve(process.cwd(), "scripts/parse-pepsi-employees.py");
  const result = spawnSync("python", [script], {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(
      result.stderr?.trim() ||
        result.stdout?.trim() ||
        "Failed to parse PEPSI EMPLOYEES.xlsx",
    );
  }

  const people = JSON.parse(result.stdout) as ParsedEmployee[];
  if (!Array.isArray(people) || people.length === 0) {
    throw new Error("No employees found in PEPSI EMPLOYEES.xlsx");
  }
  return people;
}

function uniqueSlug(fullName: string, used: Set<string>, id: string) {
  let slug = slugifyName(fullName) || id.toLowerCase();
  if (!used.has(slug)) {
    used.add(slug);
    return slug;
  }
  const withId = `${slug}-${id.replace(/^emp_/i, "")}`;
  used.add(withId);
  return withId;
}

async function main() {
  console.log("Reading public/PEPSI EMPLOYEES.xlsx ...");
  const people = loadEmployeesFromXlsx();

  const usedSlugs = new Set<string>();
  const employees = people.map((person) => ({
    id: person.id,
    fullName: person.fullName,
    slug: uniqueSlug(person.fullName, usedSlugs, person.id),
    status: "" as const,
    checkedInAt: "",
    checkedInVia: "" as const,
    notes: "",
  }));

  console.log(`Clearing Employees sheet and seeding ${employees.length} rows ...`);
  await replaceEmployees(employees);
  await setMeta({
    eventName: "PCPPI Christmas Party Attendance",
    eventActive: true,
    lastResetAt: "",
  });

  console.log(`Seeded ${employees.length} employees (status blank) + Meta.`);
  for (const employee of employees.slice(0, 8)) {
    console.log(`- ${employee.id} ${employee.fullName} (/e/${employee.slug})`);
  }
  if (employees.length > 8) {
    console.log(`... +${employees.length - 8} more`);
  }
}

main().catch((error) => {
  console.error("seed:employees failed");
  console.error(error);
  process.exit(1);
});

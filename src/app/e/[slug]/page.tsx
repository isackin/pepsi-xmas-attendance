import { notFound } from "next/navigation";
import { GuestPass } from "@/components/checkin/GuestPass";
import { getEmployeeCheckInUrl } from "@/lib/app-url";
import { getEmployeeBySlug } from "@/lib/sheets/employees";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EmployeePassPage({ params }: PageProps) {
  const { slug } = await params;
  const employee = await getEmployeeBySlug(slug);

  if (!employee) {
    notFound();
  }

  return (
    <GuestPass
      employee={employee}
      passUrl={getEmployeeCheckInUrl(employee.slug)}
    />
  );
}

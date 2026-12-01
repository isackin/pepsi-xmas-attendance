import { NextResponse } from "next/server";
import { listEmployees } from "@/lib/sheets/employees";
import { getMeta } from "@/lib/sheets/meta";

export async function GET() {
  try {
    const [meta, employees] = await Promise.all([getMeta(), listEmployees()]);

    return NextResponse.json({
      ok: true,
      eventName: meta.eventName,
      eventActive: meta.eventActive,
      employeeCount: employees.length,
      presentCount: employees.filter((e) => e.status === "Present").length,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Service unavailable",
      },
      { status: 500 }
    );
  }
}

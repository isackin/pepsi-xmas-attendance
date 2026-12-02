"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCheck,
  ChevronDown,
  Copy,
  ListFilter,
  Printer,
  QrCode,
  RefreshCw,
  ScanLine,
  RotateCcw,
  Search,
} from "lucide-react";
import { refreshEmployeesAction } from "@/app/actions/attendance";
import { AttendanceStats } from "@/components/admin/AttendanceStats";
import { FinalizeDialog } from "@/components/admin/FinalizeDialog";
import { QrDialog } from "@/components/admin/QrDialog";
import { ResetDialog } from "@/components/admin/ResetDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getEmployeeCheckInUrl } from "@/lib/app-url";
import { formatManilaTimestamp } from "@/lib/datetime";
import type { Employee } from "@/lib/sheets/types";

type EmployeeTableProps = {
  employees: Employee[];
  appBaseUrl: string;
};

type StatusFilter = "all" | "Present" | "Absent" | "pending";
type SortKey = "fullName" | "status" | "checkedInAt" | "checkedInVia";
type SortDir = "asc" | "desc";

function printPassUrl(employee: Employee) {
  return "/admin/print?" + new URLSearchParams({ employee: employee.slug });
}

export function EmployeeTable({ employees, appBaseUrl }: EmployeeTableProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("fullName");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [qrEmployee, setQrEmployee] = useState<Employee | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [finalizeOpen, setFinalizeOpen] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  const present = employees.filter((e) => e.status === "Present").length;
  const absent = employees.filter((e) => e.status === "Absent").length;
  const pending = employees.filter((e) => e.status === "").length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = employees.filter((employee) => {
      if (status === "pending" && employee.status !== "") return false;
      if (
        status !== "all" &&
        status !== "pending" &&
        employee.status !== status
      ) {
        return false;
      }
      if (!q) return true;
      return (
        employee.fullName.toLowerCase().includes(q) ||
        employee.slug.toLowerCase().includes(q) ||
        employee.id.toLowerCase().includes(q)
      );
    });

    return [...rows].sort((a, b) => {
      const left = normalizeSortValue(a, sortKey);
      const right = normalizeSortValue(b, sortKey);
      if (left < right) return sortDir === "asc" ? -1 : 1;
      if (left > right) return sortDir === "asc" ? 1 : -1;
      return a.fullName.localeCompare(b.fullName);
    });
  }, [employees, query, status, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir("asc");
  }

  function employeeUrl(employee: Employee) {
    return getEmployeeCheckInUrl(employee.slug, appBaseUrl);
  }

  async function copyLink(employee: Employee) {
    const url = employeeUrl(employee);
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`Guest QR link copied for ${employee.fullName}`);
    } catch {
      toast.error("Could not copy link");
    }
  }

  function handleRefresh() {
    startRefresh(async () => {
      const result = await refreshEmployeesAction();
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Employee list refreshed");
    });
  }

  if (employees.length === 0) {
    return (
      <div className="surface-raised rounded-md px-6 py-16 text-center">
        <h2 className="text-lg font-semibold text-[#0b1220]">No guests yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5b6b86]">
          The guest list is empty. Add guests to the roster, then refresh this
          page.
        </p>
        <Button
          type="button"
          className="mt-6"
          size="lg"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh list
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 text-[#0b1220] md:pb-0">
      <AttendanceStats
        total={employees.length}
        present={present}
        pending={pending}
        absent={absent}
      />

      <div className="grid grid-cols-12 items-center gap-2 sm:gap-3">
        <div className="relative col-span-10 min-w-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#5b6b86]" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            className="h-11 rounded-md border-[#d7e0ee] bg-white pl-10 text-[#0b1220] shadow-[0_8px_20px_-18px_rgba(0,75,147,0.45)] placeholder:text-[#5b6b86]"
          />
        </div>
        <div className="col-span-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full justify-between gap-1 rounded-md border-[#d7e0ee] bg-white px-2 text-[#0b1220] shadow-[0_8px_20px_-18px_rgba(0,75,147,0.45)] sm:px-3"
                />
              }
            >
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <ListFilter className="size-4 shrink-0" />
                <span className="hidden truncate text-sm font-medium sm:inline">
                  Options
                </span>
              </span>
              <ChevronDown className="size-4 shrink-0 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 min-w-56 rounded-md border border-[#d7e0ee] bg-white text-[#0b1220] shadow-md"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-[#5b6b86]">
                  Filter by status
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={status}
                  onValueChange={(value) => setStatus(value as StatusFilter)}
                >
                  <DropdownMenuRadioItem value="all">
                    All
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Present">
                    Present
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="pending">
                    Pending
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Absent">
                    Absent
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-[#d7e0ee]" />

              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-[#5b6b86]">
                  Sort by
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortKey}
                  onValueChange={(value) => setSortKey(value as SortKey)}
                >
                  <DropdownMenuRadioItem value="fullName">
                    Name
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="status">
                    Status
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="checkedInAt">
                    Time
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="checkedInVia">
                    Via
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-[#d7e0ee]" />

              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-[#5b6b86]">
                  Sort direction
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortDir}
                  onValueChange={(value) => setSortDir(value as SortDir)}
                >
                  <DropdownMenuRadioItem value="asc">
                    Ascending
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="desc">
                    Descending
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="hidden flex-wrap gap-2 md:flex">
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
        <Link
          href="/admin/print"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#d7e0ee] bg-white px-3 text-sm font-medium text-[#0b1220] transition hover:bg-[#f8fafc]"
        >
          <Printer className="size-4" />
          Print all passes
        </Link>
        <Link
          href="/admin/scan"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#005eef] px-3 text-sm font-medium text-white transition hover:bg-[#0046b8]"
        >
          <ScanLine className="size-4" />
          Scan QR
        </Link>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setFinalizeOpen(true)}
        >
          <CheckCheck className="size-4" />
          Finalize
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={() => setResetOpen(true)}
        >
          <RotateCcw className="size-4" />
          Reset attendance
        </Button>
      </div>

      <div className="md:hidden">
        <Link
          href="/admin/print"
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-md border border-[#d7e0ee] bg-white px-3 text-sm font-medium text-[#0b1220]"
        >
          <Printer className="size-4" />
          Print all passes
        </Link>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d7e0ee] bg-white/95 px-4 py-3 safe-pb backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 px-2 text-xs"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link
            href="/admin/scan"
            className="inline-flex h-11 items-center justify-center gap-1 rounded-md bg-[#005eef] px-2 text-xs font-medium text-white"
          >
            <ScanLine className="size-4" />
            Scan
          </Link>
          <Button
            type="button"
            variant="secondary"
            className="h-11 px-2 text-xs"
            onClick={() => setFinalizeOpen(true)}
          >
            <CheckCheck className="size-4" />
            Finalize
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-11 px-2 text-xs"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="size-4" />
            Reset
          </Button>
        </div>
      </div>

      <div className="surface-raised fade-up-delay hidden overflow-hidden rounded-md md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-[#d7e0ee] bg-[linear-gradient(180deg,#eef3fb,#e8eef7)] hover:bg-[#e8eef7]">
              <SortableHead
                label="Name"
                active={sortKey === "fullName"}
                direction={sortDir}
                onClick={() => toggleSort("fullName")}
              />
              <SortableHead
                label="Status"
                active={sortKey === "status"}
                direction={sortDir}
                onClick={() => toggleSort("status")}
              />
              <SortableHead
                label="Checked in"
                active={sortKey === "checkedInAt"}
                direction={sortDir}
                onClick={() => toggleSort("checkedInAt")}
              />
              <SortableHead
                label="Via"
                active={sortKey === "checkedInVia"}
                direction={sortDir}
                onClick={() => toggleSort("checkedInVia")}
              />
              <TableHead className="text-right text-[#0b1220]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((employee) => (
              <TableRow
                key={employee.id || employee.slug}
                className="border-[#d7e0ee] hover:bg-[#f8fafc]"
              >
                <TableCell>
                  <div className="font-medium text-[#0b1220]">
                    {employee.fullName}
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={employee.status} />
                </TableCell>
                <TableCell className="text-[#5b6b86]">
                  {formatManilaTimestamp(employee.checkedInAt)}
                </TableCell>
                <TableCell className="text-[#5b6b86]">
                  {formatCheckInVia(employee.checkedInVia)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href={printPassUrl(employee)} prefetch={false} />}
                    >
                      <Printer className="size-4" />
                      Print
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => copyLink(employee)}
                    >
                      <Copy className="size-4" />
                      Copy link
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setQrEmployee(employee)}
                    >
                      <QrCode className="size-4" />
                      QR
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-[#5b6b86]"
                >
                  No employees match your filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {filtered.map((employee) => (
          <article
            key={employee.id || employee.slug}
            className="surface-raised rounded-md p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-medium text-[#0b1220]">{employee.fullName}</h3>
              </div>
              <StatusBadge status={employee.status} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#5b6b86]">
              <div>
                <dt className="uppercase tracking-wide">Checked in</dt>
                <dd className="mt-1 text-sm text-[#0b1220]">
                  {formatManilaTimestamp(employee.checkedInAt)}
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-wide">Via</dt>
                <dd className="mt-1 text-sm text-[#0b1220]">
                  {formatCheckInVia(employee.checkedInVia)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                className="h-11 px-2 text-xs"
                nativeButton={false}
                render={<Link href={printPassUrl(employee)} prefetch={false} />}
              >
                <Printer className="size-4" />
                Print
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 px-2 text-xs"
                onClick={() => copyLink(employee)}
              >
                <Copy className="size-4" />
                Copy link
              </Button>
              <Button
                type="button"
                className="h-11 px-2 text-xs"
                onClick={() => setQrEmployee(employee)}
              >
                <QrCode className="size-4" />
                QR
              </Button>
            </div>
          </article>
        ))}
      </div>

      <QrDialog
        open={Boolean(qrEmployee)}
        onOpenChange={(open) => {
          if (!open) setQrEmployee(null);
        }}
        fullName={qrEmployee?.fullName ?? ""}
        url={qrEmployee ? employeeUrl(qrEmployee) : ""}
      />

      <ResetDialog open={resetOpen} onOpenChange={setResetOpen} />
      <FinalizeDialog
        open={finalizeOpen}
        onOpenChange={setFinalizeOpen}
        pendingCount={pending}
      />
    </div>
  );
}

function normalizeSortValue(employee: Employee, key: SortKey): string {
  if (key === "checkedInAt") return employee.checkedInAt || "";
  if (key === "checkedInVia") return formatCheckInVia(employee.checkedInVia);
  if (key === "status") return employee.status;
  return employee.fullName.toLowerCase();
}

function formatCheckInVia(via: Employee["checkedInVia"]): string {
  if (via === "admin_scan") return "Admin scan";
  if (via === "public_link") return "Guest link";
  return "—";
}

function SortableHead({
  label,
  active,
  direction,
  onClick,
}: {
  label: string;
  active: boolean;
  direction: SortDir;
  onClick: () => void;
}) {
  return (
    <TableHead>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-1.5 font-semibold text-[#0b1220] transition hover:text-[#004b93]"
      >
        {label}
        {active ? (
          direction === "asc" ? (
            <ArrowUp className="size-3.5" />
          ) : (
            <ArrowDown className="size-3.5" />
          )
        ) : (
          <ArrowUpDown className="size-3.5 text-[#5b6b86]" />
        )}
      </button>
    </TableHead>
  );
}

function StatusBadge({ status }: { status: Employee["status"] }) {
  if (status === "Present") {
    return (
      <span className="inline-flex rounded-sm border border-[#bfd0ff] bg-[#edf3ff] px-2 py-0.5 text-xs font-medium text-[#005eef]">
        Present
      </span>
    );
  }

  if (status === "Absent") {
    return (
      <span className="inline-flex rounded-sm border border-[#f3c4c7] bg-[#fff1f2] px-2 py-0.5 text-xs font-medium text-[#e32934]">
        Absent
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-sm border border-[#d7e0ee] bg-[#f8fafc] px-2 py-0.5 text-xs font-medium text-[#5b6b86]">
      —
    </span>
  );
}

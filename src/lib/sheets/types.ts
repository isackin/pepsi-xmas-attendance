export type AttendanceStatus = "" | "Absent" | "Present";
export type CheckInVia = "admin_scan" | "public_link" | "";

export type Employee = {
  rowNumber: number;
  id: string;
  fullName: string;
  slug: string;
  status: AttendanceStatus;
  checkedInAt: string;
  checkedInVia: CheckInVia;
  notes: string;
};

export type Admin = {
  rowNumber: number;
  email: string;
  passwordHash: string;
  name: string;
  active: boolean;
};

export type Meta = {
  eventName: string;
  eventActive: boolean;
  lastResetAt: string;
};

export const EMPLOYEE_HEADERS = [
  "id",
  "fullName",
  "slug",
  "status",
  "checkedInAt",
  "checkedInVia",
  "notes",
] as const;

export const ADMIN_HEADERS = [
  "email",
  "passwordHash",
  "name",
  "active",
] as const;

export const META_HEADERS = ["key", "value"] as const;

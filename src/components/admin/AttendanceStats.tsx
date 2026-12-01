"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const CountUp = dynamic(() => import("@/components/CountUp"), {
  ssr: false,
  loading: () => <span className="text-[#0b1220]">0</span>,
});

type AttendanceStatsProps = {
  total: number;
  present: number;
  pending: number;
  absent: number;
};

function StatCard({
  label,
  value,
  valueClassName,
  tone,
}: {
  label: string;
  value: number;
  valueClassName: string;
  tone: string;
}) {
  return (
    <div
      className={cn(
        "surface-raised rounded-md p-4 transition-transform duration-200 hover:-translate-y-0.5",
        tone,
      )}
    >
      <p className="text-xs font-semibold tracking-wide text-[#5b6b86] uppercase">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-semibold tabular-nums ${valueClassName}`}>
        <CountUp
          to={value}
          trigger="load"
          duration={0.7}
          className={valueClassName}
        />
      </p>
    </div>
  );
}

export function AttendanceStats({
  total,
  present,
  pending,
  absent,
}: AttendanceStatsProps) {
  return (
    <div className="fade-up grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard
        label="Total"
        value={total}
        valueClassName="text-[#0b1220]"
        tone="bg-[linear-gradient(180deg,#ffffff,#f8fafc)]"
      />
      <StatCard
        label="Present"
        value={present}
        valueClassName="text-[#005eef]"
        tone="bg-[linear-gradient(180deg,#ffffff,#edf3ff)]"
      />
      <StatCard
        label="Pending"
        value={pending}
        valueClassName="text-[#5b6b86]"
        tone="bg-[linear-gradient(180deg,#ffffff,#f5f7fb)]"
      />
      <StatCard
        label="Absent"
        value={absent}
        valueClassName="text-[#e32934]"
        tone="bg-[linear-gradient(180deg,#ffffff,#fff1f2)]"
      />
    </div>
  );
}

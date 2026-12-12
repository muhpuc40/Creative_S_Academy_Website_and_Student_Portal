import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { AppearanceCard } from "@/components/dashboard/settings/AppearanceCard";
import { DevicesCard, type DeviceItem } from "@/components/dashboard/settings/DevicesCard";
import { PasswordCard } from "@/components/dashboard/settings/PasswordCard";
import { ProfileCard } from "@/components/dashboard/settings/ProfileCard";
import { getCurrentStudent } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import { studentGet } from "@/lib/student/server";
import type { Device } from "@/types/student";

export const metadata: Metadata = { title: "Settings" };

/** Profile (name, photo), password, light/dark theme and signed-in devices. */
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="Settings" subtitle="Your profile, password, theme and devices." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" aria-hidden />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const [student, devices] = await Promise.all([getCurrentStudent(), studentGet("/devices")]);
  if (!student) return <LoadError />;

  return (
    <div className="space-y-6">
      {/* Profile, Password, Appearance, Devices: each full width, one under the other */}
      <ProfileCard name={student.name} email={student.email} phone={student.phone} avatar={student.avatar} />
      <PasswordCard />
      <AppearanceCard />
      {devices.status === 200 ? <DevicesCard devices={((devices.data.data ?? []) as Device[]).map(toItem)} /> : <LoadError />}
    </div>
  );
}

/** "Chrome · Windows", "Dhaka, Bangladesh", "5 min ago" (worked out here, so the browser shows the same text). The IP isn't shown. */
function toItem(device: Device): DeviceItem {
  const label = [device.browser, device.platform].filter(Boolean).join(" · ") || device.device_name || "Unknown device";
  return {
    id: device.id,
    label,
    location: device.location,
    lastActive: device.last_used_at ? timeAgo(device.last_used_at) : "unknown",
    current: device.is_current,
  };
}

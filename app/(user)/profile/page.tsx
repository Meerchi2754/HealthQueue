import PasswordForm from "@/component/PasswordForm";
import ProfileCard, { COVER_PILL } from "@/component/ProfileCard";
import ProfileForm from "@/component/ProfileForm";
import SettingsSection from "@/component/SettingsSection";
import Tabs from "@/component/Tabs";
import prisma from "@/lib/prisma";
import { getVisitStats } from "@/services/users/getVisitStats";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { privatePage } from "@/utils/seo";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = privatePage("Your profile");

export default async function Profile({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getUserWithRole("PATIENT");
  if (!user) redirect("/login");
  const [profile, stats] = await Promise.all([
    prisma.users.findUnique({
      where: { id: user.id },
      select: { name: true, email: true, phonenumber: true, createdAt: true },
    }),
    getVisitStats({ patientId: user.id }),
  ]);
  if (!profile) redirect("/login");

  const { tab } = await searchParams;
  const joined = profile.createdAt.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  return (
    <main className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 text-slate-900 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14">
      <div className="mx-auto w-full max-w-md lg:sticky lg:top-6">
        <ProfileCard
          name={profile.name}
          lines={[profile.email, `Joined in ${joined}`]}
          appointmentsHref="/history"
          cover={
            <Link
              href="/appointment"
              className={`${COVER_PILL} transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700`}
            >
              Book
              <span aria-hidden="true" className="text-xl leading-none">
                +
              </span>
            </Link>
          }
          stats={[
            { label: "Upcoming", value: stats.upcoming },
            { label: "Visits", value: stats.visits },
            { label: "Doctors seen", value: stats.doctors },
          ]}
        />
      </div>
      <div className="min-w-0">
        <Tabs
          label="Profile sections"
          initial={tab}
          tabs={[
            {
              id: "details",
              label: "Your details",
              content: (
                <SettingsSection
                  stacked
                  title="Your details"
                  text="Your name is filled in for you when you book. You log in with your email, so it cannot be changed here."
                >
                  <ProfileForm
                    name={profile.name}
                    phonenumber={profile.phonenumber}
                  />
                </SettingsSection>
              ),
            },
            {
              id: "password",
              label: "Password",
              content: (
                <SettingsSection
                  stacked
                  title="Password"
                  text="Enter your current password first, then choose a new one."
                >
                  <PasswordForm />
                </SettingsSection>
              ),
            },
          ]}
        />
      </div>
    </main>
  );
}

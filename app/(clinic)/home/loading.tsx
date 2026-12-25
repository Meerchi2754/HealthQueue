import {
  ClinicDashboardBody,
  ClinicPageSkeleton,
} from "@/component/skeletons/staff";

export default function Loading() {
  return (
    <ClinicPageSkeleton>
      <ClinicDashboardBody />
    </ClinicPageSkeleton>
  );
}

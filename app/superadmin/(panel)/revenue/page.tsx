import { RevenueList, PageTitle } from "@/component/superadmin/lists";

export default function RevenuePage() {
  return (
    <>
      <PageTitle title="Revenue" detail="Paid bookings that were not cancelled, by month of visit" />
      <RevenueList />
    </>
  );
}

"use client";
import StatTile from "@/component/clinic/StatTile";
import { useEffect, useState } from "react";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** Paid bookings, online and cash, without the cancelled ones. */
export default function Revenue() {
  const [revenue, setRevenue] = useState<{
    online: number;
    cash: number;
  } | null>(null);

  useEffect(() => {
    const getRevenue = async () => {
      try {
        const response = await fetch("/api/getAmount");
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        setRevenue(data.data);
      } catch (error) {
        console.log(error);
      }
    };

    getRevenue();
  }, []);

  return (
    <StatTile
      label="Revenue"
      value={revenue ? rupees(revenue.online + revenue.cash) : "–"}
      detail={
        revenue
          ? `${rupees(revenue.online)} online, ${rupees(revenue.cash)} cash`
          : undefined
      }
    />
  );
}

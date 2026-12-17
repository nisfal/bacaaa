import { RedeemFormClient } from "@/features/billing/RedeemFormClient";

export const metadata = {
  title: "Redeem Kode B2B",
};

export default function RedeemPage() {
  return (
    <div className="py-6">
      <RedeemFormClient />
    </div>
  );
}

import { BalanceDetailPage } from "@/components/balance/BalancePages";

export default async function Page({
  params,
}: {
  params: Promise<{ currency: string }>;
}) {
  const { currency } = await params;
  return <BalanceDetailPage currency={currency} />;
}

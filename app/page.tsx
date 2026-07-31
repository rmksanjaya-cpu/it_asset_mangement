import Link from "next/link";
import ExtendedKPIs from "../components/dashboard/ExtendedKPIs";
import { ChartsGrid } from "../components/dashboard/ChartsGrid";
import { ActivityPanels } from "../components/dashboard/ActivityPanels";
import { WarrantyAlerts } from "../components/dashboard/WarrantyAlerts";
import { prisma } from "../lib/prisma";

export default async function Home() {
  const assets = await prisma.asset.findMany({
    where: { isArchived: false },
    include: { category: true }
  });

  return (
    <section aria-labelledby="dashboard-heading">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 id="dashboard-heading">Finance & Operational Dashboard</h1>
          <p className="subtitle">Comprehensive overview of IT asset lifecycle and valuation</p>
        </div>
        <Link href="/assets" className="btn" aria-label="View Asset Inventory">
          View Asset Inventory
        </Link>
      </div>

      <WarrantyAlerts />
      <ExtendedKPIs assets={assets} />
      <ChartsGrid assets={assets} />
      <ActivityPanels assets={assets} />

    </section>
  );
}

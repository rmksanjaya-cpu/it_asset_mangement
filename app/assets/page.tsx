import { AssetDataGrid } from "../../components/assets/AssetDataGrid";

export default function AssetsPage() {
  return (
    <section aria-labelledby="assets-heading">
      <div style={{ marginBottom: "24px" }}>
        <h1 id="assets-heading">Asset Inventory</h1>
        <p className="subtitle">Manage and track all registered IT assets</p>
      </div>

      <AssetDataGrid />
    </section>
  );
}

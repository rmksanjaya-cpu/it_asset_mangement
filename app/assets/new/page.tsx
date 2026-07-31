import { AssetForm } from "../../../components/assets/AssetForm";

export default function NewAssetPage() {
  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "24px" }}>Register New Asset</h1>
      <AssetForm />
    </div>
  );
}

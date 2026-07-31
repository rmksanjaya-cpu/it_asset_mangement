import { AssetForm } from "../../../../components/assets/AssetForm";
import { prisma } from "../../../../lib/prisma";
import { notFound } from "next/navigation";

export default async function EditAssetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const asset = await prisma.asset.findUnique({
    where: { id },
  });

  if (!asset) {
    notFound();
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "24px" }}>Edit Asset: {asset.assetTag}</h1>
      <AssetForm initialData={asset} />
    </div>
  );
}

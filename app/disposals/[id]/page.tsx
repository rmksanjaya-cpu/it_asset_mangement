import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { DisposalCertificate } from "../../../components/disposals/DisposalCertificate";

export default async function DisposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const disposal = await prisma.assetDisposal.findUnique({
    where: { id },
    include: {
      asset: {
        select: {
          id: true,
          name: true,
          assetTag: true,
          brand: true,
          model: true,
          serialNumber: true,
          status: true,
          purchaseCost: true,
          category: {
            select: { name: true },
          },
          department: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!disposal) {
    notFound();
  }

  const serializedDisposal = {
    ...disposal,
    disposalDate: disposal.disposalDate.toISOString(),
    createdAt: disposal.createdAt.toISOString(),
    updatedAt: disposal.updatedAt.toISOString(),
  };

  return <DisposalCertificate disposal={serializedDisposal as any} />;
}

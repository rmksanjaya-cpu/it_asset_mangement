import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { TransferSlip } from "../../../components/transfers/TransferSlip";

export default async function TransferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const transfer = await prisma.assetTransfer.findUnique({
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
          officeLocation: true,
        },
      },
      fromDepartment: {
        select: {
          id: true,
          name: true,
        },
      },
      toDepartment: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!transfer) {
    notFound();
  }

  // Format dates to ISO strings for serializing to client component
  const serializedTransfer = {
    ...transfer,
    transferDate: transfer.transferDate.toISOString(),
    createdAt: transfer.createdAt.toISOString(),
    updatedAt: transfer.updatedAt.toISOString(),
  };

  return <TransferSlip transfer={serializedTransfer as any} />;
}

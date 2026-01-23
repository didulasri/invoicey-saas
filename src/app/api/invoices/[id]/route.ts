import { auth } from "@clerk/nextjs/server";
import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";

/* ---------------- GET SINGLE INVOICE ---------------- */
export async function GET(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invoice = await prisma.invoice.findFirst({
    where: {
      id: params.id,
      userId,
    },
    include: { items: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(invoice);
}

/* ---------------- UPDATE INVOICE ---------------- */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // Ensure ownership
  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  // Remove old items
  await prisma.invoiceItem.deleteMany({
    where: { invoiceId: params.id },
  });

  // Update invoice + recreate items
  const updatedInvoice = await prisma.invoice.update({
    where: { id: params.id },
    data: {
      invoiceNumber: body.invoiceNumber,
      companyName: body.companyName,
      clientName: body.clientName,
      clientEmail: body.clientEmail,
      invoiceDate: new Date(body.invoiceDate),
      dueDate: new Date(body.dueDate),
      currency: body.currency,
      notes: body.notes,
      total: body.total,
      items: {
        create: body.items.map((item: any) => ({
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json(updatedInvoice);
}

/* ---------------- DELETE INVOICE ---------------- */
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  await prisma.invoiceItem.deleteMany({
    where: { invoiceId: params.id },
  });

  await prisma.invoice.delete({
    where: { id: params.id },
  });

  return NextResponse.json({ success: true });
}

import { auth } from "@clerk/nextjs/server";
import { prisma } from "../../../../lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const invoice = await prisma.invoice.create({
    data: {
      userId,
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
  });

  return NextResponse.json(invoice);
}

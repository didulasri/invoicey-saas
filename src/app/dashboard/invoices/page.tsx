"use client";

import { useEffect, useState } from "react";

export default function InvoiceList() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/invoices")
      .then((res) => res.json())
      .then(setInvoices)
      .finally(() => setLoading(false));
  }, []);

  const deleteInvoice = async (id: string) => {
    const ok = confirm("Delete this invoice?");
    if (!ok) return;

    await fetch(`/api/invoices/${id}`, {
      method: "DELETE",
    });

    setInvoices((prev) => prev.filter((i) => i.id !== id));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">My Invoices</h1>

      {invoices.length === 0 && <p>No invoices yet</p>}

      <ul className="space-y-3">
        {invoices.map((invoice) => (
          <li
            key={invoice.id}
            className="border p-4 rounded flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">
                #{invoice.invoiceNumber} — {invoice.clientName}
              </p>
              <p className="text-sm text-gray-500">
                Total: {invoice.currency} {invoice.total}
              </p>
            </div>

            <div className="flex gap-3">
              <a
                href={`/dashboard/invoices/${invoice.id}`}
                className="text-blue-600"
              >
                View
              </a>

              <a
                href={`/dashboard/invoices/${invoice.id}/edit`}
                className="text-green-600"
              >
                Edit
              </a>

              <button
                onClick={() => deleteInvoice(invoice.id)}
                className="text-red-600"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

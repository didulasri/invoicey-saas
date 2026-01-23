"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EditInvoice({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/invoices/${params.id}`)
      .then((res) => res.json())
      .then(setInvoice)
      .finally(() => setLoading(false));
  }, [params.id]);

  const updateInvoice = async () => {
    await fetch(`/api/invoices/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invoice),
    });

    router.push("/dashboard/invoices");
  };

  if (loading) return <p>Loading...</p>;
  if (!invoice) return <p>Invoice not found</p>;

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-xl font-bold mb-4">Edit Invoice</h1>

      <input
        className="border p-2 w-full mb-3"
        value={invoice.clientName}
        onChange={(e) => setInvoice({ ...invoice, clientName: e.target.value })}
        placeholder="Client name"
      />

      <input
        className="border p-2 w-full mb-3"
        value={invoice.clientEmail}
        onChange={(e) =>
          setInvoice({ ...invoice, clientEmail: e.target.value })
        }
        placeholder="Client email"
      />

      <textarea
        className="border p-2 w-full mb-3"
        value={invoice.notes || ""}
        onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })}
        placeholder="Notes"
      />

      {/* Items editing can be added next */}

      <button
        onClick={updateInvoice}
        className="bg-black text-white px-4 py-2 rounded"
      >
        Save Changes
      </button>
    </div>
  );
}

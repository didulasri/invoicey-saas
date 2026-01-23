"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Mail,
  TrendingUp,
  ArrowRight,
  X,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  useAuth,
} from "@clerk/nextjs";
import { pdf } from "@react-pdf/renderer";
import InvoicePDF from "../components/InvoicePDF";

export default function Home() {
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [formStep, setFormStep] = useState("details"); // details, items, review
  const [invoiceData, setInvoiceData] = useState(() => {
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + 30);

    return {
      companyName: "",
      clientName: "",
      clientEmail: "",
      invoiceNumber: "1",
      invoiceDate: today.toISOString().split("T")[0],
      dueDate: dueDate.toISOString().split("T")[0],
      items: [{ description: "", quantity: 1, rate: 0 }],
      notes: "",
      currency: "USD",
      discountPercentage: 0,
      taxPercentage: 0,
      shippingAmount: 0,
    };
  });

  const addLineItem = () => {
    setInvoiceData({
      ...invoiceData,
      items: [...invoiceData.items, { description: "", quantity: 1, rate: 0 }],
    });
  };

  const removeLineItem = (index) => {
    setInvoiceData({
      ...invoiceData,
      items: invoiceData.items.filter((_, i) => i !== index),
    });
  };

  const updateLineItem = (index, field, value) => {
    const newItems = [...invoiceData.items];
    newItems[index][field] = value;
    setInvoiceData({ ...invoiceData, items: newItems });
  };

  const subtotal = invoiceData.items.reduce(
    (sum, item) => sum + (item.quantity * item.rate || 0),
    0,
  );
  const discountAmount = (subtotal * invoiceData.discountPercentage) / 100;
  const subtotalAfterDiscount = subtotal - discountAmount;
  const taxAmount = (subtotalAfterDiscount * invoiceData.taxPercentage) / 100;
  const total =
    subtotalAfterDiscount + taxAmount + (invoiceData.shippingAmount || 0);

  const currencies = [
    { code: "USD", symbol: "$", label: "US Dollar ($)" },
    { code: "EUR", symbol: "€", label: "Euro (€)" },
    { code: "GBP", symbol: "£", label: "British Pound (£)" },
    { code: "LKR", symbol: "Rs", label: "Sri Lankan Rupee (Rs)" },
    { code: "INR", symbol: "₹", label: "Indian Rupee (₹)" },
    { code: "AUD", symbol: "A$", label: "Australian Dollar (A$)" },
    { code: "CAD", symbol: "C$", label: "Canadian Dollar (C$)" },
    { code: "JPY", symbol: "¥", label: "Japanese Yen (¥)" },
  ];

  const getCurrencySymbol = () => {
    const currency = currencies.find((c) => c.code === invoiceData.currency);
    return currency?.symbol || "$";
  };

  const handleDownload = async () => {
    const blob = await pdf(
      <InvoicePDF
        invoice={{
          ...invoiceData,
          total: total.toFixed(2),
        }}
      />,
    ).toBlob();

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${invoiceData.invoiceNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);

    await fetch("/api/invoices/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...invoiceData,
        total,
      }),
    });
  };
  const searchParams = useSearchParams();
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn && searchParams.get("download") === "true") {
      handleDownload();
    }
  }, [isSignedIn]);
  return (
    <div style={{ backgroundColor: "#F0F3BD" }} className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white bg-opacity-95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">Invoicey</span>
            </Link>

            {/* Navigation menu - hidden on mobile */}
            <div className="hidden items-center gap-8 lg:flex">
              <a
                href="#features"
                className="text-sm font-medium text-gray-700 transition hover:text-gray-900"
              >
                Features
              </a>
              <a
                href="#pricing"
                className="text-sm font-medium text-gray-700 transition hover:text-gray-900"
              >
                Pricing
              </a>
              <a
                href="#how-it-works"
                className="text-sm font-medium text-gray-700 transition hover:text-gray-900"
              >
                How it works
              </a>
              <a
                href="#contact"
                className="text-sm font-medium text-gray-700 transition hover:text-gray-900"
              >
                Resources
              </a>
            </div>

            {/* Right side - Auth and CTA */}
            <div className="flex items-center gap-4">
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="text-sm font-medium text-gray-700 hover:text-gray-900">
                    Log in
                  </button>
                </SignInButton>
              </SignedOut>

              <SignedIn>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
              <button
                onClick={() => {
                  setShowInvoiceModal(true);
                  setFormStep("details");
                }}
                className="rounded-full px-6 py-2 font-medium text-white transition hover:shadow-md"
                style={{
                  backgroundColor: "#000",
                }}
              >
                Create invoices
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 sm:pt-32 sm:pb-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Create Professional Invoices in Minutes
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-600 sm:text-xl">
              Generate invoices, download PDFs, email clients, and track
              payments — no signup required.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <button
                onClick={() => {
                  setShowInvoiceModal(true);
                  setFormStep("details");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-md transition hover:shadow-lg"
                style={{
                  backgroundColor: "#02C39A",
                }}
              >
                Create Invoice
                <ArrowRight className="h-4 w-4" />
              </button>
              {/* <Link
                href="#pricing"
                className="inline-flex items-center justify-center rounded-lg border-2 border-gray-900 px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-50"
              >
                View Pricing
              </Link> */}
            </div>
          </div>
        </div>
      </section>

      {/* Invoice Form Section - Appears between hero and features */}
      {showInvoiceModal && (
        <section className="bg-white py-12 sm:py-16 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            {/* Form Header */}
            <div className="mb-8 flex items-center justify-between border-b pb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Create Your Invoice
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {formStep === "details" &&
                    "Step 1: Your business and client details"}
                  {formStep === "items" && "Step 2: Add items and services"}
                  {formStep === "review" && "Step 3: Review and download"}
                </p>
              </div>
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="text-gray-500 hover:text-gray-900"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Form Content */}
            <div>
              {/* Step 1: Details */}
              {formStep === "details" && (
                <div className="space-y-6">
                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                      Company Logo
                    </label>
                    <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-8 transition hover:border-gray-400">
                      <div className="text-center">
                        <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          Click to upload or drag and drop
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Company and Client Info Grid */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        placeholder="Your company name"
                        value={invoiceData.companyName}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            companyName: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Invoice Number
                      </label>
                      <input
                        type="text"
                        value={invoiceData.invoiceNumber}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            invoiceNumber: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                    </div>
                  </div>

                  {/* Dates Grid */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Invoice Date
                      </label>
                      <input
                        type="date"
                        value={invoiceData.invoiceDate}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            invoiceDate: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Due Date
                      </label>
                      <input
                        type="date"
                        value={invoiceData.dueDate}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            dueDate: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                    </div>
                  </div>

                  {/* Client Info */}
                  <div className="rounded-xl bg-gray-50 p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">
                      Bill To
                    </h3>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Client name"
                        value={invoiceData.clientName}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            clientName: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                      <input
                        type="email"
                        placeholder="Client email"
                        value={invoiceData.clientEmail}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            clientEmail: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-6">
                    <button
                      onClick={() => setFormStep("items")}
                      className="flex-1 rounded-lg px-6 py-3 font-semibold text-white transition hover:shadow-md"
                      style={{ backgroundColor: "#02C39A" }}
                    >
                      Next: Add Items
                    </button>
                    <button
                      onClick={() => setShowInvoiceModal(false)}
                      className="rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              {/* Step 2: Line Items */}
              {formStep === "items" && (
                <div className="grid gap-8 lg:grid-cols-3">
                  {/* Left side - Line Items */}
                  <div className="lg:col-span-2 space-y-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4">
                        Invoice Items
                      </h3>
                      <div className="space-y-3">
                        {invoiceData.items.map((item, index) => (
                          <div key={index} className="flex gap-3">
                            <input
                              type="text"
                              placeholder="Item description"
                              value={item.description}
                              onChange={(e) =>
                                updateLineItem(
                                  index,
                                  "description",
                                  e.target.value,
                                )
                              }
                              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                              style={{ "--tw-ring-color": "#02C39A" } as any}
                            />
                            <input
                              type="number"
                              min="1"
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) =>
                                updateLineItem(
                                  index,
                                  "quantity",
                                  parseInt(e.target.value) || 1,
                                )
                              }
                              className="w-20 rounded-lg border border-gray-300 px-3 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                              style={{ "--tw-ring-color": "#02C39A" } as any}
                            />
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Rate"
                              value={item.rate}
                              onChange={(e) =>
                                updateLineItem(
                                  index,
                                  "rate",
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              className="w-24 rounded-lg border border-gray-300 px-3 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                              style={{ "--tw-ring-color": "#02C39A" } as any}
                            />
                            <button
                              onClick={() => removeLineItem(index)}
                              className="text-red-500 hover:text-red-700 transition"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={addLineItem}
                        className="mt-4 flex items-center gap-2 text-sm font-medium transition"
                        style={{ color: "#02C39A" }}
                      >
                        <Plus className="h-4 w-4" />
                        Add Line Item
                      </button>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        placeholder="Add any notes or terms..."
                        value={invoiceData.notes}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            notes: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Right side - Summary & Settings */}
                  <div className="space-y-6">
                    {/* Currency Selection */}
                    <div className="rounded-xl bg-gray-50 p-4 border border-gray-200">
                      <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">
                        Currency
                      </label>
                      <select
                        value={invoiceData.currency}
                        onChange={(e) =>
                          setInvoiceData({
                            ...invoiceData,
                            currency: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                        style={{ "--tw-ring-color": "#02C39A" } as any}
                      >
                        {currencies.map((curr) => (
                          <option key={curr.code} value={curr.code}>
                            {curr.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Breakdown Summary */}
                    <div className="rounded-xl bg-white p-4 border border-gray-200 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Subtotal:</span>
                        <span className="font-semibold text-gray-900">
                          {getCurrencySymbol()} {subtotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Discount */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            placeholder="0"
                            value={invoiceData.discountPercentage}
                            onChange={(e) =>
                              setInvoiceData({
                                ...invoiceData,
                                discountPercentage:
                                  parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-16 rounded-lg border border-gray-300 px-2 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                            style={{ "--tw-ring-color": "#02C39A" } as any}
                          />
                          <span className="text-sm text-gray-600">
                            % Discount
                          </span>
                          <span className="text-sm font-semibold text-gray-900 ml-auto">
                            - {getCurrencySymbol()} {discountAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Tax */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            placeholder="0"
                            value={invoiceData.taxPercentage}
                            onChange={(e) =>
                              setInvoiceData({
                                ...invoiceData,
                                taxPercentage: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-16 rounded-lg border border-gray-300 px-2 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                            style={{ "--tw-ring-color": "#02C39A" } as any}
                          />
                          <span className="text-sm text-gray-600">% Tax</span>
                          <span className="text-sm font-semibold text-gray-900 ml-auto">
                            + {getCurrencySymbol()} {taxAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Shipping */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0"
                            value={invoiceData.shippingAmount}
                            onChange={(e) =>
                              setInvoiceData({
                                ...invoiceData,
                                shippingAmount: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="flex-1 rounded-lg border border-gray-300 px-2 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-offset-0"
                            style={{ "--tw-ring-color": "#02C39A" } as any}
                          />
                          <span className="text-sm text-gray-600">
                            Shipping
                          </span>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="border-t border-gray-200 pt-3 mt-3">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-gray-900">
                            Total:
                          </span>
                          <span
                            className="text-lg font-bold"
                            style={{ color: "#02C39A" }}
                          >
                            {getCurrencySymbol()} {total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons for Items Step */}
              {formStep === "items" && (
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={() => setFormStep("review")}
                    className="flex-1 rounded-lg px-6 py-3 font-semibold text-white transition hover:shadow-md"
                    style={{ backgroundColor: "#02C39A" }}
                  >
                    Review Invoice
                  </button>
                  <button
                    onClick={() => setFormStep("details")}
                    className="rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-50"
                  >
                    Back
                  </button>
                </div>
              )}

              {/* Step 3: Review */}
              {formStep === "review" && (
                <div className="space-y-6">
                  <div className="rounded-xl bg-linear-to-br from-blue-50 to-teal-50 p-8 border border-blue-200">
                    <div className="text-right mb-6">
                      <h1 className="text-4xl font-bold text-gray-900">
                        INVOICE
                      </h1>
                      <p className="text-gray-600 mt-2">
                        #{invoiceData.invoiceNumber}
                      </p>
                    </div>
                    <div className="mb-8 pb-8 border-b border-gray-300">
                      <p className="font-semibold text-gray-900">
                        {invoiceData.companyName || "Your Company"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-8 mb-8">
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                          Bill To
                        </p>
                        <p className="font-semibold text-gray-900">
                          {invoiceData.clientName || "Client Name"}
                        </p>
                        <p className="text-sm text-gray-600">
                          {invoiceData.clientEmail || "email@example.com"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                          Invoice Date
                        </p>
                        <p className="font-semibold text-gray-900">
                          {invoiceData.invoiceDate}
                        </p>
                        <p className="text-sm text-gray-600 mt-2">
                          Due: {invoiceData.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-300">
                            <th className="text-left py-2 text-gray-700 font-semibold">
                              Description
                            </th>
                            <th className="text-center py-2 text-gray-700 font-semibold">
                              Quantity
                            </th>
                            <th className="text-right py-2 text-gray-700 font-semibold">
                              Rate
                            </th>
                            <th className="text-right py-2 text-gray-700 font-semibold">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoiceData.items.map((item, index) => (
                            <tr
                              key={index}
                              className="border-b border-gray-200"
                            >
                              <td className="py-3 text-gray-900">
                                {item.description || "—"}
                              </td>
                              <td className="py-3 text-center text-gray-900">
                                {item.quantity}
                              </td>
                              <td className="py-3 text-right text-gray-900">
                                ${item.rate.toFixed(2)}
                              </td>
                              <td className="py-3 text-right font-semibold text-gray-900">
                                ${(item.quantity * item.rate).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex justify-end">
                      <div className="w-64">
                        <div className="flex justify-between py-2 text-gray-700 border-t-2 border-gray-900 mt-4 pt-4">
                          <span className="font-semibold">Total:</span>
                          <span
                            className="font-bold text-lg"
                            style={{ color: "#02C39A" }}
                          >
                            ${subtotal.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                    {invoiceData.notes && (
                      <div className="mt-8 pt-6 border-t border-gray-300">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                          Notes
                        </p>
                        <p className="text-gray-700">{invoiceData.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <SignedOut>
                      <SignInButton
                        mode="modal"
                        forceRedirectUrl="/dashboard"
                        signUpForceRedirectUrl="/?download=true"
                      >
                        <button
                          className="flex-1 rounded-lg px-6 py-3 font-semibold text-white transition hover:shadow-md flex items-center justify-center gap-2"
                          style={{ backgroundColor: "#02C39A" }}
                        >
                          <Download className="h-5 w-5" />
                          Download PDF
                        </button>
                      </SignInButton>
                    </SignedOut>

                    <SignedIn>
                      <button
                        onClick={handleDownload}
                        className="flex-1 rounded-lg px-6 py-3 font-semibold text-white transition hover:shadow-md flex items-center justify-center gap-2"
                        style={{ backgroundColor: "#02C39A" }}
                      >
                        <Download className="h-5 w-5" />
                        Download PDF
                      </button>
                    </SignedIn>

                    <button
                      className="flex-1 rounded-lg px-6 py-3 font-semibold text-white transition hover:shadow-md"
                      style={{ backgroundColor: "#028090" }}
                    >
                      <Mail className="h-5 w-5 inline mr-2" />
                      Email Invoice
                    </button>
                    <button
                      onClick={() => setFormStep("items")}
                      className="rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-900 transition hover:bg-gray-50"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section id="features" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
              Everything You Need
            </h2>
            <p className="text-lg text-gray-600">
              Powerful features to manage your invoices with ease
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* PDF Download */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 shadow-sm transition hover:shadow-md">
              <div
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: "#05668D" }}
              >
                <Download className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                PDF Invoice Download
              </h3>
              <p className="text-sm text-gray-600">
                Download professional invoices as PDFs instantly
              </p>
            </div>

            {/* Email */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 shadow-sm transition hover:shadow-md">
              <div
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: "#028090" }}
              >
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Email Invoices to Customers
              </h3>
              <p className="text-sm text-gray-600">
                Send invoices directly to client emails
              </p>
            </div>

            {/* Payment Tracking */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 shadow-sm transition hover:shadow-md">
              <div
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: "#00A896" }}
              >
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Payment Status Tracking
              </h3>
              <p className="text-sm text-gray-600">
                Track payment status for each invoice
              </p>
            </div>

            {/* Mobile Friendly */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 shadow-sm transition hover:shadow-md">
              <div
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: "#02C39A" }}
              >
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Simple & Mobile Friendly
              </h3>
              <p className="text-sm text-gray-600">
                Works seamlessly on all devices
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">
              Three simple steps to get started
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {/* Step 1 */}
            <div className="text-center">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white"
                style={{ backgroundColor: "#05668D" }}
              >
                1
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Create Invoice
              </h3>
              <p className="text-sm text-gray-600">
                Fill in your details and client information in seconds
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white"
                style={{ backgroundColor: "#028090" }}
              >
                2
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Download or Email
              </h3>
              <p className="text-sm text-gray-600">
                Get your PDF instantly or send directly to clients
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white"
                style={{ backgroundColor: "#00A896" }}
              >
                3
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Track Payment Status
              </h3>
              <p className="text-sm text-gray-600">
                Monitor payments and stay on top of your cash flow
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Mode Highlight */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-3xl px-8 py-16 text-center sm:px-12"
            style={{ backgroundColor: "#F0F3BD" }}
          >
            <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
              No Account Required
            </h2>
            <p className="mb-8 text-lg text-gray-600">
              Create and download professional invoices instantly without
              signing up. Perfect for freelancers, small businesses, and
              one-time invoicing needs.
            </p>
            <div className="mb-8 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-900">
                Guest mode - no email required
              </span>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <p>Want to save your invoices and access them later?</p>
              <p>
                <button
                  className="font-semibold underline transition hover:text-gray-900"
                  style={{ color: "#05668D" }}
                >
                  Create a free account
                </button>{" "}
                to get additional features.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold text-gray-900 sm:text-4xl">
            Start Creating Invoices for Free
          </h2>
          <p className="mb-10 text-lg text-gray-600">
            No credit card required. Begin managing your invoices today.
          </p>
          <button
            onClick={() => {
              setShowInvoiceModal(true);
              setFormStep("details");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-8 py-4 font-semibold text-white shadow-lg transition hover:shadow-xl"
            style={{
              backgroundColor: "#02C39A",
            }}
          >
            Start Creating Invoices for Free
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm text-gray-600">
            © 2026 Invoicey. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

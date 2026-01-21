import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
  },
  header: {
    textAlign: "right",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 6,
  },
  colDesc: { width: "40%" },
  colQty: { width: "20%", textAlign: "center" },
  colRate: { width: "20%", textAlign: "right" },
  colAmount: { width: "20%", textAlign: "right" },
  total: {
    marginTop: 20,
    textAlign: "right",
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default function InvoicePDF({ invoice }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>INVOICE</Text>
          <Text>#{invoice.invoiceNumber}</Text>
        </View>

        {/* Company */}
        <View style={styles.section}>
          <Text>{invoice.companyName}</Text>
        </View>

        {/* Client + Dates */}
        <View style={styles.section}>
          <Text>Bill To: {invoice.clientName}</Text>
          <Text>{invoice.clientEmail}</Text>
          <Text>Invoice Date: {invoice.invoiceDate}</Text>
          <Text>Due Date: {invoice.dueDate}</Text>
        </View>

        {/* Table Header */}
        <View style={styles.row}>
          <Text style={styles.colDesc}>Description</Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colRate}>Rate</Text>
          <Text style={styles.colAmount}>Amount</Text>
        </View>

        {/* Items */}
        {invoice.items.map((item, i) => (
          <View style={styles.row} key={i}>
            <Text style={styles.colDesc}>{item.description}</Text>
            <Text style={styles.colQty}>{item.quantity}</Text>
            <Text style={styles.colRate}>{item.rate.toFixed(2)}</Text>
            <Text style={styles.colAmount}>
              {(item.quantity * item.rate).toFixed(2)}
            </Text>
          </View>
        ))}

        {/* Total */}
        <Text style={styles.total}>
          Total: {invoice.currency} {invoice.total}
        </Text>

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.section}>
            <Text>Notes:</Text>
            <Text>{invoice.notes}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

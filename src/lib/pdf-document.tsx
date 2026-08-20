import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Font } from '@react-pdf/renderer';
import { Invoice, CompanySettings } from '../types';
import { formatEuro, formatDate } from './formatters';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logo: {
    width: 140,
    height: 'auto',
  },
  companyHeaderRight: {
    alignItems: 'flex-end',
  },
  companyName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#0284c7',
  },
  senderLine: {
    fontSize: 7.5,
    color: '#64748b',
    borderBottomWidth: 0.5,
    borderBottomColor: '#cbd5e1',
    paddingBottom: 2,
    marginBottom: 8,
    width: 240,
  },
  addressBox: {
    width: 240,
    marginBottom: 20,
  },
  recipientName: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 3,
  },
  recipientAddress: {
    fontSize: 9,
    color: '#334155',
    lineHeight: 1.3,
  },
  metaContainer: {
    position: 'absolute',
    right: 40,
    top: 110,
    width: 200,
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#e2e8f0',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 8,
    color: '#64748b',
  },
  metaValue: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
  },
  titleSection: {
    marginTop: 20,
    marginBottom: 15,
  },
  invoiceTitle: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  invoiceSubtitle: {
    fontSize: 8.5,
    color: '#64748b',
  },
  table: {
    marginTop: 10,
    marginBottom: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#cbd5e1',
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f5f9',
    fontSize: 8.5,
  },
  colPos: { width: '8%' },
  colDesc: { width: '45%' },
  colQty: { width: '12%', textAlign: 'right' },
  colUnit: { width: '10%', textAlign: 'left', paddingLeft: 4 },
  colPrice: { width: '12%', textAlign: 'right' },
  colVat: { width: '8%', textAlign: 'center' },
  colTotal: { width: '15%', textAlign: 'right' },
  
  summarySection: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  summaryBox: {
    width: 220,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  summaryLabel: {
    fontSize: 8.5,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#e0f2fe',
    padding: 6,
    marginTop: 4,
    borderRadius: 3,
  },
  totalLabel: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0369a1',
  },
  totalValue: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0369a1',
  },
  noticeBox: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#0284c7',
  },
  noticeTitle: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginBottom: 2,
  },
  noticeText: {
    fontSize: 8,
    color: '#475569',
    lineHeight: 1.3,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 0.5,
    borderTopColor: '#cbd5e1',
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7,
    color: '#64748b',
    lineHeight: 1.3,
  },
  footerCol: {
    width: '30%',
  },
  footerTitle: {
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginBottom: 2,
  },
});

interface InvoicePDFDocProps {
  invoice: Invoice;
  settings: CompanySettings;
}

export const InvoicePDFDocument: React.FC<InvoicePDFDocProps> = ({ invoice, settings }) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{settings.companyName}</Text>
          </View>
        </View>

        {/* Sender Line & Recipient */}
        <View>
          <Text style={styles.senderLine}>
            {settings.companyName} • {settings.street} • {settings.zip} {settings.city}
          </Text>
          <View style={styles.addressBox}>
            <Text style={styles.recipientName}>{invoice.customerName}</Text>
            <Text style={styles.recipientAddress}>{invoice.customerAddress}</Text>
            {invoice.customerVatId && (
              <Text style={{ fontSize: 7.5, color: '#64748b', marginTop: 3 }}>
                USt-IdNr.: {invoice.customerVatId}
              </Text>
            )}
          </View>
        </View>

        {/* Metadata Block */}
        <View style={styles.metaContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Rechnungs-Nr.:</Text>
            <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Rechnungsdatum:</Text>
            <Text style={styles.metaValue}>{formatDate(invoice.invoiceDate)}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Leistungsdatum:</Text>
            <Text style={styles.metaValue}>{formatDate(invoice.serviceDate || invoice.invoiceDate)}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Fälligkeitsdatum:</Text>
            <Text style={styles.metaValue}>{formatDate(invoice.dueDate)}</Text>
          </View>
          {invoice.customerReference && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Referenz:</Text>
              <Text style={styles.metaValue}>{invoice.customerReference}</Text>
            </View>
          )}
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.invoiceTitle}>RECHNUNG Nr. {invoice.invoiceNumber}</Text>
          <Text style={styles.invoiceSubtitle}>
            Vielen Dank für Ihren Auftrag. Wir berechnen Ihnen die folgenden Positionen:
          </Text>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colPos}>Pos.</Text>
            <Text style={styles.colDesc}>Bezeichnung</Text>
            <Text style={styles.colQty}>Menge</Text>
            <Text style={styles.colUnit}>Einheit</Text>
            <Text style={styles.colPrice}>Einzelpreis</Text>
            <Text style={styles.colVat}>USt</Text>
            <Text style={styles.colTotal}>Gesamt</Text>
          </View>

          {invoice.items.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.colPos}>{item.position || index + 1}</Text>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colUnit}>{item.unit || 'Stück'}</Text>
              <Text style={styles.colPrice}>{formatEuro(item.unitPrice)}</Text>
              <Text style={styles.colVat}>{item.vatRate}%</Text>
              <Text style={styles.colTotal}>{formatEuro(item.lineTotalNet)}</Text>
            </View>
          ))}
        </View>

        {/* Summary */}
        <View style={styles.summarySection}>
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Zwischensumme (Netto):</Text>
              <Text style={styles.summaryValue}>{formatEuro(invoice.netAmount)}</Text>
            </View>
            {invoice.shippingCost > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Versandkosten ({invoice.shippingVatRate}%):</Text>
                <Text style={styles.summaryValue}>{formatEuro(invoice.shippingCost)}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Umsatzsteuer:</Text>
              <Text style={styles.summaryValue}>{formatEuro(invoice.vatAmount)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Gesamtbetrag:</Text>
              <Text style={styles.totalValue}>{formatEuro(invoice.grossAmount)}</Text>
            </View>
          </View>
        </View>

        {/* Payment notice */}
        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>Zahlungshinweis</Text>
          <Text style={styles.noticeText}>
            {invoice.paymentTermsText ||
              `Bitte überweisen Sie den Betrag von ${formatEuro(
                invoice.grossAmount
              )} bis zum ${formatDate(invoice.dueDate)} auf unser Bankkonto bei der ${
                settings.bankName
              } (IBAN: ${settings.iban}, BIC: ${settings.bic}).`}
          </Text>
          {invoice.taxNote && (
            <Text style={[styles.noticeText, { marginTop: 4, fontStyle: 'italic' }]}>
              {invoice.taxNote}
            </Text>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerCol}>
            <Text style={styles.footerTitle}>{settings.companyName}</Text>
            <Text>Inhaber: {settings.ownerName}</Text>
            <Text>{settings.street}</Text>
            <Text>{settings.zip} {settings.city}</Text>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerTitle}>Kontakt & Steuern</Text>
            <Text>
              {[
                settings.phone ? `Tel: ${settings.phone}` : '',
                settings.email ? `E-Mail: ${settings.email}` : '',
              ]
                .filter(Boolean)
                .join(' • ')}
            </Text>
            {settings.website && <Text>Web: {settings.website}</Text>}
            <Text>
              {[
                settings.taxNumber ? `Steuer-Nr.: ${settings.taxNumber}` : '',
                settings.vatId ? `USt-IdNr.: ${settings.vatId}` : '',
              ]
                .filter(Boolean)
                .join(' • ')}
            </Text>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerTitle}>Bankverbindung</Text>
            <Text>{settings.bankName}</Text>
            <Text>IBAN: {settings.iban}</Text>
            <Text>BIC: {settings.bic}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

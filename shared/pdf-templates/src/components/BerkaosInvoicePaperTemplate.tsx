// Berkaos: invoice PDF in the same layout as the old Mekari Jurnal invoices (Indonesian).
// Data comes from the server (SaleInvoices/utils.ts + PdfTemplate branding attributes):
// - header: organization name, address, phone, e-mail (Address 2), NPWP, logo (Preferences > Branding)
// - PESAN: the invoice "customer note"; DETAIL PEMBAYARAN: the invoice "terms & conditions",
//   one "LABEL: value" per line (set a default per company in Preferences > Invoices)
// - TERBILANG: computed by the server from the total.
import React from 'react';
import type { InvoicePaperTemplateProps } from './InvoicePaperTemplate';

interface BerkaosLine {
  item?: string;
  description?: string;
  quantity?: string;
  rate?: string;
  discount?: string;
  total?: string;
}

export interface BerkaosInvoicePaperTemplateProps extends InvoicePaperTemplateProps {
  companyAddressLines?: string[];
  companyPhone?: string;
  companyEmail?: string;
  companyTaxNumber?: string;
  customerName?: string;
  customerAddressText?: string;
  customerPhone?: string;
  customerFax?: string;
  hasPayment?: boolean;
  isPaid?: boolean;
  amountInWords?: string;
  // Reuse for other documents (e.g. Penawaran): labels and sections.
  docTitle?: string;
  numberLabel?: string;
  dueLabel?: string;
  footerLabel?: string;
  compactCustomer?: boolean;
  showBalance?: boolean;
}

const B = '1px solid #000';
const font = 'Arial, Helvetica, "Liberation Sans", sans-serif';
const cell: React.CSSProperties = { padding: '4px 6px', verticalAlign: 'top' };

function lines(text?: string): string[] {
  return (text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function splitLabel(line: string): [string, string] | null {
  const i = line.indexOf(':');
  if (i <= 0) return null;
  return [line.slice(0, i + 1).trim(), line.slice(i + 1).trim()];
}

export function BerkaosInvoicePaperTemplate(
  props: BerkaosInvoicePaperTemplateProps,
) {
  const {
    companyName = 'PT BERKAOS SANDANG NUSANTARA',
    companyAddressLines = [
      'Jl. Menjangan Raya Ruko HTR Tengah No.24, Pd. Ranji, Kec. Ciputat Tim.',
      'Kota Tangerang Selatan, Banten, 15412',
    ],
    companyPhone = '02174708122',
    companyEmail = 'cs@berkaos.com',
    companyTaxNumber = '',
    companyLogoUri = '',
    showCompanyLogo = true,
    invoiceNumber = 'INV_0001',
    dateIssue = '28/11/2026',
    dueDate = '28/12/2026',
    customerName = 'Nama Pelanggan',
    customerAddressText = '',
    customerPhone = '0812-0000-0000',
    customerFax = '',
    lines: items = [
      {
        item: 'Kaos + Sablon',
        description: 'Bahan cotton combed 24s, sablon depan 1 logo',
        quantity: '2',
        rate: '63.900,00',
        discount: '0.0%',
        total: '127.800,00',
      },
    ] as BerkaosLine[],
    showLineDiscount = false,
    subtotal = '127.800,00',
    discount = '',
    taxes = [],
    total = '127.800,00',
    paymentMade = '0,00',
    hasPayment = false,
    dueAmount = '127.800,00',
    isPaid = false,
    statement = '',
    termsConditions = '',
    amountInWords = 'SERATUS DUA PULUH TUJUH RIBU DELAPAN RATUS RUPIAH',
    docTitle = 'FAKTUR',
    numberLabel = 'FAKTUR #',
    dueLabel = 'JATUH TEMPO',
    footerLabel = 'Faktur Penjualan',
    compactCustomer = false,
    showBalance = true,
  } = props;

  const message = lines(statement);
  const payment = lines(termsConditions);
  const customerAddress = lines(customerAddressText);

  const th: React.CSSProperties = {
    ...cell,
    fontWeight: 700,
    borderBottom: B,
    borderLeft: B,
    textAlign: 'left',
  };
  const td: React.CSSProperties = { ...cell, borderLeft: B };
  const totalLabel: React.CSSProperties = {
    ...cell,
    borderLeft: B,
    borderTop: B,
    borderBottom: B,
    width: '15%',
  };
  const totalValue: React.CSSProperties = {
    ...cell,
    border: B,
    textAlign: 'right',
    width: '16%',
  };
  const box: React.CSSProperties = { border: B, marginBottom: 10 };
  const boxRow: React.CSSProperties = { padding: '3px 6px' };

  const totalsRows: Array<{ label: string; value: string; strong?: boolean }> = [
    { label: 'Subtotal', value: subtotal || '' },
    ...(discount ? [{ label: 'Diskon', value: discount }] : []),
    ...(taxes || []).map((t) => ({ label: t.label, value: t.amount })),
    { label: 'TOTAL', value: total || '', strong: true },
    ...(hasPayment ? [{ label: 'Bayaran Diterima', value: paymentMade || '' }] : []),
    ...(showBalance ? [{ label: 'Sisa Tagihan', value: isPaid ? 'LUNAS' : dueAmount || '' }] : []),
  ];

  return (
    <div
      className="bk-invoice"
      style={{
        fontFamily: font,
        fontSize: 12,
        color: '#000',
        background: '#fff',
        width: 794,
        minHeight: 1123,
        padding: '48px 56px 70px',
        boxSizing: 'border-box',
        position: 'relative',
        margin: '0 auto',
        lineHeight: 1.45,
      }}
    >
      {/* In the PDF (print) the page grows with the content and the footer sits at the bottom of every page. */}
      <style>{`@media print { .bk-invoice { width: auto !important; min-height: 0 !important; } .bk-invoice-footer { position: fixed !important; left: 56px !important; right: 56px !important; bottom: 12px !important; } }`}</style>
      {/* Kop */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 20, fontWeight: 700, textTransform: 'uppercase', paddingTop: 6 }}>
          {companyName}
        </div>
        {showCompanyLogo && companyLogoUri ? (
          <img src={companyLogoUri} alt="" style={{ height: 60, maxWidth: 200, objectFit: 'contain' }} />
        ) : null}
      </div>

      <div style={{ display: 'flex', marginTop: 10 }}>
        <div style={{ width: '58%', paddingRight: 16 }}>
          {companyAddressLines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
          {companyPhone ? <div>Telp: {companyPhone}</div> : null}
          {companyEmail ? <div>Email: {companyEmail}</div> : null}
          {companyTaxNumber ? <div>{companyTaxNumber}</div> : null}
        </div>
        <table style={{ borderCollapse: 'collapse', alignSelf: 'flex-start' }}>
          <tbody>
            <tr>
              <td style={{ fontWeight: 700, padding: '0 28px 4px 0' }}>{numberLabel}</td>
              <td style={{ padding: '0 14px 4px 0' }}>:</td>
              <td style={{ paddingBottom: 4 }}>{invoiceNumber}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 700, padding: '0 28px 4px 0' }}>TANGGAL</td>
              <td style={{ padding: '0 14px 4px 0' }}>:</td>
              <td style={{ paddingBottom: 4 }}>{dateIssue}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Judul */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '30px 0 34px' }}>
        <div style={{ flex: 1, borderTop: '1px solid #999' }} />
        <div style={{ fontSize: 20, padding: '0 18px', textAlign: 'center', maxWidth: 190, lineHeight: 1.3 }}>{docTitle}</div>
        <div style={{ width: '28%', borderTop: '1px solid #999' }} />
      </div>

      {/* Pelanggan */}
      <div style={{ marginBottom: 4 }}>PELANGGAN</div>
      <div style={{ display: 'flex', gap: 30, marginBottom: 32 }}>
        <div style={{ ...box, flex: 1, marginBottom: 0, padding: compactCustomer ? '1px 6px' : '4px 6px', minHeight: compactCustomer ? 0 : 70 }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              {[
                ['NAMA', [customerName]],
                ...(compactCustomer
                  ? []
                  : [
                      ['ALAMAT', customerAddress],
                      ['TELP', [customerPhone]],
                      ['FAX', [customerFax]],
                    ]),
              ].map(([label, value]) => (
                <tr key={label as string}>
                  <td style={{ width: 108, padding: '1px 0', verticalAlign: 'top' }}>{label as string}</td>
                  <td style={{ padding: '1px 0', verticalAlign: 'top' }}>
                    {(value as string[]).filter(Boolean).map((v, i) => (
                      <div key={i}>{v}</div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ ...box, width: '40%', marginBottom: 0, display: 'flex', alignItems: compactCustomer ? 'flex-start' : 'center', padding: compactCustomer ? '1px 6px' : '0 6px' }}>
          <div style={{ width: 140 }}>{dueLabel}</div>
          <div>{dueDate}</div>
        </div>
      </div>

      {/* Rincian */}
      <table style={{ width: '100%', borderCollapse: 'collapse', borderRight: B, borderTop: B, borderBottom: B }}>
        <thead>
          <tr>
            <th style={{ ...th, width: '6%' }}>NO.</th>
            <th style={th}>KETERANGAN</th>
            <th style={{ ...th, width: '9%', textAlign: 'right' }}>QTY</th>
            <th style={{ ...th, width: '15%', textAlign: 'right' }}>HARGA SATUAN (Rp.)</th>
            {showLineDiscount ? <th style={{ ...th, width: '10%', textAlign: 'center' }}>DISKON</th> : null}
            <th style={{ ...th, width: '16%', textAlign: 'right' }}>JUMLAH (Rp.)</th>
          </tr>
        </thead>
        <tbody>
          {(items as BerkaosLine[]).map((line, i) => (
            <tr key={i}>
              <td style={td}>{i + 1}</td>
              <td style={td}>
                {[line.item, line.description].filter(Boolean).join(' - ')}
              </td>
              <td style={{ ...td, textAlign: 'right' }}>{line.quantity}</td>
              <td style={{ ...td, textAlign: 'right' }}>{line.rate}</td>
              {showLineDiscount ? <td style={{ ...td, textAlign: 'center' }}>{line.discount}</td> : null}
              <td style={{ ...td, textAlign: 'right' }}>{line.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <table style={{ marginLeft: 'auto', marginTop: 10, borderCollapse: 'collapse', width: '31%' }}>
        <tbody>
          {totalsRows.map((row, i) => (
            <tr key={i}>
              <td style={{ ...totalLabel, fontWeight: row.strong ? 700 : 400 }}>{row.label}</td>
              <td
                style={{
                  ...totalValue,
                  fontWeight: row.strong ? 700 : 400,
                  background: row.strong ? '#d9e1f2' : undefined,
                }}
              >
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pesan, pembayaran, terbilang */}
      <div style={{ display: 'flex', marginTop: 18 }}>
        <div style={{ width: '58%' }}>
          {message.length ? (
            <div style={box}>
              <div style={{ ...boxRow, fontWeight: 700, borderBottom: B }}>PESAN</div>
              {message.map((l, i) => (
                <div key={i} style={boxRow}>{l}</div>
              ))}
            </div>
          ) : null}

          {payment.length ? (
            <>
              <div style={{ fontWeight: 700, padding: '0 6px 3px' }}>DETAIL PEMBAYARAN</div>
              <div style={box}>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <tbody>
                    {payment.map((l, i) => {
                      const kv = splitLabel(l);
                      return kv ? (
                        <tr key={i}>
                          <td style={{ ...boxRow, width: '40%' }}>{kv[0]}</td>
                          <td style={boxRow}>{kv[1]}</td>
                        </tr>
                      ) : (
                        <tr key={i}>
                          <td colSpan={2} style={boxRow}>{l}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          <div style={box}>
            <div style={boxRow}>TERBILANG</div>
            <div style={boxRow}>{amountInWords}</div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', paddingBottom: 10 }}>
          <div style={{ width: 200, borderTop: '1px solid #999', marginTop: 120 }} />
        </div>
      </div>

      {/* Kaki */}
      <div
        className="bk-invoice-footer"
        style={{
          position: 'absolute',
          left: 56,
          right: 56,
          bottom: 30,
          color: '#888',
          fontSize: 11,
        }}
      >
        {footerLabel} #{invoiceNumber}
      </div>
    </div>
  );
}

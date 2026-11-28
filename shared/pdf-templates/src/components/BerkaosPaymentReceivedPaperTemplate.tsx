// Berkaos: Penerimaan Pembayaran printed as a KWITANSI (owner's sample layout).
// Data from the server (PaymentReceived/utils.ts + organization branding attributes):
// kop (name, address, Telp, Email, logo), No., Telah Diterima Dari, Banyaknya Uang (terbilang),
// Untuk Pembayaran (paid invoice numbers), date + company name, Jumlah box, Nama/Posisi lines.
import React from 'react';
import type { PaymentReceivedPaperTemplateProps } from './PaymentReceivedPaperTemplate';

export interface BerkaosPaymentReceivedPaperTemplateProps
  extends PaymentReceivedPaperTemplateProps {
  companyAddressLines?: string[];
  customerName?: string;
  companyPhone?: string;
  companyEmail?: string;
  amountInWords?: string;
  amountKwitansi?: string;
  paymentDateLong?: string;
  forPayment?: string;
}

const font = 'Arial, Helvetica, "Liberation Sans", sans-serif';
const ACCENT = '#dc9a32';

export function BerkaosPaymentReceivedPaperTemplate(
  props: BerkaosPaymentReceivedPaperTemplateProps,
) {
  const {
    companyName = 'PT BERKAOS SANDANG NUSANTARA',
    companyAddressLines = ['Jl. Menjangan Raya Ruko HTR Tengah No.24, Pd. Ranji, Kec. Ciputat Tim.'],
    companyPhone = '02174708122',
    companyEmail = 'cs@berkaos.com',
    companyLogoUri = '',
    showCompanyLogo = true,
    paymentReceivedNumebr = 'PAY-00001',
    customerName = 'Nama Pelanggan',
    amountInWords = 'TIGA RATUS DUA RIBU LIMA RATUS RUPIAH',
    forPayment = 'Faktur Penjualan #INV-00001',
    paymentDateLong = '28 November 2026',
    amountKwitansi = 'Rp. 302.500',
  } = props;

  const rows: Array<[string, string]> = [
    ['Telah Diterima Dari', customerName || ''],
    ['Banyaknya Uang', amountInWords || ''],
    ['Untuk Pembayaran', forPayment || ''],
  ];
  const rule = '1px solid #a8a8a8';

  return (
    <div
      className="bk-kwitansi"
      style={{
        fontFamily: font,
        fontSize: 14,
        color: '#000',
        background: '#fff',
        width: 794,
        minHeight: 1123,
        padding: '40px 28px',
        boxSizing: 'border-box',
        margin: '0 auto',
        lineHeight: 1.5,
      }}
    >
      <style>{`@media print { .bk-kwitansi { width: auto !important; min-height: 0 !important; } }`}</style>

      {/* Kop */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0 10px' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, textTransform: 'uppercase' }}>{companyName}</div>
          {companyAddressLines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
          {companyPhone ? <div>Telp: {companyPhone}</div> : null}
          {companyEmail ? <div>Email: {companyEmail}</div> : null}
        </div>
        {showCompanyLogo && companyLogoUri ? (
          <img src={companyLogoUri} alt="" style={{ height: 56, maxWidth: 190, objectFit: 'contain' }} />
        ) : null}
      </div>

      {/* Judul */}
      <div
        style={{
          borderTop: rule,
          borderBottom: rule,
          marginTop: 10,
          padding: '9px 0',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: 18,
          letterSpacing: 0.3,
        }}
      >
        KWITANSI
      </div>
      <div style={{ textAlign: 'center', marginTop: 10 }}>No. : {paymentReceivedNumebr}</div>

      {/* Isi */}
      <table style={{ borderCollapse: 'collapse', margin: '10px 0 0 50px' }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td style={{ width: 255, padding: '8px 0', verticalAlign: 'top' }}>{label}</td>
              <td style={{ width: 24, padding: '8px 0', verticalAlign: 'top' }}>:</td>
              <td style={{ padding: '8px 0', verticalAlign: 'top' }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Jumlah + tanggal */}
      <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: 26 }}>
        <div style={{ display: 'flex', width: 500, borderTop: rule, borderBottom: rule, marginTop: 22 }}>
          <div style={{ width: 160, padding: '18px 0', textAlign: 'center', fontWeight: 700, fontSize: 16 }}>
            Jumlah
          </div>
          <div style={{ flex: 1, padding: '18px 0', textAlign: 'center', fontWeight: 700, fontSize: 16, background: ACCENT }}>
            {amountKwitansi}
          </div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div>{paymentDateLong}</div>
          <div style={{ marginTop: 8 }}>{companyName}</div>
        </div>
      </div>

      {/* Tanda tangan */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 120, paddingRight: 20 }}>
        <table style={{ borderCollapse: 'collapse' }}>
          <tbody>
            {['Nama', 'Posisi'].map((label) => (
              <tr key={label}>
                <td style={{ padding: '4px 0' }}>({label}</td>
                <td style={{ padding: '4px 0 4px 18px' }}>:</td>
                <td style={{ width: 200, padding: '4px 0', textAlign: 'right' }}>)</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

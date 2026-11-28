// Berkaos: Penawaran Penjualan in the same Jurnal layout as the invoice (BerkaosInvoicePaperTemplate),
// with its own labels: PENAWARAN #, BERLAKU HINGGA, customer box with NAMA only, no Sisa Tagihan.
import React from 'react';
import type { EstimatePaperTemplateProps } from './EstimatePaperTemplate';
import { BerkaosInvoicePaperTemplate } from './BerkaosInvoicePaperTemplate';

// Upstream props plus the Berkaos fields sent by the server (see SaleEstimates/utils.ts).
export type BerkaosEstimatePaperTemplateProps = EstimatePaperTemplateProps & Record<string, any>;

export function BerkaosEstimatePaperTemplate(props: BerkaosEstimatePaperTemplateProps) {
  const p = props as any;
  return (
    <BerkaosInvoicePaperTemplate
      {...p}
      invoiceNumber={p.estimateNumebr ?? 'PNW-0001'}
      dateIssue={p.estimateDate ?? '28/11/2026'}
      dueDate={p.expirationDate ?? '28/12/2026'}
      statement={p.customerNote ?? ''}
      docTitle="PENAWARAN PENJUALAN"
      numberLabel="PENAWARAN #"
      dueLabel="BERLAKU HINGGA"
      footerLabel="Penawaran Penjualan"
      compactCustomer
      showBalance={false}
    />
  );
}

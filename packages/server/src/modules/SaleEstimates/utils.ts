import { contactAddressTextFormat } from '@/utils/address-text-format';
import { EstimatePdfBrandingAttributes } from './constants';

import * as moment from 'moment';
import {
  berkaosCustomerFields,
  formatIdr,
  formatQty,
  terbilangRupiah,
} from '@/modules/SaleInvoices/berkaos-invoice.utils';

export const transformEstimateToPdfTemplate = (
  estimate,
): Partial<EstimatePdfBrandingAttributes> & Record<string, any> => {
  return {
    expirationDate: estimate.formattedExpirationDate,
    estimateNumebr: estimate.estimateNumber,
    estimateDate: estimate.formattedEstimateDate,
    lines: estimate.entries.map((entry) => ({
      item: entry.item?.name ?? '',
      description: entry.description,
      rate: entry.rateFormatted,
      quantity: entry.quantityFormatted,
      total: entry.totalFormatted,
    })),
    total: estimate.formattedSubtotal,
    subtotal: estimate.formattedSubtotal,
    customerNote: estimate.note,
    termsConditions: estimate.termsConditions,
    customerAddress: contactAddressTextFormat(estimate.customer),

    // Berkaos: Jurnal-style penawaran (same layout as the invoice, see BerkaosEstimatePaperTemplate).
    ...berkaosEstimateFields(estimate),
  };
};

function berkaosEstimateFields(estimate: any) {
  const subtotal = Number(estimate.subtotal ?? estimate.amount ?? 0);
  const total = Number(estimate.total ?? estimate.amount ?? subtotal);
  const discount = Number(estimate.discountAmount ?? 0);
  return {
    ...berkaosCustomerFields(estimate.customer),
    estimateDate: moment(estimate.estimateDate).format('DD/MM/YYYY'),
    expirationDate: estimate.expirationDate
      ? moment(estimate.expirationDate).format('DD/MM/YYYY')
      : '',
    subtotal: formatIdr(subtotal),
    total: formatIdr(total),
    discount: discount ? formatIdr(discount) : '',
    amountInWords: terbilangRupiah(total),
    showLineDiscount: (estimate.entries || []).some((e) => Number(e.discount || 0) > 0),
    lines: (estimate.entries || []).map((entry) => {
      const gross = Number(entry.quantity) * Number(entry.rate);
      const disc =
        entry.discountType === 'amount'
          ? Number(entry.discount || 0)
          : (gross * Number(entry.discount || 0)) / 100;
      return {
        item: entry.item?.name ?? '',
        description: entry.description,
        quantity: formatQty(entry.quantity),
        rate: formatIdr(entry.rate),
        discount:
          entry.discountType === 'amount'
            ? formatIdr(entry.discount)
            : `${Number(entry.discount || 0).toFixed(1)}%`,
        total: formatIdr(entry.total ?? gross - disc),
      };
    }),
  };
}

export const transformEstimateToMailDataArgs = (estimate: any) => {
  return {
    'Customer Name': estimate.customer.displayName,
    'Estimate Number': estimate.estimateNumber,
    'Estimate Date': estimate.formattedEstimateDate,
    'Estimate Amount': estimate.formattedAmount,
    'Estimate Expiration Date': estimate.formattedExpirationDate,
  };
};

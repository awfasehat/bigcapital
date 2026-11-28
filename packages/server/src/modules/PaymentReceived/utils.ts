import { PaymentReceivedPdfTemplateAttributes } from './types/PaymentReceived.types';
import { IPaymentReceivedTransformed } from './types/PaymentReceived.types';
import { contactAddressTextFormat } from '@/utils/address-text-format';
import {
  rupiahKwitansi,
  tanggalPanjang,
  terbilangRupiah,
} from '@/modules/SaleInvoices/berkaos-invoice.utils';

export const transformPaymentReceivedToPdfTemplate = (
  payment: IPaymentReceivedTransformed,
): Partial<PaymentReceivedPdfTemplateAttributes> & Record<string, any> => {
  return {
    // Berkaos: kwitansi (BerkaosPaymentReceivedPaperTemplate).
    amountInWords: terbilangRupiah(payment.amount),
    amountKwitansi: rupiahKwitansi(payment.amount),
    paymentDateLong: tanggalPanjang(payment.paymentDate),
    forPayment: payment.entries
      .map((entry) => entry.invoice?.invoiceNo)
      .filter(Boolean)
      .map((no) => `Faktur Penjualan #${no}`)
      .join(', '),

    total: payment.formattedAmount,
    subtotal: payment.subtotalFormatted,
    paymentReceivedNumebr: payment.paymentReceiveNo,
    paymentReceivedDate: payment.formattedPaymentDate,
    customerName: payment.customer.displayName,
    lines: payment.entries.map((entry) => ({
      invoiceNumber: entry.invoice.invoiceNo,
      invoiceAmount: entry.invoice.totalFormatted,
      paidAmount: entry.paymentAmountFormatted,
    })),
    customerAddress: contactAddressTextFormat(payment.customer),
  };
};

export const transformPaymentReceivedToMailDataArgs = (
  payment: IPaymentReceivedTransformed,
) => {
  return {
    'Customer Name': payment.customer.displayName,
    'Payment Number': payment.paymentReceiveNo,
    'Payment Date': payment.formattedPaymentDate,
    'Payment Amount': payment.formattedAmount,
  };
};

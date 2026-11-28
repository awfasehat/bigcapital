import { pickBy } from 'lodash';
import { InvoicePdfTemplateAttributes } from './SaleInvoice.types';
import { SaleInvoiceResponseDto } from './dtos/SaleInvoiceResponse.dto';
import { contactAddressTextFormat } from '@/utils/address-text-format';
import { DiscountType } from '@/common/types/Discount';
import * as moment from 'moment';
import {
  berkaosCustomerFields,
  formatIdr,
  formatQty,
  terbilangRupiah,
} from './berkaos-invoice.utils';

export const mergePdfTemplateWithDefaultAttributes = (
  brandingTemplate?: Record<string, any>,
  defaultAttributes: Record<string, any> = {},
) => {
  const brandingAttributes = pickBy(
    brandingTemplate,
    (val, key) => val !== null && Object.keys(defaultAttributes).includes(key),
  );
  return {
    ...defaultAttributes,
    ...brandingAttributes,
  };
};

export const transformInvoiceToPdfTemplate = (
  invoice: SaleInvoiceResponseDto,
): Partial<InvoicePdfTemplateAttributes> & Record<string, any> => {
  const upstream = {
    dueDate: invoice.dueDateFormatted,
    dateIssue: invoice.invoiceDateFormatted,
    invoiceNumber: invoice.invoiceNo,

    total: invoice.totalFormatted,
    subtotal: invoice.subtotalFormatted,
    paymentMade: invoice.paymentAmountFormatted,
    dueAmount: invoice.dueAmountFormatted,

    termsConditions: invoice.termsConditions,
    statement: invoice.invoiceMessage,

    lines: invoice.entries.map((entry) => ({
      item: entry.item?.name ?? '',
      description: entry.description,
      rate: entry.rateFormatted,
      quantity: entry.quantityFormatted,
      total: entry.totalFormatted,
    })),
    taxes: invoice.taxes.map((tax) => ({
      label: tax.name,
      amount: tax.taxRateAmountFormatted,
    })),
    discount: invoice.discountAmountFormatted,
    discountLabel: invoice.discountPercentageFormatted
      ? `Diskon [${invoice.discountPercentageFormatted}]`
      : 'Diskon',
    customerAddress: contactAddressTextFormat(invoice.customer),
  };

  // Berkaos: Jurnal-style invoice (Indonesian number format, terbilang, customer box).
  const berkaos = {
    ...berkaosCustomerFields(invoice.customer),
    dateIssue: moment(invoice.invoiceDate).format('DD/MM/YYYY'),
    dueDate: moment(invoice.dueDate).format('DD/MM/YYYY'),
    total: formatIdr(invoice.total),
    subtotal: formatIdr(invoice.subtotal),
    paymentMade: formatIdr(invoice.paymentAmount),
    dueAmount: formatIdr(invoice.dueAmount),
    discount: invoice.discountAmount ? formatIdr(invoice.discountAmount) : '',
    hasPayment: Number(invoice.paymentAmount || 0) > 0,
    isPaid: Number(invoice.dueAmount || 0) <= 0,
    amountInWords: terbilangRupiah(invoice.total),
    showLineDiscount: invoice.entries.some((e) => Number(e.discount || 0) > 0),
    lines: invoice.entries.map((entry) => ({
      item: entry.item?.name ?? '',
      description: entry.description,
      quantity: formatQty(entry.quantity),
      rate: formatIdr(entry.rate),
      discount:
        entry.discountType === DiscountType.Amount
          ? formatIdr(entry.discount)
          : `${Number(entry.discount || 0).toFixed(1)}%`,
      total: formatIdr(
        (entry as any).total ??
          entry.quantity * entry.rate -
            (entry.discountType === DiscountType.Amount
              ? Number(entry.discount || 0)
              : (entry.quantity * entry.rate * Number(entry.discount || 0)) / 100),
      ),
    })),
    taxes: invoice.taxes.map((tax) => ({
      label: tax.name,
      amount: formatIdr((tax as any).taxRateAmount),
    })),
  };
  return { ...upstream, ...berkaos };
};

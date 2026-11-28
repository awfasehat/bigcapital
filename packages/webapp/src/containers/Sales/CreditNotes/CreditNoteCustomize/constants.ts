export const initialValues = {
  templateName: '',

  // Colors
  primaryColor: '#2c3dd8',
  secondaryColor: '#2c3dd8',

  // Company logo.
  showCompanyLogo: true,
  companyLogoKey: '',
  companyLogoUri: '',

  // Address
  showCustomerAddress: true,
  showCompanyAddress: true,
  billedToLabel: 'Ditagihkan Kepada',

  // Entries
  lineItemLabel: 'Produk',
  lineRateLabel: 'Harga',
  lineTotalLabel: 'Total',

  // Total
  showTotal: true,
  totalLabel: 'Total',

  // Subtotal
  showSubtotal: true,
  subtotalLabel: 'Subtotal',

  // Customer Note.
  showCustomerNote: true,
  customerNoteLabel: 'Catatan',

  // Terms & Conditions
  showTermsConditions: true,
  termsConditionsLabel: 'Syarat & Ketentuan',

  // Date issue.
  creditNoteDateLabel: 'Tanggal',
  showCreditNoteDate: true,

  // Credit Number.
  creditNoteNumberLabel: 'No. Nota Kredit',
  showCreditNoteNumber: true,
};

export const fieldsGroups = [
  {
    label: 'Header',
    fields: [
      {
        labelKey: 'creditNoteDateLabel',
        enableKey: 'showCreditNoteDate',
        label: 'Issue of Date',
      },
      {
        labelKey: 'creditNoteNumberLabel',
        enableKey: 'showCreditNoteNumber',
        label: 'Credit Note #',
      },
      {
        enableKey: 'showCustomerAddress',
        labelKey: 'billedToLabel',
        label: 'Bill To',
      },
      {
        enableKey: 'showCompanyAddress',
        label: 'Billed From',
      },
    ],
  },
  {
    label: 'Totals',
    fields: [
      {
        labelKey: 'subtotalLabel',
        enableKey: 'showSubtotal',
        label: 'Subtotal',
      },
      { labelKey: 'totalLabel', enableKey: 'showTotal', label: 'Total' },
    ],
  },
  {
    label: 'Footer',
    fields: [
      {
        labelKey: 'termsConditionsLabel',
        enableKey: 'showTermsConditions',
        label: 'Terms & Conditions',
      },
      {
        labelKey: 'customerNoteLabel',
        enableKey: 'showCustomerNote',
        label: 'Customer Note',
        labelPlaceholder: 'Customer Note',
      },
    ],
  },
];

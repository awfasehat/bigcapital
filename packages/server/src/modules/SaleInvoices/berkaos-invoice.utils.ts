// Berkaos: extra data for the Jurnal-style invoice PDF (BerkaosInvoicePaperTemplate).
// Numbers are formatted the Indonesian way (127.800,00) and the total is spelled out (terbilang).

const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];

/** Spells a non-negative integer in Indonesian, e.g. 127800 -> "seratus dua puluh tujuh ribu delapan ratus". */
export function terbilang(value: number): string {
  const n = Math.floor(Math.abs(value));
  if (n < 12) return SATUAN[n];
  if (n < 20) return `${terbilang(n - 10)} belas`;
  if (n < 100)
    return `${terbilang(Math.floor(n / 10))} puluh ${terbilang(n % 10)}`.trim();
  if (n < 200) return `seratus ${terbilang(n - 100)}`.trim();
  if (n < 1000)
    return `${terbilang(Math.floor(n / 100))} ratus ${terbilang(n % 100)}`.trim();
  if (n < 2000) return `seribu ${terbilang(n - 1000)}`.trim();
  if (n < 1_000_000)
    return `${terbilang(Math.floor(n / 1000))} ribu ${terbilang(n % 1000)}`.trim();
  if (n < 1_000_000_000)
    return `${terbilang(Math.floor(n / 1_000_000))} juta ${terbilang(n % 1_000_000)}`.trim();
  if (n < 1_000_000_000_000)
    return `${terbilang(Math.floor(n / 1_000_000_000))} miliar ${terbilang(n % 1_000_000_000)}`.trim();
  return `${terbilang(Math.floor(n / 1_000_000_000_000))} triliun ${terbilang(n % 1_000_000_000_000)}`.trim();
}

/** "SERATUS DUA PULUH TUJUH RIBU DELAPAN RATUS RUPIAH" */
export function terbilangRupiah(value: number): string {
  const words = Math.floor(Math.abs(value || 0)) === 0 ? 'nol' : terbilang(value);
  return `${words} rupiah`.replace(/\s+/g, ' ').toUpperCase();
}

/** 127800 -> "127.800,00" */
export function formatIdr(value: number | null | undefined): string {
  const n = Number(value || 0);
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  const withDots = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${n < 0 ? '-' : ''}${withDots},${dec}`;
}

/** 2 -> "2", 1000 -> "1.000", 2.5 -> "2,5" */
export function formatQty(value: number | null | undefined): string {
  const n = Number(value || 0);
  const [int, dec] = String(Math.abs(n)).split('.');
  const withDots = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${n < 0 ? '-' : ''}${withDots}${dec ? ',' + dec : ''}`;
}

/** Customer fields for the PELANGGAN box. */
export function berkaosCustomerFields(customer: any) {
  const c = customer || {};
  const address = [
    c.billingAddress1,
    c.billingAddress2,
    [c.billingAddressCity, c.billingAddressState, c.billingAddressPostcode]
      .filter(Boolean)
      .join(', '),
  ]
    .filter((line) => line && String(line).trim())
    .join('\n');

  return {
    customerName: c.displayName || '',
    customerAddressText: address,
    customerPhone:
      c.billingAddressPhone || c.workPhone || c.personalPhone || '',
    customerFax: '',
  };
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

/** "2026-11-28" -> "28 November 2026" */
export function tanggalPanjang(value: string | Date | null | undefined): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T00:00:00`) : value;
  if (isNaN(d.getTime())) return '';
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/** 302500 -> "Rp. 302.500" (kwitansi style, no decimals) */
export function rupiahKwitansi(value: number | null | undefined): string {
  const n = Math.round(Number(value || 0));
  return `Rp. ${String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

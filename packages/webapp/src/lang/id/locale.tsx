// @ts-nocheck
// Berkaos: pesan validasi form (yup) dalam Bahasa Indonesia.
import printValue from '../printValue';

export const locale = {
  mixed: {
    default: '${path} tidak valid',
    required: '${path} wajib diisi',
    oneOf: '${path} harus salah satu dari: ${values}',
    notOneOf: '${path} tidak boleh salah satu dari: ${values}',
    notType: ({ path, type, value, originalValue }) => {
      let isCast = originalValue != null && originalValue !== value;
      let msg =
        `${path} harus bertipe \`${type}\`, ` +
        `tetapi nilainya: \`${printValue(value, true)}\`` +
        (isCast
          ? ` (diubah dari nilai \`${printValue(originalValue, true)}\`).`
          : '.');

      if (value === null) {
        msg += `\n Jika "null" dimaksudkan sebagai nilai kosong, tandai skema sebagai \`.nullable()\``;
      }

      return msg;
    },
    defined: '${path} harus diisi',
  },
  string: {
    length: '${path} harus tepat ${length} karakter',
    min: '${path} minimal ${min} karakter',
    max: '${path} maksimal ${max} karakter',
    matches: '${path} harus sesuai format: "${regex}"',
    email: '${path} harus berupa email yang valid',
    url: '${path} harus berupa URL yang valid',
    trim: '${path} tidak boleh diawali atau diakhiri spasi',
    lowercase: '${path} harus huruf kecil',
    uppercase: '${path} harus huruf besar',
  },
  number: {
    min: '${path} harus lebih besar atau sama dengan ${min}',
    max: '${path} harus lebih kecil atau sama dengan ${max}',
    lessThan: '${path} harus kurang dari ${less}',
    moreThan: '${path} harus lebih dari ${more}',
    notEqual: '${path} tidak boleh sama dengan ${notEqual}',
    positive: '${path} harus angka positif',
    negative: '${path} harus angka negatif',
    integer: '${path} harus bilangan bulat',
  },
  date: {
    min: '${path} harus setelah ${min}',
    max: '${path} harus sebelum ${max}',
  },
  boolean: {},
  object: {
    noUnknown: '${path} berisi data yang tidak dikenal',
  },
  array: {
    min: '${path} minimal ${min} item',
    max: '${path} maksimal ${max} item',
  },
};

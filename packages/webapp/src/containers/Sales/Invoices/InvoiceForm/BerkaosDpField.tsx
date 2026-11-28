// Berkaos: "DP %" helper next to the invoice message.
// Keeps one line "DP 60% sejumlah Rp 3.834.000" at the top of the invoice message, recalculated from the
// invoice total. Empty or 0 removes the line. Other message lines are left untouched.
// New invoices start at 60%; existing invoices only get a line if they already had one.
import { InputGroup } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useInvoiceFormContext } from './InvoiceFormProvider';
import { useInvoiceTotal } from './utils';

const DEFAULT_DP_PERCENT = '60';
const DP_LINE = /^DP\s+(\d+(?:[.,]\d+)?)%\s+sejumlah\s+Rp\s?[\d.,]*\s*$/im;
const DP_LINE_GLOBAL = /^DP\s+\d+(?:[.,]\d+)?%\s+sejumlah\s+Rp\s?[\d.,]*\s*$\n?/gim;

function rupiah(value: number): string {
  return `Rp ${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function buildDpMessage(message: string, percentText: string, total: number) {
  const rest = (message || '').replace(DP_LINE_GLOBAL, '').replace(/^\n+/, '');
  const percent = parseFloat((percentText || '').replace(',', '.'));
  if (!percent || percent <= 0 || !total || total <= 0) return rest;
  const line = `DP ${percentText.trim()}% sejumlah ${rupiah((total * percent) / 100)}`;
  return rest ? `${line}\n${rest}` : line;
}

export function BerkaosDpField() {
  const { values, setFieldValue } = useFormikContext<{ invoiceMessage?: string }>();
  const { isNewMode } = useInvoiceFormContext();
  const total = useInvoiceTotal();

  const [percent, setPercent] = useState<string>(() => {
    const match = (values.invoiceMessage || '').match(DP_LINE);
    if (match) return match[1];
    return isNewMode ? DEFAULT_DP_PERCENT : '';
  });

  useEffect(() => {
    const current = values.invoiceMessage || '';
    const next = buildDpMessage(current, percent, total);
    if (next !== current) setFieldValue('invoiceMessage', next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [percent, total]);

  return (
    <DpRow>
      <span>DP</span>
      <InputGroup
        small
        value={percent}
        onChange={(e) => setPercent(e.target.value.replace(/[^\d.,]/g, ''))}
        rightElement={<DpSuffix>%</DpSuffix>}
        style={{ width: 70 }}
      />
      <DpHint>kosongkan untuk menghapus baris DP dari pesan</DpHint>
    </DpRow>
  );
}

const DpRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 13px;
`;

const DpSuffix = styled.span`
  display: inline-block;
  padding: 4px 8px 0 0;
  color: #5f6b7c;
`;

const DpHint = styled.span`
  color: #8a94a6;
  font-size: 12px;
`;

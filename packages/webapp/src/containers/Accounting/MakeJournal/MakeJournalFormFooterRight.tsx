import React from 'react';
import styled from 'styled-components';
import {
  useManualJournalSubtotalFormatted,
  useManualJournalTotalFormatted,
} from './utils';
import {
  T,
  TotalLines,
  TotalLine,
  TotalLineBorderStyle,
  TotalLineTextStyle,
} from '@/components';

export function MakeJournalFormFooterRight() {
  const formattedSubtotal = useManualJournalSubtotalFormatted();
  const formattedTotal = useManualJournalTotalFormatted();

  return (
    <MakeJouranlTotalLines>
      <TotalLine
        title={<T id={'make_journal.label.subtotal'} />}
        value={formattedSubtotal}
        borderStyle={TotalLineBorderStyle.None}
      />
      <TotalLine
        title={<T id={'make_journal.label.total'} />}
        value={formattedTotal}
        textStyle={TotalLineTextStyle.Bold}
      />
    </MakeJouranlTotalLines>
  );
}

const MakeJouranlTotalLines = styled(TotalLines)`
  --x-color-text: #555;

  width: 100%;
  color: var(--x-color-text);
  /* Berkaos: dark-only values (upstream lost the .bp4-dark wrapper) */
  .bp4-dark & {
    --x-color-text: var(--color-light-gray4);
  }
`;

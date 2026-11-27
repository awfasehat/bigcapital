import React from 'react';
import { BerkaosDashboard } from './BerkaosDashboard';
import '@/style/pages/HomePage/HomePage.scss';

/**
 * Berkaos: the homepage shows the statistics dashboard instead of the
 * upstream link sections (AccountsReceivable/Payable/FinancialAccounting/
 * ProductsServices sections are kept in the repo, just not rendered).
 */
export function HomepageContent() {
  return <BerkaosDashboard />;
}

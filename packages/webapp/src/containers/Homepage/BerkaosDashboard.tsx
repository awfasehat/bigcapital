// Berkaos: homepage dashboard (owner's request) in the Super App style.
// Read-only: it only calls existing report/list endpoints, no server changes.
import { useQuery } from '@tanstack/react-query';
import {
  fetchProfitLossJson,
  fetchReceivableAgingJson,
  fetchPayableAgingJson,
} from '@bigcapital/sdk-ts';
import moment from 'moment';
import React from 'react';
import intl from 'react-intl-universal';
import { Link, useHistory } from 'react-router-dom';
import { useApiFetcher } from '@/hooks/useRequest';
import { useCashflowAccounts } from '@/hooks/query/cashflow-accounts';
import { useInvoices } from '@/hooks/query/invoices';
import { useCurrentOrganizationBaseCurrency } from '@/hooks/query';
import { formattedAmount } from '@/utils';
import '@/style/pages/HomePage/BerkaosDashboard.scss';

type Total = { amount?: number; formattedAmount?: string; date?: string };
type PLNode = {
  id: string | number;
  total?: Total;
  horizontalTotals?: Total[];
};

const MONTHS = 6;

/* ----------------------------- data hooks ----------------------------- */

function useMonthlyProfitLoss() {
  const fetcher = useApiFetcher({ enableCamelCaseTransform: true });
  const query = React.useMemo(
    () => ({
      from_date: moment()
        .subtract(MONTHS - 1, 'months')
        .startOf('month')
        .format('YYYY-MM-DD'),
      to_date: moment().endOf('month').format('YYYY-MM-DD'),
      display_columns_type: 'date_periods',
      display_columns_by: 'month',
    }),
    [],
  );
  return useQuery({
    queryKey: ['berkaos-dashboard', 'profit-loss', query],
    queryFn: () => fetchProfitLossJson(fetcher, query as any) as Promise<any>,
  });
}

function useAging(kind: 'receivable' | 'payable') {
  const fetcher = useApiFetcher({ enableCamelCaseTransform: true });
  return useQuery({
    queryKey: ['berkaos-dashboard', 'aging', kind],
    queryFn: () =>
      (kind === 'receivable'
        ? fetchReceivableAgingJson(fetcher, {} as any)
        : fetchPayableAgingJson(fetcher, {} as any)) as Promise<any>,
  });
}

/* ------------------------------ helpers ------------------------------- */

const compact = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n);

function seriesOf(nodes: PLNode[] | undefined, ids: string[]): number[] {
  const out = new Array(MONTHS).fill(0);
  (nodes || [])
    .filter((n) => ids.includes(String(n.id)))
    .forEach((n) => {
      (n.horizontalTotals || []).slice(-MONTHS).forEach((t, i) => {
        out[i] += Number(t?.amount) || 0;
      });
    });
  return out;
}

/* ----------------------------- components ----------------------------- */

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: 'ink' | 'green' | 'red' | 'indigo' | 'gold';
  to?: string;
  loading?: boolean;
}

function StatCard({ label, value, sub, tone = 'ink', to, loading }: StatCardProps) {
  const body = (
    <>
      <div className="bk-stat__label">{label}</div>
      <div className={`bk-stat__value tone-${tone}`}>
        {loading ? <span className="bk-skeleton" /> : value}
      </div>
      {sub && <div className="bk-stat__sub">{sub}</div>}
    </>
  );
  return to ? (
    <Link to={to} className="bk-stat bk-card is-link">
      {body}
    </Link>
  ) : (
    <div className="bk-stat bk-card">{body}</div>
  );
}

function IncomeExpenseChart({
  labels,
  income,
  expense,
  loading,
}: {
  labels: string[];
  income: number[];
  expense: number[];
  loading: boolean;
}) {
  const max = Math.max(1, ...income, ...expense);
  return (
    <div className="bk-card bk-chart">
      <div className="bk-card__head">
        <div>
          <div className="bk-card__title">{intl.get('berkaos.dashboard.income_vs_expenses')}</div>
          <div className="bk-card__subtitle">{intl.get('berkaos.dashboard.last_months', { count: MONTHS })}</div>
        </div>
        <div className="bk-legend">
          <span className="bk-legend__dot is-income" /> {intl.get('berkaos.dashboard.income')}
          <span className="bk-legend__dot is-expense" /> {intl.get('berkaos.dashboard.expenses')}
        </div>
      </div>
      <div className="bk-chart__bars">
        {labels.map((label, i) => (
          <div className="bk-chart__col" key={label}>
            <div className="bk-chart__pair">
              <div
                className="bk-chart__bar is-income"
                style={{ height: loading ? '8%' : `${(income[i] / max) * 100}%` }}
                title={`${intl.get('berkaos.dashboard.income')} ${label}: ${compact(income[i])}`}
              >
                {!loading && income[i] > 0 && (
                  <span className="bk-chart__val">{compact(income[i])}</span>
                )}
              </div>
              <div
                className="bk-chart__bar is-expense"
                style={{ height: loading ? '8%' : `${(expense[i] / max) * 100}%` }}
                title={`${intl.get('berkaos.dashboard.expenses')} ${label}: ${compact(expense[i])}`}
              >
                {!loading && expense[i] > 0 && (
                  <span className="bk-chart__val">{compact(expense[i])}</span>
                )}
              </div>
            </div>
            <div className="bk-chart__label">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverdueInvoices() {
  const history = useHistory();
  const { data, isLoading } = useInvoices({
    viewSlug: 'overdue',
    page: 1,
    pageSize: 6,
  } as any);
  const invoices: any[] = (data as any)?.data || [];

  return (
    <div className="bk-card bk-list">
      <div className="bk-card__head">
        <div>
          <div className="bk-card__title">{intl.get('berkaos.dashboard.overdue_invoices')}</div>
          <div className="bk-card__subtitle">{intl.get('berkaos.dashboard.overdue_invoices_sub')}</div>
        </div>
        <Link to="/invoices" className="bk-link">
          {intl.get('berkaos.dashboard.see_all')}
        </Link>
      </div>
      {isLoading ? (
        <div className="bk-list__empty">{intl.get('berkaos.dashboard.loading')}</div>
      ) : invoices.length === 0 ? (
        <div className="bk-list__empty">{intl.get('berkaos.dashboard.no_overdue')}</div>
      ) : (
        invoices.map((inv) => (
          <button
            type="button"
            className="bk-list__row"
            key={inv.id}
            onClick={() => history.push('/invoices')}
          >
            <span className="bk-list__main">
              <span className="bk-list__name">
                {inv.customer?.displayName || inv.customerName || '—'}
              </span>
              <span className="bk-list__meta">
                {inv.invoiceNo} ·{' '}
                {intl.get('berkaos.dashboard.due_on', { date: moment(inv.dueDate).format('DD MMM YYYY') })}
              </span>
            </span>
            <span className="bk-list__right">
              <span className="bk-list__amount">
                {formattedAmount(inv.dueAmount, inv.currencyCode)}
              </span>
              {inv.overdueDays != null && (
                <span className="bk-pill tone-red">
                  {intl.get('berkaos.dashboard.days_late', { days: inv.overdueDays })}
                </span>
              )}
            </span>
          </button>
        ))
      )}
    </div>
  );
}

export function BerkaosDashboard() {
  const baseCurrency = useCurrentOrganizationBaseCurrency() || 'IDR';
  const pl = useMonthlyProfitLoss();
  const ar = useAging('receivable');
  const ap = useAging('payable');
  const cash = useCashflowAccounts({});

  const nodes: PLNode[] = (pl.data as any)?.data || [];
  const income = seriesOf(nodes, ['INCOME', 'OTHER_INCOME']);
  const expense = seriesOf(nodes, ['COST_OF_SALES', 'EXPENSES', 'OTHER_EXPENSES']);
  const netSeries = seriesOf(nodes, ['NET_INCOME']);
  const labels = Array.from({ length: MONTHS }, (_, i) =>
    moment()
      .subtract(MONTHS - 1 - i, 'months')
      .format('MMM'),
  );
  const netThisMonth = netSeries[MONTHS - 1];
  const incomeThisMonth = income[MONTHS - 1];

  const arData = (ar.data as any)?.data;
  const apData = (ap.data as any)?.data;
  const arOverdue = (arData?.total?.amount || 0) - (arData?.current?.amount || 0);
  const apOverdue = (apData?.total?.amount || 0) - (apData?.current?.amount || 0);

  const accounts: any[] = Array.isArray(cash.data) ? (cash.data as any[]) : [];
  const cashTotal = accounts.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const fmt = (n: number) => formattedAmount(n, baseCurrency);
  const dash = (q: { isError: boolean }, v: React.ReactNode) => (q.isError ? '—' : v);

  return (
    <div className="bk-dashboard">
      <div className="bk-stats">
        <StatCard
          label={intl.get('berkaos.dashboard.receivables')}
          tone="indigo"
          loading={ar.isLoading}
          value={dash(ar, arData?.total?.formattedAmount ?? fmt(0))}
          sub={dash(
            ar,
            arOverdue > 0 ? (
              <span className="tone-red">
                {intl.get('berkaos.dashboard.overdue_amount', { amount: fmt(arOverdue) })}
              </span>
            ) : (
              intl.get('berkaos.dashboard.nothing_overdue')
            ),
          )}
          to="/financial-reports/receivable-aging-summary"
        />
        <StatCard
          label={intl.get('berkaos.dashboard.payables')}
          tone="gold"
          loading={ap.isLoading}
          value={dash(ap, apData?.total?.formattedAmount ?? fmt(0))}
          sub={dash(
            ap,
            apOverdue > 0 ? (
              <span className="tone-red">
                {intl.get('berkaos.dashboard.overdue_amount', { amount: fmt(apOverdue) })}
              </span>
            ) : (
              intl.get('berkaos.dashboard.nothing_overdue')
            ),
          )}
          to="/financial-reports/payable-aging-summary"
        />
        <StatCard
          label={intl.get('berkaos.dashboard.cash_bank')}
          tone="ink"
          loading={cash.isLoading}
          value={dash(cash, fmt(cashTotal))}
          sub={intl.get('berkaos.dashboard.accounts_count', { count: accounts.length })}
          to="/cashflow-accounts"
        />
        <StatCard
          label={intl.get('berkaos.dashboard.net_profit', { month: moment().format('MMMM') })}
          tone={netThisMonth < 0 ? 'red' : 'green'}
          loading={pl.isLoading}
          value={dash(pl, fmt(netThisMonth))}
          sub={dash(pl, intl.get('berkaos.dashboard.income_amount', { amount: fmt(incomeThisMonth) }))}
          to="/financial-reports/profit-loss-sheet"
        />
      </div>

      <div className="bk-dashboard__grid">
        <IncomeExpenseChart
          labels={labels}
          income={income}
          expense={expense}
          loading={pl.isLoading}
        />
        <OverdueInvoices />
      </div>
    </div>
  );
}

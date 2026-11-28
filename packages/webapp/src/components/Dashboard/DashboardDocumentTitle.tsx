import * as FF from 'fp-ts/function';
import { Helmet } from 'react-helmet';
import intl from 'react-intl-universal';
import { useLocation } from 'react-router-dom';
import { App } from '@/constants/app';
import { withDashboard } from '@/containers/Dashboard/withDashboard';

interface DashboardDocumentTitleProps {
  pageTitle: string;
  preferencesPageTitle: string;
}

/**
 * Syncs the browser tab title with the current dashboard page title.
 */
function DashboardDocumentTitle({
  pageTitle,
  preferencesPageTitle,
}: DashboardDocumentTitleProps) {
  // Berkaos: the homepage header shows the organization name, but the tab says "Beranda".
  const { pathname } = useLocation();
  const isHomepage = pathname === '/' || pathname === '/homepage';
  const currentTitle = isHomepage
    ? intl.get('homepage')
    : pageTitle || preferencesPageTitle;
  const documentTitle = currentTitle
    ? `${currentTitle} | ${App.app_name}`
    : App.app_name;

  return (
    <Helmet>
      <title>{documentTitle}</title>
    </Helmet>
  );
}

export default FF.pipe(
  DashboardDocumentTitle,
  withDashboard(({ pageTitle, preferencesPageTitle }) => ({
    pageTitle,
    preferencesPageTitle,
  })),
);

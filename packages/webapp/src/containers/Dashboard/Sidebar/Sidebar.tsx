import * as FF from 'fp-ts/function';
import React from 'react';
import intl from 'react-intl-universal';
import { SidebarOverlayBinded } from '../SidebarOverlay';
import { BerkaosIcon } from './BerkaosIcons';
import { useMainSidebarMenu } from './hooks';
import { SidebarContainer } from './SidebarContainer';
import { SidebarMenu } from './SidebarMenu';
import { withDashboard } from '@/containers/Dashboard/withDashboard';
import { withDashboardActions } from '@/containers/Dashboard/withDashboardActions';

import '@/style/containers/Dashboard/Sidebar.scss';

interface SidebarProps {
  sidebarExpended: boolean;
  toggleSidebarExpand: (toggle?: boolean) => void;
}

/**
 * Dashboard sidebar.
 * Berkaos: Super App layout -> logo + collapse button, then the menu.
 * The user/workspace menu lives in the top-right avatar (owner's choice).
 * @returns {JSX.Element}
 */
function SidebarJSX({ sidebarExpended, toggleSidebarExpand }: SidebarProps) {
  const menu = useMainSidebarMenu();
  const collapsed = !sidebarExpended;

  return (
    <SidebarContainer>
      <div className={`bk-sidebar${collapsed ? ' is-collapsed' : ''}`}>
        <div className="bk-sidebar__top">
          {!collapsed && (
            <img
              className="bk-sidebar__logo"
              src="/berkaos/logo-berkaos.svg"
              alt="berkaos.com"
            />
          )}
          <button
            type="button"
            className="bk-sidebar__collapse"
            onClick={() => toggleSidebarExpand()}
            title={intl.get(collapsed ? 'berkaos.sidebar.expand' : 'berkaos.sidebar.collapse')}
          >
            <BerkaosIcon
              name="collapse"
              size={15}
              style={collapsed ? { transform: 'scaleX(-1)' } : undefined}
            />
          </button>
        </div>

        <SidebarMenu menu={menu} collapsed={collapsed} />

        <div className="bk-sidebar__spacer" />

        <SidebarFooterVersion />
      </div>
      <SidebarOverlayBinded />
    </SidebarContainer>
  );
}

export const Sidebar = FF.pipe(
  SidebarJSX,
  withDashboardActions,
  withDashboard(({ sidebarExpended }) => ({ sidebarExpended })),
) as unknown as React.ComponentType;

/**
 * Sidebar footer version.
 * @returns {React.JSX}
 */
function SidebarFooterVersion() {
  const { REACT_APP_VERSION } = process.env;

  if (!REACT_APP_VERSION) {
    return null;
  }
  return <div className="sidebar__version">v{REACT_APP_VERSION}</div>;
}

import * as FF from 'fp-ts/function';
import { debounce } from 'lodash';
import React, { useState, useRef } from 'react';
import SplitPane from 'react-split-pane';
import { withDashboard } from '@/containers/Dashboard/withDashboard';

interface DashboardSplitPaneProps {
  sidebarExpended: boolean;
  children?: React.ReactNode;
}

interface SplitPaneWithChildrenProps {
  allowResize?: boolean;
  split?: 'vertical' | 'horizontal';
  minSize?: number | string;
  maxSize?: number | string;
  defaultSize?: number | string;
  size?: number | string;
  onChange?: (size: number) => void;
  className?: string;
  children?: React.ReactNode;
}

const SplitPaneComponent =
  SplitPane as unknown as React.ComponentType<SplitPaneWithChildrenProps>;

function DashboardSplitPane({
  sidebarExpended,
  children,
}: DashboardSplitPaneProps) {
  // Berkaos: wider sidebar (menu descriptions) and 74px icon-only mode, like the Super App.
  const initialSize = 260;
  const collapsedSize = 74;
  const storageKey = 'berkaos-dashboard-size';

  const [defaultSize, setDefaultSize] = useState(
    parseInt(localStorage.getItem(storageKey) || '', 10) || initialSize,
  );
  const debounceSaveSize = useRef(
    debounce((size: number) => {
      localStorage.setItem(storageKey, String(size));
    }, 500),
  );
  const handleChange = (size: number) => {
    debounceSaveSize.current(size);
    setDefaultSize(size);
  };
  return (
    <SplitPaneComponent
      allowResize={sidebarExpended}
      split="vertical"
      minSize={240}
      maxSize={320}
      defaultSize={sidebarExpended ? defaultSize : collapsedSize}
      size={sidebarExpended ? defaultSize : collapsedSize}
      onChange={handleChange}
      className="primary"
    >
      {children}
    </SplitPaneComponent>
  );
}

export default FF.pipe(
  DashboardSplitPane,
  withDashboard(({ sidebarExpended }) => ({ sidebarExpended })),
);

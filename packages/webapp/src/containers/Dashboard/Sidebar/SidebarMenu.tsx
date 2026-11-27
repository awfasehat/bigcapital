// Berkaos: sidebar menu rewritten in the Super App style
// (icon tile + title + description, one accordion group open at a time,
// icon-only when the sidebar is collapsed). Menu data, permissions and click
// actions still come from the upstream hooks (useMainSidebarMenu).
import React from 'react';
import { useLocation } from 'react-router-dom';
import { BerkaosIcon } from './BerkaosIcons';
import { useIsSidebarMenuItemActive } from './hooks';
import type { ISidebarMenuItem } from '@/containers/Dashboard/Sidebar/interfaces';
import { ISidebarMenuItemType } from '@/containers/Dashboard/Sidebar/interfaces';
import { SidebarMenu as SidebarMenuConfig } from '@/constants/sidebarMenu';
import type { SidebarMenuItem as SidebarMenuConfigItem } from '@/constants/sidebarMenu';

const GROUP_STORAGE_KEY = 'berkaos-sidebar-open-group';

const CLICKABLE_TYPES = [
  ISidebarMenuItemType.Link,
  ISidebarMenuItemType.Overlay,
  ISidebarMenuItemType.Dialog,
];

/** All hrefs below an overlay item in the static menu config. */
function collectHrefs(items: SidebarMenuConfigItem[] = []): string[] {
  return items.flatMap((item) => [
    ...(item.href ? [item.href] : []),
    ...collectHrefs(item.children),
  ]);
}

function findOverlayHrefs(
  items: SidebarMenuConfigItem[],
  overlayId: unknown,
): string[] {
  for (const item of items) {
    if (item.type === ISidebarMenuItemType.Overlay && item.overlayId === overlayId) {
      return collectHrefs(item.children);
    }
    const found = findOverlayHrefs(item.children || [], overlayId);
    if (found.length) return found;
  }
  return [];
}

function matchesPath(pathname: string, href: string) {
  if (!href || href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Whether the item is the current page (or its submenu is open). */
function useIsItemCurrent(item: ISidebarMenuItem): boolean {
  const { pathname } = useLocation();
  const isOverlayOpen = useIsSidebarMenuItemActive(item);

  if (isOverlayOpen) return true;
  if (item.type === ISidebarMenuItemType.Link) {
    return matchesPath(pathname, (item as any).href);
  }
  if (item.type === ISidebarMenuItemType.Overlay) {
    const hrefs = findOverlayHrefs(SidebarMenuConfig, item.overlayId);
    return hrefs.some((href) => href !== '/' && matchesPath(pathname, href));
  }
  return false;
}

interface ItemProps {
  item: ISidebarMenuItem;
  collapsed: boolean;
}

function BerkaosSidebarItem({ item, collapsed }: ItemProps) {
  const isActive = useIsItemCurrent(item);
  const desc = (item as any).desc as React.ReactNode | undefined;

  return (
    <button
      type="button"
      className={`bk-nav-item${isActive ? ' is-active' : ''}${collapsed ? ' is-collapsed' : ''}`}
      disabled={item.disabled}
      onClick={item.onClick}
      title={collapsed && typeof item.text === 'string' ? item.text : undefined}
    >
      <span className="bk-nav-item__tile">
        <BerkaosIcon name={item.icon || 'items'} />
      </span>
      {!collapsed && (
        <span className="bk-nav-item__text">
          <span className="bk-nav-item__label">{item.text}</span>
          {desc && <span className="bk-nav-item__desc">{desc}</span>}
        </span>
      )}
    </button>
  );
}

interface Section {
  key: string;
  label?: React.ReactNode;
  items: ISidebarMenuItem[];
}

/** Splits the flat menu into: ungrouped items, then one section per group label. */
function toSections(menu: ISidebarMenuItem[]): Section[] {
  const sections: Section[] = [{ key: '__top', items: [] }];
  menu.forEach((item, index) => {
    if (item.type === ISidebarMenuItemType.Group) {
      sections.push({
        key: (item as any).groupKey || `group-${index}`,
        label: item.text,
        items: [],
      });
    } else if (CLICKABLE_TYPES.indexOf(item.type) !== -1) {
      sections[sections.length - 1].items.push(item);
    }
  });
  return sections.filter((s) => s.items.length > 0);
}

interface SidebarMenuProps {
  menu: ISidebarMenuItem[];
  collapsed?: boolean;
}

/**
 * Sidebar menu.
 * @returns {JSX.Element}
 */
export function SidebarMenu({ menu, collapsed = false }: SidebarMenuProps) {
  const sections = React.useMemo(() => toSections(menu), [menu]);
  const groups = sections.filter((s) => s.key !== '__top');
  const top = sections.find((s) => s.key === '__top');

  const [openGroup, setOpenGroup] = React.useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(GROUP_STORAGE_KEY);
      if (saved !== null) return saved || null;
    } catch (e) {
      /* localStorage unavailable */
    }
    return groups[0]?.key || null;
  });

  React.useEffect(() => {
    try {
      localStorage.setItem(GROUP_STORAGE_KEY, openGroup || '');
    } catch (e) {
      /* ignore */
    }
  }, [openGroup]);

  const toggleGroup = (key: string) =>
    setOpenGroup((prev) => (prev === key ? null : key));

  if (collapsed) {
    return (
      <div className="bk-nav is-collapsed">
        {sections.flatMap((s) => s.items).map((item, index) => (
          <BerkaosSidebarItem key={index} item={item} collapsed />
        ))}
      </div>
    );
  }

  return (
    <div className="bk-nav">
      {top?.items.map((item, index) => (
        <BerkaosSidebarItem key={`top-${index}`} item={item} collapsed={false} />
      ))}
      {groups.map((group) => {
        const isOpen = openGroup === group.key;
        return (
          <div className="bk-nav-group" key={group.key}>
            <button
              type="button"
              className={`bk-nav-group__header${isOpen ? ' is-open' : ''}`}
              onClick={() => toggleGroup(group.key)}
            >
              <span>{group.label}</span>
              <BerkaosIcon
                name="chevron"
                size={12}
                strokeWidth={2.5}
                className="bk-nav-group__chevron"
              />
            </button>
            {isOpen &&
              group.items.map((item, index) => (
                <BerkaosSidebarItem
                  key={`${group.key}-${index}`}
                  item={item}
                  collapsed={false}
                />
              ))}
          </div>
        );
      })}
    </div>
  );
}

import {
  Menu,
  MenuItem,
  MenuDivider,
  Button,
  Popover,
  Position,
} from '@blueprintjs/core';
import * as FF from 'fp-ts/function';
import { useHistory } from 'react-router-dom';
import type { WithDialogActionsProps } from '@/containers/Dialog/withDialogActions';
import { FormattedMessage as T } from '@/components';
import { withDialogActions } from '@/containers/Dialog/withDialogActions';
import { useAuthenticatedAccount } from '@/hooks/query';
import { useAuthActions, useAuthOrganizationId } from '@/hooks/state';
import { firstLettersArgs } from '@/utils';
import { DRAWERS } from '@/constants/drawers';
import { useDrawerActions } from '@/hooks/state/dashboard';

/**
 * Dashboard topbar user.
 */
function DashboardTopbarUser({
  // #withDialogActions
  openDialog,
}: Pick<WithDialogActionsProps, 'openDialog'>) {
  const history = useHistory();
  const { setLogout } = useAuthActions();
  const { openDrawer } = useDrawerActions();

  // Retrieve authenticated user information.
  const { data: user } = useAuthenticatedAccount();
  const organizationId = useAuthOrganizationId();

  const onClickLogout = () => {
    setLogout();
  };

  const onKeyboardShortcut = () => {
    openDialog('keyboard-shortcuts');
  };

  return (
    <Popover
      content={
        <Menu className={'menu--logged-user-dropdown'}>
          <MenuItem
            multiline={true}
            className={'menu-item--profile'}
            text={
              <div>
                <div className="person">
                  {user.firstName} {user.lastName}
                </div>
                <div className="org">
                  <T id="organization_id" />: {organizationId}
                </div>
              </div>
            }
          />
          <MenuDivider />
          {/* Berkaos: workspace actions merged here from the sidebar head menu. */}
          <MenuItem
            icon={'list'}
            text={<T id={'workspaces.view_all_workspaces'} />}
            onClick={() => openDrawer(DRAWERS.ORGANIZATIONS_LIST)}
          />
          <MenuItem
            icon={'plus'}
            text={<T id={'workspaces.create_workspace'} />}
            onClick={() => openDrawer(DRAWERS.CREATE_WORKSPACE)}
          />
          <MenuDivider />
          <MenuItem
            text={<T id={'keyboard_shortcuts'} />}
            onClick={onKeyboardShortcut}
          />
          <MenuItem
            text={<T id={'preferences'} />}
            onClick={() => history.push('/preferences')}
          />
          <MenuItem text={<T id={'logout'} />} onClick={onClickLogout} />
        </Menu>
      }
      position={Position.BOTTOM}
    >
      <Button>
        <div className="user-text">
          {firstLettersArgs(user.firstName, user.lastName)}
        </div>
      </Button>
    </Popover>
  );
}
export default FF.pipe(DashboardTopbarUser, withDialogActions);

// Berkaos: "Tambah Pengguna" dialog. Creates a user directly (name + email + password + role)
// through POST /api/berkaos/users, so no invite email is needed. Admin only (checked by the server).
import { Button, Intent } from '@blueprintjs/core';
import { Form, Formik, type FormikHelpers } from 'formik';
import * as FF from 'fp-ts/function';
import React from 'react';
import intl from 'react-intl-universal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Yup from 'yup';
import {
  AppToaster,
  Dialog,
  DialogContent,
  FFormGroup,
  FInputGroup,
  FSelect,
  FieldRequiredHint,
  FormattedMessage as T,
} from '@/components';
import withDialogRedux, {
  DialogBaseProps,
} from '@/components/DialogReduxConnect';
import { CLASSES } from '@/constants/classes';
import {
  withDialogActions,
  type WithDialogActionsProps,
} from '@/containers/Dialog/withDialogActions';
import { useRoles } from '@/hooks/query';
import { usersKeys } from '@/hooks/query/users/query-keys';
import {
  useAuthOrganizationId,
  useAuthToken,
} from '@/hooks/state/authentication';
import { getCookie } from '@/utils';

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: number | string;
}

const initialValues: FormValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  roleId: '',
};

const Schema = Yup.object().shape({
  firstName: Yup.string().trim().required().label(intl.get('first_name')),
  lastName: Yup.string().trim().required().label(intl.get('last_name')),
  email: Yup.string().trim().email().required().label(intl.get('email')),
  password: Yup.string()
    .min(10, intl.get('berkaos.add_user.password_min'))
    .max(128)
    .required()
    .label(intl.get('password')),
  roleId: Yup.string().required().label(intl.get('roles.label.role_name_')),
});

class AddUserError extends Error {
  constructor(public errors: Array<{ type: string; message?: string }>) {
    super('add user failed');
  }
}

function useBerkaosAddUser() {
  const token = useAuthToken();
  const organizationId = useAuthOrganizationId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await fetch('/api/berkaos/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'organization-id': String(organizationId ?? ''),
          'Accept-Language': getCookie('locale') || 'en',
        },
        body: JSON.stringify({ ...values, roleId: Number(values.roleId) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new AddUserError(
          body?.errors ?? [
            { type: 'UNKNOWN', message: body?.message?.toString() },
          ],
        );
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all() });
    },
  });
}

function AddUserForm({
  dialogName,
  closeDialog,
}: { dialogName: string } & WithDialogActionsProps) {
  const { data: roles, isLoading } = useRoles();
  const { mutateAsync } = useBerkaosAddUser();

  const handleSubmit = (
    values: FormValues,
    { setSubmitting, setErrors }: FormikHelpers<FormValues>,
  ) => {
    mutateAsync(values)
      .then(() => {
        AppToaster.show({
          message: intl.get('berkaos.add_user.success'),
          intent: Intent.SUCCESS,
        });
        closeDialog(dialogName);
      })
      .catch((error: AddUserError) => {
        const errors = error?.errors ?? [];
        const types = errors.map((e) => e.type);
        if (
          types.includes('EMAIL.ALREADY.EXISTS') ||
          types.includes('EMAIL.ALREADY.INVITED')
        ) {
          setErrors({ email: intl.get('email_is_already_used') });
        } else {
          AppToaster.show({
            message:
              errors[0]?.message || intl.get('something_wrong'),
            intent: Intent.DANGER,
          });
        }
        setSubmitting(false);
      });
  };

  return (
    <DialogContent isLoading={isLoading} name={'berkaos-add-user'}>
      <Formik
        initialValues={initialValues}
        validationSchema={Schema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <div className={CLASSES.DIALOG_BODY}>
              <p className="mb2">
                <T id={'berkaos.add_user.intro'} />
              </p>
              <FFormGroup
                name={'firstName'}
                label={intl.get('first_name')}
                labelInfo={<FieldRequiredHint />}
              >
                <FInputGroup name={'firstName'} />
              </FFormGroup>
              <FFormGroup
                name={'lastName'}
                label={intl.get('last_name')}
                labelInfo={<FieldRequiredHint />}
              >
                <FInputGroup name={'lastName'} />
              </FFormGroup>
              <FFormGroup
                name={'email'}
                label={intl.get('email')}
                labelInfo={<FieldRequiredHint />}
              >
                <FInputGroup name={'email'} type={'email'} />
              </FFormGroup>
              <FFormGroup
                name={'password'}
                label={intl.get('password')}
                labelInfo={<FieldRequiredHint />}
                helperText={intl.get('berkaos.add_user.password_hint')}
              >
                <FInputGroup name={'password'} type={'text'} />
              </FFormGroup>
              <FFormGroup
                name={'roleId'}
                label={intl.get('invite_user.label.role_name')}
                labelInfo={<FieldRequiredHint />}
              >
                <FSelect
                  name={'roleId'}
                  items={roles ?? []}
                  valueAccessor={'id'}
                  textAccessor={'name'}
                  popoverProps={{ minimal: true }}
                />
              </FFormGroup>
            </div>
            <div className={CLASSES.DIALOG_FOOTER}>
              <div className={CLASSES.DIALOG_FOOTER_ACTIONS}>
                <Button onClick={() => closeDialog(dialogName)}>
                  <T id={'cancel'} />
                </Button>
                <Button
                  intent={Intent.PRIMARY}
                  type="submit"
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  style={{ minWidth: '95px' }}
                >
                  <T id={'berkaos.add_user.submit'} />
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </DialogContent>
  );
}

const AddUserFormConnected = FF.pipe(AddUserForm, withDialogActions);

function BerkaosAddUserDialogInner({
  dialogName,
  isOpen,
}: DialogBaseProps & { dialogName: string }) {
  return (
    <Dialog
      name={dialogName}
      title={<T id={'berkaos.add_user.title'} />}
      className={'dialog--invite-form'}
      autoFocus={true}
      canEscapeKeyClose={true}
      isOpen={isOpen}
    >
      <AddUserFormConnected dialogName={dialogName} />
    </Dialog>
  );
}

export const BerkaosAddUserDialog = FF.pipe(
  BerkaosAddUserDialogInner,
  withDialogRedux(),
);

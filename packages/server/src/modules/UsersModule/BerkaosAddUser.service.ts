// Berkaos: add a user directly (name + email + password + role), without an invite email.
// It reuses the upstream invite flow end to end: create the invite (tenant user + system user +
// token), then accept it right away with the given name and password. No new account logic.
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ServiceError } from '@/modules/Items/ServiceError';
import { ClsService } from 'nestjs-cls';
import { TenancyContext } from '@/modules/Tenancy/TenancyContext.service';
import { TenantModelProxy } from '@/modules/System/models/TenantBaseModel';
import { TenantUser } from '@/modules/Tenancy/TenancyModels/models/TenantUser.model';
import { InviteTenantUserService } from './commands/InviteUser.service';
import { AcceptInviteUserService } from './commands/AcceptInviteUser.service';
import { UserInvite } from './models/InviteUser.model';
import { BerkaosAddUserDto } from './dtos/BerkaosAddUser.dto';

@Injectable()
export class BerkaosAddUserService {
  constructor(
    private readonly tenancyContext: TenancyContext,
    private readonly cls: ClsService,
    private readonly inviteService: InviteTenantUserService,
    private readonly acceptInviteService: AcceptInviteUserService,

    @Inject(TenantUser.name)
    private readonly tenantUserModel: TenantModelProxy<typeof TenantUser>,

    @Inject(UserInvite.name)
    private readonly userInviteModel: typeof UserInvite,
  ) {}

  /**
   * Only the predefined Admin role may add users (same power as inviting).
   */
  private async assertAuthorizedIsAdmin() {
    const systemUser = await this.tenancyContext.getSystemUser();
    const tenantUser = await this.tenantUserModel()
      .query()
      .findOne({ systemUserId: systemUser.id })
      .withGraphFetched('role');

    if (tenantUser?.role?.slug !== 'admin') {
      throw new ServiceError(
        'BERKAOS.ADD_USER.ADMIN_ONLY',
        'Hanya Admin yang bisa menambah pengguna.',
        null,
        HttpStatus.FORBIDDEN,
      );
    }
  }

  public async addUser(dto: BerkaosAddUserDto) {
    await this.assertAuthorizedIsAdmin();

    const email = dto.email.trim().toLowerCase();

    // No invite e-mail for directly added users (no SMTP; a failing mail job crashed the server).
    this.cls.set('berkaosSkipInviteMail', true);

    // 1. Upstream invite: validates the email is unused, creates the users and the token.
    const { invitedUser } = await this.inviteService.sendInvite({
      email,
      roleId: dto.roleId,
    });

    // 2. Upstream accept: sets name + hashed password, links the user to the organization.
    const invite = await this.userInviteModel
      .query()
      .where('email', email)
      .orderBy('id', 'desc')
      .first();

    if (!invite) {
      throw new ServiceError(
        'BERKAOS.ADD_USER.INVITE_NOT_FOUND',
        'Pengguna gagal dibuat, coba lagi.',
      );
    }
    await this.acceptInviteService.acceptInvite(invite.token, {
      firstName: dto.firstName,
      lastName: dto.lastName,
      password: dto.password,
    });

    return { userId: invitedUser.id };
  }
}

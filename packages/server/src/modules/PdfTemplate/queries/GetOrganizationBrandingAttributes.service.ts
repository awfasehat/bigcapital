import { Injectable } from '@nestjs/common';
import { CommonOrganizationBrandingAttributes } from '../types';
import { TenancyContext } from '../../Tenancy/TenancyContext.service';
import { GetAttachmentPresignedUrl } from '@/modules/Attachments/GetAttachmentPresignedUrl';

@Injectable()
export class GetOrganizationBrandingAttributesService {
  constructor(
    private readonly tenancyContext: TenancyContext,
    private readonly getPresignedUrlService: GetAttachmentPresignedUrl,
  ) {}

  /**
   * Retrieves the given organization branding attributes initial state.
   * @returns {Promise<CommonOrganizationBrandingAttributes>}
   */
  public async execute(): Promise<CommonOrganizationBrandingAttributes> {
    const tenant = await this.tenancyContext.getTenant(true);
    const tenantMetadata = tenant.metadata;

    const companyName = tenantMetadata?.name;
    const primaryColor = tenantMetadata?.primaryColor;
    const companyLogoKey = tenantMetadata?.logoKey;
    const companyAddress = tenantMetadata?.addressTextFormatted;

    let companyLogoUri: string | null = null;
    if (companyLogoKey) {
      try {
        companyLogoUri =
          await this.getPresignedUrlService.getPresignedUrl(companyLogoKey, {
            internal: true, // Berkaos: rendered by Gotenberg inside Docker
          });
      } catch {
        companyLogoUri = null;
      }
    }

    // Berkaos: structured company details for the Jurnal-style invoice header.
    // An e-mail typed in "Address 2" (Preferences > General) is shown as "Email: ...".
    const addr = (tenantMetadata?.address || {}) as Record<string, string>;
    const address2IsEmail = /@/.test(addr.address2 || '');
    const companyAddressLines = [
      addr.address1,
      address2IsEmail ? '' : addr.address2,
      [addr.city, addr.stateProvince, addr.postalCode].filter(Boolean).join(', '),
    ].filter((line) => line && String(line).trim());

    return {
      companyName,
      companyAddress,
      companyAddressLines,
      companyPhone: addr.phone || '',
      companyEmail: address2IsEmail ? addr.address2 : '',
      companyTaxNumber: (tenantMetadata as any)?.taxNumber || '',
      companyLogoUri: companyLogoUri ?? undefined,
      companyLogoKey,
      primaryColor,
    };
  }
}

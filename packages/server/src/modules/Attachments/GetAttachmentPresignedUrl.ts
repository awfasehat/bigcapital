import { Inject, Injectable } from '@nestjs/common';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { TenantModelProxy } from '../System/models/TenantBaseModel';
import { DocumentModel } from './models/Document.model';
import { S3_CLIENT } from '../S3/S3.module';

@Injectable()
export class GetAttachmentPresignedUrl {
  constructor(
    private readonly configService: ConfigService,

    @Inject(DocumentModel.name)
    private readonly documentModel: TenantModelProxy<typeof DocumentModel>,

    @Inject(S3_CLIENT)
    private readonly s3Client: S3Client,
  ) {}

  /**
   * Retrieves the presigned url of the given attachment key with the original filename.
   * @param {string} key -
   * @returns {string}
   */
  // Berkaos: `internal` keeps the Docker-internal URL (used by Gotenberg when rendering PDFs).
  async getPresignedUrl(key: string, opts?: { internal?: boolean }) {
    const foundDocument = await this.documentModel()
      .query()
      .findOne({ key })
      .throwIfNotFound();
    const config = this.configService.get('s3');

    let ResponseContentDisposition = 'attachment';
    if (foundDocument && foundDocument.originName) {
      ResponseContentDisposition += `; filename="${foundDocument.originName}"`;
    }
    const command = new GetObjectCommand({
      Bucket: config.bucket,
      Key: key,
      ResponseContentDisposition,
    });
    // Berkaos: sign with the public endpoint (S3_PUBLIC_ENDPOINT, e.g. https://air.12cabang.com)
    // so browsers can open the file; the internal one (http://garage:3900) only works inside Docker.
    // The proxy routes /<bucket>/ to Garage.
    const publicEndpoint = process.env.S3_PUBLIC_ENDPOINT;
    const signer = publicEndpoint && !opts?.internal
      ? new S3Client({
          region: config.region,
          endpoint: publicEndpoint,
          forcePathStyle: config.forcePathStyle,
          credentials: {
            accessKeyId: config.accessKeyId,
            secretAccessKey: config.secretAccessKey,
          },
        })
      : this.s3Client;
    const signedUrl = await getSignedUrl(signer, command, {
      expiresIn: 300,
    });

    return signedUrl;
  }
}

// server/src/shared/providers/StorageProvider/S3StorageProvider.ts
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import type { IStorageProvider } from '../../types/storage.js'

export class S3StorageProvider implements IStorageProvider {
    private client: S3Client
    private bucket: string

    constructor(config: any) {
        this.bucket = config.bucket
        this.client = new S3Client({
            region: config.region,
            endpoint: config.endpoint || undefined,
            forcePathStyle: !!config.endpoint,
            credentials: {
                accessKeyId: config.accessKey,
                secretAccessKey: config.secretKey,
            },
        })
    }

    async saveFile(file: Express.Multer.File): Promise<string> {
        const filename = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`

        await this.client.send(
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: filename,
                Body: file.buffer,
                ContentType: file.mimetype,
                ACL: 'public-read',
            }),
        )

        const url = this.client.config.endpoint
            ? `${await this.client.config.endpoint()}${this.bucket}/${filename}`
            : `https://${this.bucket}.s3.amazonaws.com/${filename}`

        return url
    }

    async deleteFile(filename: string): Promise<void> {
        // Agora 'filename' é utilizado, resolvendo o aviso do TS
        try {
            await this.client.send(
                new DeleteObjectCommand({
                    Bucket: this.bucket,
                    Key: filename,
                }),
            )
        } catch (error) {
            // Logamos o erro mas não travamos a execução caso o arquivo já não exista
            console.error(`Erro ao deletar arquivo ${filename} do S3:`, error)
        }
    }
}

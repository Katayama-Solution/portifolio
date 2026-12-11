// server/src/shared/providers/StorageFactory.ts

import type { IStorageProvider } from '../../types/storage.js'
import { DiskStorageProvider } from './DiskStorageProvider.js'
import { S3StorageProvider } from './S3StorageProvider.js'

export class StorageFactory {
    static create(driver: string, config: any): IStorageProvider {
        console.log(`📦 Inicializando Storage Driver: ${driver}`)

        switch (driver) {
            case 's3':
                if (!config?.bucket || !config?.accessKey) {
                    throw new Error('Configurações de S3 incompletas.')
                }
                return new S3StorageProvider(config)
            case 'local':
            default:
                return new DiskStorageProvider()
        }
    }
}

import fs from 'fs'
import path from 'path'
import type { IStorageProvider } from '../../types/storage.js'

export class DiskStorageProvider implements IStorageProvider {
    private uploadFolder = path.resolve('uploads')

    constructor() {
        if (!fs.existsSync(this.uploadFolder)) {
            fs.mkdirSync(this.uploadFolder, { recursive: true })
        }
    }

    async saveFile(file: Express.Multer.File): Promise<string> {
        const filename = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`
        const filePath = path.join(this.uploadFolder, filename)

        await fs.promises.writeFile(filePath, file.buffer)

        // O APP_URL deve ser algo como http://localhost:3333
        const baseUrl = process.env.APP_URL || 'http://localhost:3333'
        return `${baseUrl}/files/${filename}`
    }

    async deleteFile(filename: string): Promise<void> {
        const filePath = path.join(this.uploadFolder, filename)
        try {
            await fs.promises.unlink(filePath)
        } catch (err) {
            // Arquivo não existe ou erro ao deletar
        }
    }
}

export interface IStorageProvider {
    saveFile(file: Express.Multer.File): Promise<string> // Retorna a URL ou o Caminho do arquivo
    deleteFile(file: string): Promise<void>
}

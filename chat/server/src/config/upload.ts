import multer from 'multer'

const storage = multer.memoryStorage() // Guardamos temporariamente na RAM para enviar direto à Meta

export const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Limite de 10MB
})

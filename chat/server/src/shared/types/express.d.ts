// server/src/types/express.d.ts
import { UsuarioRole } from '../../generated/prisma/index.js'

declare global {
    namespace Express {
        interface Request {
            // Para o Web-HQ
            staff?: {
                id: string
                role: string
            }
            // Para o Web-Desk
            usuario?: {
                id: string
                role: UsuarioRole
            }
        }
    }
}

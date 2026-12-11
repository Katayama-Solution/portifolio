// src/modules/auth/services/token.service.ts
import jwt from 'jsonwebtoken'
import type { TokenPayload } from '../../../shared/types/token-payload.js'

export class TokenService {
    constructor(
        private secret: string,
        private expiresIn: string = '12h',
    ) {}

    generateToken(payload: TokenPayload): string {
        return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn })
    }
}

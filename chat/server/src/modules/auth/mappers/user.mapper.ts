import type { Staff, Usuario } from '../../../generated/prisma/index.js'
import type { LoginResponseDTO } from '../dtos/login-response.dto.js'

type User = Staff | Usuario

export const mapUserToLoginResponse = (user: User, token: string): LoginResponseDTO => {
    const isStaff = 'vinculos' in user ? false : true

    return {
        token,
        user: {
            id: user.id,
            nome: user.nome,
            email: user.email,
            role: user.role,
            isStaff,
            vinculos:
                (user as any).vinculos?.map((v: any) => ({
                    id: v.empresa.id,
                    razaoSocial: v.empresa.razaoSocial,
                    slug: v.empresa.slug,
                    role: v.role,
                    publicToken: v.empresa.publicToken,
                    widgetConfig: v.empresa.widgetConfig,
                })) || [],
        },
    }
}

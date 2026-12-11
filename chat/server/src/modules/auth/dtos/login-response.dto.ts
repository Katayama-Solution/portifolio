export interface LoginResponseDTO {
    token: string
    user: {
        id: string
        nome: string
        email: string
        role: string
        isStaff: boolean
        vinculos: Array<{
            id: string
            razaoSocial: string
            slug: string
            role: string
            publicToken: string
            widgetConfig: object
        }>
    }
}

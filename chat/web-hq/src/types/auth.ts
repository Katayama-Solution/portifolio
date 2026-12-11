export interface Login {
    email: string
    senha: string
}

export interface RedefinirSenha {
    token: string
    novaSenha: string
}

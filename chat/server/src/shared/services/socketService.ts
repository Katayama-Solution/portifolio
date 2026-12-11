import { io } from '../../index.js' // Ajuste o caminho conforme sua estrutura

export const socketEmit = (empresaId: string, event: string, data: any) => {
    // Enviamos a mensagem APENAS para os atendentes daquela empresa específica
    io.to(`empresa_${empresaId}`).emit(event, data)
}

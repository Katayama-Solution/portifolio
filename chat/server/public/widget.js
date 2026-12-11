// server/public/widget.js
;(function () {
    // 1. Pega as configurações definidas pelo cliente no HTML dele
    const config = window.ConnectDeskConfig || {}
    const token = config.token
    const primaryColor = config.primaryColor || '#2563eb'

    if (!token) {
        console.error('ConnectDesk: Token de empresa não encontrado.')
        return
    }

    // 2. Cria o Botão Flutuante (Bolinha)
    const button = document.createElement('div')
    button.id = 'connectdesk-widget-button'
    button.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg>
  `

    // Estilização básica do botão
    Object.assign(button.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '60px',
        height: '60px',
        borderRadius: '30px',
        backgroundColor: primaryColor,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: '999999',
        transition: 'transform 0.3s ease',
    })

    // 3. Cria o Container do Iframe (Janela do Chat)
    const container = document.createElement('div')
    container.id = 'connectdesk-widget-container'
    Object.assign(container.style, {
        position: 'fixed',
        bottom: '90px',
        right: '20px',
        width: '380px',
        height: '600px',
        maxWidth: '90vw',
        maxHeight: '80vh',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
        display: 'none',
        zIndex: '999999',
        backgroundColor: 'white',
    })

    // 4. O Iframe que carrega o seu Frontend (Web-Desk ou uma rota exclusiva)
    const iframe = document.createElement('iframe')
    // 💡 URL que aponta para a rota de widget que criaremos no seu Vite
    const baseUrl = config.baseUrl || 'http://localhost:5173' // Fallback para o Desk
    const cleanColor = primaryColor.replace('#', '')
    iframe.src = `${baseUrl}/widget-chat?token=${token}&color=${cleanColor}`
    Object.assign(iframe.style, {
        width: '100%',
        height: '100%',
        border: 'none',
    })

    container.appendChild(iframe)
    document.body.appendChild(button)
    document.body.appendChild(container)

    // 5. Lógica de Abrir/Fechar
    let isOpen = false
    button.onclick = () => {
        isOpen = !isOpen
        container.style.display = isOpen ? 'block' : 'none'
        button.style.transform = isOpen ? 'rotate(90deg)' : 'rotate(0deg)'
    }
})()

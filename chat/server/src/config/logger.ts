import winston from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'

// Define as cores para o terminal de desenvolvimento
const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'white',
}

winston.addColors(colors)

// A mágica da formatação Lazy acontece com a junção do splat() e do printf()
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.splat(), // Transforma "ID: %s" + "123" em "ID: 123" usando util.format
    winston.format.printf(({ timestamp, level, message }) => {
        return `[${timestamp}] ${level}: ${message}`
    }),
)

const consoleFormat = winston.format.combine(
    winston.format.colorize({ all: true }),
    logFormat,
)

// --------------------------------------------------------
// Configuração de Rotação de Logs (Compliance Marco Civil)
// --------------------------------------------------------
const fileRotateTransport = new DailyRotateFile({
    filename: 'logs/connectdesk-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true, // Zipa o arquivo do dia anterior para economizar disco
    maxSize: '20m', // Se o arquivo atingir 20MB no mesmo dia, ele quebra em outro (ex: .log.1)
    maxFiles: '180d', // MAGIA AQUI: O Winston deleta automaticamente arquivos mais velhos que 180 dias!
    level: 'info',
})

const errorRotateTransport = new DailyRotateFile({
    filename: 'logs/error-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '180d',
    level: 'error', // Guarda separadamente apenas os erros (stack traces)
})

// Define onde os logs vão parar
const transports = [
    // No terminal (colorido e rápido para o dia a dia)
    new winston.transports.Console({
        format: consoleFormat,
    }),
    // Em arquivos (para auditoria e LGPD)
    fileRotateTransport,
    errorRotateTransport,
]

const logger = winston.createLogger({
    // Em dev, mostra tudo. Em prod, ignora logs de 'debug' para poupar disco
    level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
    format: logFormat,
    transports,
})

export default logger

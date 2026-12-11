import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { PrismaClient } from '../generated/prisma/client.js'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
    throw new Error('❌ DATABASE_URL não encontrada no arquivo .env')
}

// 1. Cria o Pool de conexões nativo do Postgres
const pool = new Pool({ connectionString: databaseUrl })

// 2. Cria o adaptador do Prisma
const adapter = new PrismaPg(pool)

// 3. Instancia o PrismaClient passando o adapter
const db = new PrismaClient({
    adapter,
    log: ['query', 'info', 'warn', 'error'],
})

export default db

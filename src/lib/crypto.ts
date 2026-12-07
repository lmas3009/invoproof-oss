import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const ENCRYPTED_PREFIX = 'enc:'

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY
  if (!hex || hex.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be a 64-char hex string (32 bytes)')
  }
  return Buffer.from(hex, 'hex')
}

export function encrypt(text: string): string {
  const key = getKey()
  const iv = randomBytes(12)
  const cipher = createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return ENCRYPTED_PREFIX + iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted.toString('hex')
}

export function decrypt(value: string): string {
  // Return plaintext as-is for records created before encryption was added
  if (!value.startsWith(ENCRYPTED_PREFIX)) return value
  try {
    const payload = value.slice(ENCRYPTED_PREFIX.length)
    const [ivHex, authTagHex, dataHex] = payload.split(':')
    const key = getKey()
    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, 'hex'))
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))
    return decipher.update(Buffer.from(dataHex, 'hex')) + decipher.final('utf8')
  } catch {
    console.error('Decryption failed — returning empty string')
    return ''
  }
}

export function encryptClient(data: { name: string; email: string; company?: string | null }) {
  return {
    name: encrypt(data.name),
    email: encrypt(data.email),
    company: data.company ? encrypt(data.company) : null,
  }
}

export function decryptClient<T extends { name: string; email?: string; company?: string | null }>(
  client: T
): T {
  return {
    ...client,
    name: decrypt(client.name),
    ...(client.email !== undefined ? { email: decrypt(client.email) } : {}),
    ...(client.company !== undefined ? { company: client.company ? decrypt(client.company) : null } : {}),
  }
}

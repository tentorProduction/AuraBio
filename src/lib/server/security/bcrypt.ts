import { store } from '@/lib/store'

const BCRYPT_COST = 12

export async function hashPassword(password: string, cost = BCRYPT_COST): Promise<string> {
  return store('passwords').hash(password, cost)
}

export async function isPasswordCorrect(password: string, hashedPassword: string): Promise<boolean> {
  return store('passwords').compare(password, hashedPassword)
}

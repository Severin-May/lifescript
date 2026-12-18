import { BACKEND } from './backend'

export default async function checkBackend() {
  try {
    await fetch(`${BACKEND}/api/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: '' })
    })
  } catch {
    throw new Error(
      `No backend at ${BACKEND}. Start it first: ./mvnw spring-boot:run in ../lifescript-backend`
    )
  }
}

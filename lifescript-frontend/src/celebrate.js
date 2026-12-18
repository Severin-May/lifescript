export async function celebrate() {
  const { default: confetti } = await import('canvas-confetti')
  confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.3 },
    disableForReducedMotion: true
  })
}

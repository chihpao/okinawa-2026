import { onMounted, onUnmounted } from 'vue'

export function useMotion() {
  const desktop = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)')
  let lenis,
    context,
    revision = 0
  async function setup() {
    const id = ++revision
    lenis?.destroy()
    context?.revert()
    if (!desktop.matches) return
    const [{ default: Lenis }, { gsap }] = await Promise.all([import('lenis'), import('gsap')])
    if (id !== revision) return
    lenis = new Lenis({ autoRaf: true, lerp: 0.18, prevent: (node) => node.tagName === 'DIALOG' })
    context = gsap.context(() => {
      if (!document.querySelector('.cover-copy')) return
      gsap.from('.cover-copy', {
        y: 12,
        duration: 0.75,
        ease: 'power2.out',
        clearProps: 'transform',
      })
    })
  }
  onMounted(() => {
    setup()
    desktop.addEventListener('change', setup)
  })
  onUnmounted(() => {
    revision++
    desktop.removeEventListener('change', setup)
    lenis?.destroy()
    context?.revert()
  })
}

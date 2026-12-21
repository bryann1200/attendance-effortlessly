import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
 head: () => ({ meta: [{title:'Riverside SC'}, {name:'description',content:'Choose Late Coming Duty, SC Sessions or Councillors.'}, {property:'og:title',content:'Riverside SC'}, {property:'og:description',content:'Your student council attendance portal.'}, {property:'og:type',content:'website'}, {name:'twitter:card',content:'summary_large_image'}] }),
 component: HomePage,
})

// PortalShell keeps the deck mounted so it can shrink into the section switcher.
function HomePage() {
 return null
}

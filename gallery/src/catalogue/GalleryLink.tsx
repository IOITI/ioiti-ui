import { TextLink } from 'ioiti-ui'
import type { TextLinkProps } from 'ioiti-ui'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

/** A link of the gallery to another site, a plain link that the page is left by: an arrow after its words says so. */
export function GalleryLink({ href, variant, children }: { href: string; variant?: TextLinkProps['variant']; children: ReactNode }) {
  return (
    <TextLink href={href} variant={variant} reloadDocument>
      {children}
      <ArrowUpRight aria-hidden className="ml-0.5 inline-block size-[0.85em] align-[-0.1em] text-muted-foreground" />
    </TextLink>
  )
}

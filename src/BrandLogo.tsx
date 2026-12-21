type BrandLogoProps = { className?: string; alt?: string }

export function BrandLogo({ className, alt = 'CodnBots logo' }: BrandLogoProps) {
  return <img className={className} src="/brand/codnbots-logo.png" alt={alt} />
}

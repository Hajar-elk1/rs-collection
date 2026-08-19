import Link from 'next/link'

export default function CollectionNotFound() {
  return (
    <div className="container-editorial flex min-h-[60vh] flex-col items-center justify-center pt-32 text-center">
      <p className="label text-ink-faint">Introuvable</p>
      <h1 className="display-m mt-6">Cette collection n&apos;existe pas.</h1>
      <Link href="/collections" className="label link-underline mt-10 border-b border-ink pb-1">
        Voir toutes les collections
      </Link>
    </div>
  )
}

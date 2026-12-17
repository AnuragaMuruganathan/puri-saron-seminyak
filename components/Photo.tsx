import Image from 'next/image';

type Props = { name: string; alt: string; w: number; h: number; sizes?: string; small?: boolean; eager?: boolean; className?: string };

/** Local WebP with a real 640px variant, so phones never fetch the desktop file. */
export default function Photo({ name, alt, w, h, sizes = '(max-width: 760px) 90vw, 50vw', small = true, eager, className }: Props) {
  if (!small) return <Image src={`/img/${name}.webp`} alt={alt} width={w} height={h} className={className} loading={eager ? 'eager' : 'lazy'} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/img/${name}.webp`} srcSet={`/img/${name}-s.webp 640w, /img/${name}.webp ${w}w`} sizes={sizes} alt={alt} width={w} height={h} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  );
}

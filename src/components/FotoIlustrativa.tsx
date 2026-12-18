// Foto de apoyo del sitio (imágenes hechas con IA, 4:3). Siempre dice que es ilustrativa:
// nunca se presenta como un cliente real.
export function FotoIlustrativa({
  nombre,
  alt,
  prioridad = false,
  className = "",
}: {
  nombre: string;
  alt: string;
  prioridad?: boolean;
  className?: string;
}) {
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element -- archivo estático ya optimizado (WebP 600/1200 px) */}
      <img
        src={`/fotos/${nombre}.webp`}
        srcSet={`/fotos/${nombre}-600.webp 600w, /fotos/${nombre}.webp 1200w`}
        sizes="(min-width: 1024px) 560px, 100vw"
        width={1200}
        height={900}
        alt={alt}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : undefined}
        decoding="async"
        className="aspect-[4/3] w-full rounded-2xl bg-fondo object-cover shadow-sm"
      />
      <figcaption className="mt-2 text-xs text-gris">
        Imagen ilustrativa, no es un cliente de Muestre.
      </figcaption>
    </figure>
  );
}

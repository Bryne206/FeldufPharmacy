import { EquipmentIcon, PillIcon } from "./Icons";

// Shows the product photo if `imageUrl` is set, otherwise a tidy placeholder.
// To swap images later: put files in /public/products and set imageUrl to
// "/products/your-file.jpg" (or any full https:// URL) in the admin.
export default function ProductImage({
  src,
  alt,
  kind,
  className = "",
}: {
  src?: string | null;
  alt: string;
  kind: "MEDICINE" | "EQUIPMENT";
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  const Icon = kind === "MEDICINE" ? PillIcon : EquipmentIcon;
  return (
    <div
      role="img"
      aria-label={alt}
      className={`grid h-full w-full place-items-center bg-gradient-to-br from-brand-soft to-paper text-brand/60 ${className}`}
    >
      <Icon className="h-1/3 w-1/3" />
    </div>
  );
}

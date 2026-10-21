// A Business's Logo, or the first letter of its name when it has none. `className` sets the size,
// shape and the letter's colours. Decorative: the name always sits beside it.
export function BusinessLogo({
  name,
  logoUrl,
  className,
}: {
  name: string;
  logoUrl: string | null;
  className: string;
}) {
  if (logoUrl) {
    // Plain <img>: Logos come from the CDN as they are, without next/image remote config.
    return <img src={logoUrl} alt="" aria-hidden className={`shrink-0 object-cover ${className}`} />;
  }
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center font-semibold ${className}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

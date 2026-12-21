import {Link, type LinkProps} from 'react-router';

type Variant = 'primary' | 'ghost' | 'solid' | 'glass';

const cls = (variant: Variant, size?: 'sm', extra?: string) =>
  [
    variant === 'ghost' || variant === 'glass' ? 'btn-ghost' : 'btn',
    variant === 'solid' && 'btn-solid',
    size === 'sm' && 'btn-sm',
    extra,
  ]
    .filter(Boolean)
    .join(' ');

export function Arrow({size = 16}: {size?: number}) {
  return (
    <svg
      className="btn-arrow"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

/** Rectangular button; the arrow slides on hover. Navigates with a view transition. */
export function ButtonLink({
  variant = 'primary',
  size,
  chip = true,
  className,
  children,
  ...rest
}: LinkProps & {variant?: Variant; size?: 'sm'; chip?: boolean}) {
  return (
    <Link prefetch="intent" viewTransition className={cls(variant, size, className)} {...rest}>
      <span>{children}</span>
      {chip && <Arrow />}
    </Link>
  );
}

export function ButtonA({
  variant = 'primary',
  size,
  chip = false,
  className,
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  size?: 'sm';
  chip?: boolean;
}) {
  return (
    <a className={cls(variant, size, className)} {...rest}>
      <span>{children}</span>
      {chip && <Arrow />}
    </a>
  );
}

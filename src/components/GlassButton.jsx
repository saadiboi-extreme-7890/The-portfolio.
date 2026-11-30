import { forwardRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';

const DIR_ICON = { e: ArrowRight, ne: ArrowUpRight, n: ArrowUp, s: ArrowDown };

// Literal class names on purpose: Tailwind purges @layer components classes it
// can't find verbatim in source, so never build these with template strings.
const VARIANT = { primary: 'gbtn-primary', secondary: 'gbtn-secondary', cool: 'gbtn-cool', ghost: 'gbtn-ghost' };
const SIZE = { sm: 'gbtn-sm', md: 'gbtn-md', lg: 'gbtn-lg' };

/**
 * Sculpted 3D prismatic crystal-glass pill (pure CSS, no backdrop-filter).
 *
 *   variant  'primary'   obsidian-violet crystal, indigo → magenta rim
 *            'secondary' warm magenta → amber rim · 'cool' cyan → cobalt · 'ghost' frosted silver
 *   size     'sm' | 'md' | 'lg'
 *   dir      arrow glide direction: 'e' | 'ne' | 'n' | 's'
 *   icon     custom lucide icon component, or null for no icon
 *   block    stretch to full width
 *
 * Hover: 2px lift + brighter specular + wider caustic. Press: 1px dip, scale(0.985).
 * No children → circular icon-only control (pass aria-label).
 */
const GlassButton = forwardRef(function GlassButton(
  { as: Tag = 'button', variant = 'secondary', size = 'md', dir = 'e', icon, block = false, children, className, wrapClassName, ...rest },
  ref
) {
  const Icon = icon === null ? null : icon ?? DIR_ICON[dir];
  const extra = Tag === 'button' ? { type: 'button' } : {};
  const iconOnly = !children;

  return (
    <span className={cn('gbtn-wrap', block && 'gbtn-block', wrapClassName)}>
      <Tag
        ref={ref}
        className={cn('gbtn', VARIANT[variant], SIZE[size], iconOnly && 'gbtn-icon', block && 'w-full', className)}
        {...extra}
        {...rest}
      >
        {children && <span className="gbtn-label">{children}</span>}
        {Icon && (
          <span aria-hidden="true" className="gbtn-arrow" data-dir={dir}>
            <Icon size={iconOnly && size === 'sm' ? 15 : 16} strokeWidth={1.9} />
          </span>
        )}
      </Tag>
    </span>
  );
});

export default GlassButton;

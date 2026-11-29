import GlassButton from './GlassButton';

// Minimal 2×2 dot-grid menu trigger on a circular crystal glass control.
export default function MenuDots({ onClick, className, label = 'Open menu' }) {
  return (
    <GlassButton
      variant="secondary"
      size="md"
      icon={null}
      onClick={onClick}
      aria-label={label}
      className="gbtn-icon group"
      wrapClassName={className}
    >
      <span className="grid grid-cols-2 gap-[4px] transition-transform duration-500 group-hover:rotate-45">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i === 1 ? 'h-[4px] w-[4px] rounded-full bg-violet' : 'h-[4px] w-[4px] rounded-full bg-white/85'} />
        ))}
      </span>
    </GlassButton>
  );
}

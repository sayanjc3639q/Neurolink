import { useAppearance, TextSize, ContentWidth, ThemeColor } from '../context/AppearanceContext';

interface AppearanceSidebarProps {
  onHide?: () => void;
}

export function AppearanceSidebar({ onHide }: AppearanceSidebarProps) {
  const { textSize, setTextSize, contentWidth, setContentWidth, themeColor, setThemeColor } =
    useAppearance();

  return (
    <div className="font-sans text-xs text-ink space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-rule pb-2">
        <span className="font-semibold text-sm text-ink">Appearance</span>
        {onHide && (
          <button
            type="button"
            onClick={onHide}
            className="text-[11px] text-biro hover:underline focus:outline-none"
          >
            hide
          </button>
        )}
      </div>

      {/* Text Size */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold text-pencil uppercase tracking-wider">
          Text
        </div>
        <div className="space-y-1.5 pl-1">
          {(
            [
              { id: 'small', label: 'Small' },
              { id: 'standard', label: 'Standard' },
              { id: 'large', label: 'Large' },
            ] as Array<{ id: TextSize; label: string }>
          ).map((item) => (
            <label
              key={item.id}
              className="flex items-center space-x-2.5 cursor-pointer hover:text-biro"
            >
              <input
                type="radio"
                name="wiki-text-size"
                checked={textSize === item.id}
                onChange={() => setTextSize(item.id)}
                className="w-3.5 h-3.5 accent-biro cursor-pointer"
              />
              <span className={textSize === item.id ? 'font-medium text-ink' : 'text-pencil'}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Width */}
      <div className="space-y-2 border-t border-rule pt-4">
        <div className="text-[11px] font-semibold text-pencil uppercase tracking-wider">
          Width
        </div>
        <div className="space-y-1.5 pl-1">
          {(
            [
              { id: 'standard', label: 'Standard' },
              { id: 'wide', label: 'Wide' },
            ] as Array<{ id: ContentWidth; label: string }>
          ).map((item) => (
            <label
              key={item.id}
              className="flex items-center space-x-2.5 cursor-pointer hover:text-biro"
            >
              <input
                type="radio"
                name="wiki-content-width"
                checked={contentWidth === item.id}
                onChange={() => setContentWidth(item.id)}
                className="w-3.5 h-3.5 accent-biro cursor-pointer"
              />
              <span className={contentWidth === item.id ? 'font-medium text-ink' : 'text-pencil'}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Color / Theme */}
      <div className="space-y-2 border-t border-rule pt-4">
        <div className="text-[11px] font-semibold text-pencil uppercase tracking-wider">
          Color
        </div>
        <div className="space-y-1.5 pl-1">
          {(
            [
              { id: 'automatic', label: 'Automatic' },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ] as Array<{ id: ThemeColor; label: string }>
          ).map((item) => (
            <label
              key={item.id}
              className="flex items-center space-x-2.5 cursor-pointer hover:text-biro"
            >
              <input
                type="radio"
                name="wiki-theme-color"
                checked={themeColor === item.id}
                onChange={() => setThemeColor(item.id)}
                className="w-3.5 h-3.5 accent-biro cursor-pointer"
              />
              <span className={themeColor === item.id ? 'font-medium text-ink' : 'text-pencil'}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

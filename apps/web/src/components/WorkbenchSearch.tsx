import { Search, X } from 'lucide-react';
import { useRef } from 'react';

export function WorkbenchSearch({ label, hint, value, onChange, onEnter }: {
  label: string; hint: string; value: string; onChange: (value: string) => void; onEnter?: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  function clear() {
    onChange('');
    input.current?.focus();
  }
  return <div className="workbench-search" role="search" aria-label={label}>
    <Search size={17} aria-hidden="true" />
    <input ref={input} value={value} type="search" aria-label={label} placeholder={hint}
      onChange={event => onChange(event.target.value)}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape' && value) { event.preventDefault(); clear(); }
        if (event.key === 'Enter' && onEnter) { event.preventDefault(); onEnter(); }
      }} />
    {value && <button type="button" className="icon-button" aria-label={'清空' + label} onClick={clear}><X size={15} /></button>}
  </div>;
}

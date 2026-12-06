import { createContext, useCallback, useContext, useMemo, useState, type DetailsHTMLAttributes, type ReactNode } from 'react';

type Disclosures = { documentKey: string; open: Record<string, boolean>; setOpen: (key: string, value: boolean) => void };
const ReadingDisclosures = createContext<Disclosures | undefined>(undefined);

/** Keep reading disclosures with the document, so returning restores the same layout. */
export function ReadingDisclosureProvider({ documentKey, children }: { documentKey: string; children: ReactNode }) {
  const [open, setValues] = useState<Record<string, boolean>>({});
  const setOpen = useCallback((key: string, value: boolean) => {
    setValues(previous => Boolean(previous[key]) === value ? previous : { ...previous, [key]: value });
  }, []);
  const context = useMemo(() => ({ documentKey, open, setOpen }), [documentKey, open, setOpen]);
  return <ReadingDisclosures.Provider value={context}>{children}</ReadingDisclosures.Provider>;
}

export function ReadingDetails({ disclosureKey, children, ...props }: Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'open' | 'onToggle'> & { disclosureKey: string }) {
  const reading = useContext(ReadingDisclosures);
  const [localOpen, setLocalOpen] = useState(false);
  const key = JSON.stringify([reading?.documentKey, disclosureKey]);
  const open = reading ? Boolean(reading.open[key]) : localOpen;
  return <details {...props} open={open} onToggle={event => {
    if (reading) reading.setOpen(key, event.currentTarget.open);
    else setLocalOpen(event.currentTarget.open);
  }}>{children}</details>;
}

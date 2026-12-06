import { useEffect, useState } from 'react';

/** Responsive panels keep independent desktop preferences when the viewport changes. */
export function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() => matchMedia('(max-width: 680px)').matches);
  useEffect(() => {
    const query = matchMedia('(max-width: 680px)');
    const change = () => setNarrow(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return narrow;
}

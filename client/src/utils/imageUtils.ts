/**
 * High-Resolution Verified Photography Mapping & Graceful Fallback System.
 * Ensures zero blank or broken destination cards exist.
 */

import { useEffect, useMemo, useRef, useState, RefObject } from 'react';

export const DESTINATION_FALLBACK_IMAGES: Record<string, string> = {
  // Japan
  'shibuya-crossing': 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=1600&q=80',
  'mount-fuji': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
  'fushimi-inari-taisha': 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=1600&q=80',
  'dotonbori': 'https://images.unsplash.com/photo-1590559899731-a382839e5549?auto=format&fit=crop&w=1600&q=80',
  'nara-park': 'https://images.unsplash.com/photo-1578637387939-43c525550085?auto=format&fit=crop&w=1600&q=80',

  // Scotland
  'edinburgh-castle': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1600&q=80',
  'isle-of-skye': 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1600&q=80',
  'glencoe': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80',
  'loch-ness': 'https://images.unsplash.com/photo-1651517114635-988ab76f7053?auto=format&fit=crop&w=1600&q=80',
  'eilean-donan-castle': 'https://images.unsplash.com/photo-1637355366193-7ac9c392e83f?auto=format&fit=crop&w=1600&q=80',

  // Italy
  'colosseum': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80',
  'grand-canal-venice': 'https://images.unsplash.com/photo-1514896856000-91cb6de818e0?auto=format&fit=crop&w=1600&q=80',
  'florence-duomo': 'https://images.unsplash.com/photo-1543429776-2782fc8e1acd?auto=format&fit=crop&w=1600&q=80',
  'amalfi-coast': 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1600&q=80',
  'cinque-terre': 'https://images.unsplash.com/photo-1499678329028-101535549a4e?auto=format&fit=crop&w=1600&q=80',

  // Switzerland
  'interlaken': 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1600&q=80',
  'matterhorn': 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80',
  'chapel-bridge-lucerne': 'https://images.unsplash.com/photo-1749195403421-b40b0ff3cae7?auto=format&fit=crop&w=1600&q=80',
  'lauterbrunnen-valley': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=80',
  'lake-geneva': 'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1600&q=80',

  // India
  'taj-mahal': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1600&q=80',
  'hawa-mahal-jaipur': 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=80',
  'kerala-backwaters': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80',
  'varanasi-ghats': 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1600&q=80',
  'pangong-tso-ladakh': 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1600&q=80',
};

export const UNIVERSAL_FALLBACK_LANDSCAPE =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80';

/**
 * Absolute last-resort image: a self-contained inline SVG gradient with a
 * simple location-pin glyph. Zero network dependency, so this candidate is
 * *guaranteed* to render even if every external CDN is unreachable. This is
 * what prevents a destination card from ever truly showing "blank".
 */
export const LOCAL_EMBEDDED_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stop-color='#0f172a'/>
          <stop offset='100%' stop-color='#1e3a5f'/>
        </linearGradient>
      </defs>
      <rect width='800' height='600' fill='url(#g)'/>
      <circle cx='400' cy='260' r='42' fill='none' stroke='#38bdf8' stroke-width='6' opacity='0.6'/>
      <circle cx='400' cy='260' r='10' fill='#38bdf8' opacity='0.8'/>
      <path d='M400 300 L400 360' stroke='#38bdf8' stroke-width='6' opacity='0.6'/>
    </svg>`
  );

export function getValidDestinationImage(imageUrl?: string, slug?: string): string {
  if (imageUrl && imageUrl.trim().length > 10 && imageUrl.startsWith('http')) {
    return imageUrl;
  }
  if (slug && DESTINATION_FALLBACK_IMAGES[slug]) {
    return DESTINATION_FALLBACK_IMAGES[slug];
  }
  return UNIVERSAL_FALLBACK_LANDSCAPE;
}

/**
 * Builds an ordered list of candidate image URLs to try, from most to least
 * specific, always ending in a network-independent embedded fallback.
 */
function buildCandidateList(imageUrl?: string, slug?: string): string[] {
  const candidates: string[] = [];
  if (imageUrl && imageUrl.trim().length > 10 && imageUrl.startsWith('http')) {
    candidates.push(imageUrl);
  }
  if (slug && DESTINATION_FALLBACK_IMAGES[slug] && DESTINATION_FALLBACK_IMAGES[slug] !== imageUrl) {
    candidates.push(DESTINATION_FALLBACK_IMAGES[slug]);
  }
  candidates.push(UNIVERSAL_FALLBACK_LANDSCAPE);
  candidates.push(LOCAL_EMBEDDED_FALLBACK);
  return candidates;
}

/**
 * Fires `true` once (and stays true) after the referenced element enters
 * the viewport (with a generous rootMargin so images finish loading before
 * they're actually scrolled into view). Falls back to `true` immediately
 * in environments without IntersectionObserver, so this never blocks
 * rendering.
 */
export function useLazyVisible<T extends HTMLElement>(
  ref: RefObject<T>,
  rootMargin = '300px'
): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref.current, visible, rootMargin]);

  return visible;
}

/**
 * React hook that resolves a destination image URL and self-heals if it
 * fails to load: it test-loads each candidate in the browser (not just
 * checks the string), and swaps to the next candidate on error. The final
 * candidate is a zero-network inline SVG, so this can never resolve to a
 * blank or broken image, regardless of external CDN availability.
 *
 * When `lazyRef` is provided, candidate loading (and therefore the
 * network request) is deferred until that element scrolls near the
 * viewport -- this keeps below-the-fold destination cards from all
 * fetching their photos immediately on page load. Omit `lazyRef` for
 * images that are already on-screen (e.g. a full-bleed hero) and should
 * load right away.
 */
export function useReliableImageUrl<T extends HTMLElement = HTMLElement>(
  imageUrl?: string,
  slug?: string,
  lazyRef?: RefObject<T>
): string {
  const fallbackRef = useRef<T>(null as unknown as T);
  const visible = useLazyVisible(lazyRef || fallbackRef);
  const shouldLoad = !lazyRef || visible;

  const candidates = useMemo(() => buildCandidateList(imageUrl, slug), [imageUrl, slug]);
  const [resolvedUrl, setResolvedUrl] = useState<string>(candidates[0]);

  useEffect(() => {
    if (!shouldLoad) return;
    let cancelled = false;

    const tryLoad = (index: number) => {
      if (cancelled) return;
      if (index >= candidates.length) return;
      const url = candidates[index];
      const probe = new window.Image();
      probe.onload = () => {
        if (!cancelled) setResolvedUrl(url);
      };
      probe.onerror = () => {
        if (!cancelled) tryLoad(index + 1);
      };
      probe.src = url;
    };

    tryLoad(0);

    return () => {
      cancelled = true;
    };
  }, [candidates, shouldLoad]);

  return resolvedUrl;
}

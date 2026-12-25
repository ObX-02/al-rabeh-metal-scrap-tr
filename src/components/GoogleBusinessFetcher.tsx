import { useEffect, useRef } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import type { GoogleBusinessProfile } from '../types';

interface GoogleBusinessFetcherProps {
  queryText: string;
  onLoaded: (profile: GoogleBusinessProfile) => void;
  onError?: (err: string) => void;
  refreshToken?: number;
}

export function GoogleBusinessFetcher({
  queryText,
  onLoaded,
  onError,
  refreshToken = 0,
}: GoogleBusinessFetcherProps) {
  const placesLib = useMapsLibrary('places');
  const onLoadedRef = useRef(onLoaded);
  const onErrorRef = useRef(onError);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; cancelled?: boolean } | null>(null);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onErrorRef.current = onError;
  }, [onLoaded, onError]);

  useEffect(() => {
    if (!placesLib || !queryText) return;
    const requestKey = `${queryText}::${refreshToken}`;
    if (lastFetchedKeyRef.current === requestKey) return;
    if (inFlightRef.current?.key === requestKey) return;

    const tracker = { key: requestKey, cancelled: false };
    inFlightRef.current = tracker;

    let cancelled = false;
    (async () => {
      try {
        const searchRes = await placesLib.Place.searchByText({
          textQuery: queryText,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'nationalPhoneNumber',
            'internationalPhoneNumber',
            'websiteURI',
            'googleMapsURI',
            'location',
            'rating',
            'userRatingCount',
            'regularOpeningHours',
            'photos',
            'reviews',
          ],
          maxResultCount: 3,
        });

        const place = searchRes.places?.[0];
        if (!place) {
          if (!cancelled) {
            lastFetchedKeyRef.current = requestKey;
            onErrorRef.current?.('No matching Google Business Profile found.');
          }
          return;
        }

        const photoEntries: { url: string; attribution?: string }[] = [];
        if (Array.isArray(place.photos)) {
          for (const photo of place.photos.slice(0, 10)) {
            try {
              const url = photo.getURI({ maxWidth: 1200, maxHeight: 800 });
              const attribution = photo.authorAttributions?.[0]?.displayName;
              if (url) {
                photoEntries.push({ url, attribution });
              }
            } catch {
              // Skip unreadable photo entries
            }
          }
        }

        const loc = place.location;
        const coords =
          loc && typeof loc.lat === 'function' && typeof loc.lng === 'function'
            ? { lat: loc.lat(), lng: loc.lng() }
            : undefined;

        const reviews = Array.isArray(place.reviews)
          ? place.reviews.slice(0, 4).map(
              (r: {
                authorAttribution?: { displayName?: string };
                rating?: number;
                text?: string;
                relativePublishTimeDescription?: string;
              }) => ({
                authorName: r.authorAttribution?.displayName || 'Google Reviewer',
                rating: typeof r.rating === 'number' ? r.rating : 5,
                text: r.text || '',
                relativePublishTimeDescription: r.relativePublishTimeDescription,
              }),
            )
          : undefined;

        const profile: GoogleBusinessProfile = {
          placeId: place.id || '',
          displayName: place.displayName || 'AL RABEH METAL SCRAP TR',
          formattedAddress:
            place.formattedAddress ||
            '7CXC+WV6, Industrial Area 10, Sharjah, United Arab Emirates',
          nationalPhoneNumber: place.nationalPhoneNumber || undefined,
          internationalPhoneNumber: place.internationalPhoneNumber || undefined,
          websiteURI: place.websiteURI || undefined,
          googleMapsURI: place.googleMapsURI || undefined,
          rating: typeof place.rating === 'number' ? place.rating : undefined,
          userRatingCount:
            typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
          weekdayDescriptions: place.regularOpeningHours?.weekdayDescriptions || undefined,
          location: coords,
          photos: photoEntries,
          reviews,
          loadedAt: Date.now(),
        };

        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          onLoadedRef.current(profile);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          const message = err instanceof Error ? err.message : String(err);
          if (
            message.includes('RESOURCE_EXHAUSTED') ||
            message.includes('OVER_QUERY_LIMIT') ||
            message.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          onErrorRef.current?.(message);
        }
      } finally {
        if (inFlightRef.current === tracker) {
          inFlightRef.current = null;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placesLib, queryText, refreshToken]);

  return null;
}

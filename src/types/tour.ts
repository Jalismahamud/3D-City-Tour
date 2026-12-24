import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export type CityId =
  | 'dhaka'
  | 'chattogram'
  | 'sylhet'
  | 'rajshahi'
  | 'khulna'
  | 'barishal'
  | 'rangpur'
  | 'mymensingh'
  | (string & {});

export type Map3DMode = 'SATELLITE' | 'HYBRID' | 'ROADMAP';

export type CameraShotId = 'hero' | 'aerial' | 'dramatic' | 'closeup';

export interface CameraRig {
  /** Target altitude in meters above ground / sea level reference. */
  altitude: number;
  /** Camera viewing tilt in degrees (0 = nadir, 85 = near horizon). */
  tilt: number;
  /** Compass heading in degrees clockwise from north (0..360). */
  heading: number;
  /** Distance from camera to target center in meters. */
  range: number;
  /** Fly-to transition duration in milliseconds. */
  durationMillis: number;
  /** Full 360-degree orbit animation duration in milliseconds. */
  orbitDurationMillis: number;
}

export interface LandmarkStop {
  id: string;
  /** Official Bangladesh district (Zila) name for this landmark. */
  district: string;
  /** Editorial stop label shown while live Places UI Kit resolves. */
  title: string;
  /** Query dispatched to Places API (New) to fetch live Place ID and coordinates. */
  searchQuery: string;
  /** Short category cue for tour itinerary (not live Google place type). */
  chapterLabel: string;
  /** Editorial overview sentence written for the guided tour. */
  summary: string;
  /** Curated storytelling highlights (strictly non-Google rating/hours metadata). */
  highlights: string[];
  /** Suggested light / viewing perspective tip. */
  bestTimeNote: string;
  /** Custom 3D camera choreography for this landmark. */
  camera: CameraRig;
  /** Relative marker anchor (%) used only in the non-WebGL2 photographic fallback. */
  previewAnchor: { x: number; y: number };
  /** Accent glyph index for the smart 3D marker pin. */
  stopNumber: number;
}

export interface CityTour {
  id: CityId;
  name: string;
  country: string;
  regionLabel: string;
  tagline: string;
  heroImage: string;
  stops: LandmarkStop[];
}

export interface ResolvedLandmarkPlace {
  stopId: string;
  placeId: string;
  displayName: string;
  location: { lat: number; lng: number };
  formattedAddress?: string;
  primaryTypeDisplayName?: string;
  /** Live SDK Place instance for direct binding to Places UI Kit request elements. */
  placeInstance: google.maps.places.Place;
}

export interface CustomDestination {
  placeId: string;
  displayName: string;
  location: { lat: number; lng: number };
  formattedAddress?: string;
  camera: CameraRig;
  placeInstance?: google.maps.places.Place;
}

export interface LiveCameraReadout {
  altitude: number;
  tilt: number;
  heading: number;
  range: number;
  lat: number | null;
  lng: number | null;
}

type GmpIntrinsicProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> &
  Record<string, unknown>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'gmp-map-3d': GmpIntrinsicProps;
      'gmp-marker-3d-interactive': GmpIntrinsicProps;
      'gmp-popover': GmpIntrinsicProps;
      'gmp-place-details-compact': GmpIntrinsicProps;
      'gmp-place-details': GmpIntrinsicProps;
      'gmp-place-details-place-request': GmpIntrinsicProps;
      'gmp-place-all-content': GmpIntrinsicProps;
      'gmp-place-standard-content': GmpIntrinsicProps;
      'gmp-place-media': GmpIntrinsicProps;
      'gmp-place-name': GmpIntrinsicProps;
      'gmp-place-rating': GmpIntrinsicProps;
      'gmp-place-type': GmpIntrinsicProps;
      'gmp-place-price': GmpIntrinsicProps;
      'gmp-place-accessible-entrance-icon': GmpIntrinsicProps;
      'gmp-place-open-now-status': GmpIntrinsicProps;
      'gmp-place-attribution': GmpIntrinsicProps;
      'gmp-place-popular-times': GmpIntrinsicProps;
      'gmp-place-autocomplete': GmpIntrinsicProps;
    }
  }
}

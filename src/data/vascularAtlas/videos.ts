/** Muted MP4 renders of two guided tours, captured from this atlas. */
import arterial from '@/assets/arterial-tour-heart-to-leg.mp4.asset.json';
import venous from '@/assets/venous-tour-leg-to-heart-lungs.mp4.asset.json';

export type TourVideo = { title: string; url: string; size: string };
export const TOUR_VIDEOS: TourVideo[] = [
  { title: 'Arterial tour: heart to left leg (61 s, labelled, silent)', url: arterial.url, size: '4.5 MB' },
  { title: 'Venous tour: left leg to heart and lungs (79 s, labelled, silent)', url: venous.url, size: '5.1 MB' },
];

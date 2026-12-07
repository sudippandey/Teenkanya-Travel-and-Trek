import { DestinationCard3D } from '@/components/cinematic/DestinationCard3D';
import { destinationPhotos } from '@/lib/travel-data';
import type { BrowseItem } from '@/lib/travel-data';

function getBackImage(slug: string) {
  const photo = destinationPhotos[slug]?.[1] ?? destinationPhotos[slug]?.[0];
  return photo ? { src: photo.src, credit: photo.credit, license: photo.license, sourceUrl: photo.sourceUrl } : undefined;
}

export function DestinationGallery({ featured, supporting }: { featured: BrowseItem | undefined; supporting: BrowseItem[] }) {
  return (
    <div className="home-destination-layout destination-gallery">
      {featured && <div className="home-destination-feature"><DestinationCard3D item={featured} featured backImage={getBackImage(featured.slug)} /></div>}
      <div className="home-destination-list">
        {supporting.map((item) => <DestinationCard3D key={item.slug} item={item} backImage={getBackImage(item.slug)} />)}
      </div>
    </div>
  );
}

import { contentProvider } from '@/lib/content';
import { HeroSection } from '@/components/ui/HeroSection';
import { HouseSection } from '@/components/home/HouseSection';
import { MenuPreviewSection } from '@/components/home/MenuPreviewSection';
import { AgendaSection } from '@/components/home/AgendaSection';
import { GroupsSection } from '@/components/home/GroupsSection';

export default async function HomePage() {
  const [venue, categories, items, events] = await Promise.all([
    contentProvider.getVenueInfo(),
    contentProvider.getMenuCategories(),
    contentProvider.getMenuItems(),
    contentProvider.getEvents(),
  ]);

  return (
    <>
      <HeroSection venue={venue} />
      <HouseSection venue={venue} />
      <MenuPreviewSection categories={categories} items={items} />
      <AgendaSection events={events} whatsappUrl={venue.whatsappUrl} />
      <GroupsSection whatsappUrl={venue.whatsappUrl} />
    </>
  );
}

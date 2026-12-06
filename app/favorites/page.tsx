import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import FavoritesContent from "@/features/favorites/components/FavoritesContent";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your saved favorite photos and videos.",
};

export default function FavoritesPage() {
  return (
    <Page title="Favorite">
      <FavoritesContent />
    </Page>
  );
}

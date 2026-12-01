"use client";

import { ArtistFeature, type HomeArtist } from "@/components/home/ArtistFeature";
import { CollectionsBand, type HomeCollection } from "@/components/home/CollectionsBand";
import { HeroInvitation, type HeroDetails } from "@/components/home/HeroInvitation";
import { MeetTheArtists } from "@/components/home/MeetTheArtists";
import { PartnersSection } from "@/components/home/PartnersSection";

/**
 * The home page: the Hues That Heal hero, the artists (each with their own section and tabs),
 * the two collections, and the partners.
 */
export function HomeExperience({ hero, artists, collections, total }: { hero: HeroDetails; artists: HomeArtist[]; collections: HomeCollection[]; total: number }) {
  return (
    <div className="bg-[#06102e] text-[#f3f7ff]">
      <HeroInvitation details={hero} />
      <MeetTheArtists artists={artists} total={total} />
      {artists.map((artist, index) => (
        <ArtistFeature key={artist.id} artist={artist} index={index} />
      ))}
      <CollectionsBand collections={collections} />
      <PartnersSection />
    </div>
  );
}

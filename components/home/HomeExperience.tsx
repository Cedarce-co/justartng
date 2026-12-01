"use client";

import { ArtistFeature, type HomeArtist } from "@/components/home/ArtistFeature";
import { HeroInvitation, type HeroDetails } from "@/components/home/HeroInvitation";
import { MeetTheArtists } from "@/components/home/MeetTheArtists";
import { PartnersSection } from "@/components/home/PartnersSection";

/**
 * The home page: the Hues That Heal hero, the artists (each with their own section and tabs),
 * and the partners.
 */
export function HomeExperience({ hero, artists, total }: { hero: HeroDetails; artists: HomeArtist[]; total: number }) {
  return (
    <div className="bg-[#06102e] text-[#f3f7ff]">
      <HeroInvitation details={hero} />
      <MeetTheArtists artists={artists} total={total} />
      {artists.map((artist, index) => (
        <ArtistFeature key={artist.id} artist={artist} index={index} />
      ))}
      <PartnersSection />
    </div>
  );
}

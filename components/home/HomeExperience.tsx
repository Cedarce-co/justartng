"use client";

import { ArtistFeature, type HomeArtist } from "@/components/home/ArtistFeature";
import { HeroInvitation, type HeroDetails } from "@/components/home/HeroInvitation";
import { MeetTheArtists } from "@/components/home/MeetTheArtists";
import { MerchSection } from "@/components/home/MerchSection";
import { PartnersSection } from "@/components/home/PartnersSection";

/**
 * The home page: the Hues That Heal hero, the artists (each with their own section and tabs),
 * the merch waiting list, and the partners.
 */
export function HomeExperience({
  hero,
  artists,
  total,
  merchForm,
}: {
  hero: HeroDetails;
  artists: HomeArtist[];
  total: number;
  merchForm: string;
}) {
  return (
    <div className="bg-[#06102e] text-[#f3f7ff]">
      <HeroInvitation details={hero} merchForm={merchForm} />
      <MeetTheArtists artists={artists} total={total} />
      {artists.map((artist, index) => (
        <ArtistFeature key={artist.id} artist={artist} index={index} />
      ))}
      <MerchSection formUrl={merchForm} />
      <PartnersSection />
    </div>
  );
}

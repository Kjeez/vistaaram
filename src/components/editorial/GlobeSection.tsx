import Image from "next/image";

/**
 * "From Uttarakhand to the Globe" (Dec 18 PDF, homepage section 5). Replaces "Blessed by the Pandits".
 * The map image is the one in Pankaaj's PDF; TODO(content): swap for a final export when it arrives,
 * and add new events as they are planned.
 */
export default function GlobeSection({ id = "globe" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#561520] grid grid-cols-1 min-[960px]:grid-cols-2 scroll-mt-20">
      <div className="relative aspect-[1232/1059] min-[960px]:aspect-auto min-[960px]:min-h-[clamp(420px,44vw,640px)] bg-[#3A0E15]">
        <Image
          src="/images/dec18/globe-map.jpg"
          alt="Map of Vistaaram's offline events: Mussoorie Winter Carnival 2026, Kedarnath, Badrinath, Kainchi Dham, Haridwar Ardh Kumbh and Surajkund Faridabad 2027, Gangotri 2028 and Yamunotri 2029"
          fill
          sizes="(max-width: 960px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
      <div className="px-[clamp(24px,6vw,96px)] py-[clamp(56px,7vw,112px)] flex flex-col justify-center">
        <h2
          id={`${id}-title`}
          className="font-display font-medium text-[#FAF1E4] text-[clamp(36px,4.2vw,56px)] leading-[1.08] max-w-[520px]"
        >
          From Uttarakhand to the Globe
        </h2>
        <div className="mt-7 pt-7 border-t border-[#E2BE72]/45 max-w-[520px]">
          <p className="font-display italic text-[22px] text-[#E2BE72]">Vistaaram means Expansion.</p>
          <p className="text-[17px] leading-[1.7] text-[#EAD8C8] mt-4 [text-wrap:pretty]">
            We are already reaching homes across India and beyond through online.
          </p>
          <p className="text-[17px] leading-[1.7] text-[#EAD8C8] mt-3 [text-wrap:pretty]">
            As people from across the world come to Uttarakhand for its spirituality, peace and traditions, we are
            taking a piece of this heritage to them.
          </p>
          <p className="font-display italic text-[20px] leading-[1.5] text-[#E2BE72] mt-5 [text-wrap:pretty]">
            Through exhibitions and online platforms, we are reaching new cities, connecting with people and bringing
            our devotional products closer to homes across India and beyond.
          </p>
        </div>
      </div>
    </section>
  );
}

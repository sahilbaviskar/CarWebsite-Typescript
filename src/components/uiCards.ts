/* ---------- Browse by Type Card ---------- */

export interface BrowseType {
  image: string;
  alt?: string;
  title?: string;
  type?: string;
}

export function createBrowseTypeCard({
  image,
  alt,
  title,
  type,
}: BrowseType): string {
  const finalType = type || title || alt || "";

  return `
    <button
      type="button"
      class="
        browse-type-card
        shrink-0
        snap-start
        flex flex-col items-center justify-center
        rounded-2xl
        bg-white
        transition-all
        hover:scale-95
        active:scale-90

        /* size control */
        w-[110px] h-[110px]
        sm:w-[120px] sm:h-[120px]
        md:w-[120px] md:h-[120px]
      "
      aria-label="${finalType}"
      data-type="${finalType}"
    >
      <img
        src="${image}"
        alt="${finalType}"
        class="
          w-[90%] h-[90%]
          object-contain
        "
        loading="lazy"
      />
    </button>
  `;
}

/* ---------- Brand Logo Card ---------- */
export interface Brand {
  image: string;
  alt?: string;
  name?: string;
}

export function createBrandCard({ image, alt, name }: Brand): string {
  const brand = name || alt || "";

  return `
    <button
      type="button"
      class="
        shrink-0 snap-start
        bg-white
        rounded-2xl
        border border-gray-200
        flex items-center justify-center
        transition-all
        hover:shadow-md hover:scale-[0.96]

        /* CARD SIZE */
        w-[110px] h-[70px]              /* mobile */
        sm:w-[120px] sm:h-[80px]
        md:w-[100px] md:h-[100px]
      "
      aria-label="${brand} brand"
      data-brand="${brand}"
    >
      <img
        src="${image}"
        alt="${brand}"
        class="
          object-contain
          max-w-[90%] max-h-[90%]
        "
        loading="lazy"
      />
    </button>
  `;
}

import "./priceSlider.js";
import "./dropdown.js";
import "./subscriber.js";
import "./chatbot.js";

import { createCarCard, type Car } from "../components/CarCard.js";
import { createBrowseTypeCard, createBrandCard } from "../components/uiCards.js";
import { createTestimonialCard } from "../components/testimonials.js";

import type {
  CarStatus,
  CarExtended,
  BrowseType,
  Brand,
  Testimonial,
  AppData,
} from "../types/appTypes.js";


/* =========================================================
   GLOBAL (HTML onclick uses this)
========================================================= */
declare global {
  interface Window {
    toggleSubMenu: (id: string) => void;
  }
}

window.toggleSubMenu = function (id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("hidden");
};


/* =========================================================
   MAIN
========================================================= */
document.addEventListener("DOMContentLoaded", async () => {
  /* ----------------------------
     ELEMENTS
  ---------------------------- */
  const featuredGrid = document.getElementById("featured-cards") as HTMLElement | null;
  const prevBtn = document.getElementById("featured-prev") as HTMLButtonElement | null;
  const nextBtn = document.getElementById("featured-next") as HTMLButtonElement | null;
  const filterAll = document.getElementById("filter-all") as HTMLElement | null;
  const filterNew = document.getElementById("filter-new") as HTMLElement | null;
  const filterUsed = document.getElementById("filter-used") as HTMLElement | null;

  const recentGrid = document.getElementById("recent-cards") as HTMLElement | null;
  const recentPrev = document.getElementById("recent-prev") as HTMLButtonElement | null;
  const recentNext = document.getElementById("recent-next") as HTMLButtonElement | null;

  const browseGrid = document.getElementById("browse-type-cards") as HTMLElement | null;
  const brandGrid = document.getElementById("brand-cards") as HTMLElement | null;
  const testimonialsContainer = document.getElementById("testimonials-container") as HTMLElement | null;

  const hamburgerBtn = document.getElementById("hamburgerBtn") as HTMLButtonElement | null;
  const mobileMenu = document.getElementById("mobileMenu") as HTMLElement | null;
  const closeMenuBtn = document.getElementById("closeMenuBtn") as HTMLButtonElement | null;

  // Search elements
  const makeBtn = document.getElementById("makeBtn") as HTMLButtonElement | null;
  const makeList = document.getElementById("makeDropdown") as HTMLElement | null;
  const selectedMake = document.getElementById("selectedMake") as HTMLElement | null;

  const modelBtn = document.getElementById("modelBtn") as HTMLButtonElement | null;
  const modelList = document.getElementById("modelDropdown") as HTMLElement | null;
  const selectedModel = document.getElementById("selectedModel") as HTMLElement | null;

  const range = document.getElementById("priceRange") as HTMLInputElement | null;
  const priceValue = document.getElementById("priceValue") as HTMLElement | null;

  const searchBtn =
    (Array.from(document.querySelectorAll("button")) as HTMLButtonElement[]).find(
      (btn) => btn.textContent?.trim() === "Search"
    ) || null;

  /* ----------------------------
     LOAD JSON DATA
  ---------------------------- */
  let featuredCars: CarExtended[] = [];
  let recentCars: CarExtended[] = [];
  let browseTypes: BrowseType[] = [];
  let brands: Brand[] = [];
  let testimonialsData: Testimonial[] = [];

  async function loadData(): Promise<void> {
    const res = await fetch("./data/data.json");
    const data = (await res.json()) as AppData;

    featuredCars = data.featuredCars || [];
    recentCars = data.recentCars || [];
    browseTypes = data.browseTypes || [];
    brands = data.brands || [];
    testimonialsData = data.testimonials || [];
  }

  await loadData();

  /* =========================================================
     FEATURED CARS SLIDER
  ========================================================= */
  let currentIndex = 0;
  let activeFilter: "all" | CarStatus = "all";
  let filteredCars: CarExtended[] = [...featuredCars];

  let startX = 0;
  let isDragging = false;
  let wheelLocked = false;

  const getCardsPerView = (): number => {
    const w = window.innerWidth;
    if (w < 640) return 1;
    if (w < 768) return 2;
    if (w < 1024) return 3;
    return 4;
  };

  const renderFeaturedCars = (): void => {
    if (!featuredGrid) return;

    const perView = getCardsPerView();
    const visibleCars = filteredCars.slice(currentIndex, currentIndex + perView);

    featuredGrid.innerHTML = visibleCars.map(createCarCard).join("");
  };

  const updateActiveTab = (): void => {
    if (!filterAll || !filterNew || !filterUsed) return;

    [filterAll, filterNew, filterUsed].forEach((tab) => {
      tab.classList.remove("text-blue-600", "border-b-2", "border-blue-600");
      tab.classList.add("text-gray-500");
    });

    const activeTab =
      activeFilter === "new" ? filterNew : activeFilter === "used" ? filterUsed : filterAll;

    activeTab.classList.add("text-blue-600", "border-b-2", "border-blue-600");
    activeTab.classList.remove("text-gray-500");
  };

  const applyFilter = (filter: "all" | CarStatus): void => {
    activeFilter = filter;
    currentIndex = 0;

    if (filter === "new") {
      filteredCars = featuredCars.filter((c) => c.status === "new");
    } else if (filter === "used") {
      filteredCars = featuredCars.filter((c) => c.status === "used");
    } else {
      filteredCars = [...featuredCars];
    }

    updateActiveTab();
    renderFeaturedCars();
  };

  filterAll?.addEventListener("click", () => applyFilter("all"));
  filterNew?.addEventListener("click", () => applyFilter("new"));
  filterUsed?.addEventListener("click", () => applyFilter("used"));

  document.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const link = target.closest("a[data-featured-filter]") as HTMLAnchorElement | null;
    if (!link) return;

    e.preventDefault();

    const filter = link.dataset.featuredFilter as "all" | "new" | "used";

    applyFilter(filter);

    // scroll to featured section
    featuredGrid?.scrollIntoView({ behavior: "smooth", block: "start" });
  });


  nextBtn?.addEventListener("click", () => {
    const step = getCardsPerView();
    if (currentIndex + step < filteredCars.length) {
      currentIndex += step;
      renderFeaturedCars();
    }
  });

  prevBtn?.addEventListener("click", () => {
    const step = getCardsPerView();
    if (currentIndex - step >= 0) {
      currentIndex -= step;
      renderFeaturedCars();
    }
  });

  window.addEventListener("resize", () => {
    currentIndex = 0;
    renderFeaturedCars();
  });

  if (featuredGrid) {
    featuredGrid.addEventListener("pointerdown", (e: PointerEvent) => {
      startX = e.clientX;
      isDragging = true;
      featuredGrid.setPointerCapture(e.pointerId);
    });

    featuredGrid.addEventListener("pointermove", (e: PointerEvent) => {
      if (!isDragging) return;

      const diffX = startX - e.clientX;
      const step = getCardsPerView();

      if (diffX > 80) {
        if (currentIndex + step < filteredCars.length) {
          currentIndex += step;
          renderFeaturedCars();
        }
        isDragging = false;
      }

      if (diffX < -80) {
        if (currentIndex - step >= 0) {
          currentIndex -= step;
          renderFeaturedCars();
        }
        isDragging = false;
      }
    });

    featuredGrid.addEventListener("pointerup", () => (isDragging = false));
    featuredGrid.addEventListener("pointercancel", () => (isDragging = false));

    featuredGrid.addEventListener(
      "wheel",
      (e: WheelEvent) => {
        if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
        e.preventDefault();

        if (wheelLocked) return;
        wheelLocked = true;

        const step = getCardsPerView();

        if (e.deltaX > 30) {
          if (currentIndex + step < filteredCars.length) {
            currentIndex += step;
            renderFeaturedCars();
          }
        }

        if (e.deltaX < -30) {
          if (currentIndex - step >= 0) {
            currentIndex -= step;
            renderFeaturedCars();
          }
        }

        setTimeout(() => (wheelLocked = false), 400);
      },
      { passive: false }
    );
  }

  renderFeaturedCars();
  updateActiveTab();

  /* =========================================================
     HERO SEARCH
  ========================================================= */
  let searchMode: CarStatus = "new";
  let searchMake = selectedMake?.textContent?.trim() || "";
  let searchModel = selectedModel?.textContent?.trim() || "";
  let searchMaxPrice = range ? Number(range.value) : 250000;

  // const makeData = Array.from(
  //   featuredCars.reduce((map, car) => {
  //     if (!car.make || !car.model) return map;

  //     if (!map.has(car.make)) map.set(car.make, new Set<string>());
  //     map.get(car.make)!.add(car.model);

  //     return map;
  //   }, new Map<string, Set<string>>())
  // ).map(([name, modelsSet]) => ({
  //   name,
  //   models: Array.from(modelsSet),
  // }));

  const makeData = Array.from(
    featuredCars.reduce((map, car) => {
      if (!car.make || !car.model) return map;

      if (!map.has(car.make)) map.set(car.make, new Set<string>());
      map.get(car.make)!.add(car.model);

      return map;
    }, new Map<string, Set<string>>())
  ).map(([name, modelsSet]) => ({
    name,
    models: Array.from(modelsSet),
  }));

  // ✅ Add All Makes + All Models
  const makeDataWithAll = [
    { name: "All Makes", models: ["All Models"] },
    ...makeData.map((m) => ({
      name: m.name,
      models: ["All Models", ...m.models],
    })),
  ];


  // if (makeData.length > 0 && selectedMake && selectedModel) {
  //   const firstMake = makeData[0];

  //   if (!firstMake) return;

  //   searchMake = firstMake.name;
  //   selectedMake.textContent = searchMake;

  //   const firstModel = firstMake.models[0] ?? "";
  //   searchModel = firstModel;
  //   selectedModel.textContent = firstModel;
  // }

  if (selectedMake && selectedModel) {
    searchMake = "All Makes";
    searchModel = "All Models";

    selectedMake.textContent = searchMake;
    selectedModel.textContent = searchModel;
  }



  const formatPrice = (value: string | number): string => {
    return "$" + Number(value).toLocaleString();
  };

  if (range && priceValue) {
    priceValue.textContent = formatPrice(range.value);

    range.addEventListener("input", () => {
      searchMaxPrice = Number(range.value);
      priceValue.textContent = formatPrice(searchMaxPrice);
    });
  }

  // const renderMakeList = (): void => {
  //   if (!makeList) return;

  //   makeList.innerHTML = makeData
  //     .map(
  //       (m) => `
  //       <li class="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm" data-make="${m.name}">
  //         ${m.name}
  //       </li>
  //     `
  //     )
  //     .join("");
  // };

  const renderMakeList = (): void => {
    if (!makeList) return;

    makeList.innerHTML = makeDataWithAll
      .map(
        (m) => `
          <li class="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm" data-make="${m.name}">
            ${m.name}
          </li>
        `
      )
      .join("");
  };


  // const renderModelList = (): void => {
  //   if (!modelList) return;

  //   const found = makeData.find((x) => x.name === searchMake);
  //   const models = found?.models || [];

  //   modelList.innerHTML = models
  //     .map(
  //       (model) => `
  //       <li class="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm" data-model="${model}">
  //         ${model}
  //       </li>
  //     `
  //     )
  //     .join("");
  // };

  const renderModelList = (): void => {
    if (!modelList) return;

    const found = makeDataWithAll.find((x) => x.name === searchMake);
    const models = found?.models ?? ["All Models"];

    modelList.innerHTML = models
      .map(
        (model) => `
          <li class="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm" data-model="${model}">
            ${model}
          </li>
        `
      )
      .join("");
  };


  renderMakeList();
  renderModelList();

  makeBtn?.addEventListener("click", () => {
    makeList?.classList.toggle("hidden");
  });

  modelBtn?.addEventListener("click", () => {
    modelList?.classList.toggle("hidden");
  });

  makeList?.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const li = target.closest("li[data-make]") as HTMLElement | null;
    if (!li) return;

    const make = li.dataset.make;
    if (!make) return;

    searchMake = make;
    if (selectedMake) selectedMake.textContent = searchMake;

    // const found = makeData.find((x) => x.name === searchMake);
    const found = makeDataWithAll.find((x) => x.name === searchMake);

    // const firstModel = found?.models?.[0] || "";

    // searchModel = firstModel;
    // if (selectedModel) selectedModel.textContent = firstModel;

    const firstModel = found?.models?.[0] ?? "All Models";
    searchModel = firstModel;

    if (selectedModel) selectedModel.textContent = firstModel;


    makeList.classList.add("hidden");
    renderModelList();
  });

  modelList?.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const li = target.closest("li[data-model]") as HTMLElement | null;
    if (!li) return;

    const model = li.dataset.model;
    if (!model) return;

    searchModel = model;
    if (selectedModel) selectedModel.textContent = searchModel;

    modelList.classList.add("hidden");
  });

//   const searchTabButtons = document.querySelectorAll<HTMLButtonElement>(
//     ".flex.rounded-full.border.overflow-hidden.mb-5.text-sm button"
//   );

// const newTab = searchTabButtons[0];
// const usedTab = searchTabButtons[1];

// if (newTab && usedTab) {

//     const setTab = (mode: CarStatus): void => {
//       searchMode = mode;

//       if (mode === "new") {
//         newTab.classList.add("bg-black", "text-white");
//         usedTab.classList.remove("bg-black", "text-white");
//       } else {
//         usedTab.classList.add("bg-black", "text-white");
//         newTab.classList.remove("bg-black", "text-white");
//       }
//     };

//     newTab.addEventListener("click", () => setTab("new"));
//     usedTab.addEventListener("click", () => setTab("used"));
//   }


  const tabNew = document.getElementById("tabNew") as HTMLButtonElement | null;
  const tabUsed = document.getElementById("tabUsed") as HTMLButtonElement | null;

  const setTab = (mode: CarStatus): void => {
    searchMode = mode;

    if (!tabNew || !tabUsed) return;

    if (mode === "new") {
      tabNew.classList.add("bg-black", "text-white");
      tabUsed.classList.remove("bg-black", "text-white");
      tabUsed.classList.add("text-gray-700");
    } else {
      tabUsed.classList.add("bg-black", "text-white");
      tabNew.classList.remove("bg-black", "text-white");
      tabNew.classList.add("text-gray-700");
    }
  };

  tabNew?.addEventListener("click", () => setTab("new"));
  tabUsed?.addEventListener("click", () => setTab("used"));


  const runHeroSearch = (): void => {
    const results = featuredCars.filter((car) => {
      const carCondition = (car.condition || car.status || "").toLowerCase();
      const carMake = (car.make || "").toLowerCase();
      const carModel = (car.model || "").toLowerCase();

      const matchCondition = carCondition === searchMode;
      // const matchMake = !searchMake || carMake === searchMake.toLowerCase();
      // const matchModel = !searchModel || carModel === searchModel.toLowerCase();
      const matchMake =
        searchMake === "All Makes" || !searchMake
          ? true
          : carMake === searchMake.toLowerCase();

      const matchModel =
        searchModel === "All Models" || !searchModel
          ? true
          : carModel === searchModel.toLowerCase();

      


      const matchPrice = (car.priceNumber || 0) <= searchMaxPrice;

      return matchCondition && matchMake && matchModel && matchPrice;
    });

    filteredCars = results.length > 0 ? results : [...featuredCars];
    currentIndex = 0;
    activeFilter = "all";

    updateActiveTab();
    renderFeaturedCars();

    filterAll?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  searchBtn?.addEventListener("click", runHeroSearch);

  document.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as Node;

    if (makeBtn && makeList && !makeBtn.contains(target) && !makeList.contains(target)) {
      makeList.classList.add("hidden");
    }

    if (modelBtn && modelList && !modelBtn.contains(target) && !modelList.contains(target)) {
      modelList.classList.add("hidden");
    }
  });

  /* =========================================================
     RECENT CARS SLIDER
  ========================================================= */
  if (recentGrid && recentPrev && recentNext) {
    let recentIndex = 0;

    const cardsPerView = (): number => {
      const w = window.innerWidth;
      if (w < 640) return 1;
      if (w < 768) return 2;
      if (w < 1024) return 3;
      return 4;
    };

    const renderRecentCars = (): void => {
      const visible = recentCars.slice(recentIndex, recentIndex + cardsPerView());
      recentGrid.innerHTML = visible.map(createCarCard).join("");
    };

    recentNext.addEventListener("click", () => {
      const step = cardsPerView();
      if (recentIndex + step < recentCars.length) {
        recentIndex += step;
        renderRecentCars();
      }
    });

    recentPrev.addEventListener("click", () => {
      const step = cardsPerView();
      if (recentIndex - step >= 0) {
        recentIndex -= step;
        renderRecentCars();
      }
    });

    window.addEventListener("resize", () => {
      recentIndex = 0;
      renderRecentCars();
    });

    renderRecentCars();
  }

  /* =========================================================
     BROWSE TYPES
  ========================================================= */
  if (browseGrid) {
    browseGrid.innerHTML = browseTypes.map(createBrowseTypeCard).join("");

    browseGrid.addEventListener("click", (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const btn = target.closest("button[data-type]") as HTMLElement | null;
      if (!btn) return;

      const selectedType = btn.dataset.type;
      if (!selectedType) return;

      const results = featuredCars.filter(
        (car) => (car.carType || "").toLowerCase() === selectedType.toLowerCase()
      );

      filteredCars = results.length ? results : [...featuredCars];
      currentIndex = 0;
      activeFilter = "all";

      updateActiveTab();
      renderFeaturedCars();

      filterAll?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* =========================================================
     BRANDS
  ========================================================= */
  if (brandGrid) {
    brandGrid.innerHTML = brands.map(createBrandCard).join("");

    brandGrid.addEventListener("click", (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const btn = target.closest("button[data-brand]") as HTMLElement | null;
      if (!btn) return;

      const selectedBrand = btn.dataset.brand;
      if (!selectedBrand) return;

      const results = featuredCars.filter(
        (car) => (car.make || "").toLowerCase() === selectedBrand.toLowerCase()
      );

      filteredCars = results.length ? results : [...featuredCars];
      currentIndex = 0;
      activeFilter = "all";

      updateActiveTab();
      renderFeaturedCars();

      filterAll?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* =========================================================
     TESTIMONIALS
  ========================================================= */
  if (testimonialsContainer) {
    testimonialsContainer.innerHTML = testimonialsData.map(createTestimonialCard).join("");
  }

  const testimonialsPrev = document.getElementById("testimonials-prev") as HTMLButtonElement | null;
  const testimonialsNext = document.getElementById("testimonials-next") as HTMLButtonElement | null;

  if (testimonialsContainer && testimonialsPrev && testimonialsNext) {
    let testiIndex = 0;

    const testiCardsPerView = (): number => {
      const w = window.innerWidth;
      if (w < 640) return 1;
      if (w < 1024) return 2;
      return 3;
    };

    const renderTestimonials = (): void => {
      const perView = testiCardsPerView();
      const visible = testimonialsData.slice(testiIndex, testiIndex + perView);

      testimonialsContainer.innerHTML = visible.map(createTestimonialCard).join("");
    };

    testimonialsNext.addEventListener("click", () => {
      const step = testiCardsPerView();
      if (testiIndex + step < testimonialsData.length) {
        testiIndex += step;
        renderTestimonials();
      }
    });

    testimonialsPrev.addEventListener("click", () => {
      const step = testiCardsPerView();
      if (testiIndex - step >= 0) {
        testiIndex -= step;
        renderTestimonials();
      }
    });

    window.addEventListener("resize", () => {
      testiIndex = 0;
      renderTestimonials();
    });

    renderTestimonials();
  }

  /* =========================================================
     BOOKMARKS
  ========================================================= */
  document.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const btn = target.closest(".bookmark-btn") as HTMLElement | null;
    if (!btn) return;

    const icon = btn.querySelector(".bookmark-icon") as HTMLElement | null;
    if (!icon) return;

    const isActive = btn.classList.toggle("bookmarked");

    if (isActive) {
      icon.classList.remove("text-gray-400");
      icon.classList.add("text-black");
    } else {
      icon.classList.remove("text-black");
      icon.classList.add("text-gray-400");
    }
  });

  /* =========================================================
     HAMBURGER MENU
  ========================================================= */
  if (hamburgerBtn && mobileMenu && closeMenuBtn) {
    const openMenu = (): void => {
      mobileMenu.classList.remove("hidden");
      hamburgerBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("overflow-hidden");
    };

    const closeMenu = (): void => {
      mobileMenu.classList.add("hidden");
      hamburgerBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("overflow-hidden");
    };

    hamburgerBtn.addEventListener("click", openMenu);
    closeMenuBtn.addEventListener("click", closeMenu);

    mobileMenu.addEventListener("click", (e: MouseEvent) => {
      if (e.target === mobileMenu) closeMenu();
    });

    document.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    });
  }


  


});




















// import "./priceSlider.js";
// import "./dropdown.js";
// import "./subscriber.js";
// import "./chatbot.js";

// import { createCarCard } from "../components/CarCard.js";
// import {
//   createBrowseTypeCard,
//   createBrandCard,
// } from "../components/uiCards.js";

// import { createTestimonialCard } from "../components/testimonials.js";

// //types
// type CarStatus = "new" | "used";

// interface Car {
//   image: string;
//   title: string;
//   specs: string;
//   price: string;
//   status?: CarStatus;
//   badge?: string;
//   badgeColor?: string;
// }

// interface BrowseType {
//   image: string;
//   title: string;
// }

// interface Brand {
//   image: string;
//   alt: string;
// }

// interface Testimonial {
//   title: string;
//   message: string;
//   author: string;
//   role: string;
//   image: string;
// }

// //data
// const featuredCars: Car[] = [
//     {
//       image: "./assets/cars/car1.webp",
//       badge: "Great Price",
//       badgeColor: "green",
//       title: "Ford Transit – 2021",
//       specs: "2500 Miles · Diesel · Manual",
//       price: "$22,000",
//       status: "used",
//     },
//     {
//       image: "./assets/cars/car2.webp",
//       badge: "Low Mileage",
//       badgeColor: "blue",
//       title: "New GLC – 2023",
//       specs: "50 Miles · Petrol · Automatic",
//       price: "$95,000",
//       status: "new",
//     },
//     {
//       image: "./assets/cars/car3.webp",
//       title: "Audi A6 3.5 – New",
//       specs: "100 Miles · Petrol · Automatic",
//       price: "$58,000",
//       status: "used",
//     },
//     {
//       image: "./assets/cars/car4.webp",
//       title: "Corolla Altis – 2023",
//       specs: "15000 Miles · Petrol · CVT",
//       price: "$45,000",
//       status: "used",
//     },
//     {
//       image: "./assets/cars/car5.webp",
//       title: "BMW X5 – 2022",
//       specs: "9000 Miles · Diesel · Automatic",
//       price: "$72,000",
//       status: "new",
//     },
//     {
//       image: "./assets/cars/car6.webp",
//       title: "Mercedes E-Class – 2021",
//       specs: "12000 Miles · Diesel · Automatic",
//       price: "$68,000",
//       status: "used",
//     },
// ];


// const recentCars: Car[] = [
//   {
//     image: "./assets/cars/car5.webp",
//     badge: "New",
//     badgeColor: "green",
//     title: "T-Cross – 2023",
//     specs: "15 Miles · Petrol · CVT",
//     price: "$15,000",
//   },
//   {
//     image: "./assets/cars/car6.webp",
//     title: "T-Cross – 2023",
//     specs: "15 Miles · Petrol · CVT",
//     price: "$15,000",
//   },
//   {
//     image: "./assets/cars/car7.webp",
//     badge: "Great Price",
//     badgeColor: "green",
//     title: "T-Cross – 2023",
//     specs: "15 Miles · Petrol · CVT",
//     price: "$15,000",
//   },
//   {
//     image: "./assets/cars/car8.webp",
//     badge: "Low Mileage",
//     badgeColor: "blue",
//     title: "T-Cross – 2023",
//     specs: "15 Miles · Petrol · CVT",
//     price: "$15,000",
//   },
//   {
//     image: "./assets/cars/car9.webp",
//     title: "Mercedes C-Class – 2023",
//     specs: "90 Miles · Petrol · Automatic",
//     price: "$54,000"
//   },
//   {
//     image: "./assets/cars/car10.webp",
//     title: "Toyota Fortuner – 2022",
//     specs: "8000 Miles · Diesel · Automatic",
//     price: "$48,000"
//   },
//   {
//     image: "./assets/cars/car11.webp",
//     title: "Hyundai Tucson – 2023",
//     specs: "200 Miles · Petrol · Automatic",
//     price: "$39,000"
//   }
// ];

// const browseTypes: BrowseType[] = [
//   { image: "./assets/vans/Link.png", title: "SUV" },
//   { image: "./assets/vans/Link (1).png", title: "Sedan" },
//   { image: "./assets/vans/Link (2).png", title: "Hatchback" },
//   { image: "./assets/vans/Link (3).png", title: "Coupe" },
//   { image: "./assets/vans/Link (4).png", title: "Hybrid" },
//   { image: "./assets/vans/Link (5).png", title: "Convertible" },
//   { image: "./assets/vans/Link (7).png", title: "Van" },
//   { image: "./assets/vans/Link (6).png", title: "Truck" },
//   { image: "./assets/vans/Link (8).png", title: "Electric" },
// ];

// const brands: Brand[] = [
//   { image: "./assets/brands/Container.png", alt: "Audi" },
//   { image: "./assets/brands/Container (1).png", alt: "BMW" },
//   { image: "./assets/brands/Container (2).png", alt: "Ford" },
//   { image: "./assets/brands/Container (3).png", alt: "Mercedes" },
//   { image: "./assets/brands/Container (4).png", alt: "Peugeot" },
//   { image: "./assets/brands/Container (5).png", alt: "Volkswagen" },
//   { image: "./assets/brands/Container (6).png", alt: "Bentley" },
//   { image: "./assets/brands/Container (7).png", alt: "Nissan" },
//   { image: "./assets/brands/Container (8).png", alt: "Jeep" },
//   { image: "./assets/brands/Container (9).png", alt: "Skoda" },
// ];


// const testimonialsData: Testimonial[] = [
//   {
//     title: "Great Work",
//     message:
//       "Amazing design, easy to customize and a design quality superlative account on its cloud platform for the optimized performance.",
//     author: "Leslie Alexander",
//     role: "Facebook",
//     image: "./assets/profiles/pro1.jpg",
//   },
//   {
//     title: "Awesome Design",
//     message:
//       "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
//     author: "Floyd Miles",
//     role: "Designer",
//     image: "./assets/profiles/pro2.jpg",
//   },
//   {
//     title: "Good Job",
//     message:
//       "But I must explain to you how all this mistaken idea of denouncing pleasure and praising pain was born.",
//     author: "Dianne Russell",
//     role: "Marketing",
//     image: "./assets/profiles/pro3.jpg",
//   },
// ];


// document.addEventListener("DOMContentLoaded", () => {
//   const featuredGrid = document.getElementById("featured-cards") as HTMLElement | null;
//   const prevBtn = document.getElementById("featured-prev") as HTMLButtonElement | null;
//   const nextBtn = document.getElementById("featured-next") as HTMLButtonElement | null;

  

//   const filterAll = document.getElementById("filter-all") as HTMLElement | null;
//   const filterNew = document.getElementById("filter-new") as HTMLElement | null;
//   const filterUsed = document.getElementById("filter-used") as HTMLElement | null;

  
//   const overlay = document.getElementById("menuOverlay") as HTMLElement | null;

//   if (!featuredGrid || !prevBtn || !nextBtn || !filterAll || !filterNew || !filterUsed) return;
  
//   const fg =featuredGrid;
  
  
//   let currentIndex = 0;
//   let activeFilter: "all" | CarStatus = "all";
//   let filteredCars: Car[] = [...featuredCars];
//   let startX = 0;
//   let isDragging = false;
//   let wheelLocked = false;

//   const getCardsPerView = () => {
//   const w = window.innerWidth;

//   if (w < 640) return 1;      
//   if (w < 768) return 2;      
//   if (w < 1024) return 3;     
//   return 4;                  
//   };


//   function applyFilter(filter: "all" | CarStatus) {
//     activeFilter = filter;
//     currentIndex = 0;

//     filteredCars =
//       filter === "all"
//         ? [...featuredCars]
//         : featuredCars.filter(c => c.status === filter);

//     updateActiveTab();
//     renderFeaturedCars();
//   }

//   function renderFeaturedCars() {
//     const perView = getCardsPerView();
//     const visible = filteredCars.slice(currentIndex, currentIndex + perView);
//     fg.innerHTML = visible.map(createCarCard).join("");
//   }

//   function updateActiveTab() {
//     [filterAll, filterNew, filterUsed].forEach(tab => {
//       if(!tab) return;
//       tab.classList.remove("text-blue-600", "border-b-2", "border-blue-600");
//       tab.classList.add("text-gray-500");
//     });

//     const active =
//       activeFilter === "new" ? filterNew :
//       activeFilter === "used" ? filterUsed :
//       filterAll;

//     if(!active) return;

//     active.classList.add("text-blue-600", "border-b-2", "border-blue-600");
//     active.classList.remove("text-gray-500");
//   }

//   // Slider buttons
//   nextBtn.addEventListener("click", () => {
//     const step = getCardsPerView();
//     if (currentIndex + step < filteredCars.length) {
//       currentIndex += step;
//       renderFeaturedCars();
//     }
//   });

//   prevBtn.addEventListener("click", () => {
//     const step = getCardsPerView();
//     if (currentIndex - step >= 0) {
//       currentIndex -= step;
//       renderFeaturedCars();
//     }
//   });
  
//   filterAll.addEventListener("click", () => applyFilter("all"));
//   filterNew.addEventListener("click", () => applyFilter("new"));
//   filterUsed.addEventListener("click", () => applyFilter("used"));

//   //recalculate on resize
//   window.addEventListener("resize", () => {
//     currentIndex =0;
//     renderFeaturedCars();
//   });

//   //FILTER BUTTONS (now in correct scope)
//   filterAll.addEventListener("click", () => applyFilter("all"));
//   filterNew.addEventListener("click", () => applyFilter("new"));
//   filterUsed.addEventListener("click", () => applyFilter("used"));

//   // Initial render
//   renderFeaturedCars();

  
// if (fg) {
//   // ===== SWIPE SUPPORT (Mobile + Laptop Trackpad) =====

//   fg.addEventListener("pointerdown", (e: PointerEvent) => {
//     startX = e.clientX;
//     isDragging = true;
//     fg.setPointerCapture(e.pointerId);
//   });

//   fg.addEventListener("pointermove", (e: PointerEvent) => {
//     if (!isDragging) return;

//     const diffX = startX - e.clientX;
//     const CARDS_PER_VIEW = getCardsPerView();

//     if (diffX > 80) {
//       // swipe left → next
//       if (currentIndex + CARDS_PER_VIEW < filteredCars.length) {
//         currentIndex += CARDS_PER_VIEW;
//         renderFeaturedCars();
//       }
//       isDragging = false;
//     }

//     if (diffX < -80) {
//       // swipe right → prev
//       if (currentIndex - CARDS_PER_VIEW >= 0) {
//         currentIndex -= CARDS_PER_VIEW;
//         renderFeaturedCars();
//       }
//       isDragging = false;
//     }
//   });

//   fg.addEventListener("pointerup", () => {
//     isDragging = false;
//   });

//   fg.addEventListener("pointercancel", () => {
//     isDragging = false;
//   });

//   fg.addEventListener(
//     "wheel",
//     (e: WheelEvent) => {
//       // Detect horizontal intent
//       if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;

//       e.preventDefault(); // stop page scroll

//       if (wheelLocked) return;
//       wheelLocked = true;

//       const CARDS_PER_VIEW = getCardsPerView();

//       if (e.deltaX > 30) {
//         // swipe left → next
//         if (currentIndex + CARDS_PER_VIEW < filteredCars.length) {
//           currentIndex += CARDS_PER_VIEW;
//           renderFeaturedCars();
//         }
//       }

//       if (e.deltaX < -30) {
//         // swipe right → prev
//         if (currentIndex - CARDS_PER_VIEW >= 0) {
//           currentIndex -= CARDS_PER_VIEW;
//           renderFeaturedCars();
//         }
//       }

//       // throttle to avoid fast scroll spam
//       setTimeout(() => {
//         wheelLocked = false;
//       }, 400);
//     },
//     { passive: false }
//   );
// }

// const hamburgerBtn = document.getElementById("hamburgerBtn") as HTMLButtonElement | null;
// const mobileMenu = document.getElementById("mobileMenu") as HTMLElement | null;
// const closeMenuBtn = document.getElementById("closeMenuBtn") as HTMLButtonElement | null;

// if (hamburgerBtn && mobileMenu) {
//   const openMenu = () => {
//     mobileMenu.classList.remove("hidden");
//     hamburgerBtn.setAttribute("aria-expanded", "true");
//     document.body.classList.add("overflow-hidden");
//   };

//   const closeMenu = () => {
//     mobileMenu.classList.add("hidden");
//     hamburgerBtn.setAttribute("aria-expanded", "false");
//     document.body.classList.remove("overflow-hidden");
//   };

//   hamburgerBtn.addEventListener("click", openMenu);

//   closeMenuBtn?.addEventListener("click", closeMenu);

//   mobileMenu.addEventListener("click", (e) => {
//     if (e.target === mobileMenu) closeMenu(); // click on overlay
//   });

//   document.addEventListener("keydown", (e) => {
//     if (e.key === "Escape") closeMenu();
//   });
// }


// const rg = document.getElementById("recent-cards") as HTMLElement | null;
// const recentPrev = document.getElementById("recent-prev") as HTMLButtonElement | null;
// const recentNext = document.getElementById("recent-next") as HTMLButtonElement | null;

// if (rg && recentPrev && recentNext) {
//   let recentIndex = 0;

//   const cardsPerView = () => {
//     const w = window.innerWidth;
//     if (w < 640) return 1;
//     if (w < 768) return 2;
//     if (w < 1024) return 3;
//     return 4;
//   };

//   const renderRecentCars = () => {
//     const visible = recentCars.slice(
//       recentIndex,
//       recentIndex + cardsPerView()
//     );
//     rg.innerHTML = visible.map(createCarCard).join("");
//   };

//   recentNext.addEventListener("click", () => {
//     const step = cardsPerView();
//     if (recentIndex + step < recentCars.length) {
//       recentIndex += step;
//       renderRecentCars();
//     }
//   });

//   recentPrev.addEventListener("click", () => {
//     const step = cardsPerView();
//     if (recentIndex - step >= 0) {
//       recentIndex -= step;
//       renderRecentCars();
//     }
//   });

//   window.addEventListener("resize", () => {
//     recentIndex = 0;
//     renderRecentCars();
//   });

//   renderRecentCars();
// }




// //bookmarks button
// // bookmarks button
// document.addEventListener("click", (e: MouseEvent) => {
//   const target = e.target as HTMLElement | null;
//   if (!target) return;

//   const btn = target.closest(".bookmark-btn") as HTMLElement | null;
//   if (!btn) return;

//   const icon = btn.querySelector(".bookmark-icon") as HTMLElement | null;
//   if (!icon) return;

//   const carId = btn.dataset.id; // string | undefined (safe)

//   const isActive = btn.classList.toggle("bookmarked");

//   if (isActive) {
//     icon.classList.remove("text-gray-400");
//     icon.classList.add("text-black");
//   } else {
//     icon.classList.remove("text-black");
//     icon.classList.add("text-gray-400");
//   }
// });




//  /* ---------- MOBILE MENU ---------- */
//   if (hamburgerBtn && mobileMenu && closeMenuBtn && overlay) {
//     const openMenu = () => {
//       mobileMenu.classList.remove("hidden");
//       hamburgerBtn.setAttribute("aria-expanded", "true");
//       document.body.classList.add("overflow-hidden");
//     };

//     const closeMenu = () => {
//       mobileMenu.classList.add("hidden");
//       hamburgerBtn.setAttribute("aria-expanded", "false");
//       document.body.classList.remove("overflow-hidden");
//     };

//     hamburgerBtn.addEventListener("click", openMenu);
//     closeMenuBtn.addEventListener("click", closeMenu);
//     overlay.addEventListener("click", closeMenu);

//     document.addEventListener("keydown", (e: KeyboardEvent) => {
//       if (e.key === "Escape") closeMenu();
//     });
//   }


//   const testimonialsContainer =
//     document.getElementById("testimonials-container") as HTMLElement | null;

//   if (testimonialsContainer) {
//     testimonialsContainer.innerHTML = testimonialsData
//       .map(createTestimonialCard)
//       .join("");
//   }

//   const browseGrid = document.getElementById("browse-type-cards") as HTMLElement | null;

//   if (browseGrid) {
//     browseGrid.innerHTML = browseTypes.map(createBrowseTypeCard).join("");
//   }


//   const brandGrid = document.getElementById("brand-cards") as HTMLElement | null;

//   if (brandGrid) {
//     brandGrid.innerHTML = brands.map(createBrandCard).join("");
//   }

// });


// /* ---------------- RECENTLY ADDED ---------------- */




















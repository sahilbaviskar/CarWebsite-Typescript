import { createCarCard } from "../components/CarCard";

/* ---------- TYPES ---------- */
type CarStatus = "new" | "used";

interface Car {
  image: string;
  title: string;
  specs: string;
  price: string;
  status: CarStatus;
  badge?: string;
  badgeColor?: string;
}

/* ---------- DATA ---------- */
const featuredCars: Car[] = [
  {
    image: "./assets/cars/car1.jpg",
    badge: "Great Price",
    badgeColor: "green",
    title: "Ford Transit – 2021",
    specs: "2500 Miles · Diesel · Manual",
    price: "$22,000",
    status: "used",
  },
  {
    image: "./assets/cars/car2.jpg",
    badge: "Low Mileage",
    badgeColor: "blue",
    title: "New GLC – 2023",
    specs: "50 Miles · Petrol · Automatic",
    price: "$95,000",
    status: "new",
  },
  {
    image: "./assets/cars/car3.jpg",
    title: "Audi A6 3.5 – New",
    specs: "100 Miles · Petrol · Automatic",
    price: "$58,000",
    status: "used",
  },
  {
    image: "./assets/cars/car4.jpg",
    title: "Corolla Altis – 2023",
    specs: "15000 Miles · Petrol · CVT",
    price: "$45,000",
    status: "used",
  },
  {
    image: "./assets/cars/car5.jpg",
    title: "BMW X5 – 2022",
    specs: "9000 Miles · Diesel · Automatic",
    price: "$72,000",
    status: "new",
  },
  {
    image: "./assets/cars/car6.jpg",
    title: "Mercedes E-Class – 2021",
    specs: "12000 Miles · Diesel · Automatic",
    price: "$68,000",
    status: "used",
  },
];

/* ---------- DOM ---------- */
const grid = document.getElementById("featured-all-cards") as HTMLElement | null;

const filterAll = document.getElementById("filter-all") as HTMLElement | null;
const filterNew = document.getElementById("filter-new") as HTMLElement | null;
const filterUsed = document.getElementById("filter-used") as HTMLElement | null;

// Guard clause
if (!grid || !filterAll || !filterNew || !filterUsed) {
  console.warn("Featured filter elements not found");
  throw new Error("Missing DOM elements");
}

/* ---------- STATE ---------- */
let activeFilter: "all" | CarStatus = "all";

/* ---------- FUNCTIONS ---------- */
function renderCars(): void {
  let carsToRender: Car[] = featuredCars;

  if (activeFilter === "new") {
    carsToRender = featuredCars.filter((c) => c.status === "new");
  } else if (activeFilter === "used") {
    carsToRender = featuredCars.filter((c) => c.status === "used");
  }
  if(!grid){
    return;
  }

  grid.innerHTML = carsToRender.map(createCarCard).join("");
}

function setActive(tab: HTMLElement): void {
  [filterAll, filterNew, filterUsed].forEach((btn) => {
    if(!btn) return
    btn.classList.remove("text-blue-600", "border-b-2", "border-blue-600");
    btn.classList.add("text-gray-500");
  });

  tab.classList.add("text-blue-600", "border-b-2", "border-blue-600");
  tab.classList.remove("text-gray-500");
}

/* ---------- EVENTS ---------- */
filterAll.addEventListener("click", () => {
  activeFilter = "all";
  setActive(filterAll);
  renderCars();
});

filterNew.addEventListener("click", () => {
  activeFilter = "new";
  setActive(filterNew);
  renderCars();
});

filterUsed.addEventListener("click", () => {
  activeFilter = "used";
  setActive(filterUsed);
  renderCars();
});

/* ---------- INIT ---------- */
renderCars();

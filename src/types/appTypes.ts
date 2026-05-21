import type { Car } from "../components/CarCard";

export type CarStatus = "new" | "used";

export interface CarExtended extends Car {
  status?: CarStatus;
  condition?: string;
  make?: string;
  model?: string;
  priceNumber?: number;
  carType?: string;
}

export interface BrowseType {
  image: string;
  alt: string;
  type?: string;
  title?: string;
}

export interface Brand {
  image: string;
  alt?: string;
  name?: string;
  brand?: string;
}

export interface Testimonial {
  title: string;
  message: string;
  author: string;
  role: string;
  image: string;
}

export interface AppData {
  featuredCars?: CarExtended[];
  recentCars?: CarExtended[];
  browseTypes?: BrowseType[];
  brands?: Brand[];
  testimonials?: Testimonial[];
  searchData?: Record<string, unknown>;
}

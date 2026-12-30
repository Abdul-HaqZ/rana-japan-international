/**
 * SAMPLE INVENTORY — DEMO ONLY.
 * These 12 cars, specs and UGX prices are illustrative placeholders chosen to
 * show the layout for typical Japanese imports into Uganda. They are NOT real
 * stock and NOT quotes. In production this module is replaced by Supabase
 * queries against the `cars` table (see ../SUPABASE-SCHEMA.md).
 */
export type BodyType = "SUV" | "Sedan" | "Hatchback" | "Wagon" | "Van" | "Pickup";
export type Fuel = "Petrol" | "Diesel" | "Hybrid";
export type Transmission = "Automatic" | "Manual";

export interface Car {
  id: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  bodyType: BodyType;
  fuel: Fuel;
  transmission: Transmission;
  engine: string;
  mileageKm: number;
  colour: string;
  /** CSS colour used by the SVG placeholder visual. */
  swatch: string;
  drive: string;
  seats: number;
  /** Auction/inspection grade — placeholder until real sheets are supplied. */
  grade: string;
  /** SAMPLE price in UGX — demo only. */
  samplePriceUgx: number;
  status: "Sample — available" | "Sample — in transit" | "Sample — reserved";
  featured?: boolean;
  highlights: string[];
}

export const cars: Car[] = [
  { id: "sample-toyota-harrier-2019", make: "Toyota", model: "Harrier", trim: "Premium", year: 2019, bodyType: "SUV", fuel: "Petrol", transmission: "Automatic", engine: "2.0L petrol", mileageKm: 68400, colour: "Pearl white (sample)", swatch: "#E8E6DF", drive: "2WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 98500000, status: "Sample — available", featured: true, highlights: ["Leather-trim interior (sample spec)", "Power tailgate (sample spec)", "Reverse camera (sample spec)"] },
  { id: "sample-toyota-prado-2018", make: "Toyota", model: "Land Cruiser Prado", trim: "TX", year: 2018, bodyType: "SUV", fuel: "Diesel", transmission: "Automatic", engine: "2.8L turbo diesel", mileageKm: 91200, colour: "Silver (sample)", swatch: "#B9BDC4", drive: "4WD", seats: 7, grade: "Grade TBC (sample)", samplePriceUgx: 168000000, status: "Sample — in transit", featured: true, highlights: ["7 seats (sample spec)", "4WD with low range (sample spec)", "Roof rails (sample spec)"] },
  { id: "sample-toyota-premio-2018", make: "Toyota", model: "Premio", trim: "F EX", year: 2018, bodyType: "Sedan", fuel: "Petrol", transmission: "Automatic", engine: "1.8L petrol", mileageKm: 74300, colour: "Black (sample)", swatch: "#23252A", drive: "2WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 52000000, status: "Sample — available", featured: true, highlights: ["Fuel-sipping sedan (sample spec)", "Push-button start (sample spec)", "Alloy wheels (sample spec)"] },
  { id: "sample-toyota-fielder-2019", make: "Toyota", model: "Corolla Fielder", trim: "Hybrid G", year: 2019, bodyType: "Wagon", fuel: "Hybrid", transmission: "Automatic", engine: "1.5L hybrid", mileageKm: 59800, colour: "White (sample)", swatch: "#F2F2F0", drive: "2WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 47500000, status: "Sample — available", highlights: ["Large boot space (sample spec)", "Hybrid economy (sample spec)", "Roof rails (sample spec)"] },
  { id: "sample-toyota-noah-2018", make: "Toyota", model: "Noah", trim: "Si", year: 2018, bodyType: "Van", fuel: "Petrol", transmission: "Automatic", engine: "2.0L petrol", mileageKm: 82100, colour: "Dark blue (sample)", swatch: "#2B3A55", drive: "2WD", seats: 8, grade: "Grade TBC (sample)", samplePriceUgx: 58000000, status: "Sample — available", highlights: ["8 seats (sample spec)", "Sliding rear doors (sample spec)", "Family / shuttle ready (sample spec)"] },
  { id: "sample-toyota-hilux-2020", make: "Toyota", model: "Hilux", trim: "Double Cab", year: 2020, bodyType: "Pickup", fuel: "Diesel", transmission: "Manual", engine: "2.4L turbo diesel", mileageKm: 77500, colour: "Grey (sample)", swatch: "#6E7379", drive: "4WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 132000000, status: "Sample — reserved", featured: true, highlights: ["Double cab (sample spec)", "4WD workhorse (sample spec)", "Tow-ready (sample spec)"] },
  { id: "sample-nissan-xtrail-2019", make: "Nissan", model: "X-Trail", trim: "20X", year: 2019, bodyType: "SUV", fuel: "Petrol", transmission: "Automatic", engine: "2.0L petrol", mileageKm: 63900, colour: "Red (sample)", swatch: "#9E1B1B", drive: "4WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 72000000, status: "Sample — available", featured: true, highlights: ["Around-view monitor (sample spec)", "Panoramic roof (sample spec)", "Heated seats (sample spec)"] },
  { id: "sample-nissan-note-2019", make: "Nissan", model: "Note", trim: "e-POWER", year: 2019, bodyType: "Hatchback", fuel: "Hybrid", transmission: "Automatic", engine: "1.2L e-POWER hybrid", mileageKm: 48200, colour: "Blue (sample)", swatch: "#2F5D8A", drive: "2WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 38500000, status: "Sample — available", highlights: ["Very low fuel use (sample spec)", "Compact city size (sample spec)", "360° camera (sample spec)"] },
  { id: "sample-honda-vezel-2019", make: "Honda", model: "Vezel", trim: "Hybrid Z", year: 2019, bodyType: "SUV", fuel: "Hybrid", transmission: "Automatic", engine: "1.5L hybrid", mileageKm: 55400, colour: "Orange (sample)", swatch: "#C45A12", drive: "2WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 68000000, status: "Sample — available", featured: true, highlights: ["Hybrid economy (sample spec)", "Magic Seats (sample spec)", "LED headlights (sample spec)"] },
  { id: "sample-subaru-forester-2018", make: "Subaru", model: "Forester", trim: "2.5i", year: 2018, bodyType: "SUV", fuel: "Petrol", transmission: "Automatic", engine: "2.5L petrol", mileageKm: 88600, colour: "Green (sample)", swatch: "#33523F", drive: "AWD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 74000000, status: "Sample — in transit", highlights: ["Symmetrical AWD (sample spec)", "EyeSight safety (sample spec)", "High ground clearance (sample spec)"] },
  { id: "sample-mitsubishi-outlander-2018", make: "Mitsubishi", model: "Outlander", trim: "PHEV", year: 2018, bodyType: "SUV", fuel: "Hybrid", transmission: "Automatic", engine: "2.0L plug-in hybrid", mileageKm: 69700, colour: "White (sample)", swatch: "#EFEFEA", drive: "4WD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 79000000, status: "Sample — available", highlights: ["Plug-in hybrid (sample spec)", "Electric city driving (sample spec)", "4WD (sample spec)"] },
  { id: "sample-mazda-cx5-2019", make: "Mazda", model: "CX-5", trim: "XD", year: 2019, bodyType: "SUV", fuel: "Diesel", transmission: "Automatic", engine: "2.2L turbo diesel", mileageKm: 61300, colour: "Soul red (sample)", swatch: "#7E1220", drive: "AWD", seats: 5, grade: "Grade TBC (sample)", samplePriceUgx: 76000000, status: "Sample — available", highlights: ["Premium interior (sample spec)", "AWD grip (sample spec)", "Heads-up display (sample spec)"] },
];

export const makes = [...new Set(cars.map((c) => c.make))].sort();
export const bodyTypes = [...new Set(cars.map((c) => c.bodyType))].sort();
export const fuels = [...new Set(cars.map((c) => c.fuel))].sort();
export const transmissions = [...new Set(cars.map((c) => c.transmission))].sort();
export const years = [...new Set(cars.map((c) => c.year))].sort((a, b) => b - a);

export function getCar(id: string): Car | undefined {
  return cars.find((c) => c.id === id);
}

export function formatUgx(n: number): string {
  return `UGX ${n.toLocaleString("en-US")}`;
}

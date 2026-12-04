// Mirrors the Mongoose "trips" schema in app_api/models/travlr.js
export interface Trip {
  _id?: string;
  code: string;
  name: string;
  length: string;
  start: string; // ISO date string
  resort: string;
  perPerson: number;
  image: string; // file name in the Express public/images folder
  description: string[];
}

import { readDb } from "../utils/db";

export default defineEventHandler(() => {
  return readDb();
});

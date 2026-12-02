import { requireAdmin } from "../../utils/auth";
import { readDb } from "../../utils/db";

export default defineEventHandler((event) => {
  requireAdmin(event);
  return readDb();
});

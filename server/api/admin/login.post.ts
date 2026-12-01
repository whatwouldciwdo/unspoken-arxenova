import { getAdminCredentials, setAdminSession } from "../../utils/auth";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event);
  const { adminPassword } = getAdminCredentials(event);

  if (!body?.password || body.password.trim() !== adminPassword.trim()) {
    throw createError({ statusCode: 401, statusMessage: "Password salah" });
  }

  setAdminSession(event);
  return { ok: true };
});

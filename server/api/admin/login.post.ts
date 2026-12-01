import { setAdminSession } from "../../utils/auth";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event);
  const config = useRuntimeConfig(event);

  if (!body?.password || body.password !== config.adminPassword) {
    throw createError({ statusCode: 401, statusMessage: "Password salah" });
  }

  setAdminSession(event);
  return { ok: true };
});

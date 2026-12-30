import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { getMessagesLocale, resolveLocale } from "./config";

export default getRequestConfig(async () => {
  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value;
  const locale = resolveLocale(cookieLocale);
  const messagesLocale = getMessagesLocale(locale);
  const messages = (await import(`../messages/${messagesLocale}.json`)).default;
  return { locale, messages };
});

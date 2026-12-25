import { initBotId } from "botid/client/core";
import { BOT_CHECK_LEVEL, BOT_PROTECTED_ROUTES } from "@/utils/botRoutes";

initBotId({
  protect: BOT_PROTECTED_ROUTES.map((path) => ({
    path,
    method: "POST",
    advancedOptions: { checkLevel: BOT_CHECK_LEVEL },
  })),
});

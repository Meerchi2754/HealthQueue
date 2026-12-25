import { BOT_CHECK_LEVEL } from "@/utils/botRoutes";
import { checkBotId } from "botid/server";
import { NextResponse } from "next/server";

const TIMEOUT_MS = 3000;

/**
 * Returns the response to send if the request comes from a bot, or null if it
 * may continue. The route must also be listed in BOT_PROTECTED_ROUTES.
 */
export async function blockBots() {
  let timer: NodeJS.Timeout | undefined;
  try {
    const { isBot } = await Promise.race([
      checkBotId({
        advancedOptions: { checkLevel: BOT_CHECK_LEVEL },
        // Real checks only run on Vercel. Use "BAD-BOT" to try out blocking
        developmentOptions: { bypass: "HUMAN" },
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("BotID took too long to answer")),
          TIMEOUT_MS,
        );
      }),
    ]);
    if (!isBot) return null;
  } catch (error) {
    // A problem with BotID must not stop patients from logging in or booking
    console.error("Could not check for bots:", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
  return NextResponse.json(
    {
      error:
        "We could not verify your browser. Please reload the page and try again.",
    },
    { status: 403 },
  );
}

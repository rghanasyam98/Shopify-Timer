import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate, sessionStorage } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, session, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  if (session) {
    const sessions = await sessionStorage.findSessionsByShop(shop);
    if (sessions?.length) {
      await sessionStorage.deleteSessions(sessions.map((s) => s.id));
    }
  }

  return new Response();
};

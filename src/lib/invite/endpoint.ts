import type { APIRoute } from "astro";
import { handleInvite } from "./server";

export const POST: APIRoute = ({ request }) => handleInvite(request);

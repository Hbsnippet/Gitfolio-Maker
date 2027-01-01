import type { NextRequest } from "next/server";
import { accountsEnabled } from "@/lib/accounts";
import { handlers } from "@/lib/auth";

function notConfigured() {
  return Response.json({ error: "Accounts are not configured." }, { status: 404 });
}

export async function GET(request: NextRequest) {
  return accountsEnabled() ? handlers.GET(request) : notConfigured();
}

export async function POST(request: NextRequest) {
  return accountsEnabled() ? handlers.POST(request) : notConfigured();
}

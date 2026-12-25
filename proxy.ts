import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { pad, taalVan } from "@/lib/taal";

// Nederlands staat op / en heet vanbinnen /nl. Dat regelt next.config.ts, maar die laat bij klikken binnen de site het
// deel na het vraagteken vallen. Dan verandert het adres wel en de pagina niet, dus dat gaat hier langs.
const door = (request: NextRequest) => {
  const url = request.nextUrl.clone();
  if (/^\/(en|nl)(\/|$)/.test(url.pathname)) return NextResponse.next({ request });
  url.pathname = `/nl${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url, { request });
};

// Ververst ook de inlogsessie voor het beheer. De echte controle zit in requireStaff().
export async function proxy(request: NextRequest) {
  let response = door(request);
  if (!/^(\/en)?\/beheer(\/|$)/.test(request.nextUrl.pathname)) return response;
  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = door(request);
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.redirect(new URL(pad(taalVan(request.nextUrl.pathname), "/login"), request.url));
  return response;
}

export const config = {
  matcher: ["/beheer/:path*", "/en/beheer/:path*", { source: "/((?!(?:en|nl|api|_next)(?:/|$)).*)", has: [{ type: "header", key: "rsc" }] }],
};

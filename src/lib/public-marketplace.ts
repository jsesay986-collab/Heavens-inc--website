import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const currencySchema = z.enum(["USD", "EUR", "XOF", "GBP", "CNY"]);
const localizedNameSchema = z.record(z.string(), z.string()).nullable();

export const publicProfessionalSchema = z.object({
  professional_id: z.string().uuid(),
  slug: z.string(),
  full_name: z.string().nullable(),
  company_name: z.string().nullable(),
  photo_url: z.string().nullable(),
  country: z.string().nullable(),
  city: z.string().nullable(),
  areas_served: z.array(z.string()).nullable(),
  languages: z.array(z.string()).nullable(),
  trades: z.array(z.string()).nullable(),
  services: z.array(z.string()).nullable(),
  experience_years: z.number().nullable(),
  team_size: z.number().nullable(),
  price_range_min: z.number().nullable(),
  price_range_max: z.number().nullable(),
  currency: currencySchema,
  availability: z.enum(["available", "busy"]).nullable(),
});

export type PublicProfessional = z.infer<typeof publicProfessionalSchema>;

export const publicJobSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  location: z.string(),
  size: z.string().nullable(),
  budget_amount: z.number().nullable(),
  budget_currency: currencySchema,
  views: z.number(),
  deadline: z.string().nullable(),
  created_at: z.string(),
  status: z.enum(["published", "matching"]),
  trade_slug: z.string().nullable(),
  trade_name: localizedNameSchema,
  project_type_slug: z.string().nullable(),
  project_type_name: localizedNameSchema,
  design_style_slug: z.string().nullable(),
  design_style_name: localizedNameSchema,
});

export type PublicJob = z.infer<typeof publicJobSchema>;

export const publicPortfolioSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  location: z.string().nullable(),
  year: z.number().nullable(),
  project_type_id: z.string().uuid().nullable(),
  design_style_id: z.string().uuid().nullable(),
});

export type PublicPortfolio = z.infer<typeof publicPortfolioSchema>;

export const publicWorkSchema = publicPortfolioSchema.extend({
  project_type_slug: z.string().nullable(),
  project_type_name: localizedNameSchema,
  design_style_slug: z.string().nullable(),
  design_style_name: localizedNameSchema,
});

export type PublicWork = z.infer<typeof publicWorkSchema>;

export type PublicListResult<T> =
  | { status: "ready"; data: T[]; total: number }
  | { status: "unconfigured" | "error" };

export type PublicDataResult<T> = PublicListResult<T> | { status: "not_found" };

export type PublicJobFilters = {
  trade?: string;
  projectType?: string;
  location?: string;
  currency?: string;
  budgetMin?: number;
  budgetMax?: number;
  sort?: "newest" | "oldest" | "budget_low" | "budget_high";
  page?: number;
};

export type PublicProfessionalFilters = {
  trade?: string;
  trades?: string[];
  location?: string;
  language?: string;
  currency?: string;
  budgetMin?: number;
  budgetMax?: number;
  teamSize?: number;
  experience?: number;
  sort?: "name" | "price_low" | "price_high";
  page?: number;
};

function readString(value: string | string[] | undefined, maxLength = 100) {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().slice(0, maxLength);
  return normalized || undefined;
}

export function parsePage(value: string | string[] | undefined) {
  const page = Number(readString(value, 6));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function getPublicJobs(
  filters: PublicJobFilters = {},
  pageSize = 12,
): Promise<PublicListResult<PublicJob>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured" };

  let query = supabase.from("published_jobs").select("*", { count: "exact" });
  if (filters.trade) query = query.eq("trade_slug", filters.trade);
  if (filters.projectType) query = query.eq("project_type_slug", filters.projectType);
  if (filters.location) query = query.ilike("location", `%${filters.location}%`);
  if (filters.currency) {
    query = query.eq("budget_currency", filters.currency);
  }
  if (filters.currency && filters.budgetMin !== undefined) query = query.gte("budget_amount", filters.budgetMin);
  if (filters.currency && filters.budgetMax !== undefined) query = query.lte("budget_amount", filters.budgetMax);

  const budgetSort = Boolean(filters.currency && filters.sort?.startsWith("budget_"));
  const ascending = filters.sort === "oldest" || (budgetSort && filters.sort === "budget_low");
  const sortColumn = budgetSort ? "budget_amount" : "created_at";
  const page = filters.page ?? 1;
  const { data, error, count } = await query
    .order(sortColumn, { ascending, nullsFirst: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) {
    console.error("Could not load published jobs.", error);
    return { status: "error" };
  }

  const parsed = publicJobSchema.array().safeParse(data);
  if (!parsed.success) {
    console.error("Published jobs response did not match the public schema.", parsed.error);
    return { status: "error" };
  }
  return { status: "ready", data: parsed.data, total: count ?? 0 };
}

export async function getPublicJob(id: string): Promise<PublicDataResult<PublicJob>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured" };

  const { data, error } = await supabase.from("published_jobs").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("Could not load public job details.", error);
    return { status: "error" };
  }
  if (!data) return { status: "not_found" };

  const parsed = publicJobSchema.safeParse(data);
  if (!parsed.success) {
    console.error("Public job response did not match the public schema.", parsed.error);
    return { status: "error" };
  }
  return { status: "ready", data: [parsed.data], total: 1 };
}

export async function getPublicProfessionals(
  filters: PublicProfessionalFilters = {},
  pageSize = 12,
): Promise<PublicListResult<PublicProfessional>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured" };

  let query = supabase.from("professional_directory").select("*", { count: "exact" });
  if (filters.trade) query = query.contains("trades", [filters.trade]);
  else if (filters.trades?.length) query = query.overlaps("trades", filters.trades);
  if (filters.location) query = query.ilike("city", `%${filters.location}%`);
  if (filters.language) query = query.contains("languages", [filters.language]);
  if (filters.teamSize !== undefined) query = query.gte("team_size", filters.teamSize);
  if (filters.experience !== undefined) query = query.gte("experience_years", filters.experience);
  if (filters.currency) {
    query = query.eq("currency", filters.currency);
  }
  if (filters.currency && filters.budgetMin !== undefined) query = query.gte("price_range_max", filters.budgetMin);
  if (filters.currency && filters.budgetMax !== undefined) query = query.lte("price_range_min", filters.budgetMax);

  const page = filters.page ?? 1;
  const priceSort = Boolean(filters.currency && filters.sort?.startsWith("price_"));
  const sortColumn = priceSort ? "price_range_min" : "full_name";
  const ascending = !priceSort || filters.sort === "price_low";
  const { data, error, count } = await query
    .order(sortColumn, { ascending, nullsFirst: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) {
    console.error("Could not load public professional profiles.", error);
    return { status: "error" };
  }

  const parsed = publicProfessionalSchema.array().safeParse(data);
  if (!parsed.success) {
    console.error("Professional directory response did not match the public schema.", parsed.error);
    return { status: "error" };
  }
  return { status: "ready", data: parsed.data, total: count ?? 0 };
}

export async function getPublicProfessional(slug: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured" } as const;

  const { data, error } = await supabase
    .from("professional_directory")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("Could not load public professional profile.", error);
    return { status: "error" } as const;
  }
  if (!data) return { status: "not_found" } as const;

  const parsedProfessional = publicProfessionalSchema.safeParse(data);
  if (!parsedProfessional.success) {
    console.error("Professional profile response did not match the public schema.", parsedProfessional.error);
    return { status: "error" } as const;
  }

  const { data: portfolioData, error: portfolioError } = await supabase
    .from("portfolios")
    .select("id, title, description, location, year, project_type_id, design_style_id")
    .eq("user_id", parsedProfessional.data.professional_id)
    .eq("published", true)
    .order("year", { ascending: false, nullsFirst: false });
  if (portfolioError) {
    console.error("Could not load published professional portfolio items.", portfolioError);
    return { status: "error" } as const;
  }

  const parsedPortfolio = publicPortfolioSchema.array().safeParse(portfolioData);
  if (!parsedPortfolio.success) {
    console.error("Professional portfolio response did not match the public schema.", parsedPortfolio.error);
    return { status: "error" } as const;
  }

  return { status: "ready", professional: parsedProfessional.data, portfolio: parsedPortfolio.data } as const;
}

export async function getPublicWork(category?: string, page = 1, pageSize = 12): Promise<PublicListResult<PublicWork>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured" };

  let query = supabase.from("published_portfolios").select("*", { count: "exact" });
  if (category && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) {
    query = query.or(`project_type_slug.eq.${category},design_style_slug.eq.${category}`);
  }
  const { data, error, count } = await query
    .order("year", { ascending: false, nullsFirst: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) {
    console.error("Could not load published portfolio work.", error);
    return { status: "error" };
  }
  const parsed = publicWorkSchema.array().safeParse(data);
  if (!parsed.success) {
    console.error("Published work response did not match the public schema.", parsed.error);
    return { status: "error" };
  }
  return { status: "ready", data: parsed.data, total: count ?? 0 };
}

export function getLocalizedName(name: Record<string, string> | null, locale: string) {
  if (!name) return null;
  return name[locale] ?? name.en ?? Object.values(name)[0] ?? null;
}

export function getSearchParam(
  params: Record<string, string | string[] | undefined>,
  key: string,
  maxLength = 100,
) {
  return readString(params[key], maxLength);
}

export function getBoundedNumber(value: string | string[] | undefined, min = 0, max = 1_000_000_000) {
  const parsed = Number(readString(value, 16));
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : undefined;
}

/**
 * Minimal Xendit Invoice API client (https://developers.xendit.co/api-reference/#invoices).
 * An Invoice is Xendit's hosted payment page: the buyer picks VA, e-wallet, QRIS or card
 * there, and Xendit calls our webhook (app/api/webhooks/xendit) when it is paid or expires.
 *
 * Env:
 *   XENDIT_SECRET_KEY      secret API key (xnd_development_… for test mode), Money-in write
 *   XENDIT_CALLBACK_TOKEN  "Callback verification token" from Dashboard → Settings → Webhooks
 */
import { timingSafeEqual } from "node:crypto";

const API = "https://api.xendit.co";

export type XenditInvoiceStatus = "PENDING" | "PAID" | "SETTLED" | "EXPIRED";

export type XenditInvoice = {
  id: string;
  external_id: string;
  status: XenditInvoiceStatus;
  amount: number;
  invoice_url: string;
  expiry_date: string;
  paid_at?: string;
  payment_method?: string;
  payment_channel?: string;
};

export type CreateInvoiceInput = {
  externalId: string;
  amount: number;
  description: string;
  customer: { name: string; email: string; phone?: string };
  items: { name: string; quantity: number; price: number; url?: string }[];
  fees: { type: string; value: number }[];
  successRedirectUrl: string;
  failureRedirectUrl: string;
  /** Restricts the hosted page to these channels; omitted means every channel enabled on the account. */
  paymentMethods?: string[];
  durationSeconds?: number;
};

export class XenditError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "XenditError";
  }
}

export function xenditConfigured() {
  return Boolean(process.env.XENDIT_SECRET_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.XENDIT_SECRET_KEY;
  if (!key) throw new XenditError("XENDIT_SECRET_KEY is not set", 500, "NOT_CONFIGURED");

  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new XenditError(body.message ?? `Xendit ${res.status}`, res.status, body.error_code);
  }
  return body as T;
}

export async function createInvoice(input: CreateInvoiceInput): Promise<XenditInvoice> {
  const body = {
    external_id: input.externalId,
    amount: input.amount,
    currency: "IDR",
    description: input.description,
    invoice_duration: input.durationSeconds ?? 24 * 60 * 60,
    customer: {
      given_names: input.customer.name,
      email: input.customer.email,
      ...(input.customer.phone ? { mobile_number: input.customer.phone } : {}),
    },
    items: input.items,
    fees: input.fees,
    success_redirect_url: input.successRedirectUrl,
    failure_redirect_url: input.failureRedirectUrl,
    ...(input.paymentMethods ? { payment_methods: input.paymentMethods } : {}),
  };

  try {
    return await request<XenditInvoice>("/v2/invoices", {
      method: "POST",
      body: JSON.stringify(body),
    });
  } catch (err) {
    // A channel the account hasn't activated yet rejects the whole invoice; fall back to
    // letting the hosted page offer whatever is enabled.
    if (input.paymentMethods && err instanceof XenditError && err.status === 400) {
      const { payment_methods: _omit, ...rest } = body as typeof body & { payment_methods?: string[] };
      return request<XenditInvoice>("/v2/invoices", { method: "POST", body: JSON.stringify(rest) });
    }
    throw err;
  }
}

export function getInvoice(id: string) {
  return request<XenditInvoice>(`/v2/invoices/${encodeURIComponent(id)}`);
}

/** Constant-time check of the `x-callback-token` header Xendit sends with every webhook. */
export function verifyCallbackToken(header: string | null) {
  const expected = process.env.XENDIT_CALLBACK_TOKEN;
  if (!expected || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Indonesian numbers to E.164 (+62…), which Xendit requires; undefined if it can't be parsed. */
export function toE164(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  const e164 = digits.startsWith("+")
    ? digits
    : digits.startsWith("62")
      ? `+${digits}`
      : digits.startsWith("0")
        ? `+62${digits.slice(1)}`
        : `+62${digits}`;
  return /^\+\d{9,15}$/.test(e164) ? e164 : undefined;
}

/** Hosted-page channels per checkout choice (Indonesia). */
export const PAYMENT_CHANNELS = {
  VA: ["BCA", "BNI", "BRI", "MANDIRI", "PERMATA", "BSI", "CIMB"],
  EWALLET: ["OVO", "DANA", "SHOPEEPAY", "LINKAJA", "ASTRAPAY"],
  QRIS: ["QRIS"],
} as const;

import Stripe from "stripe";
import { query, run, price } from "./store.mjs";
const env = process.env;
export const base =
  env.SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";
const live = env.PAYMENT_MODE === "live";
const stripe = env.STRIPE_SECRET_KEY?.startsWith(live ? "sk_live_" : "sk_test_")
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;
const origin = live
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";
export const enabled = (monthly) => ({
  stripe: !!stripe,
  paypal: !!(
    env.PAYPAL_CLIENT_ID &&
    env.PAYPAL_SECRET &&
    (!monthly || env.PAYPAL_PLAN_ID)
  ),
});
async function pp(path, body, key) {
  let auth = await fetch(origin + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_SECRET).toString(
          "base64",
        ),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!auth.ok) throw Error();
  let res = await fetch(origin + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + (await auth.json()).access_token,
      "Content-Type": "application/json",
      ...(key ? { "PayPal-Request-Id": key } : {}),
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw Error();
  return res.json();
}
export async function checkout(reader, p, provider) {
  let monthly = p.mode === "monthly",
    item = monthly ? "*" : p.id,
    amount = monthly ? price : p.price;
  if (!["stripe", "paypal"].includes(provider) || !enabled(monthly)[provider])
    throw Error();
  let id = crypto.randomUUID(),
    back = base + "/?post=" + p.id,
    success = back + "&check=" + id,
    ref,
    url;
  if (provider === "stripe") {
    let session = await stripe.checkout.sessions.create({
      mode: monthly ? "subscription" : "payment",
      client_reference_id: id,
      success_url: success,
      cancel_url: back,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amount,
            product_data: { name: monthly ? "OpenChatHub Monthly" : p.title },
            ...(monthly ? { recurring: { interval: "month" } } : {}),
          },
        },
      ],
    });
    ref = session.id;
    url = session.url;
  } else {
    let application_context = {
      return_url: success,
      cancel_url: back,
      shipping_preference: "NO_SHIPPING",
    };
    if (monthly) {
      let plan = await pp("/v1/billing/plans/" + env.PAYPAL_PLAN_ID);
      let cycle = plan.billing_cycles[0];
      if (
        plan.billing_cycles.length !== 1 ||
        cycle.frequency.interval_unit !== "MONTH" ||
        cycle.frequency.interval_count !== 1 ||
        !matches(cycle.pricing_scheme.fixed_price, amount) ||
        Number(plan.payment_preferences?.setup_fee?.value || 0)
      )
        throw Error();
    }
    let order = monthly
      ? await pp(
          "/v1/billing/subscriptions",
          { plan_id: env.PAYPAL_PLAN_ID, custom_id: id, application_context },
          id,
        )
      : await pp(
          "/v2/checkout/orders",
          {
            intent: "CAPTURE",
            application_context,
            purchase_units: [
              {
                custom_id: id,
                amount: {
                  currency_code: "USD",
                  value: (amount / 100).toFixed(2),
                },
              },
            ],
          },
          id,
        );
    ref = order.id;
    url = order.links.find(
      (l) => l.rel === "approve" || l.rel === "payer-action",
    ).href;
  }
  run(
    "INSERT INTO orders VALUES (?,?,?,?,?,?)",
    id,
    reader,
    item,
    provider,
    ref,
    amount,
  );
  return url;
}
const matches = (money, amount) =>
  money?.currency_code === "USD" &&
  Math.round(Number(money.value) * 100) === amount;
export async function verify(o, capture) {
  const monthly = o.item === "*";
  if (o.provider === "stripe") {
    let s = await stripe.checkout.sessions.retrieve(o.ref, {
      expand: [
        monthly
          ? "subscription.latest_invoice"
          : "payment_intent.latest_charge",
      ],
    });
    if (
      s.client_reference_id !== o.id ||
      s.status !== "complete" ||
      s.currency !== "usd" ||
      s.amount_total !== o.amount
    )
      return false;
    if (monthly)
      return (
        s.subscription?.status === "active" &&
        s.subscription.latest_invoice?.status === "paid"
      );
    let charge = s.payment_intent?.latest_charge;
    return (
      s.payment_status === "paid" &&
      charge?.paid &&
      !charge.amount_refunded &&
      !charge.disputed
    );
  }
  if (monthly) {
    let s = await pp("/v1/billing/subscriptions/" + o.ref);
    return (
      s.custom_id === o.id &&
      s.plan_id === env.PAYPAL_PLAN_ID &&
      s.status === "ACTIVE" &&
      matches(s.billing_info?.last_payment?.amount, o.amount) &&
      Date.parse(s.billing_info.next_billing_time) > Date.now()
    );
  }
  let path = "/v2/checkout/orders/" + o.ref,
    s = await pp(path);
  if (s.status === "APPROVED" && capture) {
    await pp(path + "/capture", {}, o.id + "-c");
    s = await pp(path);
  }
  let unit = s.purchase_units[0],
    c = unit.payments?.captures?.[0];
  if (s.status !== "COMPLETED" || unit.custom_id !== o.id || !c) return false;
  let check = await pp("/v2/payments/captures/" + c.id);
  return check.status === "COMPLETED" && matches(check.amount, o.amount);
}
export async function rights(reader, check) {
  let ok = new Set();
  if (!reader) return ok;
  for (let o of query(
    "SELECT * FROM orders WHERE reader=? ORDER BY rowid DESC",
    reader,
  )) {
    if (!ok.has(o.item) && (await verify(o, check === o.id).catch(() => false)))
      ok.add(o.item);
  }
  return ok;
}

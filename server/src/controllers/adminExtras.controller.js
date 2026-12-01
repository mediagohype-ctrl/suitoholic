import { many, one, query } from "../db/pool.js";

/** GET /admin/customers - Aggregated storefront customers from orders */
export async function listCustomers(req, res, next) {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const params = [];
    let where = "WHERE COALESCE(is_test, FALSE) = FALSE";
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (lower(customer_name) LIKE $1 OR lower(email) LIKE $1 OR lower(phone) LIKE $1)`;
    }
    const items = await many(
      `SELECT lower(email) AS email,
              MAX(customer_name) AS name,
              MAX(phone) AS phone,
              COUNT(*)::int AS "orderCount",
              COALESCE(SUM(total) FILTER (WHERE status <> 'cancelled'), 0)::numeric AS "totalSpent",
              MAX(created_at) AS "lastOrderAt"
       FROM orders
       ${where}
       GROUP BY lower(email)
       ORDER BY MAX(created_at) DESC
       LIMIT 200`,
      params,
    );
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

/** GET /admin/orders/export - CSV export of orders */
export async function exportOrders(req, res, next) {
  try {
    const status = String(req.query.status || "").trim();
    const params = [];
    let where = "WHERE 1=1";
    if (status) {
      params.push(status);
      where += ` AND status = $${params.length}`;
    }
    const rows = await many(
      `SELECT order_number, created_at, customer_name, email, phone, total, status, payment_status, payment_method
       FROM orders ${where} ORDER BY created_at DESC LIMIT 5000`,
      params,
    );
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["Order Number", "Date", "Customer", "Email", "Phone", "Total", "Status", "Payment Status", "Payment Method"].join(",");
    const lines = rows.map((r) =>
      [r.order_number, r.created_at?.toISOString?.() ?? r.created_at, r.customer_name, r.email, r.phone, r.total, r.status, r.payment_status, r.payment_method]
        .map(esc)
        .join(","),
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="suitoholic-orders.csv"');
    res.send([header, ...lines].join("\n"));
  } catch (err) {
    next(err);
  }
}

/** GET /admin/coupons */
export async function listCoupons(_req, res, next) {
  try {
    const items = await many(
      `SELECT id, code, discount_type AS "discountType", discount_value AS "discountValue",
              min_order AS "minOrder", max_uses AS "maxUses", used_count AS "usedCount",
              expires_at AS "expiresAt", active, created_at AS "createdAt"
       FROM coupons ORDER BY created_at DESC`,
    );
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

/** POST /admin/coupons */
export async function createCoupon(req, res, next) {
  try {
    const { code, discountType = "percent", discountValue, minOrder = 0, maxUses = null, expiresAt = null, active = true } = req.body;
    const item = await one(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_uses, expires_at, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, code, discount_type AS "discountType", discount_value AS "discountValue",
                 min_order AS "minOrder", max_uses AS "maxUses", used_count AS "usedCount",
                 expires_at AS "expiresAt", active, created_at AS "createdAt"`,
      [String(code).trim().toUpperCase(), discountType, Number(discountValue), Number(minOrder) || 0, maxUses || null, expiresAt || null, Boolean(active)],
    );
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

/** PATCH /admin/coupons/:id */
export async function updateCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const { active } = req.body;
    const item = await one(
      `UPDATE coupons SET active = COALESCE($1, active) WHERE id = $2
       RETURNING id, code, discount_type AS "discountType", discount_value AS "discountValue",
                 min_order AS "minOrder", max_uses AS "maxUses", used_count AS "usedCount",
                 expires_at AS "expiresAt", active, created_at AS "createdAt"`,
      [active, id],
    );
    if (!item) return res.status(404).json({ error: "Coupon not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
}

/** DELETE /admin/coupons/:id */
export async function deleteCoupon(req, res, next) {
  try {
    await query("DELETE FROM coupons WHERE id = $1", [req.params.id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

/** GET /admin/reviews */
export async function listReviews(_req, res, next) {
  try {
    const items = await many(
      `SELECT id, product_id AS "productId", customer_name AS "customerName",
              rating, comment, status, created_at AS "createdAt"
       FROM reviews ORDER BY created_at DESC LIMIT 200`,
    );
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

/** PATCH /admin/reviews/:id */
export async function updateReview(req, res, next) {
  try {
    const { status } = req.body;
    const item = await one(
      `UPDATE reviews SET status = $1 WHERE id = $2
       RETURNING id, product_id AS "productId", customer_name AS "customerName",
                 rating, comment, status, created_at AS "createdAt"`,
      [status, req.params.id],
    );
    if (!item) return res.status(404).json({ error: "Review not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
}

/** DELETE /admin/reviews/:id */
export async function deleteReview(req, res, next) {
  try {
    await query("DELETE FROM reviews WHERE id = $1", [req.params.id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

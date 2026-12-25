import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "crypto";
import Razorpay from "razorpay";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5174" }));
app.use(express.json());
const products = [
  { id: "p1", name: "Notebook", price: 9900, description: "Hardcover study notebook" },
  { id: "p2", name: "Desk Lamp", price: 49900, description: "LED desk lamp" },
  { id: "p3", name: "Water Bottle", price: 29900, description: "Reusable steel bottle" }
];
app.get("/api/products", (_req,res) => res.json(products));

function razorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new Error("Razorpay keys are not configured");
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}
app.post("/api/orders", async (req,res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    let amount = 0;
    for (const item of items) {
      const product = products.find(p => p.id === item.id);
      const qty = Math.max(0, Math.min(10, Number(item.qty) || 0));
      if (!product || !qty) return res.status(400).json({ error: "Invalid cart item" });
      amount += product.price * qty;
    }
    if (!amount) return res.status(400).json({ error: "Cart is empty" });
    const order = await razorpayClient().orders.create({ amount, currency: "INR", receipt: `receipt_${Date.now()}` });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post("/api/verify-payment", (req,res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return res.status(400).json({ verified:false });
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  const a = Buffer.from(expected); const b = Buffer.from(razorpay_signature);
  const verified = a.length === b.length && crypto.timingSafeEqual(a,b);
  res.json({ verified });
});
app.listen(process.env.PORT || 5001, () => console.log("E-commerce API running"));

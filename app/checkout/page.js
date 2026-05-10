"use client";

import { useState, useRef } from "react";
import { useFrictionDetector } from "../../hooks/useFrictionDetector";
import CheckoutAssistant from "../../components/CheckoutAssistant";
import { cart, getCartSummary } from "../../lib/cartData";

export default function Checkout() {
  const [frictionType, setFrictionType] = useState(null);
  const [showAssistant, setShowAssistant] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const triggeredRef = useRef(false);

  const cartContext = getCartSummary(cart);

  useFrictionDetector({
    onFrictionDetected: (event) => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      setFrictionType(event.type);
      setShowAssistant(true);
    },
  });

  function applyCoupon() {
    const code = coupon.trim().toUpperCase();
    if (cart.couponCodes[code] !== undefined) {
      setDiscount(cart.couponCodes[code]);
      setCouponMsg(`✓ ${code} applied — ${cart.couponCodes[code]}% off`);
    } else {
      setCouponMsg("Invalid code. Try SAVE10 or FIRST20");
    }
  }

  // Called when AI returns an action (e.g. apply_coupon)
  function handleAIAction(action) {
    if (action.type === "apply_coupon") {
      const code = action.code.toUpperCase();
      if (cart.couponCodes[code] !== undefined) {
        setDiscount(cart.couponCodes[code]);
        setCoupon(code);
        setCouponMsg(`✓ ${code} applied by assistant — ${cart.couponCodes[code]}% off`);
      }
    }
  }

  const discountAmount = (cart.subtotal * discount) / 100;
  const shipping = cart.subtotal >= cart.shippingThreshold ? 0 : cart.shippingCost;
  const total = cart.subtotal - discountAmount + shipping;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .checkout-root {
          min-height: 100vh;
          background: #f7f6f3;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
        }

        .checkout-nav {
          background: #fff;
          border-bottom: 1px solid #e8e6e1;
          padding: 0 40px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .nav-logo {
          font-family: 'DM Serif Display', serif;
          font-size: 22px;
          color: #1a1a1a;
          letter-spacing: -0.3px;
        }

        .nav-steps {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #999;
        }

        .nav-step-active { color: #1a1a1a; font-weight: 500; }
        .nav-step-dot { width: 4px; height: 4px; border-radius: 50%; background: #ccc; }

        .checkout-body {
          max-width: 1100px;
          margin: 0 auto;
          padding: 48px 40px;
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 40px;
          align-items: start;
        }

        .section-title {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #888;
          margin-bottom: 20px;
        }

        .card {
          background: #fff;
          border: 1px solid #e8e6e1;
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 16px;
        }

        .field-group { margin-bottom: 16px; }

        .field-label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: #888;
          margin-bottom: 6px;
          letter-spacing: 0.04em;
        }

        .field-input {
          width: 100%;
          height: 48px;
          padding: 0 16px;
          border: 1.5px solid #e8e6e1;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          background: #fff;
          transition: border-color 0.15s;
          outline: none;
        }

        .field-input:focus { border-color: #1a1a1a; }
        .field-input::placeholder { color: #bbb; }

        .field-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .coupon-row {
          display: flex;
          gap: 10px;
          margin-top: 4px;
        }

        .coupon-input {
          flex: 1;
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e8e6e1;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          background: #fff;
          outline: none;
          transition: border-color 0.15s;
        }

        .coupon-input:focus { border-color: #1a1a1a; }

        .coupon-btn {
          height: 44px;
          padding: 0 20px;
          background: #1a1a1a;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: opacity 0.15s;
          white-space: nowrap;
        }

        .coupon-btn:hover { opacity: 0.8; }

        .coupon-msg-ok { font-size: 12px; color: #2e7d32; margin-top: 8px; }
        .coupon-msg-err { font-size: 12px; color: #c62828; margin-top: 8px; }

        .summary-sticky { position: sticky; top: 24px; }

        .item-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 0;
          border-bottom: 1px solid #f0ede8;
        }

        .item-row:last-child { border-bottom: none; padding-bottom: 0; }

        .item-emoji {
          width: 56px;
          height: 56px;
          background: #f7f6f3;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          flex-shrink: 0;
        }

        .item-name {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
          margin-bottom: 3px;
        }

        .item-meta { font-size: 12px; color: #999; }

        .item-price {
          margin-left: auto;
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          flex-shrink: 0;
        }

        .price-breakdown { margin-top: 20px; }

        .price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          color: #666;
          margin-bottom: 10px;
        }

        .price-row-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          padding-top: 14px;
          border-top: 1.5px solid #e8e6e1;
          margin-top: 4px;
        }

        .discount-row { color: #2e7d32; }
        .free-shipping { color: #2e7d32; font-weight: 500; }

        .shipping-notice {
          background: #f0faf4;
          border: 1px solid #c8e6c9;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 12px;
          color: #2e7d32;
          margin-top: 16px;
          margin-bottom: 4px;
        }

        .place-order-btn {
          width: 100%;
          height: 52px;
          background: #1a1a1a;
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          margin-top: 20px;
          transition: opacity 0.15s, transform 0.1s;
          letter-spacing: 0.01em;
        }

        .place-order-btn:hover { opacity: 0.85; }
        .place-order-btn:active { transform: scale(0.99); }

        .secure-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 12px;
          color: #aaa;
          margin-top: 14px;
        }

        .secure-dot {
          width: 6px;
          height: 6px;
          background: #4caf50;
          border-radius: 50%;
          display: inline-block;
        }

        @media (max-width: 768px) {
          .checkout-body { grid-template-columns: 1fr; padding: 24px 20px; }
          .summary-sticky { position: static; }
          .checkout-nav { padding: 0 20px; }
        }
      `}</style>

      <div className="checkout-root">
        <nav className="checkout-nav">
          <span className="nav-logo">Sole.</span>
          <div className="nav-steps">
            <span>Cart</span>
            <div className="nav-step-dot" />
            <span className="nav-step-active">Checkout</span>
            <div className="nav-step-dot" />
            <span>Confirmation</span>
          </div>
        </nav>

        <div className="checkout-body">
          {/* LEFT */}
          <div>
            <p className="section-title">Shipping</p>
            <div className="card">
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">First name</label>
                  <input className="field-input" placeholder="Alex" />
                </div>
                <div className="field-group">
                  <label className="field-label">Last name</label>
                  <input className="field-input" placeholder="Johnson" />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Email</label>
                <input className="field-input" placeholder="alex@email.com" type="email" />
              </div>
              <div className="field-group">
                <label className="field-label">Address</label>
                <input className="field-input" placeholder="123 Main Street" />
              </div>
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">City</label>
                  <input className="field-input" placeholder="New York" />
                </div>
                <div className="field-group">
                  <label className="field-label">ZIP code</label>
                  <input className="field-input" placeholder="10001" />
                </div>
              </div>
            </div>

            <p className="section-title" style={{ marginTop: 8 }}>Payment</p>
            <div className="card">
              <div className="field-group">
                <label className="field-label">Card number</label>
                <input className="field-input" placeholder="1234 5678 9012 3456" />
              </div>
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">Expiry</label>
                  <input className="field-input" placeholder="MM / YY" />
                </div>
                <div className="field-group">
                  <label className="field-label">CVV</label>
                  <input className="field-input" placeholder="•••" />
                </div>
              </div>
            </div>

            <p className="section-title" style={{ marginTop: 8 }}>Coupon</p>
            <div className="card">
              <div className="coupon-row">
                <input
                  className="coupon-input"
                  placeholder="Enter code (e.g. SAVE10)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                />
                <button className="coupon-btn" onClick={applyCoupon}>Apply</button>
              </div>
              {couponMsg && (
                <p className={couponMsg.startsWith("✓") ? "coupon-msg-ok" : "coupon-msg-err"}>
                  {couponMsg}
                </p>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="summary-sticky">
            <p className="section-title">Order summary</p>
            <div className="card">
              {cart.items.map((item) => (
                <div key={item.id} className="item-row">
                  <div className="item-emoji">{item.image}</div>
                  <div>
                    <p className="item-name">{item.name}</p>
                    <p className="item-meta">Size {item.size} · {item.color}</p>
                  </div>
                  <p className="item-price">${item.price}</p>
                </div>
              ))}

              <div className="price-breakdown">
                <div className="price-row">
                  <span>Subtotal</span>
                  <span>${cart.subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="price-row discount-row">
                    <span>Discount ({discount}%)</span>
                    <span>−${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="price-row">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "free-shipping" : ""}>
                    {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="price-row-total">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {cart.subtotal < cart.shippingThreshold && (
                <div className="shipping-notice">
                  Add ${(cart.shippingThreshold - cart.subtotal).toFixed(2)} more for free shipping
                </div>
              )}

              <button className="place-order-btn">Place order →</button>

              <div className="secure-note">
                <span className="secure-dot" />
                Secured with 256-bit SSL
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAssistant && (
        <CheckoutAssistant
          frictionType={frictionType}
          cartContext={cartContext}
          onAction={handleAIAction}
          onClose={() => {
            setShowAssistant(false);
            triggeredRef.current = false;
          }}
        />
      )}
    </>
  );
}

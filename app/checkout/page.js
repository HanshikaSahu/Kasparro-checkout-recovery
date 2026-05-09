"use client";

import { useState, useRef } from "react";
import { useFrictionDetector } from "../../hooks/useFrictionDetector";
import CheckoutAssistant from "../../components/CheckoutAssistant";

export default function Checkout() {
  const [frictionType, setFrictionType] = useState(null);
  const [showAssistant, setShowAssistant] = useState(false);
  const triggeredRef = useRef(false);

  useFrictionDetector({
    onFrictionDetected: (event) => {
      console.log("FRICTION TRIGGERED:", event);

      if (triggeredRef.current) return;

      triggeredRef.current = true;

      setFrictionType(event.type);
      setShowAssistant(true);
    }
  });

  return (
    <div style={{ padding: "40px", height: "200vh" }}>
      <h1>Checkout</h1>

      <input placeholder="Full Name" /><br /><br />
      <input placeholder="Address" /><br /><br />
      <input placeholder="Card Number" /><br /><br />

      <button>Place Order</button>

      {showAssistant && (
        <CheckoutAssistant
          frictionType={frictionType}
          onClose={() => {
            setShowAssistant(false);
            triggeredRef.current = false;
          }}
        />
      )}
    </div>
  );
}
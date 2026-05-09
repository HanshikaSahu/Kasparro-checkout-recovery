"use client";

import { useState } from "react";
import { useFrictionDetector } from "../hooks/useFrictionDetector";

export default function Home() {
  const [frictionEvent, setFrictionEvent] = useState(null);

  useFrictionDetector({
    onFrictionDetected: (event) => {
      console.log("Friction detected:", event);
      setFrictionEvent(event);
    },
  });

  return (
    <div style={{ padding: "20px", height: "200vh" }}>
      <h1>Checkout Page</h1>

      {frictionEvent && (
        <div style={{ background: "#facc15",  color: "#000",padding: "10px", borderRadius: "6px" }}>
          Friction: {frictionEvent.type} — {frictionEvent.message}
        </div>
      )}

      <input placeholder="Full Name" /><br /><br />
      <input placeholder="Address" /><br /><br />
      <input placeholder="Card Number" /><br /><br />

      <button>Place Order</button>
    </div>
  );
}
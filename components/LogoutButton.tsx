"use client";

import { useState } from "react";

class SessionTerminationError extends Error {
  constructor() {
    super(
      "POST /api/auth/logout failed — upstream `pole-identity` returned 500 (elf_session_id=skeeter-0042 could not be revoked)"
    );
    this.name = "SessionTerminationError";
  }
}

export default function LogoutButton() {
  const [boom, setBoom] = useState(false);

  // Rendering with `boom` set throws, which the route's error boundary catches.
  if (boom) throw new SessionTerminationError();

  return (
    <button className="ghost-btn" onClick={() => setBoom(true)}>
      Log out
    </button>
  );
}

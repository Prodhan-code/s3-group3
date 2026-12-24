// Offline status banner test · Owner: 2411147
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import OfflineBanner from "../components/OfflineBanner.jsx";

function setOnlineStatus(online) {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: online,
  });

  window.dispatchEvent(new Event(online ? "online" : "offline"));
}

describe("OfflineBanner", () => {
  afterEach(() => {
    setOnlineStatus(true);
  });

  it("does not show while online", () => {
    setOnlineStatus(true);

    render(<OfflineBanner />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows offline status and hides it after reconnecting", () => {
    setOnlineStatus(true);

    render(<OfflineBanner />);

    act(() => {
      setOnlineStatus(false);
    });

    expect(screen.getByRole("status")).toHaveTextContent(/you are offline/i);

    act(() => {
      setOnlineStatus(true);
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

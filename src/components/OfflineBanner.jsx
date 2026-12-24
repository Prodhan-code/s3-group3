import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

function OfflineBanner() {
  const online = useOnlineStatus();

  if (online) return null;

  return (
    <p className="offline-banner" role="status">
      You are offline. Menus and orders are from your last visit. New orders are saved on this device and sent when you reconnect.
    </p>
  );
}

export default OfflineBanner;

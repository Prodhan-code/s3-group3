import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

function OfflineBanner() {
  const online = useOnlineStatus();

  if (online) return null;

  return (
    <p className="offline-banner" role="status">
      You are offline. CampusEats is showing saved data. Changes are saved on
      this device and sent when you reconnect.
    </p>
  );
}

export default OfflineBanner;

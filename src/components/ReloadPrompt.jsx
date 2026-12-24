import { useRegisterSW } from "virtual:pwa-register/react";

function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  function closePrompt() {
    setOfflineReady(false);
    setNeedRefresh(false);
  }

  if (!offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="toast" role="status">
      {needRefresh ? (
        <>
          <span>A new version of CampusEats is available.</span>
          <button type="button" onClick={() => updateServiceWorker(true)}>
            Reload
          </button>
        </>
      ) : (
        <span>CampusEats is ready to work offline.</span>
      )}

      <button type="button" className="link-dark" onClick={closePrompt}>
        Close
      </button>
    </div>
  );
}

export default ReloadPrompt;

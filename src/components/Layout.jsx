import { Suspense } from "react";
import { Outlet } from "react-router";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import { Loading } from "./Status.jsx";
import OfflineBanner from "./OfflineBanner.jsx";
import ReloadPrompt from "./ReloadPrompt.jsx";

function Layout() {
  return (
    <>
      <Header />
      <OfflineBanner />
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
      <Footer />
      <ReloadPrompt />
    </>
  );
}

export default Layout;

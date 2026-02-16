import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";
import MobileNav from "./MobileNav";

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    background: "#fafafa",
  },
  main: {
    flex: 1,
    paddingTop: 64,
    minHeight: "100vh",
  },
  mainMobile: {
    flex: 1,
    paddingTop: 48,
    paddingBottom: 56,
    minHeight: "100vh",
  },
};

export default function Layout() {
  const [width, setWidth] = React.useState(window.innerWidth);

  React.useEffect(() => {
    const handle = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handle);
    return () => window.removeEventListener("resize", handle);
  }, []);

  const isMobile = width < 768;

  return (
    <div style={styles.container}>
      {!isMobile && <Sidebar />}
      {isMobile && <MobileHeader />}
      <main style={isMobile ? styles.mainMobile : styles.main}>
        <Outlet />
      </main>
      {isMobile && <MobileNav />}
    </div>
  );
}

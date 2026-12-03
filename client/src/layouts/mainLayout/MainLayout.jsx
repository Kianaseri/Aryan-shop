import Header from "./../../components/header/Header";
import { Outlet } from "react-router-dom";
import Footer from "./../../components/footer/Footer";
import "./MainLayout.css";

function MainLayout() {
  return (
    <>
      <Header />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

export default MainLayout;

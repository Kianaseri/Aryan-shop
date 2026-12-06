import { Link } from "react-router-dom";
import CategoryTiles from "./../../components/categoryTiles/CategoryTiles";
import NewProducts from "./../../components/newProducts/NewProducts";
import "./Home.css";

function Home() {
  return (
    <>
      <section className="home-hero">
        <h1 className="home-hero__title">پوشاک آرین</h1>
        <p className="home-hero__text">
          جدیدترین مدل‌های مانتو، شلوار و روسری را در فروشگاه ما ببینید.
        </p>
        <Link to="/products" className="home-hero__button">
          مشاهده‌ی محصولات
        </Link>
      </section>

      <CategoryTiles />
      <NewProducts />
    </>
  );
}

export default Home;

import CategoryTiles from "./../../components/categoryTiles/CategoryTiles";
import NewProducts from "./../../components/newProducts/NewProducts";
import BannerSlider from "../../components/bannerSlider/BannerSlider";

function Home() {
  return (
    <>
      <BannerSlider />
      <CategoryTiles />
      <NewProducts />
    </>
  );
}

export default Home;

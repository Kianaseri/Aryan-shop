import "./App.css";
import { Route, Routes } from "react-router-dom";
import Products from "./pages/products/Products";
import ProductDetail from "./pages/productDetail/ProductDetail";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Products />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
      </Routes>
    </>
  );
}

export default App;

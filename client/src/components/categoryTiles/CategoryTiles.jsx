import { Link } from "react-router-dom";
import useCategories from "../../hooks/useCategories";
import "./CategoryTiles.css";

function CategoryTiles() {
  const { categories, loading, error } = useCategories();

  if (loading || error || categories.length === 0) {
    return null;
  }

  return (
    <section className="category-tiles">
      <h2 className="category-tiles__title">دسته‌بندی‌ها</h2>
      <ul className="category-tiles__list">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              to={`/products?category=${encodeURIComponent(category.slug)}`}
              className="category-tiles__link"
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CategoryTiles;

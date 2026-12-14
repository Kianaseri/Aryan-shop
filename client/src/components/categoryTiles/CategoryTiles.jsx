import { Link } from "react-router-dom";
import { API_URL } from "../../config/constants";
import useCategories from "../../hooks/useCategories";
import "./CategoryTiles.css";

function CategoryTiles() {
  const { categories, loading, error } = useCategories();

  if (loading || error || categories.length === 0) {
    return null;
  }

  return (
    <section className="category-tiles">
      <h2 className="category-tiles__title">دسته‌بندی محصولات</h2>
      <ul className="category-tiles__list">
        {categories.map((category) => (
          <li key={category.id} className="category-tiles__item">
            <Link
              to={`/products?category=${encodeURIComponent(category.slug)}`}
              className="category-tiles__link"
            >
              <span className="category-tiles__image-wrap">
                {category.image ? (
                  <img
                    src={`${API_URL}/uploads/${category.image}`}
                    alt=""
                    className="category-tiles__image"
                    loading="lazy"
                  />
                ) : (
                  <span
                    className="category-tiles__placeholder"
                    aria-hidden="true"
                  >
                    {category.name.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className="category-tiles__name">{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CategoryTiles;

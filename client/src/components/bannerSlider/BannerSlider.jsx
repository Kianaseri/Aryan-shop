import { useEffect, useState } from "react";
import { API_URL } from "../../config/constants";
import { apiRequest } from "../../utils/apiRequest";
import "./BannerSlider.css";

function BannerSlider() {
  const [banners, setBanners] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBanners() {
      try {
        const { ok, data } = await apiRequest("banners.php", {
          signal: controller.signal,
        });
        if (ok && Array.isArray(data?.items)) {
          setBanners(data.items.slice(0, 5));
        }
      } catch (error) {
        if (error.name !== "AbortError") console.error(error);
      }
    }

    fetchBanners();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (banners.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [banners.length]);

  function showPrevious() {
    setActiveIndex(
      (current) => (current - 1 + banners.length) % banners.length,
    );
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % banners.length);
  }

  if (banners.length === 0) return null;

  return (
    <section className="banner-slider" aria-label="بنرهای فروشگاه">
      <div className="banner-slider__track">
        {banners.map((banner, index) => (
          <div
            className={`banner-slider__slide ${index === activeIndex ? "is-active" : ""}`}
            key={banner.id}
            aria-hidden={index !== activeIndex}
          >
            <img
              src={`${API_URL}/uploads/${banner.image}`}
              alt={`بنر فروشگاه ${index + 1}`}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            className="banner-slider__arrow banner-slider__arrow--previous"
            onClick={showPrevious}
            aria-label="بنر قبلی"
          >
            &#10094;
          </button>
          <button
            type="button"
            className="banner-slider__arrow banner-slider__arrow--next"
            onClick={showNext}
            aria-label="بنر بعدی"
          >
            &#10095;
          </button>
          <div className="banner-slider__dots" aria-label="انتخاب بنر">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                className={`banner-slider__dot ${index === activeIndex ? "is-active" : ""}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`نمایش بنر ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default BannerSlider;

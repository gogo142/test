import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Mousewheel } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

export default function CategorySlider({ categories, onSelect }) {
  const swiperRef = useRef(null);

  // Each card handles its own tap. Swiper never fires a click at the
  // end of a drag, so swiping cannot open a category by accident.
  function handleCardClick(slug, slideEl) {
    const swiper = swiperRef.current;
    if (!swiper || !slideEl) return;

    if (slideEl.classList.contains('swiper-slide-active')) {
      // The centered card: open its category.
      onSelect(slug);
    } else if (swiper.params.loop) {
      // A side card in loop mode: slide it into the middle.
      swiper.slideToLoop(Number(slideEl.dataset.swiperSlideIndex));
    } else {
      // A side card: slide it into the middle.
      swiper.slideTo(Array.from(swiper.slides).indexOf(slideEl));
    }
  }

  return (
    <Swiper
      modules={[EffectCoverflow, Pagination, Mousewheel]}
      effect="coverflow"
      centeredSlides
      initialSlide={Math.floor(categories.length / 2)}
      grabCursor
      loop={categories.length > 4}
      mousewheel={{ forceToAxis: true }}
      slidesPerView={1.6}
      spaceBetween={16}
      coverflowEffect={{
        rotate: 0,
        stretch: 0,
        depth: 120,
        modifier: 1,
        slideShadows: false,
      }}
      pagination={{ clickable: true }}
      breakpoints={{
        641: { slidesPerView: 2.4 },
        1000: { slidesPerView: 3 },
      }}
      onSwiper={(s) => (swiperRef.current = s)}
      className="category-swiper"
    >
      {categories.map((c, i) => (
        <SwiperSlide key={`${c.slug}-${i}`}>
          <div
            className="cat-card"
            role="button"
            tabIndex={0}
            onClick={(e) =>
              handleCardClick(c.slug, e.currentTarget.closest('.swiper-slide'))
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardClick(c.slug, e.currentTarget.closest('.swiper-slide'));
              }
            }}
          >
            <div className="cat-emoji">
              {c.image ? (
                <img src={c.image} alt={c.name} draggable={false} />
              ) : (
                c.emoji
              )}
            </div>
            <span className="cat-btn">{c.name}</span>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
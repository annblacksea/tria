import useEmblaCarousel from 'embla-carousel-react';
import { Icon } from '../icon/Icon';
import styles from './carousel.module.css';

export const Carousel = ({ images }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const imageSources = (images || [])
    .map((image) => (typeof image === 'string' ? image : image?.link))
    .filter(Boolean);
  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  if (!imageSources.length) {
    return null;
  }

  return (
    <div className={`${styles.embla} flex gap-5 py-7`}>
      <div className={`${styles.embla__viewport}`} ref={emblaRef}>
        <ul className={styles.embla__container}>
          {imageSources.map((src, index) => (
            <li className={styles.embla__slide} key={`${src}-${index}`}>
              <img src={src} alt="Изображение" />
            </li>
          ))}
        </ul>
      </div>
      {imageSources.length > 1 && (
        <>
          <Icon
            iconName={'fa-solid fa-arrow-left'}
            text={'Предыдущий слайд'}
            className="embla__prev -order-1"
            onClick={scrollPrev}
          />
          <Icon
            iconName={'fa-solid fa-arrow-right'}
            text={'Следующий слайд'}
            className="embla__next"
            onClick={scrollNext}
          />
        </>
      )}
    </div>
  );
};

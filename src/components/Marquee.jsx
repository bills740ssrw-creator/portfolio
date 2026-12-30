import { Spark } from './Icons';

export default function Marquee({ items }) {
  const group = (hidden) => (
    <div className="marquee__group" aria-hidden={hidden ? 'true' : undefined}>
      {items.map((item) => (
        <span className="marquee__item" key={item}>
          {item}
          <Spark size={15} />
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" aria-label="What I build">
      <div className="marquee__track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}

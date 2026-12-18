export default function Hero({ children }) {
  return (
    <section className="hero">
      <div className="hero-inner">
        <h1>Growwell</h1>
        <p>Everything you need to grow any plant, from seed to harvest.</p>
        {children}
      </div>
    </section>
  );
}
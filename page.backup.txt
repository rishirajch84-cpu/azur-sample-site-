import Image from "next/image";

const vehicles = [
  {
    name: "AURA ONE",
    category: "ELECTRIC LUXURY SEDAN",
    image: "/media/images/aura-one-design.png",
    number: "01",
  },
  {
    name: "AURA GT",
    category: "ELECTRIC GRAND TOURER",
    image: "/media/images/aura-gt-coupe.png",
    number: "02",
  },
];

export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <a href="#" className="brand">
          <Image
            src="/media/brand/aura-wordmark-white.png"
            alt="AURA"
            width={140}
            height={45}
            priority
          />
        </a>

        <div className="nav-links">
          <a href="#vehicles">Vehicles</a>
          <a href="#design">Design</a>
          <a href="#technology">Technology</a>
        </div>

        <a href="#contact" className="nav-cta">
          DISCOVER AURA <span>↗</span>
        </a>
      </nav>

      <section className="hero">
        <Image
          src="/media/images/aura-one-hero.png"
          alt="AURA futuristic electric luxury sedan"
          fill
          priority
          className="hero-image"
          sizes="100vw"
        />

        <div className="hero-overlay" />

        <div className="hero-content">
          <span className="eyebrow">A NEW ERA OF ELECTRIC MOBILITY</span>

          <h1>
            The future,
            <br />
            in motion.
          </h1>

          <p>
            Beyond the ordinary.
            <br />
            Designed for everything ahead.
          </p>

          <a href="#vehicles" className="primary-button">
            EXPLORE THE COLLECTION <span>↗</span>
          </a>
        </div>

        <div className="hero-bottom">
          <span>PURE ELECTRIC. PURE AURA.</span>
          <span>01 / 04</span>
        </div>
      </section>

      <section className="intro section-padding" id="design">
        <span className="eyebrow">AURA / PHILOSOPHY</span>

        <h2>
          Technology moves us.
          <br />
          <span>Design defines us.</span>
        </h2>

        <p>
          A new perspective on electric mobility.
          Sculpted proportions, intelligent engineering,
          and a design philosophy that looks beyond today.
        </p>

        <div className="intro-image">
          <Image
            src="/media/images/aura-one-studio.png"
            alt="AURA electric sedan in a minimalist studio"
            fill
            sizes="100vw"
          />
        </div>
      </section>

      <section className="vehicles section-padding" id="vehicles">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE AURA COLLECTION</span>
            <h2>Made to move you.</h2>
          </div>

          <a href="#contact" className="text-link">
            DISCOVER OUR WORLD ↗
          </a>
        </div>

        <div className="vehicle-grid">
          {vehicles.map((vehicle) => (
            <article className="vehicle-card" key={vehicle.number}>
              <div className="vehicle-image">
                <Image
                  src={vehicle.image}
                  alt={vehicle.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <span className="vehicle-number">
                  / {vehicle.number}
                </span>
              </div>

              <div className="vehicle-info">
                <div>
                  <h3>{vehicle.name}</h3>
                  <p>{vehicle.category}</p>
                </div>

                <a href="#contact" aria-label={`Discover ${vehicle.name}`}>
                  ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="technology section-padding" id="technology">
        <div className="technology-copy">
          <span className="eyebrow">ENGINEERED FOR TOMORROW</span>

          <h2>
            Intelligent
            <br />
            <span>by design.</span>
          </h2>

          <p>
            An entirely new electric platform.
            A considered balance of performance,
            precision, and efficiency.
          </p>

          <a href="#contact" className="primary-button">
            EXPLORE THE TECHNOLOGY ↗
          </a>
        </div>

        <div className="technology-image">
          <Image
            src="/media/images/aura-ev-chassis.png"
            alt="AURA electric vehicle skateboard chassis"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </section>

      <section className="final-cta" id="contact">
        <span className="eyebrow">THE NEXT CHAPTER STARTS HERE</span>
        <h2>Welcome to AURA.</h2>
        <a href="mailto:hello@aura.example" className="primary-button">
          GET IN TOUCH ↗
        </a>
      </section>

      <footer className="footer">
        <Image
          src="/media/brand/aura-wordmark-white.png"
          alt="AURA"
          width={100}
          height={32}
        />

        <span>© 2026 AURA AUTOMOTIVE</span>
        <a href="#">BACK TO TOP ↑</a>
      </footer>
    </main>
  );
}

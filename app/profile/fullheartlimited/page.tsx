import type { Metadata } from "next";
import "./profile.css";

export const metadata: Metadata = {
 title: "FullHeart Limited LLC | Corporate Profile",
 description: "Company setup, administration and digital development. Discover FullHeart Limited LLC’s corporate profile and capabilities.",
 robots: { index: false, follow: false, googleBot: { index: false, follow: false, noimageindex: true } },
 alternates: { canonical: "https://fullheartenterprises.com/profile/fullheartlimited" },
 openGraph: {
  title: "FullHeart Limited LLC",
  description: "Company Setup & Administration · Digital Development",
  url: "https://fullheartenterprises.com/profile/fullheartlimited",
  type: "website",
  images: [{ url: "https://fullheartenterprises.com/profiles/fullheartlimited/seal.png", alt: "FullHeart Limited LLC corporate seal" }],
 },
};

export default function FullHeartLimitedProfile() {
 return <main className="fhl-profile" id="profile-main">
  <a className="fhl-skip" href="#company-overview">Skip to company overview</a>
  <div className="fhl-profile-sheet">
   <header className="fhl-profile-hero">
    <p className="fhl-eyebrow">Corporate profile</p>
    <img className="fhl-seal" src="/profiles/fullheartlimited/seal.png" alt="Official FullHeart Limited LLC gold seal, featuring the flaming heart" width="1226" height="1254" fetchPriority="high" />
    <h1>FullHeart<br/><span>Limited LLC</span></h1>
    <div className="fhl-gold-rule" aria-hidden="true"/>
    <p className="fhl-profile-positioning">Company Setup &amp; Administration<br/><span>Digital Development</span></p>
   </header>
   <section className="fhl-overview" id="company-overview" aria-labelledby="overview-title">
    <p className="fhl-eyebrow">Our focus</p>
    <h2 id="overview-title">Structure for business.<br/>A foundation for what’s next.</h2>
    <p>FullHeart Limited LLC focuses on company setup, business administration and digital development. We bring organizational structure and practical digital work together to support the way a business is established, organized and operated.</p>
   </section>
   <section className="fhl-services" aria-labelledby="services-title">
    <div className="fhl-section-heading"><p className="fhl-eyebrow">Capabilities &amp; services</p><h2 id="services-title">How we can help.</h2></div>
    <div className="fhl-service-grid">
     <article><span className="fhl-service-number" aria-hidden="true">01</span><h3>Company setup</h3><p>Organizing the foundational documentation, information and working structure a business needs to get started.</p></article>
     <article><span className="fhl-service-number" aria-hidden="true">02</span><h3>Business administration</h3><p>Supporting orderly records, administrative workflows and the day-to-day organization of business activities.</p></article>
     <article><span className="fhl-service-number" aria-hidden="true">03</span><h3>Digital development</h3><p>Shaping digital experiences and tools around the practical needs of a company and the people it serves.</p></article>
    </div>
   </section>
   <section className="fhl-profile-connect" aria-labelledby="connect-title"><p className="fhl-eyebrow">Explore further</p><h2 id="connect-title">Part of a wider public record.</h2><p>Explore the FullHeart Enterprises Public Operating System for published company information and development records.</p><a href="/">Visit FullHeart Enterprises <span aria-hidden="true">↗</span></a></section>
   <footer className="fhl-profile-footer"><span>FullHeart Limited LLC</span><span>Corporate profile</span></footer>
  </div>
 </main>;
}

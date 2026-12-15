import type { Metadata } from "next";
import Link from "next/link";
import "./software-coming-soon.css";

export const metadata: Metadata = {
  title: "Fullheart Limited | Software services coming soon",
  description: "Software services from Fullheart Limited are coming soon.",
};

export default function SoftwareRoute() {
  return <main className="software-coming-soon">
    <div className="software-coming-soon-content">
      <h1 className="sr-only">Fullheart Limited</h1>
      <img className="limited-coming-soon-logo" src="/fullheart-limited-coming-soon.png" alt="Fullheart Limited — flaming heart logo" />
      <div className="software-coming-soon-message">
        <p className="software-coming-soon-eyebrow">Coming soon</p>
        <h2>Software services.</h2>
        <p>We’re preparing our next chapter in software.<br className="software-desktop-break" /> More from Fullheart Limited will be shared here soon.</p>
      </div>
      <Link className="software-coming-soon-return" href="/">Return to Fullheart Enterprises <span aria-hidden="true">↗</span></Link>
    </div>
  </main>;
}

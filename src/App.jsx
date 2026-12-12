import { useState } from "react";
import "./App.css";
import SmartFinder from "./SmartFinder";
import Catalogue from "./Catalogue";
import Compare from "./Compare";
import Enquiry from "./Enquiry";
import Admin from "./Admin";
import Assistant from "./Assistant";

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantExpanded, setAssistantExpanded] = useState(false);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [assistantSessionKey, setAssistantSessionKey] = useState(0);

  function navigate(page) {
    setAssistantOpen(false);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const navItems = [
    ["Home", "home"],
    ["Smart Finder", "finder"],
    ["Catalogue", "catalogue"],
    ["Compare", "compare"],
    ["Enquiry", "enquiry"],
  ];

  return (
    <div className="app">
      <nav className="sf-navbar">
        <button className="sf-brand" onClick={() => navigate("home")}>
          <span className="sf-brand-icon">ϟ</span>
          <span className="sf-brand-text">
            <strong>SIECHEM</strong>
            <small>SMART CABLE FINDER</small>
          </span>
        </button>

        <div className="sf-nav-links">
          {navItems.map(([label, page]) => (
            <button
              key={page}
              className={currentPage === page ? "active" : ""}
              onClick={() => navigate(page)}
            >
              {label}
            </button>
          ))}
        </div>

        <button className="sf-admin" onClick={() => navigate("admin")}>
          Admin ↗
        </button>
      </nav>

      {currentPage === "home" && (
        <main className="sf-home">
          <section className="sf-hero">
            <div className="sf-hero-grid" />

            <div className="sf-hero-content">
              <div className="sf-eyebrow">
                <span className="sf-eyebrow-dot" />
                SMARTER CABLE DISCOVERY
              </div>

              <h1>
                The right cable.
                <br />
                <span>Starts here.</span>
              </h1>

              <p className="sf-hero-subtitle">
                Discover the right cable through intelligent catalogue
                matching, technical specifications and a simpler enquiry
                experience.
              </p>

              <div className="sf-hero-actions">
                <button
                  className="sf-primary-btn"
                  onClick={() => navigate("finder")}
                >
                  Find My Cable <span>→</span>
                </button>

                <button
                  className="sf-secondary-btn"
                  onClick={() => navigate("catalogue")}
                >
                  Explore Catalogue
                </button>
              </div>

              <div className="sf-trust-line">
                <span>Technical catalogue</span>
                <i />
                <span>Specification-based matching</span>
                <i />
                <span>Direct enquiries</span>
              </div>
            </div>

            <div className="sf-visual">
              <div className="sf-visual-glow" />
              <div className="sf-orbit sf-orbit-one" />
              <div className="sf-orbit sf-orbit-two" />

              <div className="sf-cable cable-one">
                <div className="sf-cable-core" />
              </div>
              <div className="sf-cable cable-two">
                <div className="sf-cable-core" />
              </div>
              <div className="sf-cable cable-three">
                <div className="sf-cable-core" />
              </div>

              <div className="sf-visual-label label-top">
                <span className="sf-label-dot" />
                ENGINEERED CONNECTIONS
              </div>

              <div className="sf-visual-label label-bottom">
                <strong>POWERING</strong>
                <span>WHAT MATTERS.</span>
              </div>
            </div>

            <div className="sf-scroll-note">
              <span /> EXPLORE THE PLATFORM
            </div>
          </section>

          <section className="sf-stats">
            <div className="sf-stat-intro">
              <span>BUILT AROUND YOUR REQUIREMENTS</span>
              <p>Everything you need to explore cable solutions.</p>
            </div>
            <div className="sf-stat">
              <strong>115</strong>
              <span>Catalogue entries</span>
            </div>
            <div className="sf-stat">
              <strong>01</strong>
              <span>Unified platform</span>
            </div>
            <div className="sf-stat">
              <strong>24/7</strong>
              <span>Digital access</span>
            </div>
          </section>

          <section className="sf-section sf-features">
            <div className="sf-section-heading">
              <div>
                <span className="sf-section-kicker">EXPLORE THE PLATFORM</span>
                <h2>Everything connected.<br /><em>One smart platform.</em></h2>
              </div>
              <p>
                Move from cable requirements to catalogue discovery and
                enquiries through one streamlined experience.
              </p>
            </div>

            <div className="sf-feature-grid">
              <button className="sf-feature-card" onClick={() => navigate("finder")}>
                <span className="sf-feature-number">01 / DISCOVER</span>
                <span className="sf-feature-icon">⌕</span>
                <h3>Smart Cable Finder</h3>
                <p>
                  Enter technical requirements and identify catalogue
                  products that match your specifications.
                </p>
                <span className="sf-card-link">Find a cable <b>↗</b></span>
              </button>

              <button className="sf-feature-card" onClick={() => navigate("catalogue")}>
                <span className="sf-feature-number">02 / EXPLORE</span>
                <span className="sf-feature-icon">▤</span>
                <h3>Product Catalogue</h3>
                <p>
                  Explore available cable products and review their
                  recorded technical details.
                </p>
                <span className="sf-card-link">Browse products <b>↗</b></span>
              </button>

              <button className="sf-feature-card" onClick={() => navigate("compare")}>
                <span className="sf-feature-number">03 / ANALYSE</span>
                <span className="sf-feature-icon">⇄</span>
                <h3>Compare Products</h3>
                <p>
                  Compare cable specifications side by side to understand
                  their technical differences.
                </p>
                <span className="sf-card-link">Compare cables <b>↗</b></span>
              </button>


            </div>
          </section>

          <section className="sf-process">
            <div className="sf-process-heading">
              <span className="sf-section-kicker">A SIMPLER WAY FORWARD</span>
              <h2>From requirement<br />to <em>right connection.</em></h2>
            </div>

            <div className="sf-steps">
              {[
                ["01", "Share requirements", "Enter the technical details your cable needs."],
                ["02", "Discover matches", "Review products against recorded specifications."],
                ["03", "Compare options", "Understand the differences between matching products."],
                ["04", "Send an enquiry", "Share your selected product with the Siechem team."],
              ].map(([number, title, description]) => (
                <div className="sf-step" key={number}>
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="sf-cta">
            <div>
              <span className="sf-section-kicker">LET'S GET CONNECTED</span>
              <h2>Your cable search<br />starts <em>with one step.</em></h2>
              <p>
                Explore the catalogue or tell us what your application
                requires.
              </p>
            </div>
            <div className="sf-cta-actions">
              <button className="sf-primary-btn" onClick={() => navigate("finder")}>
                Start Finding <span>→</span>
              </button>
              <button className="sf-cta-link" onClick={() => navigate("enquiry")}>
                Contact / Enquiry ↗
              </button>
            </div>
          </section>

          <footer className="sf-footer">
            <div className="sf-footer-brand">
              <span className="sf-brand-icon">ϟ</span>
              <div>
                <strong>SIECHEM</strong>
                <small>SMART CABLE FINDER</small>
              </div>
            </div>
            <p>
              Catalogue screening only. Final cable selection requires
              engineering verification and approval.
            </p>
            <span>© {new Date().getFullYear()} Siechem Smart Cable Finder</span>
          </footer>
        </main>
      )}

      {currentPage === "finder" && <SmartFinder />}
      {currentPage === "catalogue" && <Catalogue />}
      {currentPage === "compare" && <Compare />}
      {currentPage === "enquiry" && <Enquiry />}
      {currentPage === "admin" && <Admin />}
      {currentPage === "assistant" && <Assistant key={assistantSessionKey} />}

      {currentPage !== "assistant" && (
        <>
          {assistantMounted && (
            <section
              className={`sf-floating-assistant-panel ${assistantOpen ? "" : "sf-ai-panel-minimized"} ${assistantExpanded ? "is-expanded" : ""}`}
              role="dialog"
              aria-label="Siechem AI Assistant"
            >
              <div className="sf-ai-panel-topbar">
                <div>
                  <span className="sf-ai-panel-icon">✦</span>
                  <span>
                    <strong>Siechem AI</strong>
                    <small> Cable information assistant</small>
                  </span>
                </div>
                <div className="sf-ai-panel-controls">
                  <button
                    className="sf-ai-control"
                    onClick={() => setAssistantOpen(false)}
                    aria-label="Minimize AI assistant"
                    title="Minimize"
                  >
                    −
                  </button>
                  <button
                    className="sf-ai-control"
                    onClick={() => setAssistantExpanded(value => !value)}
                    aria-label={assistantExpanded ? "Restore chat size" : "Expand chat"}
                    title={assistantExpanded ? "Restore" : "Expand"}
                  >
                    {assistantExpanded ? "⛶" : "□"}
                  </button>
                  <button
                    className="sf-ai-close"
                    onClick={() => {
                      setAssistantOpen(false);
                      setAssistantExpanded(false);
                      setAssistantMounted(false);
                      setAssistantSessionKey(key => key + 1);
                    }}
                    aria-label="Close AI assistant"
                    title="Close"
                  >
                    ×
                  </button>
                </div>
              </div>
              <Assistant />
            </section>
          )}

          <button
            className="sf-ai-launcher"
            onClick={() => {
              if (assistantOpen) {
                setAssistantOpen(false);
              } else {
                setAssistantMounted(true);
                setAssistantOpen(true);
              }
            }}
            aria-expanded={assistantOpen}
            aria-label={assistantOpen ? "Minimize Siechem AI" : "Ask Siechem AI"}
          >
            <span className="sf-ai-launcher-icon">
              {assistantOpen ? "−" : "✦"}
            </span>
            <span>{assistantOpen ? "Minimize assistant" : "Ask Siechem AI"}</span>
          </button>
        </>
      )}
    </div>
  );
}

export default App;

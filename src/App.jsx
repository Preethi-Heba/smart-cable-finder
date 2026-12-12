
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

  function navigate(page) {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">ϟ</span>
          <div>
            <h3>SIECHEM</h3>
            <small>SMART CABLE FINDER</small>
          </div>
        </div>

        <div className="nav-links">
          <a href="#home" onClick={() => navigate("home")}>Home</a>
          <a href="#finder" onClick={() => navigate("finder")}>Smart Finder</a>
          <a href="#catalogue" onClick={() => navigate("catalogue")}>Catalogue</a>
          <a href="#compare" onClick={() => navigate("compare")}>Compare</a>
          <a href="#enquiry" onClick={() => navigate("enquiry")}>Enquiry</a>
          <a href="#assistant" onClick={() => navigate("assistant")}>AI Assistant ✦</a>
        </div>

        <button className="admin-btn" onClick={() => navigate("admin")}>
          ♧ Admin
        </button>
      </nav>

      {currentPage === "home" && (
        <>
          <main className="hero" id="home">
            <section className="hero-content">
              <h1>
                Siechem Smart
                <br />
                <span>Cable Finder</span>
              </h1>

              <h2>
                AI-Based Cable Recommendation & Sales Intelligence Platform
              </h2>

              <p>
                Tell us where the cable will be used and what it has to handle.
                The finder ranks matching products, explains each match, and
                sends your enquiry straight to the Siechem sales team.
              </p>

              <div className="search-area">
                <input
                  type="text"
                  placeholder="e.g. 4 sqmm solar cable, 1.5 kV, 120°C"
                  onFocus={() => navigate("finder")}
                />
                <button onClick={() => navigate("finder")}>
                  Find My Cable →
                </button>
              </div>

              <div className="quick-links">
                <a href="#catalogue" onClick={() => navigate("catalogue")}>
                  Browse catalogue
                </a>
                <span>/</span>
                <a href="#enquiry" onClick={() => navigate("enquiry")}>
                  Send a direct enquiry
                </a>
              </div>
            </section>

            <section className="preview-card">
              <div className="preview-heading">
                <span>REQUIREMENT PARSER</span>
                <span className="live">● LIVE</span>
              </div>

              <div className="example">
                “1.5 kV 4 sqmm solar cable, UV resistant, 120°C”
              </div>

              <div className="spec-grid">
                <div className="spec">
                  <small>VOLTAGE</small>
                  <strong>≥ 1500 V</strong>
                </div>
                <div className="spec">
                  <small>CROSS-SECTION</small>
                  <strong>4 mm²</strong>
                </div>
                <div className="spec">
                  <small>TEMPERATURE</small>
                  <strong>120 °C</strong>
                </div>
                <div className="spec">
                  <small>APPLICATION</small>
                  <strong>Solar PV</strong>
                </div>
              </div>

              <div className="result">
                #1 Demo Solar DC Cable
                <strong>DEMO</strong>
              </div>
            </section>
          </main>

          <footer>
            Technical verification required. This is a demonstration prototype
            using sample data. Final cable selection requires engineering approval.
          </footer>
        </>
      )}

      {currentPage === "finder" && <SmartFinder />}

      {currentPage === "catalogue" && <Catalogue />}

      {currentPage === "compare" && <Compare />}

      {currentPage === "enquiry" && <Enquiry />}

      {currentPage === "admin" && <Admin />}

      {currentPage === "assistant" && <Assistant />}
    </div>
  );
}

export default App;

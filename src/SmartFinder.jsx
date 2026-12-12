
import React, { useState } from "react";
import { products } from "./products";

function SmartFinder() {
  const [description, setDescription] = useState("");
  const [application, setApplication] = useState("Any application");
  const [ratingBasis, setRatingBasis] = useState("");
  const [installation, setInstallation] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState("");

  const normalize = value =>
    String(value ?? "").trim().toLowerCase();

  // Extract voltage in volts
  function parseVoltage(value) {
    const match = String(value ?? "").match(
      /(\d+(?:\.\d+)?)\s*(kv|v)\b/i
    );

    if (!match) return null;

    const number = parseFloat(match[1]);

    return normalize(match[2]) === "kv"
      ? number * 1000
      : number;
  }

  // Extract cross-section in mm²
  function parseSize(value) {
    const match = String(value ?? "").match(
      /(\d+(?:\.\d+)?)\s*(?:sqmm|sq\.?\s*mm|mm²)/i
    );

    return match ? parseFloat(match[1]) : null;
  }

  // Extract current in amperes
  function parseCurrent(value) {
    const match = String(value ?? "").match(
      /(\d+(?:\.\d+)?)\s*a\b/i
    );

    return match ? parseFloat(match[1]) : null;
  }

  // Extract temperature in Celsius
  function parseTemperature(value) {
    const match = String(value ?? "").match(
      /(-?\d+(?:\.\d+)?)\s*°?\s*c\b/i
    );

    return match ? parseFloat(match[1]) : null;
  }

  // Read a product's technical rating
  function getRating(product, numericField, textField, parser) {
    const numericValue = Number(product[numericField]);

    if (
      product[numericField] !== null &&
      product[numericField] !== undefined &&
      product[numericField] !== "" &&
      Number.isFinite(numericValue)
    ) {
      return numericValue;
    }

    return parser(product[textField]);
  }

  // Application aliases
  const applicationKeywords = {
    "Solar PV": ["solar", "pv"],
    "EV Charging": ["ev", "electric vehicle", "charging"],
    "Industrial Automation": ["industrial", "factory", "automation"],
    "Building Wiring": ["building", "house", "wiring"],
    "Marine & Offshore": ["marine", "offshore"],
    "Railway & Metro": ["railway", "metro", "train"],
    "Instrumentation & Control": [
      "instrumentation",
      "sensor",
      "control"
    ],
    "Power Distribution": ["power distribution", "power cable"]
  };

  function getApplicationMatch(product, selectedApplication) {
    if (selectedApplication === "Any application") {
      return true;
    }

    const keywords = applicationKeywords[selectedApplication] || [];

    const productDetails = [
      product.name,
      product.category,
      ...(Array.isArray(product.application)
        ? product.application
        : [product.application])
    ].map(normalize);

    return keywords.some(keyword =>
      productDetails.some(detail => detail.includes(keyword))
    );
  }

  function findCables() {
    const query = normalize(description);

    if (!query && application === "Any application") {
      setResults([]);
      setMessage("Please enter your cable requirements or select an application.");
      setSearched(true);
      return;
    }

    const requestedVoltage = parseVoltage(query);
    const requestedSize = parseSize(query);
    const requestedCurrent = parseCurrent(query);
    const requestedTemperature = parseTemperature(query);

    // Detect an application mentioned in the description
    let detectedApplication = application;

    if (detectedApplication === "Any application") {
      detectedApplication = Object.entries(applicationKeywords)
        .find(([name, keywords]) =>
          keywords.some(keyword => query.includes(keyword))
        )?.[0] || "Any application";
    }

    const hasTechnicalRequirement =
      requestedVoltage !== null ||
      requestedSize !== null ||
      requestedCurrent !== null ||
      requestedTemperature !== null;

    if (requestedCurrent !== null && (!ratingBasis || !installation)) {
      setResults([]);
      setMessage("Choose a current rating basis and installation method to check the requested current.");
      setSearched(true);
      return;
    }

    const currentRatingKey = requestedCurrent !== null
      ? `${ratingBasis}${installation}A`
      : null;

    const matches = products.map(product => {
      let score = 0;
      const reasons = [];

      // 1. Application matching
      const applicationMatch = getApplicationMatch(
        product,
        detectedApplication
      );

      if (!applicationMatch) {
        return { ...product, score: 0, reasons: [] };
      }

      if (detectedApplication !== "Any application") {
        score += 5;
        reasons.push("Application matches your requirement");
      }

      // 2. Voltage validation
      const productVoltage = getRating(
        product,
        "voltageValue",
        "voltage",
        parseVoltage
      );

      if (requestedVoltage !== null) {
        if (
          productVoltage === null ||
          productVoltage < requestedVoltage
        ) {
          return { ...product, score: 0, reasons: [] };
        }

        score += 3;
        reasons.push("Voltage rating meets your requirement");
      }

      // 3. Cross-section validation
      const productSize = getRating(
        product,
        "crossSectionValue",
        "crossSection",
        parseSize
      );

      if (requestedSize !== null) {
        if (
          productSize === null ||
          productSize < requestedSize
        ) {
          return { ...product, score: 0, reasons: [] };
        }

        score += 3;
        reasons.push("Cross-section meets your requirement");
      }

      // 4. Current validation using the selected rating basis and installation
      const productCurrent = currentRatingKey
        ? product.currentRatings?.[currentRatingKey] ?? null
        : null;

      if (requestedCurrent !== null) {
        if (
          productCurrent === null ||
          productCurrent < requestedCurrent
        ) {
          return { ...product, score: 0, reasons: [] };
        }

        score += 3;
        reasons.push("Current rating meets your requirement");
      }

      // 5. Temperature validation
      const productTemperature = getRating(
        product,
        "temperatureValue",
        "temperature",
        parseTemperature
      );

      if (requestedTemperature !== null) {
        if (
          productTemperature === null ||
          productTemperature < requestedTemperature
        ) {
          return { ...product, score: 0, reasons: [] };
        }

        score += 3;
        reasons.push("Temperature rating meets your requirement");
      }

      // 6. Product name / keyword relevance
      const productName = normalize(product.name);
      const productCode = normalize(product.code);

      if (
        query &&
        (productName.includes(query) || productCode.includes(query))
      ) {
        score += 2;
        reasons.push("Product name or code matches");
      }

      // Do not recommend everything when no useful criteria exist
      if (
        detectedApplication === "Any application" &&
        !hasTechnicalRequirement &&
        score === 0
      ) {
        return { ...product, score: 0, reasons: [] };
      }

      return { ...product, score, reasons };
    });

    // Remove unsuitable products and rank the remaining products
   const filtered = matches
  .filter(product => product.score > 0)
  .sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    const sizeA = getRating(a, "crossSectionValue", "crossSection", parseSize);
    const sizeB = getRating(b, "crossSectionValue", "crossSection", parseSize);

    if (sizeA === null) return 1;
    if (sizeB === null) return -1;

    return sizeA - sizeB;
  });
    // Show only the top 3 recommendations
    const topRecommendations = filtered.slice(0, 3);

    setResults(topRecommendations);
    setSearched(true);

    if (topRecommendations.length === 0) {
      setMessage(
        "No suitable products found. Try changing your requirements or consult the engineering team."
      );
    } else {
      setMessage(
        `${topRecommendations.length} suitable recommendation(s) found.`
      );
    }
  }

  const styles = {
    page: {
      background: "#f5f8fc",
      minHeight: "100vh",
      width: "100%",
      boxSizing: "border-box",
      padding: "75px 7% 55px",
      color: "#10203a"
    },

    content: {
      maxWidth: "1280px",
      margin: "0 auto"
    },

    eyebrow: {
      color: "#078bc7",
      fontSize: "13px",
      fontWeight: "700",
      letterSpacing: "3px",
      marginBottom: "12px"
    },

    heading: {
      color: "#10203a",
      fontSize: "clamp(27px, 3vw, 36px)",
      fontWeight: "750",
      lineHeight: "1.2",
      margin: "0 0 12px"
    },

    subtitle: {
      color: "#53647d",
      fontSize: "16px",
      lineHeight: "1.6",
      marginBottom: "28px"
    },

    layout: {
      display: "grid",
      gridTemplateColumns: "minmax(280px, 0.85fr) minmax(0, 1.6fr)",
      gap: "28px",
      alignItems: "start"
    },

    panel: {
      background: "#ffffff",
      padding: "26px",
      borderRadius: "14px",
      border: "1px solid #dce5f0",
      boxShadow: "0 3px 12px rgba(16, 32, 58, 0.05)",
      color: "#10203a",
      minWidth: "0",
      boxSizing: "border-box"
    },

    panelHeading: {
      color: "#10203a",
      fontSize: "21px",
      fontWeight: "700",
      margin: "0 0 18px"
    },

    label: {
      display: "block",
      color: "#26364d",
      fontSize: "14px",
      fontWeight: "600",
      marginBottom: "7px"
    },

    field: {
      display: "block",
      width: "100%",
      padding: "12px",
      marginTop: "0",
      marginBottom: "20px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      fontSize: "15px",
      color: "#10203a",
      background: "#ffffff",
      boxSizing: "border-box",
      outlineColor: "#078bc7"
    },

    button: {
      background: "#078bc7",
      color: "#ffffff",
      padding: "14px 20px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "15px",
      fontWeight: "600",
      width: "100%"
    },

    resultPanel: {
      minHeight: "340px"
    },

    emptyState: {
      minHeight: "290px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      textAlign: "center",
      padding: "20px",
      color: "#53647d"
    },

    product: {
      background: "#ffffff",
      border: "1px solid #dce5f0",
      padding: "20px",
      borderRadius: "10px",
      marginBottom: "15px",
      color: "#26364d"
    },

    warning: {
      marginTop: "28px",
      padding: "16px 18px",
      background: "#fff9e9",
      border: "1px solid #f5d58a",
      borderRadius: "9px",
      color: "#92400e",
      fontSize: "14px",
      lineHeight: "1.6"
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.content}>

        <p style={styles.eyebrow}>SMART CABLE SEARCH</p>

        <h1 style={styles.heading}>
          Find the right cable for your requirement
        </h1>

        <p style={styles.subtitle}>
          Describe your requirement or enter the technical details.
          Our finder will identify matching products from the demo catalogue.
        </p>

        <div style={styles.layout}>

          <div style={styles.panel}>
            <h2 style={styles.panelHeading}>Describe your need</h2>

            <label style={styles.label}>
              Your cable requirements
            </label>

            <textarea
              style={{ ...styles.field, minHeight: "115px", resize: "vertical" }}
              placeholder="e.g. 1.5 kV 4 sqmm solar cable, 20A, 90°C"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <label style={styles.label}>Current rating basis</label>
            <select
              style={styles.field}
              value={ratingBasis}
              onChange={e => setRatingBasis(e.target.value)}
            >
              <option value="">Choose rating basis</option>
              <option value="ebxl">EBXL 125°C</option>
              <option value="chemicalXlpe">Chemically cured XLPE 90°C</option>
            </select>

            <label style={styles.label}>Installation method</label>
            <select
              style={styles.field}
              value={installation}
              onChange={e => setInstallation(e.target.value)}
            >
              <option value="">Choose installation method</option>
              <option value="Ground">Ground</option>
              <option value="Duct">Duct</option>
              <option value="Air">Air</option>
            </select>

            <label style={styles.label}>Application</label>

            <select
              style={styles.field}
              value={application}
              onChange={e => setApplication(e.target.value)}
            >
              <option>Any application</option>
              <option>Solar PV</option>
              <option>EV Charging</option>
              <option>Industrial Automation</option>
              <option>Building Wiring</option>
              <option>Marine & Offshore</option>
              <option>Railway & Metro</option>
              <option>Instrumentation & Control</option>
              <option>Power Distribution</option>
            </select>

            <button style={styles.button} onClick={findCables}>
              Find Recommendations →
            </button>
          </div>

          <div style={{ ...styles.panel, ...styles.resultPanel }}>
            <h2 style={styles.panelHeading}>
              Recommended cables
            </h2>

            {!searched && (
              <div style={styles.emptyState}>
                <div style={{ fontSize: "35px", color: "#078bc7" }}>
                  ✧
                </div>

                <h3 style={{ color: "#10203a", marginBottom: "8px" }}>
                  Your ranked shortlist appears here
                </h3>

                <p style={{ color: "#53647d", lineHeight: "1.6" }}>
                  Describe your requirement and click Find Recommendations
                  to see matching demo products.
                </p>
              </div>
            )}

            {searched && (
              <p style={{ color: "#53647d" }}>
                {message}
              </p>
            )}

            {results.map((product, index) => (
              <div key={product.id} style={styles.product}>

                <p style={{
                  color: "#078bc7",
                  fontWeight: "700",
                  marginTop: "0"
                }}>
                  {index === 0 ? "BEST MATCH" : `ALTERNATIVE ${index}`}
                </p>

                <h3 style={{ color: "#10203a", marginTop: "0" }}>
                  {product.name}
                </h3>

                <p><b>Product code:</b> {product.code}</p>
                <p><b>Category:</b> {product.category}</p>
                <p><b>Voltage:</b> {product.voltage || "Not listed"}</p>
                <p><b>Cross-section:</b> {product.crossSection}</p>
                <p><b>Current ratings (A):</b></p>
                <ul>
                  <li>EBXL 125°C — Ground: {product.currentRatings?.ebxlGroundA ?? "Not listed"}; Duct: {product.currentRatings?.ebxlDuctA ?? "Not listed"}; Air: {product.currentRatings?.ebxlAirA ?? "Not listed"}</li>
                  <li>Chemically cured XLPE 90°C — Ground: {product.currentRatings?.chemicalXlpeGroundA ?? "Not listed"}; Duct: {product.currentRatings?.chemicalXlpeDuctA ?? "Not listed"}; Air: {product.currentRatings?.chemicalXlpeAirA ?? "Not listed"}</li>
                </ul>
                <p><b>Temperature:</b> {product.temperature || "Not listed"}</p>
                <p>{product.description}</p>

                <p><b>Match score:</b> {product.score}</p>

                <p><b>Why recommended:</b></p>

                <ul>
                  {product.reasons.map((reason, i) => (
                    <li key={i}>{reason}</li>
                  ))}
                </ul>

                <small style={{ color: "#b45309", fontWeight: "600" }}>
                  Catalogue data – Engineering verification required
                </small>

              </div>
            ))}

          </div>
        </div>

        <div style={styles.warning}>
          <b>Technical verification required.</b> These rule-based
          recommendations use demo data and are not certified electrical
          selections. Final cable selection requires verification by
          Siechem's engineering team.
        </div>

      </div>
    </div>
  );
}

export default SmartFinder;

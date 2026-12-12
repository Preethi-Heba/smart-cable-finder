import React, { useMemo, useState } from "react";
import { products } from "./products";

function SmartFinder() {
  const [material, setMaterial] = useState("");
  const [size, setSize] = useState("");
  const [insulation, setInsulation] = useState("");
  const [armour, setArmour] = useState("");
  const [conductorType, setConductorType] = useState("");
  const [cores, setCores] = useState("");
  const [voltage, setVoltage] = useState("");
  const [current, setCurrent] = useState("");
  const [distance, setDistance] = useState("");
  const [power, setPower] = useState("");
  const [ratingBasis, setRatingBasis] = useState("");
  const [installation, setInstallation] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState("");

  const normalize = value =>
    String(value ?? "").trim().toLowerCase();

  const uniqueValues = field => [
    ...new Set(
      products
        .map(product => product[field])
        .filter(value =>
          value !== null && value !== undefined && value !== ""
        )
        .map(String)
    )
  ].sort((a, b) => a.localeCompare(b));

  const materials = uniqueValues("conductorMaterial");
  const insulations = uniqueValues("insulation");

  function getSection(product) {
    const numeric = Number(product.crossSectionValue);

    if (
      product.crossSectionValue !== null &&
      product.crossSectionValue !== undefined &&
      product.crossSectionValue !== "" &&
      Number.isFinite(numeric)
    ) {
      return numeric;
    }

    const match = String(product.crossSection ?? "").match(
      /(\d+(?:\.\d+)?)\s*(?:sqmm|sq\.?\s*mm|mm²)/i
    );

    return match ? Number(match[1]) : null;
  }

  function getVoltage(product) {
    const numeric = Number(product.voltageValue);

    if (
      product.voltageValue !== null &&
      product.voltageValue !== undefined &&
      product.voltageValue !== "" &&
      Number.isFinite(numeric)
    ) {
      return numeric;
    }

    const match = String(product.voltage ?? "").match(
      /(\d+(?:\.\d+)?)\s*(kv|v)\b/i
    );

    if (!match) return null;

    const value = Number(match[1]);
    return normalize(match[2]) === "kv" ? value * 1000 : value;
  }

  function getConductorType(product) {
    const value = normalize(product.conductorType);

    if (value === "solid") return "solid";
    if (value === "stranded") return "stranded";

    // Some source records describe different constructions
    // for different cross-sections.
    if (value.includes("solid for") && value.includes("stranded for")) {
      const section = getSection(product);
      if (section === null) return "";

      const solidRange = value.match(
        /solid for\s+([\d.]+)\s*[–-]\s*([\d.]+)/
      );
      const strandedRange = value.match(
        /stranded for\s+([\d.]+)\s*[–-]\s*([\d.]+)/
      );

      if (
        solidRange &&
        section >= Number(solidRange[1]) &&
        section <= Number(solidRange[2])
      ) return "solid";

      if (
        strandedRange &&
        section >= Number(strandedRange[1]) &&
        section <= Number(strandedRange[2])
      ) return "stranded";
    }

    return "";
  }

  function matchesCore(product, requested) {
    if (!requested) return true;

    const count = Number(product.cores);
    if (!Number.isFinite(count)) return false;

    if (requested === "single") return count === 1;
    if (requested === "two") return count === 2;
    if (requested === "three") return count === 3;
    if (requested === "multi") return count > 3;

    return true;
  }

  function findCables() {
    const requestedSize = size === "" ? null : Number(size);
    const requestedVoltage = voltage === "" ? null : Number(voltage);
    const requestedCurrent = current === "" ? null : Number(current);

    const hasMatchingRequirement =
      !!material || requestedSize !== null || !!insulation ||
      !!armour || !!conductorType || !!cores ||
      requestedVoltage !== null || requestedCurrent !== null;

    if (!hasMatchingRequirement) {
      setResults([]);
      setMessage(
        "Select at least one catalogue specification. Distance and power alone cannot identify a cable."
      );
      setSearched(true);
      return;
    }

    if (
      requestedCurrent !== null &&
      (!ratingBasis || !installation)
    ) {
      setResults([]);
      setMessage(
        "Choose an ampacity rating basis and installation condition to check the required current."
      );
      setSearched(true);
      return;
    }

    const currentKey = requestedCurrent !== null
      ? `${ratingBasis}${installation}A`
      : "";

    const confirmed = [];
    const potential = [];

    for (const product of products) {
      const missing = [];
      let excluded = false;

      function check(label, value, requirement, matches) {
        if (!requirement) return;

        if (
          value === null ||
          value === undefined ||
          value === "" ||
          (typeof value === "number" && !Number.isFinite(value))
        ) {
          missing.push(label);
        } else if (!matches(value)) {
          excluded = true;
        }
      }

      check(
        "Conductor material",
        product.conductorMaterial,
        material,
        value => normalize(value) === normalize(material)
      );

      check(
        "Conductor cross-section",
        getSection(product),
        requestedSize !== null,
        value => value >= requestedSize
      );

      check(
        "Insulation type",
        product.insulation,
        insulation,
        value => normalize(value) === normalize(insulation)
      );

      if (armour) {
        const recordedArmour = normalize(product.armour);

        if (!recordedArmour) {
          missing.push("Armour construction");
        } else if (armour === "yes") {
          // Only GI wire descriptions count as steel/GI wire armour.
          // GI strip armour is a different construction.
          const isGiWire =
            recordedArmour.includes("wire") &&
            (
              recordedArmour.includes("gi") ||
              recordedArmour.includes("galvanised") ||
              recordedArmour.includes("galvanized")
            );

          if (!isGiWire) excluded = true;
        } else if (armour === "no") {
          if (!recordedArmour.includes("unarmoured")) {
            excluded = true;
          }
        }
      }

      check(
        "Conductor construction",
        getConductorType(product),
        conductorType,
        value => value === conductorType
      );

      if (cores) {
        const recordedCores = Number(product.cores);

        if (
          product.cores === null ||
          product.cores === undefined ||
          product.cores === "" ||
          !Number.isFinite(recordedCores)
        ) {
          missing.push("Number of cores");
        } else {
          const coreMatch =
            (cores === "single" && recordedCores === 1) ||
            (cores === "two" && recordedCores === 2) ||
            (cores === "three" && recordedCores === 3) ||
            (cores === "multi" && recordedCores > 3);

          if (!coreMatch) excluded = true;
        }
      }

      check(
        "Voltage rating",
        getVoltage(product),
        requestedVoltage !== null,
        value => value >= requestedVoltage
      );

      if (requestedCurrent !== null) {
        const rawCurrent = product.currentRatings?.[currentKey];
        const recordedCurrent =
          rawCurrent === null || rawCurrent === undefined || rawCurrent === ""
            ? null
            : Number(rawCurrent);

        check(
          "Current rating for selected basis and installation",
          recordedCurrent,
          true,
          value => value >= requestedCurrent
        );
      }

      if (excluded) continue;

      const result = {
        ...product,
        matchStatus: missing.length === 0 ? "confirmed" : "potential",
        missingSpecs: missing
      };

      if (missing.length === 0) confirmed.push(result);
      else potential.push(result);
    }

    const sortBySize = (a, b) => {
      const sizeA = getSection(a);
      const sizeB = getSection(b);

      if (sizeA === null) return 1;
      if (sizeB === null) return -1;
      return sizeA - sizeB;
    };

    confirmed.sort(sortBySize);
    potential.sort(sortBySize);

    const combined = [...confirmed, ...potential];
    setResults(combined);
    setSearched(true);

    setMessage(
      `${confirmed.length} confirmed match(es) and ${potential.length} potential match(es).`
    );
  }

  function resetForm() {
    setMaterial("");
    setSize("");
    setInsulation("");
    setArmour("");
    setConductorType("");
    setCores("");
    setVoltage("");
    setCurrent("");
    setDistance("");
    setPower("");
    setRatingBasis("");
    setInstallation("");
    setResults([]);
    setSearched(false);
    setMessage("");
  }

  const styles = {
    page: {
      background: "#f5f8fc",
      minHeight: "100vh",
      padding: "65px 7% 50px",
      color: "#10203a",
      boxSizing: "border-box"
    },
    content: { maxWidth: 1250, margin: "0 auto" },
    eyebrow: {
      color: "#078bc7",
      fontSize: 13,
      fontWeight: 700,
      letterSpacing: 3
    },
    heading: {
      fontSize: "clamp(27px, 3vw, 36px)",
      margin: "10px 0",
      lineHeight: 1.2
    },
    subtitle: {
      color: "#53647d",
      lineHeight: 1.7,
      marginBottom: 28
    },
    panel: {
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 13,
      padding: 24,
      marginBottom: 20,
      boxShadow: "0 3px 12px rgba(16,32,58,.04)"
    },
    sectionTitle: {
      fontSize: 18,
      margin: "0 0 17px",
      color: "#10203a"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
      gap: 17
    },
    fieldGroup: { minWidth: 0 },
    label: {
      display: "block",
      fontSize: 13,
      fontWeight: 650,
      marginBottom: 7,
      color: "#26364d"
    },
    field: {
      width: "100%",
      boxSizing: "border-box",
      padding: 12,
      border: "1px solid #cbd5e1",
      borderRadius: 8,
      fontSize: 14,
      background: "#fff",
      color: "#10203a"
    },
    hint: {
      fontSize: 12,
      color: "#64748b",
      marginTop: 6,
      lineHeight: 1.5
    },
    button: {
      background: "#078bc7",
      color: "#fff",
      border: 0,
      borderRadius: 8,
      padding: "13px 20px",
      fontWeight: 700,
      cursor: "pointer",
      fontSize: 14
    },
    secondary: {
      background: "#eaf0f7",
      color: "#26364d",
      border: 0,
      borderRadius: 8,
      padding: "13px 20px",
      fontWeight: 650,
      cursor: "pointer",
      fontSize: 14
    },
    card: {
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 11,
      padding: 19,
      marginBottom: 14
    },
    muted: { color: "#53647d", lineHeight: 1.6 },
    warning: {
      background: "#fff9e9",
      border: "1px solid #f5d58a",
      borderRadius: 9,
      padding: 16,
      color: "#92400e",
      fontSize: 13,
      lineHeight: 1.6
    }
  };

  const field = (label, value, setter, options, hint) => (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <select
        style={styles.field}
        value={value}
        onChange={e => setter(e.target.value)}
      >
        <option value="">Any / Not specified</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p style={styles.hint}>{hint}</p>}
    </div>
  );

  const numberField = (label, value, setter, placeholder, hint) => (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <input
        style={styles.field}
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={e => setter(e.target.value)}
        placeholder={placeholder}
      />
      {hint && <p style={styles.hint}>{hint}</p>}
    </div>
  );

  return (
    <main style={styles.page}>
      <div style={styles.content}>
        <p style={styles.eyebrow}>SMART CABLE FINDER</p>
        <h1 style={styles.heading}>Find a cable for your requirements</h1>
        <p style={styles.subtitle}>
          Select the conductor, construction and electrical requirements.
          Results are matched against the available 115-product catalogue.
        </p>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>1. Conductor metallurgy</h2>
          {field(
            "Conductor material",
            material,
            setMaterial,
            materials.map(value => ({ value, label: value }))
          )}
          <p style={styles.hint}>
            Options reflect conductor materials recorded in the current catalogue.
          </p>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>2. Conductor size</h2>
          {numberField(
            "Minimum conductor cross-section (mm²)",
            size,
            setSize,
            "e.g. 16",
            "Products with a recorded cross-section equal to or greater than this value are considered."
          )}
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>3. Insulation type</h2>
          {field(
            "Insulation",
            insulation,
            setInsulation,
            insulations.map(value => ({ value, label: value }))
          )}
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>4. Steel wire armour</h2>
          {field(
            "Armour requirement",
            armour,
            setArmour,
            [
              { value: "yes", label: "Armoured" },
              { value: "no", label: "Unarmoured" }
            ]
          )}
          <p style={styles.hint}>
            Armoured products are identified from the recorded armour description.
          </p>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>5. Conductor construction</h2>
          {field(
            "Wire construction",
            conductorType,
            setConductorType,
            [
              { value: "solid", label: "Solid" },
              { value: "stranded", label: "Stranded" }
            ],
            "Records with unspecified construction are not treated as solid or stranded."
          )}
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>6. Number of cores</h2>
          {field(
            "Cable core configuration",
            cores,
            setCores,
            [
              { value: "single", label: "Single core" },
              { value: "two", label: "2 core" },
              { value: "three", label: "3 core" },
              { value: "multi", label: "Multi-core (more than 3)" }
            ]
          )}
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>7. Electrical requirements</h2>
          <div style={styles.grid}>
            {numberField(
              "Voltage requirement (V)",
              voltage,
              setVoltage,
              "e.g. 1100"
            )}
            {numberField(
              "Required current (A)",
              current,
              setCurrent,
              "e.g. 25"
            )}
            {numberField(
              "Cable distance (metres)",
              distance,
              setDistance,
              "e.g. 100"
            )}
            {numberField(
              "Power consumption (kW)",
              power,
              setPower,
              "e.g. 10"
            )}
          </div>

          {current !== "" && (
            <div style={{ ...styles.grid, marginTop: 18 }}>
              <div style={styles.fieldGroup}>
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
              </div>
              <div style={styles.fieldGroup}>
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
              </div>
            </div>
          )}

          <p style={styles.hint}>
            Distance and power are captured for engineering context. They are
            not used to calculate voltage drop, load current or cable suitability.
          </p>
        </section>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 25 }}>
          <button style={styles.button} onClick={findCables}>
            Find matching cables
          </button>
          <button style={styles.secondary} onClick={resetForm}>
            Clear requirements
          </button>
        </div>

        {searched && (
          <section style={styles.panel}>
            <h2 style={styles.sectionTitle}>Matching catalogue products</h2>
            <p style={styles.muted}>{message}</p>

            {results.length > 0 && (
              <>
                {results.some(p => p.matchStatus === "confirmed") && (
                  <h3 style={{ color: "#15803d", marginTop: 22 }}>
                    Confirmed matches
                  </h3>
                )}

                {results.map((product, index) => (
                  <React.Fragment key={product.id ?? product.code}>
                    {product.matchStatus === "potential" &&
                      (index === 0 || results[index - 1].matchStatus !== "potential") && (
                        <h3 style={{ color: "#a16207", marginTop: 22 }}>
                          Potential matches — verification needed
                        </h3>
                      )}

                    <article style={styles.card}>
                      <p style={{
                        color: product.matchStatus === "confirmed" ? "#15803d" : "#a16207",
                        fontWeight: 700,
                        fontSize: 12
                      }}>
                        {product.matchStatus === "confirmed"
                          ? "CONFIRMED CATALOGUE MATCH"
                          : "POTENTIAL MATCH — SOME DETAILS NOT RECORDED"}
                      </p>

                      <h3 style={{ marginTop: 5 }}>{product.name}</h3>
                      <p style={styles.muted}><b>Product code:</b> {product.code}</p>
                      <p style={styles.muted}><b>Conductor:</b> {product.conductorMaterial || "Not listed"}</p>
                      <p style={styles.muted}><b>Cross-section:</b> {product.crossSection || "Not listed"}</p>
                      <p style={styles.muted}><b>Insulation:</b> {product.insulation || "Not listed"}</p>
                      <p style={styles.muted}><b>Armour:</b> {product.armour || "Not listed"}</p>
                      <p style={styles.muted}><b>Conductor construction:</b> {product.conductorType || "Not listed"}</p>
                      <p style={styles.muted}><b>Cores:</b> {product.cores ?? "Not listed"}</p>
                      <p style={styles.muted}><b>Voltage:</b> {product.voltage || "Not listed"}</p>
                      <p style={styles.muted}><b>Temperature:</b> {product.temperature || "Not listed"}</p>

                      <p style={styles.muted}><b>Current ratings:</b></p>
                      <ul style={styles.muted}>
                        <li>EBXL — Ground: {product.currentRatings?.ebxlGroundA ?? "Not listed"} A; Duct: {product.currentRatings?.ebxlDuctA ?? "Not listed"} A; Air: {product.currentRatings?.ebxlAirA ?? "Not listed"} A</li>
                        <li>Chemically cured XLPE — Ground: {product.currentRatings?.chemicalXlpeGroundA ?? "Not listed"} A; Duct: {product.currentRatings?.chemicalXlpeDuctA ?? "Not listed"} A; Air: {product.currentRatings?.chemicalXlpeAirA ?? "Not listed"} A</li>
                      </ul>

                      {product.missingSpecs.length > 0 && (
                        <div style={{
                          background: "#fff9e9",
                          border: "1px solid #f5d58a",
                          borderRadius: 8,
                          padding: 12,
                          marginTop: 12,
                          color: "#92400e"
                        }}>
                          <b>Verify these missing specifications:</b>
                          <ul>
                            {product.missingSpecs.map(item => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <p style={styles.muted}>{product.description}</p>
                      <small style={{ color: "#a16207", fontWeight: 650 }}>
                        Catalogue screening only — engineering verification required.
                      </small>
                    </article>
                  </React.Fragment>
                ))}
              </>
            )}
          </section>
        )}

        <div style={styles.warning}>
          <b>Engineering verification required.</b> These results are catalogue
          matches, not certified cable selections. Final selection must consider
          applicable standards, installation conditions, voltage drop, short-circuit
          withstand, derating and other engineering requirements.
        </div>
      </div>
    </main>
  );
}

export default SmartFinder;

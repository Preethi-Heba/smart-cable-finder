import React, { useMemo, useState } from "react";
import { products } from "./products";

function Catalogue() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [crossSection, setCrossSection] = useState("All");
  const [material, setMaterial] = useState("All");
  const [voltage, setVoltage] = useState("All");
  const [standard, setStandard] = useState("All");

  const normalize = value => String(value ?? "").trim().toLowerCase();

  const uniqueValues = key => [
    "All",
    ...new Set(
      products
        .map(p => p[key])
        .filter(value => value !== null && value !== undefined && value !== "")
        .map(String)
    )
  ];

  const categories = uniqueValues("category");
  const crossSections = uniqueValues("crossSection").sort((a, b) =>
    parseFloat(a) - parseFloat(b)
  );
  const materials = uniqueValues("conductorMaterial");
  const voltages = uniqueValues("voltage");
  const standards = uniqueValues("standard");

  const getProductImage = product => {
    const name = normalize(product.name);
    const productCategory = normalize(product.category);

    if (name.includes("solar")) return "/images/solar-cable.png";
    if (name.includes("ev")) return "/images/ev-cable.png";
    if (name.includes("instrumentation")) return "/images/instrumentation-cable.png";
    if (name.includes("marine")) return "/images/marine-cable.png";
    if (name.includes("railway")) return "/images/railway-cable.png";
    if (name.includes("frls") || name.includes("building")) return "/images/building-wire.png";
    if (name.includes("multicore") || productCategory.includes("control")) return "/images/control-cable.png";

    return "/images/power-cable.png";
  };

  const filteredProducts = useMemo(() => {
    const tokens = normalize(search)
      .replace(/[^a-z0-9.]+/g, " ")
      .split(/\s+/)
        .filter(Boolean)
      .filter(token => !["and", "or", "the", "a", "an", "of", "for", "with"].includes(token));

    return products.filter(product => {
      const searchableFields = [
        product.name, product.code, product.category,
        product.standard, product.conductorMaterial,
        product.conductorType, product.crossSection,
        product.cores, product.armour, product.voltage,
        product.description, ...(product.features || [])
      ];

      const words = new Set(
        searchableFields
          .filter(value => value !== null && value !== undefined)
          .join(" ")
          .toLowerCase()
          .replace(/[^a-z0-9.]+/g, " ")
          .split(/\s+/)
          .filter(Boolean)
      );

      const matchesSearch = tokens.every(token => {
        if (/^\\d+$/.test(token)) {
          return (
            (Number(product.cores) === Number(token)) ||
            words.has(token)
          );
        }
        return words.has(token);
      });

      return (
        matchesSearch &&
        (category === "All" || product.category === category) &&
        (crossSection === "All" || product.crossSection === crossSection) &&
        (material === "All" || product.conductorMaterial === material) &&
        (voltage === "All" || product.voltage === voltage) &&
        (standard === "All" || product.standard === standard)
      );
    });
  }, [search, category, crossSection, material, voltage, standard]);

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setCrossSection("All");
    setMaterial("All");
    setVoltage("All");
    setStandard("All");
  }

  const styles = {
    page: {
      background: "#f5f8fc",
      minHeight: "100vh",
      padding: "45px 7%",
      color: "#10203a"
    },
    heading: {
      fontSize: "clamp(28px, 4vw, 36px)",
      margin: "8px 0"
    },
    muted: {
      color: "#64748b",
      lineHeight: 1.7
    },
    filterPanel: {
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 12,
      padding: 20,
      margin: "25px 0"
    },
    controls: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: 12,
      marginTop: 16
    },
    field: {
      width: "100%",
      padding: 12,
      border: "1px solid #cbd5e1",
      borderRadius: 8,
      fontSize: 14,
      background: "#fff",
      color: "#10203a"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: 20,
      marginTop: 20
    },
    card: {
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 12,
      padding: 18,
      boxShadow: "0 3px 12px rgba(15,35,60,.05)"
    },
    image: {
      width: "100%",
      height: 165,
      objectFit: "contain",
      background: "#fff",
      borderRadius: 8,
      marginBottom: 12
    },
    button: {
      background: "#078bc7",
      color: "#fff",
      border: 0,
      borderRadius: 7,
      padding: "11px 16px",
      fontWeight: 600,
      cursor: "pointer"
    }
  };

  return (
    <main style={styles.page}>
      <p style={{ color: "#078bc7", letterSpacing: 3, fontSize: 12, fontWeight: 700 }}>
        PRODUCT COLLECTION
      </p>

      <h1 style={styles.heading}>Cable Catalogue</h1>
      <p style={styles.muted}>
        Explore and filter available cable products using their catalogue specifications.
      </p>

      <section style={styles.filterPanel}>
        <h2 style={{ fontSize: 19 }}>Search & Advanced Filters</h2>

        <div style={styles.controls}>
          <input
            style={styles.field}
            placeholder="Search product name or code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {[
            ["Category", category, setCategory, categories],
            ["Cross-section", crossSection, setCrossSection, crossSections],
            ["Conductor material", material, setMaterial, materials],
            ["Voltage", voltage, setVoltage, voltages],
            ["Standard", standard, setStandard, standards]
          ].map(([label, value, setter, options]) => (
            <select
              key={label}
              style={styles.field}
              value={value}
              onChange={e => setter(e.target.value)}
              aria-label={label}
            >
              {options.map(option => (
                <option key={option} value={option}>
                  {option === "All" ? `All ${label}s` : option}
                </option>
              ))}
            </select>
          ))}
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginTop: 18
        }}>
          <p style={styles.muted}>
            Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
          </p>
          <button style={styles.button} onClick={resetFilters}>
            Reset all filters
          </button>
        </div>
      </section>

      <div style={styles.grid}>
        {filteredProducts.map(product => (
          <article key={product.id} style={styles.card}>
            <img
              src={getProductImage(product)}
              alt={`${product.name} - illustrative cable image`}
              style={styles.image}
              onError={e => {
                e.currentTarget.style.display = "none";
              }}
            />

            <h3 style={{ fontSize: 17, lineHeight: 1.5, marginBottom: 10 }}>
              {product.name}
            </h3>

            <p style={styles.muted}><strong>Product code:</strong> {product.code}</p>
            <p style={styles.muted}><strong>Category:</strong> {product.category || "Not available"}</p>
            <p style={styles.muted}><strong>Voltage:</strong> {product.voltage || "Not available"}</p>
            <p style={styles.muted}><strong>Cross-section:</strong> {product.crossSection || "Not available"}</p>
            <p style={styles.muted}><strong>Conductor:</strong> {product.conductorMaterial || "Not available"}</p>
            <p style={styles.muted}><strong>Standard:</strong> {product.standard || "Not available"}</p>
            <p style={styles.muted}><strong>Temperature:</strong> {product.temperature || "Not available"}</p>
            <p style={{ ...styles.muted, marginTop: 8 }}>{product.description}</p>

            <p style={{ color: product.approved ? "#15803d" : "#a16207", fontSize: 12, fontWeight: 700, marginTop: 12 }}>
              {product.approved ? "Approved" : "Not marked as approved"}
            </p>

            <p style={{ color: "#64748b", fontSize: 11, marginTop: 8 }}>
              Illustrative image only — not an actual product photograph.
            </p>
          </article>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div style={{
          textAlign: "center",
          background: "#fff",
          borderRadius: 12,
          padding: 35,
          marginTop: 20
        }}>
          <h3>No matching products found</h3>
          <p style={styles.muted}>Try changing your search or filters.</p>
          <button style={{ ...styles.button, marginTop: 15 }} onClick={resetFilters}>
            Clear filters
          </button>
        </div>
      )}

      <p style={{ ...styles.muted, marginTop: 30, fontSize: 12 }}>
        Catalogue values are presented as supplied in the available records.
        Missing specifications are not assumed. Final cable selection requires engineering verification.
      </p>
    </main>
  );
}

export default Catalogue;

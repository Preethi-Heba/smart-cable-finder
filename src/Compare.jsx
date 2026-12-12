import React, { useMemo, useState } from "react";
import { products } from "./products";

function Compare() {
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");

  const realProducts = products.filter(p => p.isDemo !== true);

  const selectedProducts = selectedIds
    .map(id => realProducts.find(p => p.id === id))
    .filter(Boolean);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return realProducts.filter(p =>
      !term ||
      [p.name, p.code, p.category, p.standard, p.conductorMaterial]
        .some(value => String(value ?? "").toLowerCase().includes(term))
    );
  }, [search, realProducts]);

  function handleSelect(id) {
    setSelectedIds(previous => {
      if (previous.includes(id)) {
        return previous.filter(item => item !== id);
      }
      if (previous.length >= 3) {
        alert("You can compare a maximum of 3 cables.");
        return previous;
      }
      return [...previous, id];
    });
  }

  const specifications = [
    { section: "PRODUCT DETAILS" },
    { label: "Product name", key: "name" },
    { label: "Product code", key: "code" },
    { label: "Category", key: "category" },
    { label: "Application", key: "application" },
    { label: "Standard", key: "standard" },
    { section: "ELECTRICAL SPECIFICATIONS" },
    { label: "Voltage", key: "voltage" },
    { label: "Cross-section", key: "crossSection" },
    { label: "Temperature range", key: "temperature" },
    { label: "EBXL - Ground", rating: "ebxlGroundA" },
    { label: "EBXL - Duct", rating: "ebxlDuctA" },
    { label: "EBXL - Air", rating: "ebxlAirA" },
    { label: "Chemical XLPE - Ground", rating: "chemicalXlpeGroundA" },
    { label: "Chemical XLPE - Duct", rating: "chemicalXlpeDuctA" },
    { label: "Chemical XLPE - Air", rating: "chemicalXlpeAirA" },
    { section: "CONSTRUCTION" },
    { label: "Conductor material", key: "conductorMaterial" },
    { label: "Conductor type", key: "conductorType" },
    { label: "Number of cores", key: "cores" },
    { label: "Conductor wires", key: "conductorWires" },
    { label: "Insulation", key: "insulation" },
    { label: "Insulation thickness", key: "insulationThicknessMm", unit: "mm" },
    { label: "Outer sheath", key: "outerSheath" },
    { label: "Sheath thickness", key: "sheathThicknessMm", unit: "mm" },
    { label: "Armour", key: "armour" },
    { section: "PHYSICAL SPECIFICATIONS" },
    { label: "Overall diameter", key: "overallDiameterMm", unit: "mm" },
    { label: "Weight", key: "weightKgKm", unit: "kg/km" },
    { label: "DC resistance", key: "dcResistanceOhmKm", unit: "Ω/km" },
    { label: "Short-circuit rating", key: "shortCircuitRating", unit: "kA" },
    { section: "VERIFICATION" },
    { label: "Approval status", key: "approved" }
  ];

  function displayValue(product, spec) {
    if (spec.rating) {
      const value = product.currentRatings?.[spec.rating];
      return value != null ? `${value} A` : "Not available";
    }

    const value = product[spec.key];

    if (spec.key === "approved") {
      return value === true ? "Approved" : "Not marked as approved";
    }

    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "Not specified";
    }

    if (value === null || value === undefined || value === "") {
      return "Not available";
    }

    if (spec.unit) return `${value} ${spec.unit}`;

    return String(value);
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
    controls: {
      display: "flex",
      gap: 12,
      flexWrap: "wrap",
      margin: "25px 0"
    },
    input: {
      width: "100%",
      maxWidth: 500,
      padding: 13,
      border: "1px solid #cbd5e1",
      borderRadius: 8,
      fontSize: 15
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
      gap: 15,
      marginTop: 18
    },
    card: {
      background: "#fff",
      padding: 18,
      border: "1px solid #dce5f0",
      borderRadius: 12,
      boxShadow: "0 3px 12px rgba(15,35,60,.04)"
    },
    button: {
      background: "#078bc7",
      color: "#fff",
      border: 0,
      padding: "10px 14px",
      borderRadius: 7,
      cursor: "pointer",
      fontWeight: 600
    },
    tableWrapper: {
      overflowX: "auto",
      marginTop: 20,
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 12
    },
    table: {
      width: "100%",
      minWidth: 720,
      borderCollapse: "collapse"
    },
    cell: {
      padding: "13px 15px",
      borderBottom: "1px solid #e5eaf1",
      textAlign: "left",
      verticalAlign: "top",
      fontSize: 13,
      lineHeight: 1.6
    },
    section: {
      padding: "12px 15px",
      background: "#eaf4fb",
      color: "#0879ae",
      fontSize: 12,
      letterSpacing: 1,
      fontWeight: 800,
      textAlign: "left"
    }
  };

  return (
    <main style={styles.page}>
      <p style={{ color: "#078bc7", letterSpacing: 3, fontSize: 12, fontWeight: 700 }}>
        PRODUCT ANALYSIS
      </p>

      <h1 style={styles.heading}>Compare Cables</h1>

      <p style={styles.muted}>
        Compare technical specifications of up to three products from the
        available Siechem catalogue records.
      </p>

      <div style={{
        display: "flex",
        gap: 15,
        flexWrap: "wrap",
        marginTop: 22,
        alignItems: "center"
      }}>
        <strong>{selectedIds.length} / 3 products selected</strong>
        <span style={styles.muted}>{realProducts.length} catalogue products available</span>
        {selectedIds.length > 0 && (
          <button
            style={{ ...styles.button, background: "#64748b" }}
            onClick={() => setSelectedIds([])}
          >
            Clear comparison
          </button>
        )}
      </div>

      <div style={styles.controls}>
        <input
          style={styles.input}
          placeholder="Search by product name, code, standard or conductor..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <h2 style={{ fontSize: 20 }}>Select products</h2>

      <div style={styles.grid}>
        {filteredProducts.map(product => {
          const isSelected = selectedIds.includes(product.id);

          return (
            <article key={product.id} style={{
              ...styles.card,
              border: isSelected ? "2px solid #078bc7" : "1px solid #dce5f0"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
                alignItems: "center"
              }}>
                <span style={{
                  fontSize: 11,
                  color: "#078bc7",
                  fontWeight: 700
                }}>
                  {product.category || "Cable"}
                </span>
                {isSelected && <span style={{ color: "#15803d" }}>✓ Selected</span>}
              </div>

              <h3 style={{ fontSize: 16, margin: "12px 0 8px", lineHeight: 1.5 }}>
                {product.name}
              </h3>

              <p style={styles.muted}>
                Code: <strong>{product.code}</strong>
              </p>
              <p style={styles.muted}>
                Cross-section: {product.crossSection || "Not available"}
              </p>
              <p style={styles.muted}>
                Conductor: {product.conductorMaterial || "Not available"}
              </p>

              <button
                style={{
                  ...styles.button,
                  width: "100%",
                  marginTop: 14,
                  background: isSelected ? "#15803d" : "#078bc7"
                }}
                onClick={() => handleSelect(product.id)}
              >
                {isSelected ? "✓ Remove from comparison" : "＋ Add to Compare"}
              </button>
            </article>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <p style={{ ...styles.muted, marginTop: 20 }}>
          No products found. Try another search.
        </p>
      )}

      {selectedProducts.length > 0 && (
        <section style={{ marginTop: 42 }}>
          <h2 style={{ fontSize: 23 }}>Technical Specification Comparison</h2>
          <p style={styles.muted}>
            Current ratings are displayed separately for each rating basis
            and installation method.
          </p>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={{ ...styles.cell, background: "#f1f5f9", minWidth: 170 }}>
                    Specification
                  </th>
                  {selectedProducts.map(product => (
                    <th key={product.id} style={{
                      ...styles.cell,
                      background: "#f1f5f9",
                      minWidth: 190
                    }}>
                      <div style={{ color: "#078bc7", fontWeight: 800, marginBottom: 6 }}>
                        {product.code}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedIds(previous => previous.filter(id => id !== product.id))}
                        style={{
                          marginTop: 8,
                          padding: "6px 10px",
                          border: "1px solid #dc2626",
                          borderRadius: 6,
                          background: "#fff",
                          color: "#dc2626",
                          cursor: "pointer",
                          fontSize: 11,
                          fontWeight: 700
                        }}
                      >
                        Remove
                      </button>
                      <div
                        title={product.name}
                        style={{
                          fontSize: 12,
                          lineHeight: 1.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden"
                        }}
                      >
                        {product.name}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specifications.map((spec, index) => {
                  if (spec.section) {
                    return (
                      <tr key={`section-${index}`}>
                        <td colSpan={selectedProducts.length + 1} style={styles.section}>
                          {spec.section}
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={spec.key || spec.rating}>
                      <td style={styles.cell}>
                        <strong>{spec.label}</strong>
                      </td>
                      {selectedProducts.map(product => {
                        const different = new Set(
                          selectedProducts.map(item => displayValue(item, spec))
                        ).size > 1;

                        return (
                          <td
                            key={product.id}
                            style={{
                              ...styles.cell,
                              background: different ? "#f0f9ff" : "#ffffff"
                            }}
                          >
                            {displayValue(product, spec)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p style={{
            marginTop: 18,
            color: "#9a4b00",
            fontSize: 13,
            lineHeight: 1.7
          }}>
            Engineering note: Ratings depend on installation conditions and
            rating basis. "Not available" means the supplied catalogue record
            does not contain that value. Approval status is shown exactly as
            recorded. This comparison is not a certified engineering recommendation.
            Verify all specifications with Siechem before purchase or installation.
          </p>
        </section>
      )}
    </main>
  );
}

export default Compare;

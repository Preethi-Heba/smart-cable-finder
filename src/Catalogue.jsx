import React from "react";
import { products } from "./products";

function Catalogue() {
  const styles = {
    page: {
      background: "#f5f8fc",
      minHeight: "100vh",
      padding: "45px 7%",
      color: "#10203a",
      boxSizing: "border-box"
    },
    content: {
      maxWidth: 1280,
      margin: "0 auto"
    },
    eyebrow: {
      color: "#078bc7",
      letterSpacing: 3,
      fontSize: 12,
      fontWeight: 700
    },
    heading: {
      fontSize: "clamp(28px, 4vw, 36px)",
      margin: "8px 0"
    },
    muted: {
      color: "#64748b",
      lineHeight: 1.7
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
      gap: 20,
      marginTop: 25
    },
    card: {
      background: "#fff",
      border: "1px solid #dce5f0",
      borderRadius: 12,
      padding: 18,
      boxShadow: "0 3px 12px rgba(15,35,60,.05)",
      minWidth: 0
    },
    image: {
      width: "100%",
      height: 165,
      objectFit: "contain",
      background: "#fff",
      borderRadius: 8,
      marginBottom: 12
    }
  };

  const getProductImage = product => {
    const name = String(product.name ?? "").toLowerCase();
    const category = String(product.category ?? "").toLowerCase();

    if (name.includes("solar")) return "/images/solar-cable.png";
    if (name.includes("ev")) return "/images/ev-cable.png";
    if (name.includes("instrumentation")) return "/images/instrumentation-cable.png";
    if (name.includes("marine")) return "/images/marine-cable.png";
    if (name.includes("railway")) return "/images/railway-cable.png";
    if (name.includes("frls") || name.includes("building")) return "/images/building-wire.png";
    if (name.includes("multicore") || category.includes("control")) return "/images/control-cable.png";

    return "/images/power-cable.png";
  };

  return (
    <main style={styles.page}>
      <div style={styles.content}>
        <p style={styles.eyebrow}>PRODUCT COLLECTION</p>
        <h1 style={styles.heading}>Cable Catalogue</h1>
        <p style={styles.muted}>
          Complete catalogue of available cable products.
        </p>
        <p style={styles.muted}>
          Showing all <strong>{products.length}</strong> catalogue products.
        </p>

        <div style={styles.grid}>
          {products.map((product, index) => (
            <article key={product.id ?? product.code ?? index} style={styles.card}>
              <img
                src={getProductImage(product)}
                alt="Illustrative cable image"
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
              <p style={styles.muted}><strong>Insulation:</strong> {product.insulation || "Not available"}</p>
              <p style={styles.muted}><strong>Conductor construction:</strong> {product.conductorType || "Not available"}</p>
              <p style={styles.muted}><strong>Cores:</strong> {product.cores ?? "Not available"}</p>
              <p style={styles.muted}><strong>Armour:</strong> {product.armour || "Not available"}</p>
              <p style={styles.muted}><strong>Standard:</strong> {product.standard || "Not available"}</p>
              <p style={styles.muted}><strong>Temperature:</strong> {product.temperature || "Not available"}</p>
              <p style={{ ...styles.muted, marginTop: 8 }}>
                {product.description}
              </p>

              <p style={{
                color: product.approved ? "#15803d" : "#a16207",
                fontSize: 12,
                fontWeight: 700,
                marginTop: 12
              }}>
                {product.approved ? "Approved" : "Not marked as approved"}
              </p>

              <p style={{ color: "#64748b", fontSize: 11, marginTop: 8 }}>
                Illustrative image only — not an actual product photograph.
              </p>
            </article>
          ))}
        </div>

        <p style={{ ...styles.muted, marginTop: 30, fontSize: 12 }}>
          Catalogue specifications are shown as recorded in the available
          source data. Missing specifications are not assumed.
        </p>
      </div>
    </main>
  );
}

export default Catalogue;

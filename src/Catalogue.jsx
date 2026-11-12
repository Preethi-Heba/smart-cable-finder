
import React, { useState } from "react";
import { products } from "./products";

function Catalogue() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Normalize text for reliable filtering
  const normalize = (value) =>
    String(value ?? "").trim().toLowerCase();

  // Connect each product to its local image
  const getProductImage = (product) => {
    const name = normalize(product.name);
    const productCategory = normalize(product.category);

    if (name.includes("solar")) return "/images/solar-cable.png";
    if (name.includes("ev")) return "/images/ev-cable.png";
    if (name.includes("instrumentation")) return "/images/instrumentation-cable.png";
    if (name.includes("marine")) return "/images/marine-cable.png";
    if (name.includes("railway")) return "/images/railway-cable.png";

    if (name.includes("frls") || name.includes("building")) {
      return "/images/building-wire.png";
    }

    if (name.includes("multicore") || productCategory.includes("control")) {
      return "/images/control-cable.png";
    }

    return "/images/power-cable.png";
  };

  // Get unique categories
  const categories = [
    "All",
    ...new Map(
      products
        .filter(product => product.category)
        .map(product => [normalize(product.category), product.category.trim()])
    ).values()
  ];

  // Search and category filtering
  const filteredProducts = products.filter(product => {
    const searchTerm = normalize(search);

    const matchesSearch =
      normalize(product.name).includes(searchTerm) ||
      normalize(product.code).includes(searchTerm);

    const matchesCategory =
      category === "All" ||
      normalize(product.category) === normalize(category);

    return matchesSearch && matchesCategory;
  });

  const styles = {
    page: {
      background: "#f5f8fc",
      minHeight: "100vh",
      padding: "45px 7%",
      color: "#10203a"
    },
    heading: {
      fontSize: "34px",
      marginBottom: "10px"
    },
    controls: {
      display: "flex",
      gap: "15px",
      flexWrap: "wrap",
      margin: "25px 0"
    },
    field: {
      padding: "13px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      fontSize: "15px",
      background: "white",
      color: "#10203a",
      minWidth: "220px"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
      gap: "20px"
    },
    card: {
      background: "white",
      border: "1px solid #dce5f0",
      borderRadius: "12px",
      padding: "18px",
      boxShadow: "0 3px 12px rgba(15, 35, 60, 0.05)"
    },
    image: {
      width: "100%",
      height: "170px",
      objectFit: "contain",
      background: "#ffffff",
      borderRadius: "8px",
      marginBottom: "12px"
    },
    button: {
      background: "#078bc7",
      color: "white",
      border: "none",
      borderRadius: "7px",
      padding: "10px 15px",
      marginTop: "10px"
    }
  };

  return (
    <div style={styles.page}>
      <p style={{ color: "#078bc7", letterSpacing: "3px" }}>
        PRODUCT COLLECTION
      </p>

      <h1 style={styles.heading}>Cable Catalogue</h1>

      <p>
        Explore the available demo cable products and their specifications.
      </p>

      <div style={styles.controls}>
        <input
          style={styles.field}
          placeholder="Search product name or code..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          style={styles.field}
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {categories.map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <p>
        Showing <strong>{filteredProducts.length}</strong> products
      </p>

      <div style={styles.grid}>
        {filteredProducts.map(product => (
          <div key={product.id} style={styles.card}>
            <img
              src={getProductImage(product)}
              alt={`${product.name} - illustrative cable image`}
              style={styles.image}
            />

            <h3>{product.name}</h3>

            <p><strong>Product code:</strong> {product.code}</p>
            <p><strong>Category:</strong> {product.category}</p>
            <p><strong>Voltage:</strong> {product.voltage}</p>
            <p><strong>Cross-section:</strong> {product.crossSection}</p>
            <p><strong>Current:</strong> {product.current}</p>
            <p><strong>Temperature:</strong> {product.temperature}</p>

            <p>{product.description}</p>

            <small style={{ color: "#b45309" }}>
              DEMO DATA – Verification required
            </small>

            <p style={{ color: "#64748b", fontSize: "11px" }}>
              Illustrative image only – not an actual Siechem product photo.
            </p>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p>No products found. Try another search or category.</p>
      )}

      <p style={{ color: "#9a4b00", marginTop: "30px" }}>
        Note: This catalogue uses sample data. Final cable selection
        requires technical verification.
      </p>
    </div>
  );
}

export default Catalogue;

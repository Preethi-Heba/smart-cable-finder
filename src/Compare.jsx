
import React, { useState } from "react";
import { products } from "./products";

function Compare() {
  const [selectedIds, setSelectedIds] = useState([]);

  const selectedProducts = products.filter(product =>
    selectedIds.includes(product.id)
  );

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
    { label: "Product code", key: "code" },
    { label: "Category", key: "category" },
    { label: "Application", key: "application" },
    { label: "Voltage", key: "voltage" },
    { label: "Cross-section", key: "crossSection" },
    { label: "Current", key: "current" },
    { label: "Temperature", key: "temperature" },
    { label: "Standard", key: "standard" },
  ];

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
    cardGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
      gap: "15px",
      marginTop: "25px"
    },
    productCard: {
      background: "white",
      padding: "18px",
      border: "1px solid #dce5f0",
      borderRadius: "10px"
    },
    tableWrapper: {
      overflowX: "auto",
      marginTop: "30px",
      background: "white",
      borderRadius: "10px",
      padding: "15px"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "600px"
    },
    cell: {
      padding: "14px",
      borderBottom: "1px solid #e2e8f0",
      textAlign: "left"
    },
    button: {
      background: "#078bc7",
      color: "white",
      border: "none",
      padding: "10px 14px",
      borderRadius: "7px",
      cursor: "pointer"
    }
  };

  return (
    <div style={styles.page}>
      <p style={{ color: "#078bc7", letterSpacing: "3px" }}>
        PRODUCT ANALYSIS
      </p>

      <h1 style={styles.heading}>Compare Cables</h1>

      <p>
        Select up to three demo products to compare their specifications.
      </p>

      <p>
        <strong>{selectedIds.length} of 3 products selected</strong>
      </p>

      <div style={styles.cardGrid}>
        {products.map(product => {
          const isSelected = selectedIds.includes(product.id);

          return (
            <div key={product.id} style={styles.productCard}>
              <h3>{product.name}</h3>
              <p>{product.code}</p>

              <button
                style={{
                  ...styles.button,
                  background: isSelected ? "#15803d" : "#078bc7"
                }}
                onClick={() => handleSelect(product.id)}
              >
                {isSelected ? "✓ Selected" : "Add to Compare"}
              </button>
            </div>
          );
        })}
      </div>

      {selectedProducts.length > 0 && (
        <>
          <h2 style={{ marginTop: "40px" }}>
            Specification Comparison
          </h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.cell}>Specification</th>
                  {selectedProducts.map(product => (
                    <th style={styles.cell} key={product.id}>
                      {product.name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {specifications.map(spec => (
                  <tr key={spec.key}>
                    <td style={styles.cell}>
                      <strong>{spec.label}</strong>
                    </td>

                    {selectedProducts.map(product => (
                      <td style={styles.cell} key={product.id}>
                        {product[spec.key] || "Not specified"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p style={{ color: "#9a4b00", marginTop: "20px" }}>
            Note: This comparison uses illustrative demo data.
            It does not establish electrical compatibility or suitability.
            Final selection requires engineering verification.
          </p>

          <button
            style={{ ...styles.button, marginTop: "10px" }}
            onClick={() => setSelectedIds([])}
          >
            Clear Comparison
          </button>
        </>
      )}
    </div>
  );
}

export default Compare;

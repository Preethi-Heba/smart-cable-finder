
import React, { useState } from "react";
import { supabase } from "./supabaseClient";

function Enquiry() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    product: "",
    application: "",
    voltage: "",
    crossSection: "",
    quantity: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const { error: submitError } = await supabase
      .from("enquiries")
      .insert([{
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim() || null,
        product: form.product,
        application: form.application.trim(),
        voltage: form.voltage.trim() || null,
        cross_section: form.crossSection.trim() || null,
        quantity: form.quantity.trim(),
        message: form.message.trim() || null
      }]);

    setLoading(false);

    if (submitError) {
      console.error("Enquiry submission failed:", submitError);
      setError("Unable to submit your enquiry. Please try again.");
      return;
    }

    setSubmitted(true);
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      phone: "",
      company: "",
      product: "",
      application: "",
      voltage: "",
      crossSection: "",
      quantity: "",
      message: ""
    });

    setSubmitted(false);
    setError("");
  }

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
    form: {
      background: "white",
      padding: "28px",
      borderRadius: "12px",
      border: "1px solid #dce5f0",
      maxWidth: "850px",
      margin: "30px auto",
      boxShadow: "0 3px 15px rgba(15,35,60,0.05)"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
      gap: "18px"
    },
    fieldGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "7px"
    },
    label: {
      fontWeight: "600",
      fontSize: "14px"
    },
    input: {
      padding: "12px",
      border: "1px solid #cbd5e1",
      borderRadius: "7px",
      fontSize: "14px",
      width: "100%",
      boxSizing: "border-box",
      background: "white",
      color: "#10203a"
    },
    textarea: {
      padding: "12px",
      border: "1px solid #cbd5e1",
      borderRadius: "7px",
      fontSize: "14px",
      minHeight: "110px",
      resize: "vertical",
      width: "100%",
      boxSizing: "border-box",
      background: "white",
      color: "#10203a"
    },
    button: {
      background: "#078bc7",
      color: "white",
      border: "none",
      padding: "13px 22px",
      borderRadius: "7px",
      fontSize: "15px",
      cursor: "pointer",
      marginTop: "20px"
    }
  };

  return (
    <div style={styles.page}>
      <p style={{ color: "#078bc7", letterSpacing: "3px" }}>
        CUSTOMER SUPPORT
      </p>

      <h1 style={styles.heading}>
        Request a Quote or Technical Advice
      </h1>

      <p>
        Share your cable requirements. Our sales team can review
        your enquiry and assist with the next steps.
      </p>

      {submitted ? (
        <div style={styles.form}>
          <h2 style={{ color: "#15803d" }}>
            ✓ Enquiry Submitted Successfully!
          </h2>

          <p>
            Thank you for contacting Siechem. Your enquiry
            has been received successfully.
          </p>

          <button
            style={styles.button}
            onClick={resetForm}
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <form style={styles.form} onSubmit={handleSubmit}>
          <h2>Customer Details</h2>

          <div style={styles.grid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Full Name *</label>
              <input
                style={styles.input}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email Address *</label>
              <input
                style={styles.input}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Phone Number *</label>
              <input
                style={styles.input}
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Company Name</label>
              <input
                style={styles.input}
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Enter company name"
              />
            </div>
          </div>

          <h2 style={{ marginTop: "30px" }}>
            Cable Requirements
          </h2>

          <div style={styles.grid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Cable Product *</label>
              <select
                style={styles.input}
                name="product"
                value={form.product}
                onChange={handleChange}
                required
              >
                <option value="">Select a cable</option>
                <option>Solar DC Cable</option>
                <option>EV Charging Cable</option>
                <option>Multicore Control Cable</option>
                <option>FRLS Building Wire</option>
                <option>Instrumentation Cable</option>
                <option>Industrial Power Cable</option>
                <option>Marine Cable</option>
                <option>Railway Cable</option>
                <option>Other / Not Sure</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Application *</label>
              <select
                style={styles.input}
                name="application"
                value={form.application}
                onChange={handleChange}
                required
              >
                <option value="">Select application</option>
                <option value="Industrial installations">Industrial installations</option>
                <option value="Power generation and distribution">Power generation and distribution</option>
                <option value="Solar power systems">Solar power systems</option>
                <option value="EV charging infrastructure">EV charging infrastructure</option>
                <option value="Buildings and infrastructure">Buildings and infrastructure</option>
                <option value="Railway applications">Railway applications</option>
                <option value="Marine applications">Marine applications</option>
                <option value="Instrumentation and control">Instrumentation and control</option>
                <option value="Other / Not sure">Other / Not sure</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Voltage Requirement</label>
              <input
                style={styles.input}
                name="voltage"
                value={form.voltage}
                onChange={handleChange}
                placeholder="e.g. 1.5 kV"
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Cross-section</label>
              <input
                style={styles.input}
                name="crossSection"
                value={form.crossSection}
                onChange={handleChange}
                placeholder="e.g. 4 sqmm"
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Required Quantity *</label>
              <input
                style={styles.input}
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 500 metres"
                required
              />
            </div>
          </div>

          <div style={{ ...styles.fieldGroup, marginTop: "20px" }}>
            <label style={styles.label}>
              Additional Requirements
            </label>

            <textarea
              style={styles.textarea}
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Describe any special technical requirements..."
            />
          </div>

          {error && (
            <p style={{ color: "#dc2626", marginTop: "15px" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Enquiry →"}
          </button>

          <p style={{ fontSize: "12px", color: "#64748b" }}>
            Your enquiry will be securely submitted to our database
            for review by the authorized team.
          </p>
        </form>
      )}
    </div>
  );
}

export default Enquiry;

import React from "react";
import { Link } from "react-router-dom";
import "./UnderMaintenance.css";

const UnderMaintenance = () => {
  return (
    <div className="maintenance-container">
      <h1 className="maintenance-title">🚧 Under Maintenance 🚧</h1>
      <p className="maintenance-text">
        This section is currently under maintenance. <br />
        Please try again later.
      </p>
      <Link to="/" className="back-home-btn">
        ⬅ Back to Home
      </Link>
    </div>
  );
};

export default UnderMaintenance;

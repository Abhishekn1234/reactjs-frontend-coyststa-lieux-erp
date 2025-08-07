import React, { useState, useEffect } from "react";
import { Card, Button, Modal } from "react-bootstrap";
import { FaSitemap, FaProjectDiagram } from "react-icons/fa";
import axios from "axios";
import { Tree, TreeNode } from "react-organizational-chart";
import './Sidebar.css';

const baseUrl = import.meta.env.VITE_API_URL;

export default function Sidebar() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [organizationData, setOrganizationData] = useState([]);
  const [ceoData, setCeoData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOrgChart, setShowOrgChart] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    axios.get(`${baseUrl}/api/v1/admin/organization-data`).then((res) => {
      setOrganizationData(res.data.organizations || []);
      setCeoData(res.data.ceos || []);
      setLoading(false);
    });
  }, []);

  const sidebarWidth = isMobile ? "min(80vw, 200px)" : "250px";

  return (
    <>
      <Card
  style={{
    width: "100%", // fill parent width
    backgroundColor: "#ffffff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    overflowY: "auto",
    borderRadius: "8px",
  }}
>

        <Card.Body
          style={{
            padding: isMobile ? "12px" : "16px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <Header isMobile={isMobile} />
          <CEO ceoData={ceoData} isMobile={isMobile} />
          <Departments isMobile={isMobile} organizationData={organizationData} />
          <FullOrgChartButton isMobile={isMobile} onClick={() => setShowOrgChart(true)} />
        </Card.Body>
      </Card>

      <OrgChartModal
        show={showOrgChart}
        onHide={() => setShowOrgChart(false)}
        ceoData={ceoData}
        organizationData={organizationData}
      />
    </>
  );
}

const Header = ({ isMobile }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      paddingBottom: "8px",
      borderBottom: "1px solid #e0e0e0",
    }}
  >
    <FaSitemap style={{ fontSize: isMobile ? "1.2rem" : "1.4rem", color: "#1a73e8" }} />
    <Card.Title
      style={{
        fontSize: isMobile ? "1rem" : "1.1rem",
        fontWeight: 600,
        color: "#202124",
        marginBottom: 0,
      }}
    >
      Organization Structure
    </Card.Title>
  </div>
);

const CEO = ({ ceoData, isMobile }) => {
  const ceo = ceoData?.[0];
  if (!ceo) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 10px",
        backgroundColor: "#e8f0fe",
        borderRadius: "6px",
        fontWeight: 500,
        fontSize: isMobile ? "0.85rem" : "0.9rem",
        color: "#1a237e",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      <FaSitemap />
      CEO: {ceo.name}
    </div>
  );
};

const Departments = ({ isMobile, organizationData }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    }}
  >
    {organizationData.map((org) => (
      <Department
        key={org.organization_id}
        name={org.organization_name}
        teams={org.users.map((user) => user.position)}
        isMobile={isMobile}
      />
    ))}
  </div>
);

const Department = ({ name, teams, isMobile }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      style={{
        border: "1px solid #e0e0e0",
        borderRadius: "6px",
        padding: "8px 10px",
        backgroundColor: "#fff",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
        cursor: "pointer",
        transition: "box-shadow 0.2s",
        fontSize: isMobile ? "0.85rem" : "0.9rem",
      }}
      onClick={() => setIsExpanded(!isExpanded)}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: isExpanded ? "6px" : "0" }}>
        {name} {isExpanded ? "−" : "+"}
      </div>

      {isExpanded && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {teams.map((team, idx) => (
            <div
              key={idx}
              style={{
                padding: "4px 6px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
                fontSize: isMobile ? "0.75rem" : "0.8rem",
                color: "#333",
              }}
            >
              {team}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const FullOrgChartButton = ({ isMobile, onClick }) => (
  <Button
    variant="outline-primary"
    style={{
      marginTop: "10px",
      padding: isMobile ? "6px" : "8px",
      fontSize: isMobile ? "0.85rem" : "0.9rem",
      borderColor: "#1a73e8",
      color: "#1a73e8",
      borderRadius: "4px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "background-color 0.2s, color 0.2s",
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.backgroundColor = "#1a73e8";
      e.currentTarget.style.color = "#fff";
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.backgroundColor = "transparent";
      e.currentTarget.style.color = "#1a73e8";
    }}
    onClick={onClick}
  >
    <FaProjectDiagram style={{ marginRight: "6px", fontSize: isMobile ? "0.9rem" : "1rem" }} />
    Full Organization Chart
  </Button>
);

const OrgChartModal = ({ show, onHide, ceoData, organizationData }) => {
  const ceo = ceoData?.[0];

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      dialogClassName="square-modal"
      contentClassName="square-modal-content"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <span style={{ display: "flex", alignItems: "center" }}>
            <FaSitemap style={{ marginRight: "10px", color: "#1a73e8" }} />
            <span>Organization Chart</span>
          </span>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ overflowX: "auto", overflowY: "auto", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          {ceo && (
            <Tree
              lineWidth={"2px"}
              lineColor={"#ccc"}
              lineBorderRadius={"10px"}
              label={
                <div
                  style={{
                    padding: "10px 15px",
                    backgroundColor: "#1a73e8",
                    color: "white",
                    borderRadius: "5px",
                    fontWeight: "bold",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                    textAlign: "center",
                  }}
                >
                  {ceo.name} (CEO)
                </div>
              }
            >
              {organizationData.map((org) => (
                <TreeNode
                  key={org.organization_id}
                  label={
                    <div
                      style={{
                        padding: "8px 12px",
                        backgroundColor:
                          org.organization_name === "Technology"
                            ? "#e8f0fe"
                            : org.organization_name === "Sales & Marketing"
                            ? "#fce8e6"
                            : "#e6f4ea",
                        borderRadius: "5px",
                        fontWeight: "bold",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                      }}
                    >
                      {org.organization_name}
                    </div>
                  }
                >
                  {org.users.map((user, index) => (
                    <TreeNode
                      key={index}
                      label={
                        <div
                          style={{
                            padding: "6px 10px",
                            backgroundColor: "#f8f9fa",
                            borderRadius: "4px",
                            fontSize: "0.9rem",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          }}
                        >
                          {user.position}
                        </div>
                      }
                    />
                  ))}
                </TreeNode>
              ))}
            </Tree>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

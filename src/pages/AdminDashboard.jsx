import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {

  const [stats, setStats] = useState({
    totalContacts: 0,
    totalEnquiries: 0,
    recentContacts: [],
    recentEnquiries: []
  });

  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [feedbackRes, enquiryRes] = await Promise.all([
        api.get("/feedback"),
        api.get("/enquiries")
      ]);

      const feedbackData = feedbackRes.data || [];
      const enquiryData = enquiryRes.data || [];

      setStats({
        totalContacts: feedbackData.length,
        totalEnquiries: enquiryData.length,
        recentContacts: feedbackData.slice(-5).reverse(),
        recentEnquiries: enquiryData.slice(-5).reverse()
      });

    } catch (error) {
      console.error("Dashboard load failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-success"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-success">Admin Dashboard</h2>
        <button className="btn btn-outline-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Total Contacts</h5>
              <h2>{stats.totalContacts}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Total Enquiries</h5>
              <h2>{stats.totalEnquiries}</h2>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT CONTACTS */}
      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="card shadow-sm">
            <div className="card-header">
              <h5 className="mb-0">Recent Contacts</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentContacts.map((c) => (
                    <tr key={c.feedbackId}>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RECENT ENQUIRIES */}
        <div className="col-lg-6 mb-4">
          <div className="card shadow-sm">
            <div className="card-header">
              <h5 className="mb-0">Recent Enquiries</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Product</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentEnquiries.map((e) => (
                    <tr key={e.enquiryId}>
                      <td>{e.name}</td>
                      <td>{e.product?.productName}</td>
                      <td>
                        <span className={`badge ${
                          e.status === "RESPONDED"
                            ? "bg-success"
                            : "bg-warning"
                        }`}>
                          {e.status}
                        </span>
                      </td>
                      <td>
                        {new Date(e.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
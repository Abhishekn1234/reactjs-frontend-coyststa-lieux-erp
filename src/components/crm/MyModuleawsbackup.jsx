import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { Bar, Pie, Doughnut } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import $ from 'jquery';

import TopBar from "./TopBar";
import LeadList from "./LeadList";
import LeadDetailsTabs from "./LeadDetailsTabs";
import AddLeadModal from './AddLeadModal';
import axios from "axios";
import ImportLeadsModal from './ImportLeadsModal';

// Register Chart.js components
Chart.register(...registerables);

// Shadow styles
const shadowStyle = {
  boxShadow: '0 0.5rem 1rem rgba(0, 0, 0, 0.15)'
};

const strongShadowStyle = {
  boxShadow: '0 1rem 3rem rgba(0, 0, 0, 0.175)'
};

const cardShadowStyle = {
  boxShadow: '0 0.15rem 1.75rem 0 rgba(58, 59, 69, 0.5)',
  borderRadius: '0.35rem'
};

const smallShadowStyle = {
  boxShadow: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)'
};

// Modal component for filtered leads with fixed styling
const FilteredLeadsModal = ({ show, onClose, leads, status }) => {
  const filteredLeads = leads.filter(lead => lead.status === status);

  return (
    <div className={`modal fade ${show ? 'show' : ''}`} style={{ display: show ? 'block' : 'none', backgroundColor: 'rgba(0,0,0,0)' }} tabIndex="-1">
      <div className="modal-dialog modal-lg">
        <div className="modal-content" style={cardShadowStyle}>
          <div className="modal-header">
            <h5 className="modal-title">{status ? status.charAt(0).toUpperCase() + status.slice(1) : ''} Leads</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {filteredLeads.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-sm table-bordered">
                  <thead>
                    <tr style={smallShadowStyle}>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Company</th>
                      <th>Lead Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead, index) => (
                      <tr key={index} style={smallShadowStyle}>
                        <td>{lead.name}</td>
                        <td>{lead.email}</td>
                        <td>{lead.phone}</td>
                        <td>{lead.company || '-'}</td>
                        <td>{lead.leadSource || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-2">
                <i className="fas fa-info-circle fa-2x text-gray-300 mb-1"></i>
                <p className="text-gray-500 mb-0">No {status} leads found</p>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} style={smallShadowStyle}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function MyModule() {
  const [selectedLead, setSelectedLead] = useState(null);
  const [allLeads, setAllLeads] = useState([]);
  const [refreshLeads, setRefreshLeads] = useState(0);
  const [activeTab, setActiveTab] = useState('leads');
  const [taskSubTab, setTaskSubTab] = useState('overview');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState(null);

  useEffect(() => {
    $('.js-navbar-vertical-aside-menu-link')
      .off('click')
      .on('click', function (e) {
        e.preventDefault();
        const $li = $(this).closest('li');
        const $submenu = $(this).next('.js-navbar-vertical-aside-submenu');
        $li.toggleClass('active');
        $submenu.slideToggle(200);
      });
  }, []);

  function handleLeadData(lead) {
    setSelectedLead(lead);
  }

  function handleAllLeadsData(leads) {
    setAllLeads(prev => {
      const prevStr = JSON.stringify(prev);
      const newStr = JSON.stringify(leads);
      return prevStr !== newStr ? leads : prev;
    });
  }

  function triggerRefreshLeads() {
    setRefreshLeads(prev => prev + 1);
    setFilterStatus(null);
    setShowLeadModal(false);
  }

  function handleLeadUpdated(updatedLead) {
    setSelectedLead(updatedLead);
  }

  // Calculate lead statistics
  const calculateLeadStats = () => {
    const stats = {
      total: allLeads.length,
      hot: allLeads.filter(lead => lead.status === 'hot').length,
      cold: allLeads.filter(lead => lead.status === 'cold').length,
      client: allLeads.filter(lead => lead.status === 'client').length,
      website: allLeads.filter(lead => lead.leadSource === 'Website').length,
      referral: allLeads.filter(lead => lead.leadSource === 'Referral').length,
      socialMedia: allLeads.filter(lead => lead.leadSource === 'Social Media').length,
      instagram: allLeads.filter(lead => lead.leadSource === 'Social Media' || lead.leadSource === 'Instagram').length,
      facebook: allLeads.filter(lead => lead.leadSource === 'Facebook').length,
      otherSource: allLeads.filter(lead => !lead.leadSource || !['Website', 'Referral', 'Social Media', 'Instagram', 'Facebook'].includes(lead.leadSource)).length,
      employees: {}
    };

    // Calculate employee-wise stats (if assigned_to exists)
    allLeads.forEach(lead => {
      if (lead.assigned_to) {
        if (!stats.employees[lead.assigned_to]) {
          stats.employees[lead.assigned_to] = {
            total: 0,
            client: 0
          };
        }
        stats.employees[lead.assigned_to].total++;
        if (lead.status === 'client') stats.employees[lead.assigned_to].client++;
      }
    });

    // Calculate percentages
    stats.hotPercentage = stats.total > 0 ? (stats.hot / stats.total * 100).toFixed(1) : 0;
    stats.coldPercentage = stats.total > 0 ? (stats.cold / stats.total * 100).toFixed(1) : 0;
    stats.clientPercentage = stats.total > 0 ? (stats.client / stats.total * 100).toFixed(1) : 0;
    stats.websitePercentage = stats.total > 0 ? (stats.website / stats.total * 100).toFixed(1) : 0;
    stats.referralPercentage = stats.total > 0 ? (stats.referral / stats.total * 100).toFixed(1) : 0;
    stats.socialMediaPercentage = stats.total > 0 ? (stats.socialMedia / stats.total * 100).toFixed(1) : 0;
    stats.instagramPercentage = stats.total > 0 ? (stats.instagram / stats.total * 100).toFixed(1) : 0;
    stats.facebookPercentage = stats.total > 0 ? (stats.facebook / stats.total * 100).toFixed(1) : 0;

    return stats;
  };

  const stats = calculateLeadStats();

  // Chart data
  const statusChartData = {
    labels: ['Hot', 'Cold', 'Client'],
    datasets: [{
      data: [
        stats.hot,
        stats.cold,
        stats.client
      ],
      backgroundColor: [
        '#e74a3b',
        '#36b9cc',
        '#1cc88a'
      ],
      hoverBackgroundColor: [
        '#be2617',
        '#2c9faf',
        '#17a673'
      ],
      hoverBorderColor: "rgba(234, 236, 244, 1)",
    }]
  };

  const sourceChartData = {
    labels: ['Website', 'Referral', 'Social Media', 'Other'],
    datasets: [{
      data: [
        stats.website,
        stats.referral,
        stats.socialMedia,
        stats.otherSource
      ],
      backgroundColor: [
        '#36b9cc',
        '#1cc88a',
        '#4e73df',
        '#858796'
      ],
      hoverBackgroundColor: [
        '#2c9faf',
        '#17a673',
        '#2e59d9',
        '#6b6d7d'
      ],
      hoverBorderColor: "rgba(234, 236, 244, 1)",
    }]
  };

  // Prepare employee performance data
  const employeeNames = Object.keys(stats.employees);
  const employeeSuccessData = {
    labels: employeeNames,
    datasets: [{
      label: 'Client',
      backgroundColor: '#1cc88a',
      hoverBackgroundColor: '#17a673',
      borderColor: '#1cc88a',
      data: employeeNames.map(name => stats.employees[name].client)
    }, {
      label: 'Other',
      backgroundColor: '#858796',
      hoverBackgroundColor: '#6b6d7d',
      borderColor: '#858796',
      data: employeeNames.map(name => stats.employees[name].total - stats.employees[name].client)
    }]
  };

  // Filter tasks
  const now = new Date();
  const todayTasks = allLeads.filter(lead => {
    if (!lead.details || lead.details.length === 0) return false;
    const taskDates = lead.details.map(detail => new Date(detail.due_date));
    return taskDates.some(date => date.toDateString() === now.toDateString());
  });

  const futureTasks = allLeads.filter(lead => {
    if (!lead.details || lead.details.length === 0) return false;
    const taskDates = lead.details.map(detail => new Date(detail.due_date));
    return taskDates.some(date => date > now && date.toDateString() !== now.toDateString());
  });

  const completedTasks = allLeads.filter(lead => lead.status === 'client');

  const instagramLeads = allLeads.filter(lead => lead.leadSource === 'Social Media' || lead.leadSource === 'Instagram');
  const facebookLeads = allLeads.filter(lead => lead.leadSource === 'Facebook');

  // Progress bar component with shadow
  const ProgressBar = ({ percentage, color }) => (
    <div className="progress mb-2" style={smallShadowStyle}>
      <div
        className={`progress-bar bg-${color}`}
        role="progressbar"
        style={{ width: `${percentage}%`, ...smallShadowStyle }}
        aria-valuenow={percentage}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        {percentage}%
      </div>
    </div>
  );

  // Stat Card component with shadow
  const StatCard = ({ title, value, percentage, icon, color }) => (
    <div
      className={`card border-left-${color} h-100 py-2`}
      style={{ ...cardShadowStyle, cursor: 'pointer' }}
      onClick={() => {
        setFilterStatus(title.toLowerCase());
        setShowLeadModal(true);
      }}
    >
      <div className="card-body">
        <div className="row no-gutters align-items-center">
          <div className="col mr-2">
            <div className={`text-xs font-weight-bold text-${color} text-uppercase mb-1`}>
              {title}
            </div>
            <div className="h5 mb-0 font-weight-bold text-gray-800">{value} ({percentage}%)</div>
          </div>
          <div className="col-auto">
            <i className={`fas fa-${icon} fa-2x text-gray-300`}></i>
          </div>
        </div>
      </div>
    </div>
  );

  // Close modal
  const handleCloseModal = () => {
    setShowLeadModal(false);
  };

  return (
    <div className="container-fluid px-0">
      <div className="container-fluid">
        {/* Card for Search, Add, and Refresh */}
        <div className="card border-0 rounded-3 mb-3 w-100" style={cardShadowStyle}>
          <div className="card-body pt-3" style={{ width: '100%', maxWidth: 'none' }}>
            <TopBar leads={allLeads} onLeadSelect={handleLeadData} />
            <AddLeadModal onLeadAdded={triggerRefreshLeads} />
            <button 
              className="btn btn-success ml-2"
              onClick={() => setShowImportModal(true)}
              style={smallShadowStyle}
            >
              <i className="fas fa-file-import mr-1"></i> Import Leads
            </button>
            <ImportLeadsModal 
              show={showImportModal} 
              onClose={() => setShowImportModal(false)} 
              onImportSuccess={triggerRefreshLeads}
            />
          </div>
        </div>
        
        {/* Main Tabs Navigation */}
        <ul className="nav nav-tabs mb-3 shadow-sm">
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'tasks' ? 'active shadow' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              <i className="fas fa-tasks mr-1"></i> Analytics Dashboard
            </button>
          </li>
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'leads' ? 'active shadow' : ''}`}
              onClick={() => setActiveTab('leads')}
            >
              <i className="fas fa-users mr-1"></i> Leads Management
            </button>
          </li>
        </ul>

        {activeTab === 'tasks' ? (
          <div className="tasks-tab-content w-100" style={{ ...smallShadowStyle }}>
            {/* Sub-tabs for Tasks */}
            <ul className="nav nav-pills mb-4" style={smallShadowStyle}>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('overview')}
                  style={taskSubTab === 'overview' ? smallShadowStyle : {}}
                >
                  <i className="fas fa-chart-pie mr-1"></i> Overview
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'completed' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('completed')}
                  style={taskSubTab === 'completed' ? smallShadowStyle : {}}
                >
                  <i className="fas fa-check-circle mr-1"></i> Completed Calls
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'today' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('today')}
                  style={taskSubTab === 'today' ? smallShadowStyle : {}}
                >
                  <i className="fas fa-calendar-day mr-1"></i> Today's Calls
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'future' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('future')}
                  style={taskSubTab === 'future' ? smallShadowStyle : {}}
                >
                  <i className="fas fa-calendar-week mr-1"></i> Future Calls
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'instagram' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('instagram')}
                  style={taskSubTab === 'instagram' ? smallShadowStyle : {}}
                >
                  <i className="fab fa-instagram mr-1"></i> Instagram Leads
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${taskSubTab === 'facebook' ? 'active' : ''}`}
                  onClick={() => setTaskSubTab('facebook')}
                  style={taskSubTab === 'facebook' ? smallShadowStyle : {}}
                >
                  <i className="fab fa-facebook mr-1"></i> Facebook Leads
                </button>
              </li>
            </ul>

            {taskSubTab === 'overview' && (
              <div className="row">
                {/* Compact Stat Cards */}
                <div className="col-xl-3 col-md-6 mb-3">
                  <StatCard 
                    title="Total" 
                    value={stats.total} 
                    percentage={100} 
                    icon="users" 
                    color="primary"
                  />
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                  <StatCard 
                    title="Hot" 
                    value={stats.hot} 
                    percentage={stats.hotPercentage} 
                    icon="fire" 
                    color="danger"
                  />
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                  <StatCard 
                    title="Cold" 
                    value={stats.cold} 
                    percentage={stats.coldPercentage} 
                    icon="snowflake" 
                    color="info"
                  />
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                  <StatCard 
                    title="Client" 
                    value={stats.client} 
                    percentage={stats.clientPercentage} 
                    icon="user-check" 
                    color="success"
                  />
                </div>

                {/* Combined Charts Row */}
                <div className="col-lg-6 mb-3">
                  <div className="card h-100" style={cardShadowStyle}>
                    <div className="card-header py-2" style={smallShadowStyle}>
                      <h6 className="m-0 font-weight-bold text-primary">Lead Sources</h6>
                    </div>
                    <div className="card-body p-2">
                      <div style={{ height: '200px' }}>
                        <Pie data={sourceChartData} />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-lg-6 mb-3">
                  <div className="card h-100" style={cardShadowStyle}>
                    <div className="card-header py-2" style={smallShadowStyle}>
                      <h6 className="m-0 font-weight-bold text-primary">Lead Status</h6>
                    </div>
                    <div className="card-body p-2">
                      <div style={{ height: '200px' }}>
                        <Doughnut data={statusChartData} />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Compact Source Distribution */}
                <div className="col-12 mb-3">
                  <div className="card w-100" style={cardShadowStyle}>
                    <div className="card-header py-2" style={smallShadowStyle}>
                      <h6 className="m-0 font-weight-bold text-primary">Source Distribution</h6>
                    </div>
                    <div className="card-body p-2">
                      <div className="row">
                        <div className="col-md-4">
                          <h6 className="small mb-1">
                            Website <span className="float-right">{stats.websitePercentage}%</span>
                          </h6>
                          <ProgressBar percentage={stats.websitePercentage} color="info" />
                        </div>
                        <div className="col-md-4">
                          <h6 className="small mb-1">
                            Referral <span className="float-right">{stats.referralPercentage}%</span>
                          </h6>
                          <ProgressBar percentage={stats.referralPercentage} color="success" />
                        </div>
                        <div className="col-md-4">
                          <h6 className="small mb-1">
                            Social Media <span className="float-right">{stats.socialMediaPercentage}%</span>
                          </h6>
                          <ProgressBar percentage={stats.socialMediaPercentage} color="primary" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Employee Performance */}
                {employeeNames.length > 0 && (
                  <div className="col-lg-6 mb-3">
                    <div className="card h-100" style={cardShadowStyle}>
                      <div className="card-header py-2" style={smallShadowStyle}>
                        <h6 className="m-0 font-weight-bold text-primary">Employee Perf.</h6>
                      </div>
                      <div className="card-body p-2">
                        <div style={{ height: '200px' }}>
                          <Bar
                            data={employeeSuccessData}
                            options={{
                              maintainAspectRatio: false,
                              scales: {
                                x: { stacked: true },
                                y: { stacked: true, beginAtZero: true }
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {taskSubTab === 'completed' && (
              <div className="card mb-3 w-100" style={cardShadowStyle}>
                <div className="card-header py-2" style={smallShadowStyle}>
                  <h6 className="m-0 font-weight-bold text-primary">Completed Calls</h6>
                </div>
                <div className="card-body p-1">
                  {completedTasks.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered mb-0" style={smallShadowStyle}>
                        <thead>
                          <tr style={smallShadowStyle}>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Source</th>
                            <th>Employee</th>
                          </tr>
                        </thead>
                        <tbody>
                          {completedTasks.map((lead, index) => (
                            <tr key={index} style={smallShadowStyle}>
                              <td>{lead.name}</td>
                              <td>{lead.phone}</td>
                              <td>
                                <span className={`badge badge-${lead.status === 'client' ? 'success' : lead.status === 'hot' ? 'danger' : 'info'}`} style={smallShadowStyle}>
                                  {lead.status}
                                </span>
                              </td>
                              <td>{lead.leadSource || '-'}</td>
                              <td>{lead.assigned_to || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2" style={smallShadowStyle}>
                      <i className="fas fa-check-circle fa-2x text-gray-300 mb-1"></i>
                      <p className="text-gray-500 mb-0">No completed calls</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {taskSubTab === 'today' && (
              <div className="card mb-3 w-100" style={cardShadowStyle}>
                <div className="card-header py-2 d-flex justify-content-between align-items-center" style={smallShadowStyle}>
                  <h6 className="m-0 font-weight-bold text-primary">Today's Calls</h6>
                  <span className="badge badge-primary" style={smallShadowStyle}>{todayTasks.length}</span>
                </div>
                <div className="card-body p-1">
                  {todayTasks.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered mb-0" style={smallShadowStyle}>
                        <thead>
                          <tr style={smallShadowStyle}>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {todayTasks.map((lead, index) => (
                            <tr key={index} style={smallShadowStyle}>
                              <td>{lead.name}</td>
                              <td>{lead.phone}</td>
                              <td>
                                <span className={`badge badge-${lead.status === 'client' ? 'success' : lead.status === 'hot' ? 'danger' : 'info'}`} style={smallShadowStyle}>
                                  {lead.status || 'pending'}
                                </span>
                              </td>
                              <td>
                                {lead.details.find(detail => new Date(detail.due_date).toDateString() === now.toDateString())?.due_date 
                                  ? new Date(lead.details.find(detail => new Date(detail.due_date).toDateString() === now.toDateString()).due_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
                                  : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2" style={smallShadowStyle}>
                      <i className="fas fa-calendar-day fa-2x text-gray-300 mb-1"></i>
                      <p className="text-gray-500 mb-0">No calls today</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {taskSubTab === 'future' && (
              <div className="card mb-3 w-100" style={cardShadowStyle}>
                <div className="card-header py-2 d-flex justify-content-between align-items-center" style={smallShadowStyle}>
                  <h6 className="m-0 font-weight-bold text-primary">Future Calls</h6>
                  <span className="badge badge-primary" style={smallShadowStyle}>{futureTasks.length}</span>
                </div>
                <div className="card-body p-1">
                  {futureTasks.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered mb-0" style={smallShadowStyle}>
                        <thead>
                          <tr style={smallShadowStyle}>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {futureTasks.map((lead, index) => (
                            <tr key={index} style={smallShadowStyle}>
                              <td>{lead.name}</td>
                              <td>{lead.phone}</td>
                              <td>
                                {lead.details.find(detail => new Date(detail.due_date) > now)?.due_date 
                                  ? new Date(lead.details.find(detail => new Date(detail.due_date) > now).due_date).toLocaleDateString() 
                                  : '-'}
                              </td>
                              <td>
                                <span className={`badge badge-${lead.status === 'client' ? 'success' : lead.status === 'hot' ? 'danger' : 'info'}`} style={smallShadowStyle}>
                                  {lead.status || 'pending'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2" style={smallShadowStyle}>
                      <i className="fas fa-calendar-week fa-2x text-gray-300 mb-1"></i>
                      <p className="text-gray-500 mb-0">No future calls</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {taskSubTab === 'instagram' && (
              <div className="card mb-3 w-100" style={cardShadowStyle}>
                <div className="card-header py-2 d-flex justify-content-between align-items-center" style={smallShadowStyle}>
                  <h6 className="m-0 font-weight-bold text-primary">Instagram Leads</h6>
                  <span className="badge badge-primary" style={smallShadowStyle}>{instagramLeads.length}</span>
                </div>
                <div className="card-body p-1">
                  {instagramLeads.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered mb-0" style={smallShadowStyle}>
                        <thead>
                          <tr style={smallShadowStyle}>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {instagramLeads.map((lead, index) => (
                            <tr key={index} style={smallShadowStyle}>
                              <td>{lead.name}</td>
                              <td>{lead.phone}</td>
                              <td>
                                <span className={`badge badge-${lead.status === 'client' ? 'success' : lead.status === 'hot' ? 'danger' : 'info'}`} style={smallShadowStyle}>
                                  {lead.status || 'pending'}
                                </span>
                              </td>
                              <td>
                                {lead.details && lead.details.length > 0 
                                  ? new Date(lead.details[0].due_date).toLocaleDateString() 
                                  : lead.created_at 
                                    ? new Date(lead.created_at).toLocaleDateString() 
                                    : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2" style={smallShadowStyle}>
                      <i className="fab fa-instagram fa-2x text-gray-300 mb-1"></i>
                      <p className="text-gray-500 mb-0">No Instagram leads</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {taskSubTab === 'facebook' && (
              <div className="card mb-3 w-100" style={cardShadowStyle}>
                <div className="card-header py-2 d-flex justify-content-between align-items-center" style={smallShadowStyle}>
                  <h6 className="m-0 font-weight-bold text-primary">Facebook Leads</h6>
                  <span className="badge badge-primary" style={smallShadowStyle}>{facebookLeads.length}</span>
                </div>
                <div className="card-body p-1">
                  {facebookLeads.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered mb-0" style={smallShadowStyle}>
                        <thead>
                          <tr style={smallShadowStyle}>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {facebookLeads.map((lead, index) => (
                            <tr key={index} style={smallShadowStyle}>
                              <td>{lead.name}</td>
                              <td>{lead.phone}</td>
                              <td>
                                <span className={`badge badge-${lead.status === 'client' ? 'success' : lead.status === 'hot' ? 'danger' : 'info'}`} style={smallShadowStyle}>
                                  {lead.status || 'pending'}
                                </span>
                              </td>
                              <td>
                                {lead.details && lead.details.length > 0 
                                  ? new Date(lead.details[0].due_date).toLocaleDateString() 
                                  : lead.created_at 
                                    ? new Date(lead.created_at).toLocaleDateString() 
                                    : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-2" style={smallShadowStyle}>
                      <i className="fab fa-facebook fa-2x text-gray-300 mb-1"></i>
                      <p className="text-gray-500 mb-0">No Facebook leads</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="leads-tab-content w-100">
            {/* Lead Status Stat Cards */}
            <div className="row mb-3 g-2 align-items-center">
              <div className="col-xl col-md-4 col-sm-6 mb-3">
                <StatCard 
                  title="Hot" 
                  value={stats.hot} 
                  percentage={stats.hotPercentage} 
                  icon="fire" 
                  color="danger"
                />
              </div>
              <div className="col-xl col-md-4 col-sm-6 mb-3">
                <StatCard 
                  title="Cold" 
                  value={stats.cold} 
                  percentage={stats.coldPercentage} 
                  icon="snowflake" 
                  color="info"
                />
              </div>
              <div className="col-xl col-md-4 col-sm-6 mb-3">
                <StatCard 
                  title="Client" 
                  value={stats.client} 
                  percentage={stats.clientPercentage} 
                  icon="user-check" 
                  color="success"
                />
              </div>
              <div className="col-xl col-md-4 col-sm-6 mb-3">
                <div className="card border-left-success h-100 py-2" style={cardShadowStyle}>
                  <div className="card-body">
                    <div className="row no-gutters align-items-center">
                      <div className="col mr-2">
                        <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                          Converted Percentage
                        </div>
                        <div className="h5 mb-0 font-weight-bold text-gray-800">{stats.clientPercentage}%</div>
                      </div>
                      <div className="col-auto">
                        <i className="fas fa-percentage fa-2x text-gray-300"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lead List and Details */}
            <div className="row g-3">
              <div className="col-lg-4 col-12">
                <div className="card border-0 rounded-3 h-100 w-100" style={{ ...cardShadowStyle, width: '100%', maxWidth: 'none' }}>
                  <div className="card-body p-0" style={{ width: '100%', maxWidth: 'none' }}>
                    <div style={{ width: '100%', maxWidth: 'none', margin: 0, padding: 0, height: '100%' }}>
                      <LeadList
                        onLeadSelect={handleLeadData}
                        onAllLeads={handleAllLeadsData}
                        refresh={refreshLeads}
                        onRefresh={triggerRefreshLeads}
                        style={{ width: '100%', maxWidth: 'none', margin: 0, padding: 0 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-8 col-12">
                <div className="card border-0 rounded-3 h-100 w-100" style={cardShadowStyle}>
                  <div className="card-body p-0">
                    <LeadDetailsTabs
                      lead={selectedLead}
                      refresh={triggerRefreshLeads}
                      onLeadUpdated={handleLeadUpdated}
                      style={{ width: '100%', maxWidth: 'none', margin: 0 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Filtered Leads Modal */}
            <FilteredLeadsModal 
              show={showLeadModal}
              onClose={handleCloseModal}
              leads={allLeads}
              status={filterStatus}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default MyModule;
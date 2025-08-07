import { useState } from 'react';

const BusinessSettingsPage = () => {
  // Color constants (same as profile page)
  const colors = {
    primary: 'rgb(60, 89, 137)',
    primaryLight: 'rgba(60, 89, 137, 0.1)',
    primaryDark: 'rgb(40, 65, 105)',
    text: '#333',
    lightGray: '#f5f5f5',
    mediumGray: '#e0e0e0',
    darkGray: '#777',
    white: '#fff',
  };

  // State for active tab
  const [activeTab, setActiveTab] = useState('unit');
  
  // Sample data for units
  const [units, setUnits] = useState([
    { id: 1, name: "Ft", status: "Active" },
    { id: 2, name: "Hrs", status: "Active" },
    { id: 3, name: "KG", status: "Active" },
    { id: 4, name: "KM", status: "Active" },
    { id: 5, name: "Litre", status: "Active" },
    { id: 6, name: "Nos", status: "Active" },
    { id: 7, name: "pcs", status: "Active" },
    { id: 8, name: "set", status: "Active" },
    { id: 9, name: "Sqft", status: "Active" },
  ]);
  
  // Sample data for expenses
  const [expenses, setExpenses] = useState([
    { id: 1, name: "Bank Fees & Charges" },
    { id: 2, name: "Water Bill" },
    { id: 3, name: "Vehicle Expense" },
    { id: 4, name: "Courier Charges" },
    { id: 5, name: "Office Expense" },
    { id: 6, name: "Printing & Stationery" },
    { id: 7, name: "Repairs & Maintenance - Vehicles" },
    { id: 8, name: "Repairs & Maintenance" },
    { id: 9, name: "Miscellaneous Expense" },
    { id: 10, name: "Accessories Purchase" },
  ]);
  
  // Sample data for incomes
  const [incomes, setIncomes] = useState([
    { id: 1, name: "Full Payment" },
    { id: 2, name: "Installment" },
    { id: 3, name: "Advance" },
  ]);
  
  // Sample data for payment types
  const [paymentTypes, setPaymentTypes] = useState([
    { id: 1, name: "HDFC", openingBalance: 0 },
    { id: 2, name: "Petty Cash - Stores Dept", openingBalance: 0 },
    { id: 3, name: "Yes Bank Transfer", openingBalance: 0 },
    { id: 4, name: "ICICI Bank 2 Transfer", openingBalance: 0 },
    { id: 5, name: "ICICI Bank 1 Transfer", openingBalance: 0 },
    { id: 6, name: "Cash", openingBalance: 0 },
  ]);
  
  // State for editing
  const [editingItem, setEditingItem] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  
  // State for new items
  const [newUnit, setNewUnit] = useState({ name: '', status: 'Active' });
  const [newExpense, setNewExpense] = useState({ name: '' });
  const [newIncome, setNewIncome] = useState({ name: '' });
  const [newPaymentType, setNewPaymentType] = useState({ name: '', openingBalance: 0 });

  // Filter items based on search term
  const filteredItems = () => {
    let items = [];
    
    switch (activeTab) {
      case 'unit':
        items = units.filter(unit => 
          unit.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      case 'expense':
        items = expenses.filter(expense => 
          expense.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      case 'income':
        items = incomes.filter(income => 
          income.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      case 'payment':
        items = paymentTypes.filter(payment => 
          payment.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      default:
        items = [];
    }
    
    return items;
  };
  
  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItems().slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredItems().length / itemsPerPage);
  
  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Handle edit
  const handleEdit = (item) => {
    setEditingItem(item);
    setIsAdding(false);
    
    // Set the form values based on the active tab
    switch (activeTab) {
      case 'unit':
        setNewUnit({ name: item.name, status: item.status });
        break;
      case 'expense':
        setNewExpense({ name: item.name });
        break;
      case 'income':
        setNewIncome({ name: item.name });
        break;
      case 'payment':
        setNewPaymentType({ 
          name: item.name, 
          openingBalance: item.openingBalance 
        });
        break;
      default:
        break;
    }
  };
  
  // Handle save
  const handleSave = () => {
    if (activeTab === 'unit') {
      if (isAdding) {
        const newItem = {
          id: Math.max(...units.map(u => u.id), 0) + 1,
          ...newUnit
        };
        setUnits([...units, newItem]);
      } else {
        setUnits(units.map(unit => 
          unit.id === editingItem.id ? { ...unit, ...newUnit } : unit
        ));
      }
    } else if (activeTab === 'expense') {
      if (isAdding) {
        const newItem = {
          id: Math.max(...expenses.map(e => e.id), 0) + 1,
          ...newExpense
        };
        setExpenses([...expenses, newItem]);
      } else {
        setExpenses(expenses.map(expense => 
          expense.id === editingItem.id ? { ...expense, ...newExpense } : expense
        ));
      }
    } else if (activeTab === 'income') {
      if (isAdding) {
        const newItem = {
          id: Math.max(...incomes.map(i => i.id), 0) + 1,
          ...newIncome
        };
        setIncomes([...incomes, newItem]);
      } else {
        setIncomes(incomes.map(income => 
          income.id === editingItem.id ? { ...income, ...newIncome } : income
        ));
      }
    } else if (activeTab === 'payment') {
      if (isAdding) {
        const newItem = {
          id: Math.max(...paymentTypes.map(p => p.id), 0) + 1,
          ...newPaymentType
        };
        setPaymentTypes([...paymentTypes, newItem]);
      } else {
        setPaymentTypes(paymentTypes.map(payment => 
          payment.id === editingItem.id ? { ...payment, ...newPaymentType } : payment
        ));
      }
    }
    
    // Reset form
    setEditingItem(null);
    setIsAdding(false);
    setNewUnit({ name: '', status: 'Active' });
    setNewExpense({ name: '' });
    setNewIncome({ name: '' });
    setNewPaymentType({ name: '', openingBalance: 0 });
  };
  
  // Handle delete
  const handleDelete = (id) => {
    switch (activeTab) {
      case 'unit':
        setUnits(units.filter(unit => unit.id !== id));
        break;
      case 'expense':
        setExpenses(expenses.filter(expense => expense.id !== id));
        break;
      case 'income':
        setIncomes(incomes.filter(income => income.id !== id));
        break;
      case 'payment':
        setPaymentTypes(paymentTypes.filter(payment => payment.id !== id));
        break;
      default:
        break;
    }
    
    if (editingItem && editingItem.id === id) {
      setEditingItem(null);
    }
  };
  
  // Handle add new
  const handleAddNew = () => {
    setIsAdding(true);
    setEditingItem(null);
    
    // Reset form
    setNewUnit({ name: '', status: 'Active' });
    setNewExpense({ name: '' });
    setNewIncome({ name: '' });
    setNewPaymentType({ name: '', openingBalance: 0 });
  };
  
  // Handle cancel
  const handleCancel = () => {
    setEditingItem(null);
    setIsAdding(false);
  };

  // Container styles
  const containerStyles = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: colors.text,
    backgroundColor: colors.lightGray,
    minHeight: '100vh',
  };

  // Header styles
  const headerStyles = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    borderBottom: `2px solid ${colors.primaryLight}`,
    paddingBottom: '1rem',
  };

  const titleStyles = {
    color: colors.primary,
    fontSize: '1.8rem',
    margin: 0,
  };

  // Tab styles
  const tabContainerStyles = {
    display: 'flex',
    borderBottom: `1px solid ${colors.mediumGray}`,
    marginBottom: '1rem',
    flexWrap: 'wrap',
  };

  const tabStyles = (isActive) => ({
    padding: '0.75rem 1.5rem',
    cursor: 'pointer',
    borderBottom: isActive ? `3px solid ${colors.primary}` : 'none',
    color: isActive ? colors.primary : colors.text,
    fontWeight: isActive ? 600 : 500,
    backgroundColor: isActive ? colors.primaryLight : 'transparent',
    transition: 'all 0.3s',
    borderRadius: '4px 4px 0 0',
    marginRight: '0.5rem',
    marginBottom: '0.5rem',
  });

  // Form styles
  const sectionStyles = {
    backgroundColor: colors.white,
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    padding: '1.5rem',
    marginBottom: '2rem',
  };

  const sectionTitleStyles = {
    color: colors.primary,
    marginTop: 0,
    marginBottom: '1.5rem',
    paddingBottom: '0.5rem',
    borderBottom: `1px solid ${colors.mediumGray}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const gridStyles = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  };

  const formGroupStyles = {
    marginBottom: '1.5rem',
  };

  const labelStyles = {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 600,
    color: colors.primaryDark,
  };

  const inputStyles = {
    width: '100%',
    padding: '0.75rem',
    border: `1px solid ${colors.mediumGray}`,
    borderRadius: '4px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
  };

  const buttonStyles = {
    backgroundColor: colors.primary,
    color: 'white',
    border: 'none',
    padding: '0.5rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'background-color 0.3s',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const secondaryButtonStyles = {
    ...buttonStyles,
    backgroundColor: colors.white,
    color: colors.primary,
    border: `1px solid ${colors.primary}`,
  };

  const deleteButtonStyles = {
    ...buttonStyles,
    backgroundColor: '#ff6b6b',
  };

  const filterButtonStyles = {
    ...buttonStyles,
    backgroundColor: colors.white,
    color: colors.primary,
    border: `1px solid ${colors.primary}`,
    padding: '0.5rem 1rem',
  };

  const tableStyles = {
    width: '100%',
    borderCollapse: 'collapse',
    margin: '1rem 0',
  };

  const thStyles = {
    backgroundColor: colors.primaryLight,
    padding: '0.75rem',
    textAlign: 'left',
    borderBottom: `2px solid ${colors.primary}`,
  };

  const tdStyles = {
    padding: '0.75rem',
    borderBottom: `1px solid ${colors.mediumGray}`,
  };

  const paginationStyles = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1rem',
    padding: '0.5rem',
    backgroundColor: colors.lightGray,
    borderRadius: '4px',
  };

  const pageButtonStyles = {
    backgroundColor: colors.primary,
    color: 'white',
    border: 'none',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    margin: '0 0.25rem',
  };

  const disabledPageButtonStyles = {
    ...pageButtonStyles,
    backgroundColor: colors.mediumGray,
    cursor: 'not-allowed',
  };

  const activePageButtonStyles = {
    ...pageButtonStyles,
    backgroundColor: colors.primaryDark,
  };

  // Render the form for editing/adding
  const renderForm = () => {
    return (
      <div style={sectionStyles}>
        <h3 style={sectionTitleStyles}>
          {isAdding ? 'Add New' : 'Edit'} {activeTab === 'unit' ? 'Unit' : 
           activeTab === 'expense' ? 'Expense Category' : 
           activeTab === 'income' ? 'Income Category' : 
           'Payment Type'}
        </h3>
        
        <div style={gridStyles}>
          {activeTab === 'unit' && (
            <>
              <div style={formGroupStyles}>
                <label style={labelStyles}>Name</label>
                <input
                  type="text"
                  value={newUnit.name}
                  onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })}
                  style={inputStyles}
                  placeholder="Enter unit name"
                />
              </div>
              
              <div style={formGroupStyles}>
                <label style={labelStyles}>Status</label>
                <select
                  value={newUnit.status}
                  onChange={(e) => setNewUnit({ ...newUnit, status: e.target.value })}
                  style={inputStyles}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </>
          )}
          
          {(activeTab === 'expense' || activeTab === 'income') && (
            <div style={formGroupStyles}>
              <label style={labelStyles}>Name</label>
              <input
                type="text"
                value={activeTab === 'expense' ? newExpense.name : newIncome.name}
                onChange={(e) => 
                  activeTab === 'expense' 
                    ? setNewExpense({ name: e.target.value }) 
                    : setNewIncome({ name: e.target.value })
                }
                style={inputStyles}
                placeholder={`Enter ${activeTab} category name`}
              />
            </div>
          )}
          
          {activeTab === 'payment' && (
            <>
              <div style={formGroupStyles}>
                <label style={labelStyles}>Name</label>
                <input
                  type="text"
                  value={newPaymentType.name}
                  onChange={(e) => setNewPaymentType({ ...newPaymentType, name: e.target.value })}
                  style={inputStyles}
                  placeholder="Enter payment type name"
                />
              </div>
              
              <div style={formGroupStyles}>
                <label style={labelStyles}>Opening Balance</label>
                <input
                  type="number"
                  value={newPaymentType.openingBalance}
                  onChange={(e) => setNewPaymentType({ ...newPaymentType, openingBalance: Number(e.target.value) })}
                  style={inputStyles}
                  placeholder="Enter opening balance"
                />
              </div>
            </>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button 
            style={secondaryButtonStyles}
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button 
            style={buttonStyles}
            onClick={handleSave}
          >
            {isAdding ? 'Add' : 'Save'}
          </button>
        </div>
      </div>
    );
  };

  // Render the table for each category
  const renderTable = () => {
    return (
      <div style={sectionStyles}>
        <div style={{ ...sectionTitleStyles, borderBottom: 'none', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0 }}>
            {activeTab === 'unit' ? 'Units' : 
             activeTab === 'expense' ? 'Expense Categories' : 
             activeTab === 'income' ? 'Income Categories' : 
             'Payment Types'}
          </h3>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              style={filterButtonStyles}
              onClick={() => setShowFilters(!showFilters)}
            >
              <i className="fas fa-filter"></i> Show Filters
            </button>
            
            <button 
              style={buttonStyles}
              onClick={handleAddNew}
            >
              <i className="fas fa-plus"></i> Add New
            </button>
          </div>
        </div>
        
        {showFilters && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '1rem', backgroundColor: colors.lightGray, borderRadius: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Keyword Search [?]</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ ...inputStyles, width: '300px' }}
                placeholder="Enter a Keyword"
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Show</label>
              <select
                value={itemsPerPage}
                style={{ ...inputStyles, width: '80px' }}
                disabled
              >
                <option>10</option>
                <option>25</option>
                <option>50</option>
                <option>100</option>
              </select>
              <label style={{ fontWeight: 600 }}>entries</label>
            </div>
          </div>
        )}
        
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyles}>
            <thead>
              <tr>
                {activeTab === 'unit' && (
                  <>
                    <th style={thStyles}>Name</th>
                    <th style={thStyles}>Status</th>
                    <th style={thStyles}>Options</th>
                  </>
                )}
                
                {activeTab === 'expense' && (
                  <>
                    <th style={thStyles}>Name</th>
                    <th style={thStyles}>Options</th>
                  </>
                )}
                
                {activeTab === 'income' && (
                  <>
                    <th style={thStyles}>Name</th>
                    <th style={thStyles}>Options</th>
                  </>
                )}
                
                {activeTab === 'payment' && (
                  <>
                    <th style={thStyles}>Name</th>
                    <th style={thStyles}>Opening Balance</th>
                    <th style={thStyles}>Options</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'payment' ? 3 : 2} style={{ ...tdStyles, textAlign: 'center' }}>
                    No data available
                  </td>
                </tr>
              ) : (
                currentItems.map((item) => (
                  <tr key={item.id}>
                    {activeTab === 'unit' && (
                      <>
                        <td style={tdStyles}>{item.name}</td>
                        <td style={tdStyles}>{item.status}</td>
                        <td style={tdStyles}>
                          <button 
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button 
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                    
                    {activeTab === 'expense' && (
                      <>
                        <td style={tdStyles}>{item.name}</td>
                        <td style={tdStyles}>
                          <button 
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button 
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                    
                    {activeTab === 'income' && (
                      <>
                        <td style={tdStyles}>{item.name}</td>
                        <td style={tdStyles}>
                          <button 
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button 
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                    
                    {activeTab === 'payment' && (
                      <>
                        <td style={tdStyles}>{item.name}</td>
                        <td style={tdStyles}>{item.openingBalance}</td>
                        <td style={tdStyles}>
                          <button 
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button 
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div style={paginationStyles}>
          <div>
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredItems().length)} of {filteredItems().length} entries
          </div>
          
          <div>
            <button 
              style={currentPage === 1 ? disabledPageButtonStyles : pageButtonStyles}
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
              <button
                key={number}
                style={currentPage === number ? activePageButtonStyles : pageButtonStyles}
                onClick={() => paginate(number)}
              >
                {number}
              </button>
            ))}
            
            <button 
              style={currentPage === totalPages ? disabledPageButtonStyles : pageButtonStyles}
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={containerStyles}>
      <div style={headerStyles}>
        <h2 style={titleStyles}>Business Settings</h2>
      </div>

      <div style={tabContainerStyles}>
        <div 
          style={tabStyles(activeTab === 'unit')}
          onClick={() => setActiveTab('unit')}
        >
          Unit
        </div>
        <div 
          style={tabStyles(activeTab === 'expense')}
          onClick={() => setActiveTab('expense')}
        >
          Expense Categories
        </div>
        <div 
          style={tabStyles(activeTab === 'income')}
          onClick={() => setActiveTab('income')}
        >
          Income Categories
        </div>
        <div 
          style={tabStyles(activeTab === 'payment')}
          onClick={() => setActiveTab('payment')}
        >
          Payment Types
        </div>
      </div>

      {(editingItem || isAdding) && renderForm()}
      {renderTable()}
    </div>
  );
};

export default BusinessSettingsPage;
import { useState, useEffect } from 'react';
import axios from 'axios';

const BusinessSettingsPage = () => {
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

  const [activeTab, setActiveTab] = useState('business');
  const [businessSettings, setBusinessSettings] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState(null);

  const [newBusiness, setNewBusiness] = useState({
    company_name: '',
    ceo_name: '',
    company_web_logo: null,
    company_email: '',
    mail_config: {
      status: 0,
      name: '',
      host: '',
      driver: 'SMTP',
      port: '',
      username: '',
      email_id: '',
      encryption: 'TLS',
      password: '',
    },
  });
  const [newExpense, setNewExpense] = useState({ name: '' });
  const [newIncome, setNewIncome] = useState({ name: '' });
  const [newPaymentType, setNewPaymentType] = useState({ name: '', opening_balance: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/v1/settings?tab=${activeTab}&search=${searchTerm}&per_page=${itemsPerPage}`);
        if (response?.data) {
          if (activeTab === 'business') {
            setBusinessSettings(response.data || {});
          } else if (activeTab === 'expense') {
            setExpenses(Array.isArray(response.data?.data) ? response.data.data : []);
          } else if (activeTab === 'income') {
            setIncomes(Array.isArray(response.data?.data) ? response.data.data : []);
          } else if (activeTab === 'payment') {
            setPaymentTypes(Array.isArray(response.data?.data) ? response.data.data : []);
          }
          setError(null);
        } else {
          setError('No data received from server');
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to fetch data');
      }
    };
    fetchData();
  }, [activeTab, searchTerm]);

  const filteredItems = () => {
    let items = [];
    switch (activeTab) {
      case 'business':
        items = businessSettings && Object.keys(businessSettings).length > 0 ? [businessSettings] : [];
        break;
      case 'expense':
        items = Array.isArray(expenses) ? expenses : [];
        break;
      case 'income':
        items = Array.isArray(incomes) ? incomes : [];
        break;
      case 'payment':
        items = Array.isArray(paymentTypes) ? paymentTypes : [];
        break;
      default:
        items = [];
    }
    return items;
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItems().slice(indexOfFirstItem, indexOfLastItem) || [];
  const totalPages = Math.ceil((filteredItems()?.length || 0) / itemsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const handleEdit = (item) => {
    if (!item) return;
    setEditingItem(item);
    setIsAdding(false);
    setIsModalOpen(true);
    switch (activeTab) {
      case 'business':
        setNewBusiness({
          company_name: item?.company_name || '',
          ceo_name: item?.ceo_name || '',
          company_web_logo: item?.company_web_logo || null,
          company_email: item?.company_email || '',
          mail_config: {
            status: item?.mail_config?.status ?? 0,
            name: item?.mail_config?.name || '',
            host: item?.mail_config?.host || '',
            driver: item?.mail_config?.driver || 'SMTP',
            port: item?.mail_config?.port || '',
            username: item?.mail_config?.username || '',
            email_id: item?.mail_config?.email_id || '',
            encryption: item?.mail_config?.encryption || 'TLS',
            password: item?.mail_config?.password || '',
          },
        });
        break;
      case 'expense':
        setNewExpense({ name: item?.name || '' });
        break;
      case 'income':
        setNewIncome({ name: item?.name || '' });
        break;
      case 'payment':
        setNewPaymentType({
          name: item?.name || '',
          opening_balance: item?.opening_balance ?? 0,
        });
        break;
      default:
        break;
    }
  };

  // const handleSave = async () => {
  //   try {
  //     if (activeTab === 'business') {
  //       const formData = new FormData();
  //       formData.append('company_name', newBusiness?.company_name || '');
  //       formData.append('ceo_name', newBusiness?.ceo_name || '');
  //       formData.append('company_email', newBusiness?.company_email || '');
  //       formData.append('mail_config', JSON.stringify(newBusiness?.mail_config || {}));
  //       if (newBusiness?.company_web_logo instanceof File) {
  //         formData.append('company_web_logo', newBusiness.company_web_logo);
  //       }
  //       const response = await axios.put('http://localhost:8000/api/v1/settings/business', formData);
  //       if (response?.data) {
  //         setBusinessSettings(response.data);
  //       }
  //     } else if (activeTab === 'expense') {
  //       if (isAdding) {
  //         const response = await axios.post('http://localhost:8000/api/v1/settings/expense', newExpense);
  //         if (response?.data) {
  //           setExpenses((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
  //         }
  //       } else if (editingItem?.id) {
  //         const response = await axios.put(`http://localhost:8000/api/v1/settings/expense/${editingItem.id}`, newExpense);
  //         if (response?.data) {
  //           setExpenses((prev) =>
  //             Array.isArray(prev)
  //               ? prev.map((expense) =>
  //                   expense?.id === editingItem.id ? response.data : expense
  //                 )
  //               : []
  //           );
  //         }
  //       }
  //     } else if (activeTab === 'income') {
  //       if (isAdding) {
  //         const response = await axios.post('http://localhost:8000/api/v1/settings/income', newIncome);
  //         if (response?.data) {
  //           setIncomes((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
  //         }
  //       } else if (editingItem?.id) {
  //         const response = await axios.put(`http://localhost:8000/api/v1/settings/income/${editingItem.id}`, newIncome);
  //         if (response?.data) {
  //           setIncomes((prev) =>
  //             Array.isArray(prev)
  //               ? prev.map((income) =>
  //                   income?.id === editingItem.id ? response.data : income
  //                 )
  //               : []
  //           );
  //         }
  //       }
  //     } else if (activeTab === 'payment') {
  //       if (isAdding) {
  //         const response = await axios.post('/api/v1/settings/payment', newPaymentType);
  //         if (response?.data) {
  //           setPaymentTypes((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
  //         }
  //       } else if (editingItem?.id) {
  //         const response = await axios.put(`/api/settings/payment/${editingItem.id}`, newPaymentType);
  //         if (response?.data) {
  //           setPaymentTypes((prev) =>
  //             Array.isArray(prev)
  //               ? prev.map((payment) =>
  //                   payment?.id === editingItem.id ? response.data : payment
  //                 )
  //               : []
  //           );
  //         }
  //       }
  //     }
  //     setIsModalOpen(false);
  //     setEditingItem(null);
  //     setIsAdding(false);
  //     setNewBusiness({
  //       company_name: '',
  //       ceo_name: '',
  //       company_web_logo: null,
  //       company_email: '',
  //       mail_config: {
  //         status: 0,
  //         name: '',
  //         host: '',
  //         driver: 'SMTP',
  //         port: '',
  //         username: '',
  //         email_id: '',
  //         encryption: 'TLS',
  //         password: '',
  //       },
  //     });
  //     setNewExpense({ name: '' });
  //     setNewIncome({ name: '' });
  //     setNewPaymentType({ name: '', opening_balance: 0 });
  //     setError(null);
  //   } catch (err) {
  //     setError(err?.response?.data?.message || 'Failed to save data');
  //   }
  // };
  // const handleSave = async () => {
  //   const formData = new FormData();

  //   formData.append('company_name', form.company_name || '');
  //   formData.append('ceo_name', form.ceo_name || '');
  //   formData.append('company_email', form.company_email || '');

  //   // Flattened mail_config fields
  //   formData.append('mail_config[status]', form.mail_config?.status ? 1 : 0);
  //   formData.append('mail_config[name]', form.mail_config?.name || '');
  //   formData.append('mail_config[host]', form.mail_config?.host || '');
  //   formData.append('mail_config[driver]', form.mail_config?.driver || '');
  //   formData.append('mail_config[port]', form.mail_config?.port || '');
  //   formData.append('mail_config[username]', form.mail_config?.username || '');
  //   formData.append('mail_config[email_id]', form.mail_config?.email_id || '');
  //   formData.append('mail_config[encryption]', form.mail_config?.encryption || '');
  //   formData.append('mail_config[password]', form.mail_config?.password || '');

  //   // File upload
  //   if (form.company_web_logo) {
  //     formData.append('company_web_logo', form.company_web_logo);
  //   }

  //   try {
  //     const res = await axios.post(
  //       '/api/v1/settings/business',
  //       formData,
  //       {
  //         headers: {
  //           'Content-Type': 'multipart/form-data',
  //         },
  //       }
  //     );

  //     console.log('Saved:', res.data);
  //   } catch (err) {
  //     console.error('Save error:', err.response?.data || err.message);
  //   }
  // };
//   const handleSave = async () => {
//   const formData = new FormData();

//   formData.append('company_name', newBusiness.company_name || '');
//   formData.append('ceo_name', newBusiness.ceo_name || '');
//   formData.append('company_email', newBusiness.company_email || '');

//   // Flattened mail_config fields
//   formData.append('mail_config[status]', newBusiness.mail_config?.status ? 1 : 0);
//   formData.append('mail_config[name]', newBusiness.mail_config?.name || '');
//   formData.append('mail_config[host]', newBusiness.mail_config?.host || '');
//   formData.append('mail_config[driver]', newBusiness.mail_config?.driver || '');
//   formData.append('mail_config[port]', newBusiness.mail_config?.port || '');
//   formData.append('mail_config[username]', newBusiness.mail_config?.username || '');
//   formData.append('mail_config[email_id]', newBusiness.mail_config?.email_id || '');
//   formData.append('mail_config[encryption]', newBusiness.mail_config?.encryption || '');
//   formData.append('mail_config[password]', newBusiness.mail_config?.password || '');

//   // File upload
//   if (newBusiness.company_web_logo) {
//     formData.append('company_web_logo', newBusiness.company_web_logo);
//   }

//   try {
//     const res = await axios.post(
//       'http://localhost:8000/api/v1/settings/business',
//       formData,
//       {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       }
//     );

//     console.log('Saved:', res.data);
//     setBusinessSettings(res.data); // Update state with response data
//     setIsModalOpen(false); // Close modal
//     setEditingItem(null); // Reset editing item
//     setIsAdding(false); // Reset adding state
//     setError(null); // Clear any errors
//   } catch (err) {
//     console.error('Save error:', err.response?.data || err.message);
//     setError(err.response?.data?.message || 'Failed to save data');
//   }
// };
const handleSave = async () => {
  try {
    if (activeTab === 'business') {
      const formData = new FormData();
      formData.append('company_name', newBusiness.company_name || '');
      formData.append('ceo_name', newBusiness.ceo_name || '');
      formData.append('company_email', newBusiness.company_email || '');
      formData.append('mail_config[status]', newBusiness.mail_config?.status ? 1 : 0);
      formData.append('mail_config[name]', newBusiness.mail_config?.name || '');
      formData.append('mail_config[host]', newBusiness.mail_config?.host || '');
      formData.append('mail_config[driver]', newBusiness.mail_config?.driver || '');
      formData.append('mail_config[port]', newBusiness.mail_config?.port || '');
      formData.append('mail_config[username]', newBusiness.mail_config?.username || '');
      formData.append('mail_config[email_id]', newBusiness.mail_config?.email_id || '');
      formData.append('mail_config[encryption]', newBusiness.mail_config?.encryption || '');
      formData.append('mail_config[password]', newBusiness.mail_config?.password || '');
      if (newBusiness.company_web_logo instanceof File) {
        formData.append('company_web_logo', newBusiness.company_web_logo);
      }

      const response = await axios.post('http://localhost:8000/api/v1/settings/business', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response?.data) {
        setBusinessSettings(response.data);
      }
    } else if (activeTab === 'expense') {
      if (isAdding) {
        const response = await axios.post('http://localhost:8000/api/v1/settings/expense', newExpense);
        if (response?.data) {
          setExpenses((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
        }
      } else if (editingItem?.id) {
        const response = await axios.put(`http://localhost:8000/api/v1/settings/expense/${editingItem.id}`, newExpense);
        if (response?.data) {
          setExpenses((prev) =>
            Array.isArray(prev)
              ? prev.map((expense) => (expense?.id === editingItem.id ? response.data : expense))
              : []
          );
        }
      }
    } else if (activeTab === 'income') {
      if (isAdding) {
        const response = await axios.post('http://localhost:8000/api/v1/settings/income', newIncome);
        if (response?.data) {
          setIncomes((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
        }
      } else if (editingItem?.id) {
        const response = await axios.put(`http://localhost:8000/api/v1/settings/income/${editingItem.id}`, newIncome);
        if (response?.data) {
          setIncomes((prev) =>
            Array.isArray(prev)
              ? prev.map((income) => (income?.id === editingItem.id ? response.data : income))
              : []
          );
        }
      }
    } else if (activeTab === 'payment') {
      if (isAdding) {
        const response = await axios.post('http://localhost:8000/api/v1/settings/payment', newPaymentType);
        if (response?.data) {
          setPaymentTypes((prev) => [...(Array.isArray(prev) ? prev : []), response.data]);
        }
      } else if (editingItem?.id) {
        const response = await axios.put(`http://localhost:8000/api/v1/settings/payment/${editingItem.id}`, newPaymentType);
        if (response?.data) {
          setPaymentTypes((prev) =>
            Array.isArray(prev)
              ? prev.map((payment) => (payment?.id === editingItem.id ? response.data : payment))
              : []
          );
        }
      }
    }

    setIsModalOpen(false);
    setEditingItem(null);
    setIsAdding(false);
    setNewBusiness({
      company_name: '',
      ceo_name: '',
      company_web_logo: null,
      company_email: '',
      mail_config: {
        status: 0,
        name: '',
        host: '',
        driver: 'SMTP',
        port: '',
        username: '',
        email_id: '',
        encryption: 'TLS',
        password: '',
      },
    });
    setNewExpense({ name: '' });
    setNewIncome({ name: '' });
    setNewPaymentType({ name: '', opening_balance: 0 });
    setError(null);
  } catch (err) {
    setError(err?.response?.data?.message || 'Failed to save data');
  }
};

  const handleDelete = async (id) => {
    if (!id) return;
    try {
      if (activeTab === 'expense') {
        await axios.delete(`http://localhost:8000/api/v1/settings/expense/${id}`);
        setExpenses((prev) => (Array.isArray(prev) ? prev.filter((expense) => expense?.id !== id) : []));
      } else if (activeTab === 'income') {
        await axios.delete(`http://localhost:8000/api/v1/settings/income/${id}`);
        setIncomes((prev) => (Array.isArray(prev) ? prev.filter((income) => income?.id !== id) : []));
      } else if (activeTab === 'payment') {
        await axios.delete(`http://localhost:8000/api/v1/settings/payment/${id}`);
        setPaymentTypes((prev) => (Array.isArray(prev) ? prev.filter((payment) => payment?.id !== id) : []));
      }
      if (editingItem?.id === id) {
        setEditingItem(null);
        setIsModalOpen(false);
      }
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete item');
    }
  };

  const handleAddNew = () => {
    setIsAdding(true);
    setEditingItem(null);
    setIsModalOpen(true);
    setNewBusiness({
      company_name: '',
      ceo_name: '',
      company_web_logo: null,
      company_email: '',
      mail_config: {
        status: 0,
        name: '',
        host: '',
        driver: 'SMTP',
        port: '',
        username: '',
        email_id: '',
        encryption: 'TLS',
        password: '',
      },
    });
    setNewExpense({ name: '' });
    setNewIncome({ name: '' });
    setNewPaymentType({ name: '', opening_balance: 0 });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setIsAdding(false);
  };

  const handleLogoUpload = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      setNewBusiness((prev) => ({ ...prev, company_web_logo: file }));
    }
  };

  const containerStyles = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: colors.text,
    backgroundColor: colors.lightGray,
    minHeight: '100vh',
  };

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
    marginBottom: '1rem',
    paddingBottom: '0.5rem',
    borderBottom: `1px solid ${colors.mediumGray}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const gridStyles = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1rem',
  };

  const formGroupStyles = {
    marginBottom: '1rem',
  };

  const labelStyles = {
    display: 'block',
    marginBottom: '0.3rem',
    fontWeight: 600,
    color: colors.primaryDark,
  };

  const inputStyles = {
    width: '100%',
    padding: '0.5rem',
    border: `1px solid ${colors.mediumGray}`,
    borderRadius: '4px',
    fontSize: '0.9rem',
    transition: 'border-color 0.3s',
  };

  const buttonStyles = {
    backgroundColor: colors.primary,
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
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

  const modalStyles = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    overflowY: 'auto',
    padding: '1rem',
  };

  const modalContentStyles = {
    backgroundColor: colors.white,
    padding: '1rem',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
  };

  const renderModal = () => {
    if (!isModalOpen) return null;
    return (
      <div style={modalStyles}>
        <div style={modalContentStyles}>
          <h3 style={sectionTitleStyles}>
            {isAdding ? 'Add New' : 'Edit'} {activeTab === 'business' ? 'Business Settings' : 
             activeTab === 'expense' ? 'Expense Category' : 
             activeTab === 'income' ? 'Income Category' : 'Payment Type'}
          </h3>
          <div style={gridStyles}>
            {activeTab === 'business' && (
              <>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Company Name</label>
                  <input
                    type="text"
                    value={newBusiness?.company_name || ''}
                    onChange={(e) => setNewBusiness((prev) => ({ ...prev, company_name: e.target.value }))}
                    style={inputStyles}
                    placeholder="Enter company name"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>CEO Name</label>
                  <input
                    type="text"
                    value={newBusiness?.ceo_name || ''}
                    onChange={(e) => setNewBusiness((prev) => ({ ...prev, ceo_name: e.target.value }))}
                    style={inputStyles}
                    placeholder="Enter CEO name"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Company Email</label>
                  <input
                    type="email"
                    value={newBusiness?.company_email || ''}
                    onChange={(e) => setNewBusiness((prev) => ({ ...prev, company_email: e.target.value }))}
                    style={inputStyles}
                    placeholder="Enter company email"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    style={{ ...inputStyles, padding: '0.5rem 0.5rem 0.25rem' }}
                  />
                  {newBusiness?.company_web_logo && typeof newBusiness.company_web_logo === 'string' && (
                    <img src={`/storage/${newBusiness.company_web_logo}`} alt="Logo" style={{ maxWidth: '80px', marginTop: '0.5rem' }} />
                  )}
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Status</label>
                  <select
                    value={newBusiness?.mail_config?.status ?? 0}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, status: Number(e.target.value) }
                    }))}
                    style={inputStyles}
                  >
                    <option value={0}>Disabled</option>
                    <option value={1}>Enabled</option>
                  </select>
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Name</label>
                  <input
                    type="text"
                    value={newBusiness?.mail_config?.name || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, name: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail name"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Host</label>
                  <input
                    type="text"
                    value={newBusiness?.mail_config?.host || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, host: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail host"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Driver</label>
                  <select
                    value={newBusiness?.mail_config?.driver || 'SMTP'}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, driver: e.target.value }
                    }))}
                    style={inputStyles}
                  >
                    <option value="SMTP">SMTP</option>
                    <option value="sendmail">Sendmail</option>
                  </select>
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Port</label>
                  <input
                    type="text"
                    value={newBusiness?.mail_config?.port || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, port: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail port"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Username</label>
                  <input
                    type="text"
                    value={newBusiness?.mail_config?.username || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, username: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail username"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Email ID</label>
                  <input
                    type="email"
                    value={newBusiness?.mail_config?.email_id || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, email_id: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail email ID"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Encryption</label>
                  <select
                    value={newBusiness?.mail_config?.encryption || 'TLS'}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, encryption: e.target.value }
                    }))}
                    style={inputStyles}
                  >
                    <option value="TLS">TLS</option>
                    <option value="SSL">SSL</option>
                  </select>
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Mail Password</label>
                  <input
                    type="password"
                    value={newBusiness?.mail_config?.password || ''}
                    onChange={(e) => setNewBusiness((prev) => ({
                      ...prev,
                      mail_config: { ...prev.mail_config, password: e.target.value }
                    }))}
                    style={inputStyles}
                    placeholder="Enter mail password"
                  />
                </div>
              </>
            )}
            {(activeTab === 'expense' || activeTab === 'income') && (
              <div style={formGroupStyles}>
                <label style={labelStyles}>Name</label>
                <input
                  type="text"
                  value={activeTab === 'expense' ? newExpense?.name || '' : newIncome?.name || ''}
                  onChange={(e) =>
                    activeTab === 'expense'
                      ? setNewExpense((prev) => ({ ...prev, name: e.target.value }))
                      : setNewIncome((prev) => ({ ...prev, name: e.target.value }))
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
                    value={newPaymentType?.name || ''}
                    onChange={(e) => setNewPaymentType((prev) => ({ ...prev, name: e.target.value }))}
                    style={inputStyles}
                    placeholder="Enter payment type name"
                  />
                </div>
                <div style={formGroupStyles}>
                  <label style={labelStyles}>Opening Balance</label>
                  <input
                    type="number"
                    value={newPaymentType?.opening_balance ?? 0}
                    onChange={(e) => setNewPaymentType((prev) => ({ ...prev, opening_balance: Number(e.target.value) }))}
                    style={inputStyles}
                    placeholder="Enter opening balance"
                  />
                </div>
              </>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button style={secondaryButtonStyles} onClick={handleCancel}>Cancel</button>
            <button style={buttonStyles} onClick={handleSave}>{isAdding ? 'Add' : 'Save'}</button>
          </div>
        </div>
      </div>
    );
  };

  const renderTable = () => {
    return (
      <div style={sectionStyles}>
        <div style={{ ...sectionTitleStyles, borderBottom: 'none', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0 }}>
            {activeTab === 'business' ? 'Business Settings' : 
             activeTab === 'expense' ? 'Expense Categories' : 
             activeTab === 'income' ? 'Income Categories' : 'Payment Types'}
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button style={filterButtonStyles} onClick={() => setShowFilters(!showFilters)}>
              <i className="fas fa-filter"></i> Show Filters
            </button>
            {activeTab !== 'business' && (
              <button style={buttonStyles} onClick={handleAddNew}>
                <i className="fas fa-plus"></i> Add New
              </button>
            )}
          </div>
        </div>
        {showFilters && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '1rem', backgroundColor: colors.lightGray, borderRadius: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Keyword Search</label>
              <input
                type="text"
                value={searchTerm || ''}
                onChange={(e) => setSearchTerm(e.target.value || '')}
                style={{ ...inputStyles, width: '300px' }}
                placeholder="Enter a Keyword"
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Show</label>
              <select value={itemsPerPage} style={{ ...inputStyles, width: '80px' }} disabled>
                <option>10</option>
                <option>25</option>
                <option>50</option>
                <option>100</option>
              </select>
              <label style={{ fontWeight: 600 }}>entries</label>
            </div>
          </div>
        )}
        {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyles}>
            <thead>
              <tr>
                {activeTab === 'business' && (
                  <>
                    <th style={thStyles}>Company Name</th>
                    <th style={thStyles}>CEO Name</th>
                    <th style={thStyles}>Email</th>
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
              {(!currentItems || currentItems.length === 0) ? (
                <tr>
                  <td colSpan={activeTab === 'business' ? 4 : activeTab === 'payment' ? 3 : 2} style={{ ...tdStyles, textAlign: 'center' }}>
                    No data available
                  </td>
                </tr>
              ) : (
                currentItems.map((item, index) => (
                  <tr key={item?.id || `item-${index}`}>
                    {activeTab === 'business' && (
                      <>
                        <td style={tdStyles}>{item?.company_name || 'N/A'}</td>
                        <td style={tdStyles}>{item?.ceo_name || 'N/A'}</td>
                        <td style={tdStyles}>{item?.company_email || 'N/A'}</td>
                        <td style={tdStyles}>
                          <button
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                        </td>
                      </>
                    )}
                    {activeTab === 'expense' && (
                      <>
                        <td style={tdStyles}>{item?.name || 'N/A'}</td>
                        <td style={tdStyles}>
                          <button
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item?.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                    {activeTab === 'income' && (
                      <>
                        <td style={tdStyles}>{item?.name || 'N/A'}</td>
                        <td style={tdStyles}>
                          <button
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onClick={() => handleDelete(item?.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </>
                    )}
                    {activeTab === 'payment' && (
                      <>
                        <td style={tdStyles}>{item?.name || 'N/A'}</td>
                        <td style={tdStyles}>{item?.opening_balance ?? 0}</td>
                        <td style={tdStyles}>
                          <button
                            style={{ ...buttonStyles, padding: '0.5rem', marginRight: '0.5rem' }}
                            onClick={() => handleEdit(item)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            style={{ ...deleteButtonStyles, padding: '0.5rem' }}
                            onChange={() => handleDelete(item?.id)}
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
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredItems()?.length || 0)} of {filteredItems()?.length || 0} entries
          </div>
          <div>
            <button
              style={currentPage === 1 ? disabledPageButtonStyles : pageButtonStyles}
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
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
        <div style={tabStyles(activeTab === 'business')} onClick={() => setActiveTab('business')}>
          Business
        </div>
        <div style={tabStyles(activeTab === 'expense')} onClick={() => setActiveTab('expense')}>
          Expense Categories
        </div>
        <div style={tabStyles(activeTab === 'income')} onClick={() => setActiveTab('income')}>
          Income Categories
        </div>
        <div style={tabStyles(activeTab === 'payment')} onClick={() => setActiveTab('payment')}>
          Payment Types
        </div>
      </div>
      {renderTable()}
      {renderModal()}
    </div>
  );
};

export default BusinessSettingsPage;
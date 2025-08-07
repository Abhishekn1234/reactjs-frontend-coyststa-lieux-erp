import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';

const ImportLeadsModal = ({ show, onClose, onImportSuccess }) => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [importStats, setImportStats] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8000/api/v1/crm/leads/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(true);
      setImportStats(response.data);
      onImportSuccess(); // Refresh the leads list
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to import leads');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Import Leads from Excel</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && (
            <Alert variant="success">
              <p>Leads imported successfully!</p>
              {importStats && (
                <ul className="mb-0">
                  <li>Total rows: {importStats.total_rows}</li>
                  <li>Imported: {importStats.imported_count}</li>
                  <li>Skipped: {importStats.skipped_count}</li>
                </ul>
              )}
            </Alert>
          )}
          
          <Form.Group>
            <Form.Label>Excel File</Form.Label>
            <Form.Control 
              type="file" 
              accept=".xlsx,.xls,.csv" 
              onChange={handleFileChange} 
              disabled={isLoading}
            />
            <small className="text-muted">
              File should have columns: name, phone, email,source, assigned_by,company etc.
            </small>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Close
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                <span className="ml-2">Importing...</span>
              </>
            ) : 'Import Leads'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ImportLeadsModal;
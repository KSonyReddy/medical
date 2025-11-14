const express = require('express');
const cors = require('cors');
const path = require('path');
const HealthDatabase = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const db = new HealthDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/add-patient', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'add-patient.html'));
});

app.get('/medical-reports', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'medical-reports.html'));
});

app.get('/export-data', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'export-data.html'));
});

// API Routes

// Patient routes
app.get('/api/patients', (req, res) => {
    try {
        const patients = db.getAllPatients();
        res.json({ success: true, data: patients });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/patients/:id', (req, res) => {
    try {
        const patient = db.getPatient(parseInt(req.params.id));
        if (patient) {
            res.json({ success: true, data: patient });
        } else {
            res.status(404).json({ success: false, error: 'Patient not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/patients', (req, res) => {
    try {
        const { name, patientId, age, gender, village, phone, emergencyContact } = req.body;
        
        if (!name || !patientId) {
            return res.status(400).json({ success: false, error: 'Name and Patient ID are required' });
        }
        
        // Check if patient ID already exists
        const existingPatient = db.getPatientByPatientId(patientId);
        if (existingPatient) {
            return res.status(400).json({ success: false, error: 'Patient ID already exists' });
        }
        
        const id = db.addPatient({ name, patientId, age, gender, village, phone, emergencyContact });
        res.json({ success: true, data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/patients/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const updateData = req.body;
        
        const result = db.updatePatient(id, updateData);
        if (result.changes > 0) {
            res.json({ success: true, message: 'Patient updated successfully' });
        } else {
            res.status(404).json({ success: false, error: 'Patient not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/patients/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const result = db.deletePatient(id);
        if (result.changes > 0) {
            res.json({ success: true, message: 'Patient deleted successfully' });
        } else {
            res.status(404).json({ success: false, error: 'Patient not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Medical records routes
app.get('/api/patients/:id/records', (req, res) => {
    try {
        const patientId = parseInt(req.params.id);
        const records = db.getPatientRecords(patientId);
        res.json({ success: true, data: records });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/records', (req, res) => {
    try {
        const records = db.getAllRecords();
        res.json({ success: true, data: records });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/records', (req, res) => {
    try {
        const { patientId, visitDate, doctorName, diagnosis, treatment, prescription, notes } = req.body;
        
        if (!patientId || !visitDate) {
            return res.status(400).json({ success: false, error: 'Patient ID and visit date are required' });
        }
        
        const id = db.addRecord({ patientId, visitDate, doctorName, diagnosis, treatment, prescription, notes });
        res.json({ success: true, data: { id } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/records/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const updateData = req.body;
        
        const result = db.updateRecord(id, updateData);
        if (result.changes > 0) {
            res.json({ success: true, message: 'Record updated successfully' });
        } else {
            res.status(404).json({ success: false, error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/records/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const result = db.deleteRecord(id);
        if (result.changes > 0) {
            res.json({ success: true, message: 'Record deleted successfully' });
        } else {
            res.status(404).json({ success: false, error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search routes
app.get('/api/search/patients', (req, res) => {
    try {
        const query = req.query.q;
        if (!query) {
            return res.status(400).json({ success: false, error: 'Search query is required' });
        }
        
        const results = db.searchPatients(query);
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Statistics route
app.get('/api/statistics', (req, res) => {
    try {
        const stats = db.getStatistics();
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Backup and restore routes
app.get('/api/backup', (req, res) => {
    try {
        const data = db.exportAllData();
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/restore', (req, res) => {
    try {
        const data = req.body;
        db.importData(data);
        res.json({ success: true, message: 'Data restored successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Rural Health Records Server running on http://localhost:${PORT}`);
    console.log(`Database: health_records.db`);
    console.log(`Available pages:`);
    console.log(`- Main: http://localhost:${PORT}`);
    console.log(`- Add Patient: http://localhost:${PORT}/add-patient`);
    console.log(`- Medical Reports: http://localhost:${PORT}/medical-reports`);
    console.log(`- Export Data: http://localhost:${PORT}/export-data`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close();
    process.exit(0);
});
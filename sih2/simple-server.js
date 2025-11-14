const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Simple in-memory database
let patients = [];
let medicalRecords = [];
let nextPatientId = 1;
let nextRecordId = 1;

// Load data from file if exists
function loadData() {
    try {
        if (fs.existsSync('data.json')) {
            const data = JSON.parse(fs.readFileSync('data.json', 'utf8'));
            patients = data.patients || [];
            medicalRecords = data.records || [];
            nextPatientId = Math.max(...patients.map(p => p.id), 0) + 1;
            nextRecordId = Math.max(...medicalRecords.map(r => r.id), 0) + 1;
        }
    } catch (error) {
        console.log('No existing data found, starting fresh');
    }
}

// Save data to file
function saveData() {
    const data = { patients, medicalRecords };
    fs.writeFileSync('data.json', JSON.stringify(data, null, 2));
}

// Initialize data
loadData();

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Serve static files
    if (pathname === '/' || pathname === '/index.html') {
        serveFile(res, 'public/index.html');
    } else if (pathname === '/add-patient') {
        serveFile(res, 'public/add-patient.html');
    } else if (pathname === '/medical-reports') {
        serveFile(res, 'public/medical-reports.html');
    } else if (pathname === '/search-patients') {
        serveFile(res, 'public/search-patients.html');
    } else if (pathname === '/export-data') {
        serveFile(res, 'public/export-data.html');
    }
    // API endpoints
    else if (pathname === '/api/patients' && method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: patients }));
    }
    else if (pathname === '/api/patients' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const patientData = JSON.parse(body);
                const newPatient = {
                    id: nextPatientId++,
                    patient_id: patientData.patientId,
                    name: patientData.name,
                    age: patientData.age,
                    gender: patientData.gender,
                    village: patientData.village,
                    phone: patientData.phone,
                    emergency_contact: patientData.emergencyContact,
                    created_at: new Date().toISOString()
                };
                patients.push(newPatient);
                saveData();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: { id: newPatient.id } }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
    }
    else if (pathname.startsWith('/api/patients/') && method === 'GET') {
        const id = parseInt(pathname.split('/')[3]);
        const patient = patients.find(p => p.id === id);
        if (patient) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, data: patient }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: 'Patient not found' }));
        }
    }
    else if (pathname.startsWith('/api/patients/') && method === 'DELETE') {
        const id = parseInt(pathname.split('/')[3]);
        const index = patients.findIndex(p => p.id === id);
        if (index !== -1) {
            patients.splice(index, 1);
            medicalRecords = medicalRecords.filter(r => r.patient_id !== id);
            saveData();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, message: 'Patient deleted successfully' }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: 'Patient not found' }));
        }
    }
    else if (pathname.startsWith('/api/patients/') && pathname.endsWith('/records') && method === 'GET') {
        const patientId = parseInt(pathname.split('/')[3]);
        const records = medicalRecords.filter(r => r.patient_id === patientId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: records }));
    }
    else if (pathname === '/api/records' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const recordData = JSON.parse(body);
                const newRecord = {
                    id: nextRecordId++,
                    patient_id: recordData.patientId,
                    visit_date: recordData.visitDate,
                    doctor_name: recordData.doctorName,
                    diagnosis: recordData.diagnosis,
                    treatment: recordData.treatment,
                    prescription: recordData.prescription,
                    notes: recordData.notes,
                    created_at: new Date().toISOString()
                };
                medicalRecords.push(newRecord);
                saveData();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: { id: newRecord.id } }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
    }
    else if (pathname.startsWith('/api/records/') && method === 'DELETE') {
        const id = parseInt(pathname.split('/')[3]);
        const index = medicalRecords.findIndex(r => r.id === id);
        if (index !== -1) {
            medicalRecords.splice(index, 1);
            saveData();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, message: 'Record deleted successfully' }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: 'Record not found' }));
        }
    }
    else if (pathname === '/api/statistics' && method === 'GET') {
        const maleCount = patients.filter(p => p.gender === 'male').length;
        const femaleCount = patients.filter(p => p.gender === 'female').length;
        const stats = {
            totalPatients: patients.length,
            totalRecords: medicalRecords.length,
            genderStats: [
                { gender: 'male', count: maleCount },
                { gender: 'female', count: femaleCount }
            ]
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: stats }));
    }
    else if (pathname === '/api/backup' && method === 'GET') {
        const data = {
            patients,
            records: medicalRecords,
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data }));
    }
    else if (pathname === '/api/restore' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                patients = data.patients || [];
                medicalRecords = data.records || [];
                nextPatientId = Math.max(...patients.map(p => p.id), 0) + 1;
                nextRecordId = Math.max(...medicalRecords.map(r => r.id), 0) + 1;
                saveData();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, message: 'Data restored successfully' }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: error.message }));
            }
        });
    }
    else {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - Page Not Found</h1>');
    }
});

function serveFile(res, filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
    } catch (error) {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - File Not Found</h1>');
    }
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🏥 Rural Health Records Server running on http://localhost:${PORT}`);
    console.log(`📊 Database: data.json (JSON file)`);
    console.log(`📱 Available pages:`);
    console.log(`   - Main Dashboard: http://localhost:${PORT}`);
    console.log(`   - Add Patient: http://localhost:${PORT}/add-patient`);
    console.log(`   - Medical Reports: http://localhost:${PORT}/medical-reports`);
    console.log(`   - Export Data: http://localhost:${PORT}/export-data`);
    console.log(`\n✅ Server started successfully!`);
    console.log(`🌐 Open your browser and go to: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    saveData();
    process.exit(0);
});

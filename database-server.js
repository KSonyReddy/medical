const fs = require('fs');
const path = require('path');

class DatabaseServer {
    constructor() {
        this.dataDir = './data';
        this.patientsFile = path.join(this.dataDir, 'patients.json');
        this.recordsFile = path.join(this.dataDir, 'records.json');
        this.init();
    }
    
    init() {
        // Create data directory if it doesn't exist
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
        
        // Initialize files if they don't exist
        if (!fs.existsSync(this.patientsFile)) {
            fs.writeFileSync(this.patientsFile, JSON.stringify([], null, 2));
        }
        
        if (!fs.existsSync(this.recordsFile)) {
            fs.writeFileSync(this.recordsFile, JSON.stringify([], null, 2));
        }
    }
    
    // Patient operations
    addPatient(patientData) {
        const patients = this.getPatients();
        const newPatient = {
            id: Date.now(),
            ...patientData,
            createdAt: new Date().toISOString()
        };
        patients.push(newPatient);
        this.savePatients(patients);
        return newPatient.id;
    }
    
    getPatients() {
        try {
            const data = fs.readFileSync(this.patientsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading patients:', error);
            return [];
        }
    }
    
    getPatient(id) {
        const patients = this.getPatients();
        return patients.find(p => p.id === id);
    }
    
    updatePatient(id, updateData) {
        const patients = this.getPatients();
        const index = patients.findIndex(p => p.id === id);
        if (index !== -1) {
            patients[index] = { ...patients[index], ...updateData, updatedAt: new Date().toISOString() };
            this.savePatients(patients);
            return true;
        }
        return false;
    }
    
    deletePatient(id) {
        const patients = this.getPatients();
        const filteredPatients = patients.filter(p => p.id !== id);
        this.savePatients(filteredPatients);
        
        // Also delete related records
        const records = this.getRecords();
        const filteredRecords = records.filter(r => r.patientId !== id);
        this.saveRecords(filteredRecords);
        
        return true;
    }
    
    savePatients(patients) {
        fs.writeFileSync(this.patientsFile, JSON.stringify(patients, null, 2));
    }
    
    // Medical records operations
    addRecord(recordData) {
        const records = this.getRecords();
        const newRecord = {
            id: Date.now(),
            ...recordData,
            createdAt: new Date().toISOString()
        };
        records.push(newRecord);
        this.saveRecords(records);
        return newRecord.id;
    }
    
    getRecords() {
        try {
            const data = fs.readFileSync(this.recordsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading records:', error);
            return [];
        }
    }
    
    getPatientRecords(patientId) {
        const records = this.getRecords();
        return records.filter(r => r.patientId === patientId);
    }
    
    updateRecord(id, updateData) {
        const records = this.getRecords();
        const index = records.findIndex(r => r.id === id);
        if (index !== -1) {
            records[index] = { ...records[index], ...updateData, updatedAt: new Date().toISOString() };
            this.saveRecords(records);
            return true;
        }
        return false;
    }
    
    deleteRecord(id) {
        const records = this.getRecords();
        const filteredRecords = records.filter(r => r.id !== id);
        this.saveRecords(filteredRecords);
        return true;
    }
    
    saveRecords(records) {
        fs.writeFileSync(this.recordsFile, JSON.stringify(records, null, 2));
    }
    
    // Search functionality
    searchPatients(query) {
        const patients = this.getPatients();
        const searchTerm = query.toLowerCase();
        return patients.filter(patient => 
            patient.name.toLowerCase().includes(searchTerm) ||
            patient.patientId.toLowerCase().includes(searchTerm) ||
            (patient.village && patient.village.toLowerCase().includes(searchTerm)) ||
            (patient.phone && patient.phone.includes(searchTerm))
        );
    }
    
    // Backup and restore
    exportAllData() {
        return {
            patients: this.getPatients(),
            records: this.getRecords(),
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    
    importData(data) {
        if (data.patients) {
            this.savePatients(data.patients);
        }
        if (data.records) {
            this.saveRecords(data.records);
        }
    }
    
    // Statistics
    getStatistics() {
        const patients = this.getPatients();
        const records = this.getRecords();
        
        return {
            totalPatients: patients.length,
            totalRecords: records.length,
            patientsByGender: this.getPatientsByGender(patients),
            patientsByVillage: this.getPatientsByVillage(patients),
            recentPatients: this.getRecentPatients(patients, 7),
            recentRecords: this.getRecentRecords(records, 7)
        };
    }
    
    getPatientsByGender(patients) {
        const genderCount = {};
        patients.forEach(patient => {
            const gender = patient.gender || 'Unknown';
            genderCount[gender] = (genderCount[gender] || 0) + 1;
        });
        return genderCount;
    }
    
    getPatientsByVillage(patients) {
        const villageCount = {};
        patients.forEach(patient => {
            const village = patient.village || 'Unknown';
            villageCount[village] = (villageCount[village] || 0) + 1;
        });
        return villageCount;
    }
    
    getRecentPatients(patients, days) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        return patients.filter(patient => new Date(patient.createdAt) > cutoffDate);
    }
    
    getRecentRecords(records, days) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        return records.filter(record => new Date(record.createdAt) > cutoffDate);
    }
}

module.exports = DatabaseServer;

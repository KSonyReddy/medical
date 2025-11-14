const Database = require('better-sqlite3');
const path = require('path');

class HealthDatabase {
    constructor() {
        this.db = new Database(path.join(__dirname, 'health_records.db'));
        this.init();
    }
    
    init() {
        // Create tables if they don't exist
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                age INTEGER,
                gender TEXT,
                village TEXT,
                phone TEXT,
                emergency_contact TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS medical_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL,
                visit_date DATE NOT NULL,
                doctor_name TEXT,
                diagnosis TEXT,
                treatment TEXT,
                prescription TEXT,
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients (id)
            );
            
            CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id);
            CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
            CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON medical_records(patient_id);
            CREATE INDEX IF NOT EXISTS idx_medical_records_visit_date ON medical_records(visit_date);
        `);
        
        console.log('Database initialized successfully');
    }
    
    // Patient operations
    addPatient(patientData) {
        const stmt = this.db.prepare(`
            INSERT INTO patients (patient_id, name, age, gender, village, phone, emergency_contact)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            patientData.patientId,
            patientData.name,
            patientData.age,
            patientData.gender,
            patientData.village,
            patientData.phone,
            patientData.emergencyContact
        );
        
        return result.lastInsertRowid;
    }
    
    getPatient(id) {
        const stmt = this.db.prepare('SELECT * FROM patients WHERE id = ?');
        return stmt.get(id);
    }
    
    getPatientByPatientId(patientId) {
        const stmt = this.db.prepare('SELECT * FROM patients WHERE patient_id = ?');
        return stmt.get(patientId);
    }
    
    getAllPatients() {
        const stmt = this.db.prepare('SELECT * FROM patients ORDER BY name');
        return stmt.all();
    }
    
    updatePatient(id, updateData) {
        const stmt = this.db.prepare(`
            UPDATE patients 
            SET name = ?, age = ?, gender = ?, village = ?, phone = ?, emergency_contact = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        return stmt.run(
            updateData.name,
            updateData.age,
            updateData.gender,
            updateData.village,
            updateData.phone,
            updateData.emergencyContact,
            id
        );
    }
    
    deletePatient(id) {
        // Delete related medical records first
        const deleteRecords = this.db.prepare('DELETE FROM medical_records WHERE patient_id = ?');
        deleteRecords.run(id);
        
        // Delete patient
        const deletePatient = this.db.prepare('DELETE FROM patients WHERE id = ?');
        return deletePatient.run(id);
    }
    
    searchPatients(query) {
        const stmt = this.db.prepare(`
            SELECT * FROM patients 
            WHERE name LIKE ? OR patient_id LIKE ? OR village LIKE ? OR phone LIKE ?
            ORDER BY name
        `);
        const searchTerm = `%${query}%`;
        return stmt.all(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    // Medical records operations
    addRecord(recordData) {
        const stmt = this.db.prepare(`
            INSERT INTO medical_records (patient_id, visit_date, doctor_name, diagnosis, treatment, prescription, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            recordData.patientId,
            recordData.visitDate,
            recordData.doctorName,
            recordData.diagnosis,
            recordData.treatment,
            recordData.prescription,
            recordData.notes
        );
        
        return result.lastInsertRowid;
    }
    
    getRecord(id) {
        const stmt = this.db.prepare('SELECT * FROM medical_records WHERE id = ?');
        return stmt.get(id);
    }
    
    getPatientRecords(patientId) {
        const stmt = this.db.prepare(`
            SELECT * FROM medical_records 
            WHERE patient_id = ? 
            ORDER BY visit_date DESC
        `);
        return stmt.all(patientId);
    }
    
    getAllRecords() {
        const stmt = this.db.prepare(`
            SELECT mr.*, p.name as patient_name, p.patient_id as patient_identifier
            FROM medical_records mr
            JOIN patients p ON mr.patient_id = p.id
            ORDER BY mr.visit_date DESC
        `);
        return stmt.all();
    }
    
    updateRecord(id, updateData) {
        const stmt = this.db.prepare(`
            UPDATE medical_records 
            SET visit_date = ?, doctor_name = ?, diagnosis = ?, treatment = ?, prescription = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        return stmt.run(
            updateData.visitDate,
            updateData.doctorName,
            updateData.diagnosis,
            updateData.treatment,
            updateData.prescription,
            updateData.notes,
            id
        );
    }
    
    deleteRecord(id) {
        const stmt = this.db.prepare('DELETE FROM medical_records WHERE id = ?');
        return stmt.run(id);
    }
    
    // Statistics
    getStatistics() {
        const patientCount = this.db.prepare('SELECT COUNT(*) as count FROM patients').get();
        const recordCount = this.db.prepare('SELECT COUNT(*) as count FROM medical_records').get();
        
        const genderStats = this.db.prepare(`
            SELECT gender, COUNT(*) as count 
            FROM patients 
            WHERE gender IS NOT NULL 
            GROUP BY gender
        `).all();
        
        const villageStats = this.db.prepare(`
            SELECT village, COUNT(*) as count 
            FROM patients 
            WHERE village IS NOT NULL 
            GROUP BY village 
            ORDER BY count DESC 
            LIMIT 10
        `).all();
        
        return {
            totalPatients: patientCount.count,
            totalRecords: recordCount.count,
            genderStats,
            villageStats
        };
    }
    
    // Export data
    exportAllData() {
        const patients = this.getAllPatients();
        const records = this.getAllRecords();
        
        return {
            patients,
            records,
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    
    // Import data
    importData(data) {
        const transaction = this.db.transaction(() => {
            // Clear existing data
            this.db.prepare('DELETE FROM medical_records').run();
            this.db.prepare('DELETE FROM patients').run();
            
            // Import patients
            if (data.patients) {
                const insertPatient = this.db.prepare(`
                    INSERT INTO patients (patient_id, name, age, gender, village, phone, emergency_contact, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `);
                
                data.patients.forEach(patient => {
                    insertPatient.run(
                        patient.patient_id,
                        patient.name,
                        patient.age,
                        patient.gender,
                        patient.village,
                        patient.phone,
                        patient.emergency_contact,
                        patient.created_at
                    );
                });
            }
            
            // Import records
            if (data.records) {
                const insertRecord = this.db.prepare(`
                    INSERT INTO medical_records (patient_id, visit_date, doctor_name, diagnosis, treatment, prescription, notes, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `);
                
                data.records.forEach(record => {
                    insertRecord.run(
                        record.patient_id,
                        record.visit_date,
                        record.doctor_name,
                        record.diagnosis,
                        record.treatment,
                        record.prescription,
                        record.notes,
                        record.created_at
                    );
                });
            }
        });
        
        transaction();
    }
    
    close() {
        this.db.close();
    }
}

module.exports = HealthDatabase;

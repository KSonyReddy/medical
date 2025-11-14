import Dexie from 'dexie';

export class Database {
    constructor() {
        this.db = new Dexie('RuralHealthRecords');
        this.setupSchema();
    }
    
    setupSchema() {
        this.db.version(1).stores({
            patients: '++id, patientId, name, age, gender, village, phone, createdAt, updatedAt',
            medicalRecords: '++id, patientId, visitDate, doctorName, diagnosis, treatment, prescription, notes, createdAt, updatedAt'
        });
    }
    
    async init() {
        try {
            await this.db.open();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
            throw error;
        }
    }
    
    // Patient operations
    async addPatient(patientData) {
        const patient = {
            ...patientData,
            updatedAt: new Date().toISOString()
        };
        
        return await this.db.patients.add(patient);
    }
    
    async getPatient(id) {
        return await this.db.patients.get(id);
    }
    
    async getAllPatients() {
        return await this.db.patients.orderBy('name').toArray();
    }
    
    async updatePatient(id, updateData) {
        const updatedData = {
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        
        await this.db.patients.update(id, updatedData);
    }
    
    async deletePatient(id) {
        // Delete related records first
        await this.db.medicalRecords.where('patientId').equals(id).delete();
        
        // Delete patient
        await this.db.patients.delete(id);
    }
    
    // Medical records operations
    async addRecord(recordData) {
        const record = {
            ...recordData,
            updatedAt: new Date().toISOString()
        };
        
        return await this.db.medicalRecords.add(record);
    }
    
    async getRecord(id) {
        return await this.db.medicalRecords.get(id);
    }
    
    async getPatientRecords(patientId) {
        return await this.db.medicalRecords
            .where('patientId')
            .equals(patientId)
            .orderBy('visitDate')
            .reverse()
            .toArray();
    }
    
    async updateRecord(id, updateData) {
        const updatedData = {
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        
        await this.db.medicalRecords.update(id, updatedData);
    }
    
    async deleteRecord(id) {
        await this.db.medicalRecords.delete(id);
    }
    
    // Data export/import
    async exportAllData() {
        const [patients, medicalRecords] = await Promise.all([
            this.db.patients.toArray(),
            this.db.medicalRecords.toArray()
        ]);
        
        return {
            patients,
            medicalRecords,
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    
    async importData(data) {
        const transaction = this.db.transaction('rw', [
            this.db.patients,
            this.db.medicalRecords
        ]);
        
        try {
            // Clear existing data
            await transaction.patients.clear();
            await transaction.medicalRecords.clear();
            
            // Import new data
            if (data.patients) {
                await transaction.patients.bulkAdd(data.patients);
            }
            if (data.medicalRecords) {
                await transaction.medicalRecords.bulkAdd(data.medicalRecords);
            }
            
            await transaction.complete();
        } catch (error) {
            await transaction.abort();
            throw error;
        }
    }
    
    async clearAllData() {
        await this.db.patients.clear();
        await this.db.medicalRecords.clear();
    }
    
    // Search functionality
    async searchPatients(query) {
        const searchTerm = query.toLowerCase();
        return await this.db.patients
            .filter(patient => 
                patient.name.toLowerCase().includes(searchTerm) ||
                patient.patientId.toLowerCase().includes(searchTerm) ||
                (patient.village && patient.village.toLowerCase().includes(searchTerm)) ||
                (patient.phone && patient.phone.includes(searchTerm))
            )
            .toArray();
    }
    
    // Statistics
    async getStatistics() {
        const [patientCount, recordCount] = await Promise.all([
            this.db.patients.count(),
            this.db.medicalRecords.count()
        ]);
        
        return {
            patients: patientCount,
            medicalRecords: recordCount
        };
    }
    
    // Close database
    async close() {
        await this.db.close();
    }
}
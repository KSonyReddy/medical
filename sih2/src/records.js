export class RecordManager {
    constructor(database) {
        this.db = database;
    }
    
    async addRecord(recordData) {
        // Validate required fields
        if (!recordData.patientId || !recordData.visitDate) {
            throw new Error('Patient ID and visit date are required');
        }
        
        // Validate date format
        if (!this.isValidDate(recordData.visitDate)) {
            throw new Error('Invalid date format. Use YYYY-MM-DD');
        }
        
        // Format the record data
        const formattedData = this.formatRecordData(recordData);
        
        return await this.db.addRecord(formattedData);
    }
    
    async getPatientRecords(patientId) {
        return await this.db.getPatientRecords(patientId);
    }
    
    async getRecord(id) {
        return await this.db.db.medicalRecords.get(id);
    }
    
    async updateRecord(id, updateData) {
        const formattedData = this.formatRecordData(updateData);
        return await this.db.updateRecord(id, formattedData);
    }
    
    async deleteRecord(id) {
        return await this.db.deleteRecord(id);
    }
    
    async getAllRecords() {
        return await this.db.db.medicalRecords
            .orderBy('visitDate')
            .reverse()
            .toArray();
    }
    
    async getRecordsByDateRange(startDate, endDate) {
        return await this.db.db.medicalRecords
            .where('visitDate')
            .between(startDate, endDate, true, true)
            .toArray();
    }
    
    async getRecordsByDoctor(doctorName) {
        return await this.db.db.medicalRecords
            .where('doctorName')
            .equals(doctorName)
            .toArray();
    }
    
    async getRecordsByDiagnosis(diagnosis) {
        return await this.db.db.medicalRecords
            .filter(record => 
                record.diagnosis && 
                record.diagnosis.toLowerCase().includes(diagnosis.toLowerCase())
            )
            .toArray();
    }
    
    async getRecentRecords(limit = 10) {
        return await this.db.db.medicalRecords
            .orderBy('createdAt')
            .reverse()
            .limit(limit)
            .toArray();
    }
    
    async searchRecords(query) {
        const searchTerm = query.toLowerCase();
        return await this.db.db.medicalRecords
            .filter(record => 
                (record.doctorName && record.doctorName.toLowerCase().includes(searchTerm)) ||
                (record.diagnosis && record.diagnosis.toLowerCase().includes(searchTerm)) ||
                (record.treatment && record.treatment.toLowerCase().includes(searchTerm)) ||
                (record.notes && record.notes.toLowerCase().includes(searchTerm))
            )
            .toArray();
    }
    
    formatRecordData(recordData) {
        return {
            patientId: recordData.patientId,
            visitDate: recordData.visitDate,
            doctorName: recordData.doctorName ? recordData.doctorName.trim() : null,
            diagnosis: recordData.diagnosis ? recordData.diagnosis.trim() : null,
            treatment: recordData.treatment ? recordData.treatment.trim() : null,
            prescription: recordData.prescription ? recordData.prescription.trim() : null,
            notes: recordData.notes ? recordData.notes.trim() : null,
            createdAt: recordData.createdAt || new Date().toISOString()
        };
    }
    
    isValidDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    async getRecordStatistics() {
        const records = await this.getAllRecords();
        
        const stats = {
            total: records.length,
            byMonth: {},
            byDoctor: {},
            byDiagnosis: {},
            recent: 0
        };
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        records.forEach(record => {
            // Monthly statistics
            const month = new Date(record.visitDate).toISOString().substr(0, 7);
            stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
            
            // Doctor statistics
            if (record.doctorName) {
                stats.byDoctor[record.doctorName] = (stats.byDoctor[record.doctorName] || 0) + 1;
            }
            
            // Diagnosis statistics
            if (record.diagnosis) {
                const diagnosis = record.diagnosis.toLowerCase();
                stats.byDiagnosis[diagnosis] = (stats.byDiagnosis[diagnosis] || 0) + 1;
            }
            
            // Recent records
            if (new Date(record.createdAt) > thirtyDaysAgo) {
                stats.recent++;
            }
        });
        
        return stats;
    }
    
    async getPatientRecordSummary(patientId) {
        const records = await this.getPatientRecords(patientId);
        
        if (records.length === 0) {
            return {
                totalVisits: 0,
                lastVisit: null,
                commonDiagnoses: [],
                doctors: [],
                recentPrescriptions: []
            };
        }
        
        // Sort by visit date
        const sortedRecords = records.sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));
        
        // Get common diagnoses
        const diagnosisCount = {};
        records.forEach(record => {
            if (record.diagnosis) {
                const diagnosis = record.diagnosis.toLowerCase();
                diagnosisCount[diagnosis] = (diagnosisCount[diagnosis] || 0) + 1;
            }
        });
        
        const commonDiagnoses = Object.entries(diagnosisCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([diagnosis, count]) => ({ diagnosis, count }));
        
        // Get unique doctors
        const doctors = [...new Set(records
            .filter(record => record.doctorName)
            .map(record => record.doctorName)
        )];
        
        // Get recent prescriptions
        const recentPrescriptions = records
            .filter(record => record.prescription)
            .slice(0, 5)
            .map(record => ({
                date: record.visitDate,
                prescription: record.prescription,
                doctor: record.doctorName
            }));
        
        return {
            totalVisits: records.length,
            lastVisit: sortedRecords[0].visitDate,
            commonDiagnoses,
            doctors,
            recentPrescriptions
        };
    }
    
    async exportPatientRecords(patientId) {
        const records = await this.getPatientRecords(patientId);
        const patient = await this.db.getPatient(patientId);
        
        return {
            patient: {
                name: patient.name,
                patientId: patient.patientId,
                age: patient.age,
                gender: patient.gender,
                village: patient.village,
                phone: patient.phone
            },
            records: records.map(record => ({
                visitDate: record.visitDate,
                doctorName: record.doctorName,
                diagnosis: record.diagnosis,
                treatment: record.treatment,
                prescription: record.prescription,
                notes: record.notes
            })),
            exportDate: new Date().toISOString()
        };
    }
}

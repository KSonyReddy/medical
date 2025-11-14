export class PatientManager {
    constructor(database) {
        this.db = database;
    }
    
    async addPatient(patientData) {
        // Validate required fields
        if (!patientData.name || !patientData.patientId) {
            throw new Error('Name and Patient ID are required');
        }
        
        // Check if patient ID already exists
        const existingPatient = await this.db.db.patients
            .where('patientId')
            .equals(patientData.patientId)
            .first();
            
        if (existingPatient) {
            throw new Error('Patient ID already exists');
        }
        
        // Generate unique ID if not provided
        if (!patientData.id) {
            patientData.id = this.generatePatientId();
        }
        
        return await this.db.addPatient(patientData);
    }
    
    async getPatient(id) {
        return await this.db.getPatient(id);
    }
    
    async getAllPatients() {
        return await this.db.getAllPatients();
    }
    
    async updatePatient(id, updateData) {
        return await this.db.updatePatient(id, updateData);
    }
    
    async deletePatient(id) {
        return await this.db.deletePatient(id);
    }
    
    async searchPatients(query) {
        if (!query || query.trim() === '') {
            return await this.getAllPatients();
        }
        
        return await this.db.searchPatients(query);
    }
    
    async getPatientByPatientId(patientId) {
        return await this.db.db.patients
            .where('patientId')
            .equals(patientId)
            .first();
    }
    
    async getPatientsByVillage(village) {
        return await this.db.db.patients
            .where('village')
            .equals(village)
            .toArray();
    }
    
    async getPatientsByAgeRange(minAge, maxAge) {
        return await this.db.db.patients
            .where('age')
            .between(minAge, maxAge, true, true)
            .toArray();
    }
    
    async getRecentPatients(limit = 10) {
        return await this.db.db.patients
            .orderBy('createdAt')
            .reverse()
            .limit(limit)
            .toArray();
    }
    
    generatePatientId() {
        // Generate a unique patient ID
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `PAT-${timestamp}-${random}`.toUpperCase();
    }
    
    validatePatientData(patientData) {
        const errors = [];
        
        if (!patientData.name || patientData.name.trim() === '') {
            errors.push('Name is required');
        }
        
        if (!patientData.patientId || patientData.patientId.trim() === '') {
            errors.push('Patient ID is required');
        }
        
        if (patientData.age && (patientData.age < 0 || patientData.age > 120)) {
            errors.push('Age must be between 0 and 120');
        }
        
        if (patientData.phone && !this.isValidPhoneNumber(patientData.phone)) {
            errors.push('Invalid phone number format');
        }
        
        if (patientData.gender && !['male', 'female', 'other'].includes(patientData.gender)) {
            errors.push('Invalid gender selection');
        }
        
        return errors;
    }
    
    isValidPhoneNumber(phone) {
        // Basic phone number validation for Indian numbers
        const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }
    
    formatPatientData(patientData) {
        return {
            name: patientData.name.trim(),
            patientId: patientData.patientId.trim().toUpperCase(),
            age: patientData.age ? parseInt(patientData.age) : null,
            gender: patientData.gender || null,
            village: patientData.village ? patientData.village.trim() : null,
            phone: patientData.phone ? patientData.phone.trim() : null,
            emergencyContact: patientData.emergencyContact ? patientData.emergencyContact.trim() : null,
            createdAt: patientData.createdAt || new Date().toISOString()
        };
    }
    
    async getPatientStatistics() {
        const patients = await this.getAllPatients();
        
        const stats = {
            total: patients.length,
            byGender: {},
            byAgeGroup: {
                '0-18': 0,
                '19-35': 0,
                '36-60': 0,
                '60+': 0
            },
            byVillage: {},
            recent: 0
        };
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        patients.forEach(patient => {
            // Gender statistics
            if (patient.gender) {
                stats.byGender[patient.gender] = (stats.byGender[patient.gender] || 0) + 1;
            }
            
            // Age group statistics
            if (patient.age) {
                if (patient.age <= 18) {
                    stats.byAgeGroup['0-18']++;
                } else if (patient.age <= 35) {
                    stats.byAgeGroup['19-35']++;
                } else if (patient.age <= 60) {
                    stats.byAgeGroup['36-60']++;
                } else {
                    stats.byAgeGroup['60+']++;
                }
            }
            
            // Village statistics
            if (patient.village) {
                stats.byVillage[patient.village] = (stats.byVillage[patient.village] || 0) + 1;
            }
            
            // Recent patients
            if (new Date(patient.createdAt) > thirtyDaysAgo) {
                stats.recent++;
            }
        });
        
        return stats;
    }
}

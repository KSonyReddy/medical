import './styles.css';
import { Database } from './database.js';

class RuralHealthRecords {
    constructor() {
        this.db = new Database();
        this.currentPatient = null;
        this.init();
    }
    
    async init() {
        // Initialize database
        await this.db.init();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load initial data
        await this.loadPatients();
        
        // Check connection status
        this.updateConnectionStatus();
        
        console.log('Rural Health Records App initialized');
    }
    
    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });
        
        // Patient form
        document.getElementById('patientForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addPatient();
        });
        
        // Search functionality
        document.getElementById('searchPatients').addEventListener('input', (e) => {
            this.searchPatients(e.target.value);
        });
        
        // Backup buttons
        document.getElementById('exportData').addEventListener('click', () => {
            this.exportData();
        });
        
        document.getElementById('importData').addEventListener('click', () => {
            this.importData();
        });
        
        document.getElementById('clearData').addEventListener('click', () => {
            this.clearData();
        });
        
        // Connection status monitoring
        window.addEventListener('online', () => {
            this.updateConnectionStatus();
        });
        
        window.addEventListener('offline', () => {
            this.updateConnectionStatus();
        });
    }
    
    switchTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Remove active class from all tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab content
        document.getElementById(tabName).classList.add('active');
        
        // Add active class to selected tab
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Load tab-specific data
        if (tabName === 'patients') {
            this.loadPatients();
        } else if (tabName === 'records' && this.currentPatient) {
            this.loadPatientRecords(this.currentPatient.id);
        }
    }
    
    async loadPatients() {
        try {
            const patients = await this.db.getAllPatients();
            this.displayPatients(patients);
        } catch (error) {
            console.error('Error loading patients:', error);
            this.showError('Failed to load patients');
        }
    }
    
    displayPatients(patients) {
        const patientList = document.getElementById('patientList');
        
        if (patients.length === 0) {
            patientList.innerHTML = `
                <div class="empty-state">
                    <div>👥</div>
                    <h3>No patients found</h3>
                    <p>Add your first patient to get started</p>
                </div>
            `;
            return;
        }
        
        patientList.innerHTML = patients.map(patient => `
            <div class="patient-item" data-patient-id="${patient.id}">
                <div class="patient-info">
                    <h4>${patient.name}</h4>
                    <p>ID: ${patient.patientId} | Age: ${patient.age || 'N/A'} | Village: ${patient.village || 'N/A'}</p>
                    <p>Phone: ${patient.phone || 'N/A'}</p>
                </div>
                <div class="patient-actions">
                    <button class="btn btn-primary btn-sm" onclick="app.viewPatient(${patient.id})">View Records</button>
                    <button class="btn btn-secondary btn-sm" onclick="app.editPatient(${patient.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="app.deletePatient(${patient.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }
    
    async addPatient() {
        const formData = {
            name: document.getElementById('patientName').value,
            patientId: document.getElementById('patientId').value,
            age: parseInt(document.getElementById('age').value) || null,
            gender: document.getElementById('gender').value,
            village: document.getElementById('village').value,
            phone: document.getElementById('phone').value,
            createdAt: new Date().toISOString()
        };
        
        try {
            await this.db.addPatient(formData);
            this.showSuccess('Patient added successfully');
            document.getElementById('patientForm').reset();
            this.loadPatients();
        } catch (error) {
            console.error('Error adding patient:', error);
            this.showError('Failed to add patient');
        }
    }
    
    async viewPatient(patientId) {
        try {
            const patient = await this.db.getPatient(patientId);
            this.currentPatient = patient;
            this.switchTab('records');
            await this.loadPatientRecords(patientId);
        } catch (error) {
            console.error('Error loading patient:', error);
            this.showError('Failed to load patient records');
        }
    }
    
    async loadPatientRecords(patientId) {
        try {
            const records = await this.db.getPatientRecords(patientId);
            this.displayPatientRecords(records);
        } catch (error) {
            console.error('Error loading records:', error);
            this.showError('Failed to load medical records');
        }
    }
    
    displayPatientRecords(records) {
        const recordsList = document.getElementById('recordsList');
        
        if (records.length === 0) {
            recordsList.innerHTML = `
                <div class="empty-state">
                    <div>📋</div>
                    <h3>No records found</h3>
                    <p>Add the first medical record for this patient</p>
                </div>
            `;
            return;
        }
        
        recordsList.innerHTML = records.map(record => `
            <div class="record-item">
                <div class="record-date">${this.formatDate(record.visitDate)}</div>
                <div class="record-details">
                    <p><strong>Doctor:</strong> ${record.doctorName || 'N/A'}</p>
                    <p><strong>Diagnosis:</strong> ${record.diagnosis || 'N/A'}</p>
                    <p><strong>Treatment:</strong> ${record.treatment || 'N/A'}</p>
                    <p><strong>Prescription:</strong> ${record.prescription || 'N/A'}</p>
                    <p><strong>Notes:</strong> ${record.notes || 'N/A'}</p>
                </div>
                <div class="record-actions">
                    <button class="btn btn-secondary btn-sm" onclick="app.editRecord(${record.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteRecord(${record.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }
    
    async addRecord() {
        if (!this.currentPatient) {
            this.showError('Please select a patient first');
            return;
        }
        
        const recordData = {
            patientId: this.currentPatient.id,
            visitDate: prompt('Visit Date (YYYY-MM-DD):', new Date().toISOString().split('T')[0]),
            doctorName: prompt('Doctor Name:'),
            diagnosis: prompt('Diagnosis:'),
            treatment: prompt('Treatment:'),
            prescription: prompt('Prescription:'),
            notes: prompt('Additional Notes:'),
            createdAt: new Date().toISOString()
        };
        
        if (recordData.visitDate) {
            try {
                await this.db.addRecord(recordData);
                this.showSuccess('Record added successfully');
                this.loadPatientRecords(this.currentPatient.id);
            } catch (error) {
                console.error('Error adding record:', error);
                this.showError('Failed to add record');
            }
        }
    }
    
    async editPatient(patientId) {
        const patient = await this.db.getPatient(patientId);
        
        // Pre-fill form with existing data
        document.getElementById('patientName').value = patient.name;
        document.getElementById('patientId').value = patient.patientId;
        document.getElementById('age').value = patient.age || '';
        document.getElementById('gender').value = patient.gender || '';
        document.getElementById('village').value = patient.village || '';
        document.getElementById('phone').value = patient.phone || '';
        
        // Switch to add patient tab for editing
        this.switchTab('add-patient');
        
        // Change form behavior to update instead of add
        const form = document.getElementById('patientForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            this.updatePatient(patientId);
        };
        
        // Change button text
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update Patient';
    }
    
    async updatePatient(patientId) {
        const formData = {
            name: document.getElementById('patientName').value,
            patientId: document.getElementById('patientId').value,
            age: parseInt(document.getElementById('age').value) || null,
            gender: document.getElementById('gender').value,
            village: document.getElementById('village').value,
            phone: document.getElementById('phone').value,
            updatedAt: new Date().toISOString()
        };
        
        try {
            await this.db.updatePatient(patientId, formData);
            this.showSuccess('Patient updated successfully');
            document.getElementById('patientForm').reset();
            this.loadPatients();
            
            // Reset form behavior
            const form = document.getElementById('patientForm');
            form.onsubmit = (e) => {
                e.preventDefault();
                this.addPatient();
            };
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Add Patient';
        } catch (error) {
            console.error('Error updating patient:', error);
            this.showError('Failed to update patient');
        }
    }
    
    async deletePatient(patientId) {
        if (confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
            try {
                await this.db.deletePatient(patientId);
                this.showSuccess('Patient deleted successfully');
                this.loadPatients();
            } catch (error) {
                console.error('Error deleting patient:', error);
                this.showError('Failed to delete patient');
            }
        }
    }
    
    async editRecord(recordId) {
        const record = await this.db.getRecord(recordId);
        
        const updatedData = {
            visitDate: prompt('Visit Date (YYYY-MM-DD):', record.visitDate),
            doctorName: prompt('Doctor Name:', record.doctorName || ''),
            diagnosis: prompt('Diagnosis:', record.diagnosis || ''),
            treatment: prompt('Treatment:', record.treatment || ''),
            prescription: prompt('Prescription:', record.prescription || ''),
            notes: prompt('Additional Notes:', record.notes || ''),
            updatedAt: new Date().toISOString()
        };
        
        try {
            await this.db.updateRecord(recordId, updatedData);
            this.showSuccess('Record updated successfully');
            this.loadPatientRecords(this.currentPatient.id);
        } catch (error) {
            console.error('Error updating record:', error);
            this.showError('Failed to update record');
        }
    }
    
    async deleteRecord(recordId) {
        if (confirm('Are you sure you want to delete this record?')) {
            try {
                await this.db.deleteRecord(recordId);
                this.showSuccess('Record deleted successfully');
                this.loadPatientRecords(this.currentPatient.id);
            } catch (error) {
                console.error('Error deleting record:', error);
                this.showError('Failed to delete record');
            }
        }
    }
    
    searchPatients(query) {
        const patientItems = document.querySelectorAll('.patient-item');
        const searchTerm = query.toLowerCase();
        
        patientItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(searchTerm) ? 'block' : 'none';
        });
    }
    
    updateConnectionStatus() {
        const statusIndicator = document.getElementById('statusIndicator');
        const statusText = document.getElementById('statusText');
        
        if (navigator.onLine) {
            statusIndicator.className = 'status-indicator status-online';
            statusText.textContent = '🟢 Online - Data saved locally and can sync when needed';
        } else {
            statusIndicator.className = 'status-indicator status-offline';
            statusText.textContent = '🔴 Offline - Data saved locally, works without internet';
        }
    }
    
    async exportData() {
        try {
            const data = await this.db.exportAllData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `health-records-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            this.showSuccess('Data exported successfully');
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showError('Failed to export data');
        }
    }
    
    async importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    const text = await file.text();
                    const data = JSON.parse(text);
                    await this.db.importData(data);
                    this.showSuccess('Data imported successfully');
                    this.loadPatients();
                } catch (error) {
                    console.error('Error importing data:', error);
                    this.showError('Failed to import data');
                }
            }
        };
        input.click();
    }
    
    async clearData() {
        if (confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
            try {
                await this.db.clearAllData();
                this.showSuccess('All data cleared successfully');
                this.loadPatients();
            } catch (error) {
                console.error('Error clearing data:', error);
                this.showError('Failed to clear data');
            }
        }
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#dc3545' : '#28a745'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            font-weight: 500;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new RuralHealthRecords();
});
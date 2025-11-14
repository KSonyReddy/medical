# Rural Health Records - Offline Digital Health Records

A Progressive Web App (PWA) designed specifically for rural healthcare in Nabha and surrounding areas. This application provides offline-first digital health records management for patients who have limited or unreliable internet connectivity.

## Features

### 🏥 Core Functionality
- **Offline-First Design**: Works completely offline, no internet required
- **Patient Management**: Add, edit, view, and delete patient records
- **Medical Records**: Store and manage medical history, diagnoses, treatments, and prescriptions
- **Data Export/Import**: Backup and restore data for device transfers
- **Search Functionality**: Quickly find patients by name, ID, village, or phone number

### 📱 Technical Features
- **Progressive Web App**: Installable on mobile devices
- **IndexedDB Storage**: Local database for reliable offline storage
- **Responsive Design**: Works on mobile phones, tablets, and computers
- **Data Persistence**: All data saved locally and persists between sessions

## Problem Solved

This application addresses the critical healthcare challenge in Nabha where:
- Only 11 out of 23 sanctioned doctors are available at the Civil Hospital
- Patients from 173 villages travel long distances for medical care
- Poor internet connectivity makes online systems unreliable
- Medical records are often lost or inaccessible

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation Steps

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd rural-health-records
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Serve production build**
   ```bash
   npm start
   ```

## Usage

### For Healthcare Workers

1. **Add Patients**
   - Click "Add Patient" tab
   - Fill in patient details (name, ID, age, gender, village, phone)
   - Click "Add Patient" to save

2. **View Patient Records**
   - Go to "Patients" tab
   - Click "View Records" next to any patient
   - View all medical history and records

3. **Add Medical Records**
   - Select a patient and go to "Medical Records" tab
   - Click "Add Record" to add new visit information
   - Include diagnosis, treatment, prescription, and notes

4. **Search Patients**
   - Use the search box in the Patients tab
   - Search by name, patient ID, village, or phone number

5. **Backup Data**
   - Go to "Backup & Export" tab
   - Click "Export All Data" to download a backup file
   - Use "Import Data" to restore from backup

### For Patients

- Patients can view their own records when healthcare workers show them
- All data is stored locally on the device
- No internet connection required for normal operation

## Technical Architecture

### Database Schema
- **Patients Table**: Stores patient demographic information
- **Medical Records Table**: Stores visit history, diagnoses, treatments, prescriptions

### Offline Storage
- Uses IndexedDB via Dexie.js for reliable local storage
- Data persists between browser sessions
- No server dependency for core functionality

### PWA Features
- Service Worker for offline functionality
- Web App Manifest for installability
- Responsive design for mobile devices

## Data Security & Privacy

- All data stored locally on device
- No data sent to external servers
- Export/import functionality for data portability
- Clear data option for device cleanup

## Browser Compatibility

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### For Healthcare Centers

1. Build the application: `npm run build`
2. Deploy the `dist` folder to a web server
3. Ensure HTTPS is enabled for PWA functionality
4. Install on healthcare workers' devices

### For Offline Use

1. Access the application while online
2. Install as PWA on device
3. Application works completely offline after installation

## Support & Maintenance

### Data Backup
- Regular export of data recommended
- Store backup files securely
- Test import functionality periodically

### Updates
- Rebuild and redeploy for updates
- Data persists through updates
- Export data before major updates

## Future Enhancements

- Multi-language support (Hindi, Punjabi)
- Sync capability when internet available
- Advanced search and filtering
- Report generation
- Integration with local pharmacy systems

## License

MIT License - See LICENSE file for details

## Contact

For support or questions about this application, contact the development team.

---

**Note**: This application is designed specifically for the healthcare challenges in rural Punjab, particularly the Nabha region. It prioritizes offline functionality and ease of use for healthcare workers with limited technical resources.

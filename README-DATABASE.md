# Rural Health Records - Database Version

A robust, database-powered digital health records system for rural patients in Nabha and surrounding areas. This version stores all data in a secure database instead of local storage, ensuring data persistence and safety.

## 🗄️ Database Storage Features

### **Secure Data Storage:**
- **JSON File Database** - Data stored in structured JSON files
- **Persistent Storage** - Data survives browser restarts and system reboots
- **Automatic Backups** - Easy to backup and restore data
- **Data Integrity** - Structured data with validation

### **Database Structure:**
```
data/
├── patients.json    # Patient information
└── records.json     # Medical records
```

## 🚀 Installation & Setup

### **Prerequisites:**
- Node.js (v14 or higher)
- npm or yarn

### **Installation Steps:**

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the database server:**
   ```bash
   npm start
   ```

3. **Access the application:**
   - Open your browser and go to `http://localhost:3000`
   - The application will automatically connect to the database

## 📊 Database Features

### **Patient Management:**
- Add, edit, delete patients
- Search patients by ID, name, village, or phone
- All data stored in `data/patients.json`

### **Medical Records:**
- Store medical visit records
- Link records to specific patients
- All data stored in `data/records.json`

### **Data Safety:**
- **No Data Loss** - Data persists between sessions
- **Easy Backup** - Copy the `data` folder to backup
- **Data Export** - Export all data to JSON files
- **Data Import** - Restore from backup files

## 🔧 API Endpoints

The application provides a REST API for all operations:

### **Patients:**
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get specific patient
- `POST /api/patients` - Add new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### **Medical Records:**
- `GET /api/patients/:id/records` - Get patient records
- `POST /api/records` - Add new record
- `PUT /api/records/:id` - Update record
- `DELETE /api/records/:id` - Delete record

### **Search & Statistics:**
- `GET /api/search/patients?q=query` - Search patients
- `GET /api/statistics` - Get database statistics

### **Backup & Restore:**
- `GET /api/backup` - Export all data
- `POST /api/restore` - Import data

## 💾 Data Backup & Recovery

### **Automatic Backup:**
- Data is automatically saved to JSON files
- Files are located in the `data` directory
- Easy to copy and backup

### **Manual Backup:**
1. **Export via Web Interface:**
   - Go to "Backup & Export" tab
   - Click "Export All Data"
   - Download the JSON file

2. **File System Backup:**
   - Copy the entire `data` folder
   - Store in a safe location

### **Data Recovery:**
1. **Import via Web Interface:**
   - Go to "Backup & Export" tab
   - Click "Import Data"
   - Select your backup JSON file

2. **File System Recovery:**
   - Stop the server
   - Replace the `data` folder with your backup
   - Restart the server

## 🔒 Data Security

### **File Permissions:**
- Database files are stored locally
- Set appropriate file permissions
- Keep the `data` folder secure

### **Access Control:**
- Server runs on localhost by default
- Can be configured for network access
- No external dependencies

## 📱 Usage

### **For Healthcare Workers:**

1. **Start the Server:**
   ```bash
   npm start
   ```

2. **Open Browser:**
   - Go to `http://localhost:3000`
   - Application loads with database connection

3. **Add Patients:**
   - Click "Add Patient" tab
   - Fill in patient details
   - Data is saved to database

4. **View Records:**
   - Go to "Patients" tab
   - Click "View Records" for any patient
   - Add medical records as needed

5. **Search Patients:**
   - Use the search box to find patients
   - Download patient reports

### **Data Management:**
- All data is automatically saved to the database
- No risk of data loss from browser issues
- Easy to backup and restore

## 🛠️ Configuration

### **Server Configuration:**
- **Port:** Default 3000 (configurable via PORT environment variable)
- **Data Directory:** `./data` (configurable in `database-server.js`)
- **CORS:** Enabled for local development

### **Database Configuration:**
- **File Format:** JSON
- **Encoding:** UTF-8
- **Backup:** Automatic on every change

## 🔄 Migration from Local Storage

If you have data in the old local storage version:

1. **Export from old version:**
   - Open the old HTML file
   - Go to Backup & Export
   - Export all data

2. **Import to new version:**
   - Start the new database server
   - Go to Backup & Export
   - Import the data

## 📈 Advantages of Database Version

✅ **Data Persistence** - No data loss  
✅ **Easy Backup** - Simple file-based backup  
✅ **Data Integrity** - Structured and validated  
✅ **Scalability** - Can handle more data  
✅ **Reliability** - Server-based storage  
✅ **API Access** - Programmatic access to data  
✅ **Statistics** - Built-in analytics  
✅ **Search** - Advanced search capabilities  

## 🚨 Important Notes

- **Always backup your data** before making major changes
- **Keep the `data` folder secure** - it contains sensitive information
- **Regular backups** are recommended for important data
- **Test restore procedures** to ensure backups work

## 🆘 Troubleshooting

### **Server Won't Start:**
- Check if port 3000 is available
- Ensure Node.js is installed
- Run `npm install` to install dependencies

### **Data Not Loading:**
- Check if `data` folder exists
- Verify file permissions
- Check server console for errors

### **Backup/Restore Issues:**
- Ensure JSON file is valid
- Check file permissions
- Verify data format

---

**This database version ensures your health records are safely stored and never lost!** 🎉

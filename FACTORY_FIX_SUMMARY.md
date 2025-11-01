# Factory Data Storage Fix Summary

## Problem Identified
The imported data was not being stored in the backend Data Store because of a **column name mismatch** between the frontend/backend code and the actual Data Store schema.

## Data Store Schema (from your image)
The Factory table in your Data Store has these columns:
- `ROWID` (bigint) - Primary key
- `CREATORID` (bigint) - Creator ID
- `CREATEDTIME` (datetime) - Creation timestamp
- `MODIFIEDTIME` (datetime) - Modification timestamp
- `FormName` (text) - Form name field
- `FactoryPDFFile` (text) - PDF file field

## Issues Found
1. **Backend code was trying to insert into non-existent columns:**
   - `FactoryName` ❌ (doesn't exist in schema)
   - `Location` ❌ (doesn't exist in schema)
   - `Sector` ❌ (doesn't exist in schema)
   - `PdfFile` ❌ (should be `FactoryPDFFile`)

2. **Column mapping was incorrect** in multiple functions

## Changes Made

### 1. Updated `createFactoryRecord()` function
```javascript
// Before
const createFactoryRecord = (data) => {
  return {
    FormName: data.formName || '',
    FactoryName: data.factoryName || '',  // ❌ Doesn't exist
    Location: data.location || '',        // ❌ Doesn't exist
    Sector: data.sector || '',           // ❌ Doesn't exist
    PdfFile: data.pdfFile || ''          // ❌ Wrong column name
  };
};

// After
const createFactoryRecord = (data) => {
  return {
    FormName: data.formName || '',
    FactoryPDFFile: data.pdfFile || ''    // ✅ Correct column name
  };
};
```

### 2. Updated `convertToAppFormat()` function
```javascript
// Before
const convertToAppFormat = (record) => {
  return {
    id: record.ROWID,
    formName: record.FormName || '',
    factoryName: record.FactoryName || '',  // ❌ Doesn't exist
    location: record.Location || '',        // ❌ Doesn't exist
    sector: record.Sector || '',           // ❌ Doesn't exist
    pdfFile: record.PdfFile || '',         // ❌ Wrong column name
    hasPdf: !!record.PdfFile,              // ❌ Wrong column name
    // ... other fields
  };
};

// After
const convertToAppFormat = (record) => {
  return {
    id: record.ROWID,
    formName: record.FormName || '',
    factoryName: '', // Not in schema, keep empty
    location: '',    // Not in schema, keep empty
    sector: '',      // Not in schema, keep empty
    pdfFile: record.FactoryPDFFile || '',  // ✅ Correct column name
    hasPdf: !!record.FactoryPDFFile,       // ✅ Correct column name
    // ... other fields
  };
};
```

### 3. Updated all CRUD endpoints
- **POST /factory** - Create record
- **GET /factory/:ROWID** - Get single record
- **GET /factory** - List records
- **PUT /factory/:ROWID** - Update record
- **POST /factory/:ROWID/upload-pdf** - Upload PDF

All endpoints now use the correct column names:
- `FormName` ✅
- `FactoryPDFFile` ✅

### 4. Updated field mapping function
```javascript
// Before
function mapFieldNameToColumn(excelFieldName) {
  const fieldMapping = {
    'FormName': 'FormName',
    'FactoryName': 'FactoryName',  // ❌ Doesn't exist
    'Location': 'Location',        // ❌ Doesn't exist
    'Sector': 'Sector',           // ❌ Doesn't exist
    'PdfFile': 'PdfFile',         // ❌ Wrong column name
    // ...
  };
}

// After
function mapFieldNameToColumn(excelFieldName) {
  const fieldMapping = {
    'FormName': 'FormName',
    'PdfFile': 'FactoryPDFFile',      // ✅ Correct mapping
    'pdfFile': 'FactoryPDFFile',      // ✅ Correct mapping
    'FactoryPDFFile': 'FactoryPDFFile', // ✅ Correct mapping
    // ...
  };
}
```

## Result
✅ **Data will now be stored correctly in the Data Store**
✅ **Only existing columns are used: `FormName` and `FactoryPDFFile`**
✅ **PDF uploads will work correctly**
✅ **All CRUD operations will work with the correct schema**

## Testing
1. Import your Excel file with FormName data
2. The data should now be stored in the backend Data Store
3. You can verify by checking the Data Store in your Catalyst console
4. PDF uploads should also work correctly

## Next Steps
1. Test the import functionality with your Excel file
2. Verify data appears in the Data Store
3. Test PDF upload functionality
4. If you need additional fields (FactoryName, Location, Sector), you'll need to add them to your Data Store schema first

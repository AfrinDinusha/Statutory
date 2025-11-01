const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // For development, we'll mock the API responses since the backend runs on Catalyst
  app.use('/server', (req, res, next) => {
    console.log('API request:', req.method, req.url);
    
    // Mock responses for development
    if (req.url.includes('/assessment_function/assessment-report')) {
      if (req.method === 'GET') {
        // Mock GET response - return empty array for now
        res.json({
          status: 'success',
          data: {
            assessmentReports: [],
            total: 0,
            hasMore: false
          }
        });
        return;
      } else if (req.method === 'POST') {
        // Mock POST response
        res.json({
          status: 'success',
          data: {
            assessmentReport: {
              ROWID: Date.now(),
              Act: req.body.act,
              Description: req.body.description,
              MaximumMarks: req.body.maximumMarks,
              Applicability: req.body.applicability,
              CheckforRecords: req.body.checkforRecords,
              RecordCategory: req.body.recordCategory,
              ScoringCriteria: req.body.scoringCriteria,
              Level: req.body.level,
              MarksObtained: req.body.marksObtained,
              Remarks: req.body.remarks,
              Attachment1: req.body.attachment1,
              Attachment2: req.body.attachment2,
              Attachment3: req.body.attachment3,
              RejectedRemarks: req.body.rejectedRemarks,
              ListOfComplianceV2ID: req.body.listOfComplianceV2ID,
              CREATEDTIME: new Date().toISOString(),
              MODIFIEDTIME: new Date().toISOString()
            }
          }
        });
        return;
      } else if (req.method === 'DELETE') {
        // Mock DELETE response
        res.json({
          status: 'success',
          data: { id: req.params.ROWID }
        });
        return;
      }
    }
    
    // Handle actsbulk_function requests
    if (req.url.includes('/actsbulk_function/actsbulk')) {
      if (req.method === 'GET') {
        // Mock GET response for actsbulk data
        res.json({
          status: 'success',
          message: 'Acts bulk data retrieved successfully',
          data: [],
          count: 0
        });
        return;
      } else if (req.method === 'POST') {
        // Mock POST response for bulk import
        const body = req.body;
        if (Array.isArray(body)) {
          res.json({
            status: 'success',
            message: `Bulk import completed successfully. ${body.length} records added`,
            data: body.map((item, index) => ({
              id: Date.now() + index,
              ...item
            }))
          });
        } else {
          res.json({
            status: 'error',
            message: 'Request body must be an array for bulkImport action'
          });
        }
        return;
      }
    }
    
    // Handle certificate_function requests
    if (req.url.includes('/certificate_function/certificate')) {
      if (req.method === 'GET') {
        // Mock GET response for certificate data
        res.json({
          status: 'success',
          data: {
            certificateDetails: [
              {
                id: 1,
                GSTNo: 'TESTGST123456789',
                GSTDate: '2024-01-01',
                CompanyPANNo: 'TESTPAN123456',
                CompanyPANDate: '2024-01-01',
                IncorporationNo: 'INC123456789',
                IncorporationDate: '2024-01-01',
                MOANo: 'MOA123456789',
                MOADate: '2024-01-01',
                AOANo: 'AOA123456789',
                AOADate: '2024-01-01',
                EPFNo: 'EPF123456789',
                EPFDate: '2024-01-01',
                ESINo: 'ESI123456789',
                ESIDate: '2024-01-01',
                FactoryLicenseNo: 'FL123456789',
                FactoryLicenseDate: '2024-01-01',
                LAFNo: 'LAF123456789',
                LRFDate: '2024-01-01',
                PTNo: 'PT123456789',
                PTDate: '2024-01-01',
                GSTFile: null,
                CompanyPANFile: null,
                IncorporationFile: null,
                MOAFile: null,
                AOAFile: null,
                EPFFile: null,
                ESIFile: null,
                FactoryLicenseFile: null,
                LAFFile: null,
                PTFile: null,
                Form3TNNFHFile: null,
                createdTime: new Date().toISOString(),
                modifiedTime: new Date().toISOString()
              }
            ],
            total: 1,
            hasMore: false
          }
        });
        return;
      } else if (req.method === 'POST') {
        // Mock POST response for certificate creation
        res.json({
          status: 'success',
          data: {
            certificate: {
              ROWID: Date.now(),
              GSTNo: req.body.GSTNo,
              GSTDate: req.body.GSTDate,
              CompanyPANNo: req.body.CompanyPANNo,
              CompanyPANDate: req.body.CompanyPANDate,
              IncorporationNo: req.body.IncorporationNo,
              IncorporationDate: req.body.IncorporationDate,
              MOANo: req.body.MOANo,
              MOADate: req.body.MOADate,
              AOANo: req.body.AOANo,
              AOADate: req.body.AOADate,
              EPFNo: req.body.EPFNo,
              EPFDate: req.body.EPFDate,
              ESINo: req.body.ESINo,
              ESIDate: req.body.ESIDate,
              FactoryLicenseNo: req.body.FactoryLicenseNo,
              FactoryLicenseDate: req.body.FactoryLicenseDate,
              LAFNo: req.body.LAFNo,
              LRFDate: req.body.LRFDate,
              PTNo: req.body.PTNo,
              PTDate: req.body.PTDate,
              GSTFile: req.body.GSTFile,
              CompanyPANFile: req.body.CompanyPANFile,
              IncorporationFile: req.body.IncorporationFile,
              MOAFile: req.body.MOAFile,
              AOAFile: req.body.AOAFile,
              EPFFile: req.body.EPFFile,
              ESIFile: req.body.ESIFile,
              FactoryLicenseFile: req.body.FactoryLicenseFile,
              LAFFile: req.body.LAFFile,
              PTFile: req.body.PTFile,
              Form3TNNFHFile: req.body.Form3TNNFHFile,
              CREATEDTIME: new Date().toISOString(),
              MODIFIEDTIME: new Date().toISOString()
            }
          }
        });
        return;
      } else if (req.method === 'PUT') {
        // Mock PUT response for certificate update
        res.json({
          status: 'success',
          data: {
            certificate: {
              ROWID: req.params.ROWID,
              ...req.body,
              MODIFIEDTIME: new Date().toISOString()
            }
          }
        });
        return;
      } else if (req.method === 'DELETE') {
        // Mock DELETE response
        res.json({
          status: 'success',
          data: { id: req.params.ROWID }
        });
        return;
      }
    }
    
    // Handle certificate file upload requests
    if (req.url.includes('/certificate_function/certificate/upload/')) {
      if (req.method === 'POST') {
        // Mock file upload response
        res.json({
          status: 'success',
          fileId: `file_${Date.now()}`,
          fileName: req.files?.file?.name || 'uploaded_file'
        });
        return;
      }
    }
    
     // Handle certificate file download/view requests
     if (req.url.includes('/certificate_function/certificate/') && req.url.includes('/file/')) {
       if (req.method === 'GET') {
         // Check if this is a download request
         const isDownload = req.url.includes('download=true');
         
         // Create a mock PDF content with conversion information
         const mockPdfContent = Buffer.from(`%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 400
>>
stream
BT
/F1 14 Tf
72 750 Td
(Mock Certificate File) Tj
0 -25 Tf
/F1 10 Tf
(Converted to PDF: ${new Date().toISOString()}) Tj
0 -20 Td
(Original Format: Any uploaded format) Tj
0 -20 Td
(Download Mode: ${isDownload ? 'PDF Download' : 'Original View'}) Tj
0 -30 Td
(--- Document Content ---) Tj
0 -20 Td
(This is a mock PDF for development) Tj
0 -12 Td
(If you uploaded a Word document, this would show) Tj
0 -12 Td
(the actual text content from your document) Tj
0 -12 Td
(converted to PDF format for download) Tj
0 -20 Td
(--- End of Document ---) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000204 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
600
%%EOF`);
         
         // Set appropriate headers
         const headers = {
           'Content-Type': 'application/pdf',
           'Content-Length': mockPdfContent.length,
           'Cache-Control': 'no-cache',
           'Pragma': 'no-cache'
         };
         
         // Set Content-Disposition based on whether it's a download or view request
         if (isDownload) {
           headers['Content-Disposition'] = 'attachment; filename="converted_certificate.pdf"';
         } else {
           headers['Content-Disposition'] = 'inline; filename="original_file"';
         }
         
         res.writeHead(200, headers);
         res.end(mockPdfContent);
         return;
       }
     }
    
    // For other endpoints, return a generic response
    res.json({
      status: 'success',
      message: 'Mock response for development',
      data: {}
    });
  });
};

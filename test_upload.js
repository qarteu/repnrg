import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function uploadAllFiles() {
  const assetsDir = 'attached_assets';
  const files = fs.readdirSync(assetsDir).filter(f => 
    f.endsWith('.xlsx') || f.endsWith('.xls')
  );

  console.log(`Found ${files.length} Excel files to upload`);

  const formData = new FormData();
  
  for (const file of files) {
    const filePath = path.join(assetsDir, file);
    const fileStream = fs.createReadStream(filePath);
    formData.append('files', fileStream, file);
    console.log(`Added: ${file}`);
  }

  console.log('\nUploading files to server...');
  
  try {
    const response = await fetch('http://localhost:5000/api/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    console.log('\nUpload Result:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.success) {
      console.log('\n✓ All files processed successfully!');
      console.log(`✓ ML pipeline trained and anomalies detected`);
    } else {
      console.error('Upload failed:', result.error);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

uploadAllFiles();

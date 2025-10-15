import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function uploadSampleFiles() {
  const assetsDir = 'attached_assets';
  
  // Select a few representative files
  const sampleFiles = [
    'HistorianTable 1-2024_1760510579924.xlsx',  // Energy data
    'HistorianTable 2-2024_1760510579924.xlsx',  // More energy data
    'HistorianTable 3-2024_1760510579925.xlsx',  // Even more energy data
    'All Activities for Selected Date Range for Selected Building (GMCS July 2021 - May 2025) (1)_1760510579923.xls', // Schedule
  ];

  console.log(`Uploading ${sampleFiles.length} sample files for testing...\n`);

  const formData = new FormData();
  
  for (const file of sampleFiles) {
    const filePath = path.join(assetsDir, file);
    if (fs.existsSync(filePath)) {
      const fileStream = fs.createReadStream(filePath);
      formData.append('files', fileStream, file);
      console.log(`✓ Added: ${file}`);
    }
  }

  console.log('\n📤 Uploading to server...');
  
  try {
    const response = await fetch('http://localhost:5000/api/upload', {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('\n📊 Upload Result:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.success) {
      console.log('\n✅ SUCCESS!');
      console.log('✓ Files processed');
      console.log('✓ XGBoost model trained');
      console.log('✓ Anomalies detected');
      console.log('\n👉 Check the dashboard to see results!');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

uploadSampleFiles();

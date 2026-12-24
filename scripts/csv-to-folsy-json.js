/**
 * Convert CSV to FOLSY Product JSON Format
 * 
 * Usage:
 *   node scripts/csv-to-folsy-json.js input.csv output.json
 * 
 * CSV Format (each row is a variant):
 * name,description,brand,category,price,compareAtPrice,size,color,colorHex,sku,stock,imageUrl,details,tags
 */

const fs = require('fs');
const path = require('path');

// Parse CSV
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    rows.push(row);
  }
  
  return rows;
}

// Group variants by product name
function groupProducts(rows) {
  const products = {};
  
  rows.forEach(row => {
    const productName = row.name;
    
    if (!products[productName]) {
      products[productName] = {
        name: row.name,
        description: row.description || '',
        brand: row.brand || 'FOLSY',
        categorySlug: row.category,
        price: parseInt(row.price),
        compareAtPrice: row.compareAtPrice ? parseInt(row.compareAtPrice) : undefined,
        images: row.imageUrl ? [{ url: row.imageUrl, alt: row.name }] : [],
        details: row.details ? row.details.split('|') : [],
        tags: row.tags ? row.tags.split('|') : [],
        variants: []
      };
    }
    
    // Add variant
    products[productName].variants.push({
      sku: row.sku,
      size: row.size,
      color: row.color,
      colorHex: row.colorHex || '#000000',
      stock: parseInt(row.stock) || 0
    });
  });
  
  return Object.values(products);
}

// Main function
function convertCSVToJSON(inputFile, outputFile) {
  try {
    console.log('Reading CSV file:', inputFile);
    const csvContent = fs.readFileSync(inputFile, 'utf-8');
    
    console.log('Parsing CSV...');
    const rows = parseCSV(csvContent);
    
    console.log('Grouping products...');
    const products = groupProducts(rows);
    
    console.log('Writing JSON file:', outputFile);
    fs.writeFileSync(outputFile, JSON.stringify(products, null, 2));
    
    console.log('✅ Success!');
    console.log(`   Products: ${products.length}`);
    console.log(`   Total variants: ${rows.length}`);
    console.log(`   Output: ${outputFile}`);
    console.log('\nYou can now:');
    console.log('1. Open admin/bulk-import');
    console.log('2. Copy contents of ' + outputFile);
    console.log('3. Paste and import!');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// CLI
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Usage: node csv-to-folsy-json.js <input.csv> <output.json>');
  console.log('\nExample:');
  console.log('  node scripts/csv-to-folsy-json.js products.csv products.json');
  process.exit(1);
}

convertCSVToJSON(args[0], args[1]);

const https = require('https');
const fs = require('fs');

https.get('https://turkiyeapi.dev/api/v1/provinces', (resp) => {
  let data = '';
  resp.on('data', (chunk) => data += chunk);
  resp.on('end', () => {
    const json = JSON.parse(data);
    const result = json.data.map(p => ({
        name: p.name,
        districts: p.districts.map(d => d.name)
    }));
    fs.writeFileSync('src/iller.json', JSON.stringify(result));
    console.log('Done');
  });
}).on('error', (err) => console.error(err.message));

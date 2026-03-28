const fs = require('fs');
const pngToIco = require('png-to-ico');

pngToIco('public/logo.png')
  .then(buf => {
    fs.writeFileSync('public/logo.ico', buf);
    console.log('Successfully created public/logo.ico');
  })
  .catch(console.error);
import fs from 'fs';
import pngToIco from 'png-to-ico';

pngToIco('public/logo.png')
  .then(buf => {
    fs.writeFileSync('public/logo.ico', buf);
    console.log('Successfully created public/logo.ico');
  })
  .catch(console.error);
// Copies scripts/shared-rules.md into the end of every SKILL.md.
// Skills can't read a shared plugin file without a permission prompt, so each one carries its own copy.
const fs = require('fs');
const path = require('path');

const marker = '<!-- Shared rules: edit scripts/shared-rules.md, then run node scripts/sync-rules.js -->';
const read = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const rules = read(path.join(__dirname, 'shared-rules.md')).trim();
const skillsDir = path.join(__dirname, '..', 'plugins', 'ownit', 'skills');

for (const skill of fs.readdirSync(skillsDir)) {
  const file = path.join(skillsDir, skill, 'SKILL.md');
  const command = read(file).split(marker)[0].trim();
  fs.writeFileSync(file, `${command}\n\n${marker}\n\n${rules}\n`);
}

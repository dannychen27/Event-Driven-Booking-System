const { spawnSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');

const projects = [
  { name: 'Root', directory: '.' },
  { name: 'Frontend', directory: '3. frontend' },
  { name: 'Backend', directory: '4. backend' },
];

const severities = ['critical', 'high', 'moderate', 'low', 'info'];
const totals = {
  full: Object.fromEntries(severities.map((key) => [key, 0])),
  production: Object.fromEntries(severities.map((key) => [key, 0])),
};

let auditErrors = 0;

function runAudit(project, productionOnly) {
  const directory = path.resolve(project.directory);
  const label = productionOnly ? 'production-only' : 'full';

  if (!existsSync(path.join(directory, 'package-lock.json'))) {
    console.error(`FAIL: Missing package-lock.json for ${project.name}.`);
    auditErrors++;
    return;
  }

  const args = ['audit', '--json'];
  if (productionOnly) args.push('--omit=dev');

  const result = spawnSync('npm', args, {
    cwd: directory,
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
  });

  if (result.error) {
    console.error(`FAIL: ${project.name} ${label}: ${result.error.message}`);
    auditErrors++;
    return;
  }

  let report;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    console.error(`FAIL: Could not parse ${project.name} ${label} audit output.`);
    if (result.stderr) console.error(result.stderr.trim());
    auditErrors++;
    return;
  }

  const counts = report.metadata?.vulnerabilities;
  if (!counts || report.error) {
    console.error(`FAIL: ${project.name} ${label} audit returned invalid metadata.`);
    auditErrors++;
    return;
  }

  const group = productionOnly ? 'production' : 'full';
  console.log(`\n===== ${project.name.toUpperCase()} — ${label.toUpperCase()} AUDIT =====`);

  for (const severity of severities) {
    const findings = Object.entries(report.vulnerabilities ?? {})
      .filter(([, item]) => item.severity === severity)
      .sort(([a], [b]) => a.localeCompare(b));

    totals[group][severity] += counts[severity] ?? 0;
    console.log(`\n${severity.toUpperCase()} (${counts[severity] ?? 0})`);

    if (!findings.length) {
      console.log('  None');
      continue;
    }

    for (const [name, item] of findings) {
      console.log(`  • ${name}`);
      console.log(`    Direct dependency: ${item.isDirect ? 'Yes' : 'No'}`);
      console.log(`    Affected range: ${item.range ?? 'Not specified'}`);
      console.log(`    Fix available: ${JSON.stringify(item.fixAvailable ?? false)}`);

      for (const advisory of item.via ?? []) {
        if (typeof advisory === 'string') {
          console.log(`    Dependency chain: ${advisory}`);
        } else {
          console.log(`    Advisory: ${advisory.title ?? 'Untitled advisory'}`);
          if (advisory.url) console.log(`    URL: ${advisory.url}`);
          if (advisory.range) console.log(`    Advisory range: ${advisory.range}`);
        }
      }
    }
  }
}

console.log('===== DEPENDENCY SECURITY AUDIT =====');

for (const project of projects) {
  runAudit(project, false);
  runAudit(project, true);
}

for (const group of ['full', 'production']) {
  console.log(`\n===== TOTAL ${group.toUpperCase()} AUDIT COUNTS =====`);
  for (const severity of severities) {
    console.log(`  ${severity.padEnd(9)} ${totals[group][severity]}`);
  }
}

const high = totals.full.high + totals.production.high;
const critical = totals.full.critical + totals.production.critical;

if (auditErrors > 0 || high > 0 || critical > 0) {
  console.error('\nFAIL: Audit errors or high/critical vulnerabilities detected.');
  process.exitCode = 1;
} else {
  console.log('\nPASS: No high or critical vulnerabilities detected.');
}

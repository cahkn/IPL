import fs from 'fs';
import path from 'path';
import git from 'isomorphic-git';
import http from 'isomorphic-git/http/node';

const dir = process.cwd();

async function run() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.error('Error: GITHUB_TOKEN environment variable not set.');
    process.exit(1);
  }

  const remote = 'https://github.com/cahkn/IPL.git';

  try {
    console.log('Initializing git repository...');
    await git.init({ fs, dir });

    console.log('Setting branch to main...');
    // Create the main branch explicitly
    await git.branch({ fs, dir, ref: 'main', checkout: true });

    console.log('Adding remote origin...');
    await git.addRemote({ fs, dir, remote: 'origin', url: remote });

    console.log('Staging files...');
    // We should be careful to only add files not ignored. 
    // isomorphic-git doesn't natively parse .gitignore easily in one go, 
    // but we can walk the directory.
    const files = await walkDir(dir);
    for (const file of files) {
      if (shouldIgnore(file)) continue;
      await git.add({ fs, dir, filepath: file });
    }

    console.log('Committing changes...');
    await git.commit({
      fs,
      dir,
      author: { name: 'Antigravity', email: 'antigravity@gemini.ai' },
      message: 'Initial commit for IPL Analytics Dashboard'
    });

    console.log('Pushing to GitHub...');
    await git.push({
      fs,
      http,
      dir,
      remote: 'origin',
      ref: 'main',
      onAuth: () => ({ username: token })
    });

    console.log('Successfully pushed to GitHub!');
  } catch (err) {
    console.error('Git operation failed:', err);
  }
}

async function walkDir(dir) {
  const list = [];
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const relPath = path.relative(process.cwd(), fullPath);
    if (fs.statSync(fullPath).isDirectory()) {
       if (item === '.git' || item === 'node_modules' || item === '.next') continue;
       const subFiles = await walkDir(fullPath);
       list.push(...subFiles);
    } else {
       list.push(relPath);
    }
  }
  return list;
}

function shouldIgnore(file) {
  const ignored = [
    'node_modules',
    '.next',
    'data/ipl.db',
    'data/ipl_csv2.zip',
    'data/extracted',
    '.env',
    'npm-debug.log'
  ];
  return ignored.some(pattern => file.startsWith(pattern) || file.includes('/' + pattern) || file.includes('\\' + pattern));
}

run();

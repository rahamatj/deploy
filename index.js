#!/usr/bin/env node

const readline = require('readline');
const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const serverGithubUrl = "https://github.com/rahamatj/mern-ecom-server.git";
const clientGithubUrl = "https://github.com/rahamatj/mern-ecom-client.git";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Project name? ', (projectName) => {
    const rootPath = process.cwd();
    const projectDir = path.join(rootPath, projectName);

    try {
        // Remove existing project directory if exists
        if (fs.existsSync(projectDir)) {
            console.log(`Removing existing directory: ${projectDir}`);
            fs.rmSync(projectDir, { recursive: true, force: true });
        }

        // Create project directory
        fs.mkdirSync(projectDir);
        process.chdir(projectDir);

        console.log('Cloning repositories...');
        execSync(`git clone ${serverGithubUrl} ${projectName}-server`, { stdio: 'inherit' });
        execSync(`git clone ${clientGithubUrl} ${projectName}-client`, { stdio: 'inherit' });

        // Setup server
        const serverPath = path.join(projectDir, `${projectName}-server`);
        process.chdir(serverPath);
        console.log('Installing server dependencies...');
        execSync(`npm install`, { stdio: 'inherit' });
        console.log('Starting server with PM2...');
        execSync(`pm2 start index.js --name ${projectName}-server`, { stdio: 'inherit' });

        // Setup client
        const clientPath = path.join(projectDir, `${projectName}-client`);
        process.chdir(clientPath);
        console.log('Installing client dependencies...');
        execSync(`npm install`, { stdio: 'inherit' });
        console.log('Building client...');
        execSync(`npm run build`, { stdio: 'inherit' });

        // Copy client build to /var/www/html
        const clientBuildPath = path.join(clientPath, 'dist');
        const targetPath = path.join('/var/www/html', `${projectName}-client`);

        console.log(`Deploying client to ${targetPath}...`);
        fs.cpSync(clientBuildPath, targetPath, { recursive: true, force: true });

        console.log('Deployment completed successfully!');

    } catch (err) {
        console.error('Error during deployment:', err.message);
    } finally {
        rl.close();
    }
});

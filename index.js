import { GlobalKeyboardListener } from "node-global-key-listener";
import { copyFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "fs"

const saveFilePath = `${process.env.APPDATA}/DarkSoulsIII/011000013738f27c`;
const saveFile = `${saveFilePath}/DS30000.sl2`;
const backupSavesPath = `${process.env.APPDATA}/DarkSoulsIII/backup`;
const MAX_BACKUP_FILES = 30;
const BACKUP_CURRENT_FILE_NAME = 'current.sl2';


const listener = new GlobalKeyboardListener();

init();

function init() {
    console.log('dark souls 3 quicksave 🫡💀');

    if (!existsSync(backupSavesPath)) {
        mkdirSync(backupSavesPath);
        console.log('created backup directory');
    }

    listener.addListener((event) => {
        if (event.name === 'F5' && event.state === 'DOWN') {
            storeCurrentSaveFile();
        }

        if (event.name === 'F9' && event.state === 'DOWN') {
            loadLatestBackupFile();
        }
    });

    setInterval(() => {
        backupCurrentSaveFile();
    }, 1000 * 60);
}

function storeCurrentSaveFile() {
    const currentBackupFiles = readdirSync(backupSavesPath);

    if (currentBackupFiles.length >= MAX_BACKUP_FILES) {
        unlinkSync(`${backupSavesPath}/${getOldestBackupFile(currentBackupFiles)}`);
    }

    const newBackupFileName = `${Date.now()}.sl2`;
    copyFileSync(saveFile, `${backupSavesPath}/${newBackupFileName}`);

    console.log(`Saved backup to ${backupSavesPath}/${newBackupFileName}`);
}

function loadLatestBackupFile() {
    const currentBackupFiles = readdirSync(backupSavesPath);
    const latestBackupFile = getNewestBackupFile(currentBackupFiles);
    copyFileSync(`${backupSavesPath}/${latestBackupFile}`, saveFile);

    console.log(`Loaded backup from ${backupSavesPath}/${latestBackupFile}`);
}

function backupCurrentSaveFile() {
    copyFileSync(saveFile, `${backupSavesPath}/${BACKUP_CURRENT_FILE_NAME}`);
    console.log('backed up current save file');
}

/**
 * 
 * @param {string[]} files 
 * @returns {string}
 */
function getOldestBackupFile(files) {
    return files.filter(file => file !== BACKUP_CURRENT_FILE_NAME).toSorted()[0];
}

/**
 * 
 * @param {string[]} files 
 * @returns {string}
 */
function getNewestBackupFile(files) {
    return files.filter(file => file !== BACKUP_CURRENT_FILE_NAME).toSorted()[files.length - 1];
}
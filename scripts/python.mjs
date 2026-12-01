import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
const candidates=process.platform==='win32'?['.venv/Scripts/python.exe']:['.venv/bin/python'];
const python=process.env.PYTHON||candidates.find(p=>existsSync(p))||(process.platform==='win32'?'python':'python3');
const child=spawn(python,process.argv.slice(2),{stdio:'inherit'});
child.on('error',()=>{console.error('Python could not start. Install Python 3.12+, create .venv and install requirements.txt.');process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code??1;});
process.on('SIGINT',()=>child.kill('SIGINT'));
process.on('SIGTERM',()=>child.kill('SIGTERM'));

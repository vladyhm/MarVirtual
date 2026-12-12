import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const execFileAsync=promisify(execFile);
const safeReaderCodes=new Set(['DATABASE_ALIAS_INVALID','DATABASE_SECTION_NOT_FOUND','DATABASE_SECTION_NOT_UNIQUE','DATABASE_DUPLICATE_FIELD','SECRET_READER_FAILED','DATABASE_FIELDS_INVALID']);
const safeNodeCodes=new Set(['ENOENT','EACCES','EPERM','EMFILE','ENFILE','ETIMEDOUT','ENOBUFS','EAGAIN']);
const safeSyscalls=new Set(['spawn','spawn sqlcmd']);
let credential, childEnv;
let stage='SECRET_READ';
let outputText='';
try {
  credential=await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');
  childEnv={...process.env,SQLCMDPASSWORD:credential.password}; credential.password='';
  stage='SQLCMD';
  const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-i',resolve('handoffs/010-alta-pantalla-guiada/evidence/T008-AC010-01-20261211/open-recovery-readonly-review.sql')],{env:childEnv,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
  delete childEnv.SQLCMDPASSWORD; childEnv=undefined;
  outputText=stdout;
  stage='OUTPUT_SHAPE';
  const row=outputText.split(/\r?\n/u).map(v=>v.trim()).find(v=>/^\d+\|/u.test(v));
  if (!row || row.split('|').length!==5 || !/^\d+\|(?:[0-9A-F]{8}…[0-9A-F]{4})?\|(?:[0-9A-F]{8}…[0-9A-F]{4})?\|(?:[0-9A-F]{8}…[0-9A-F]{4})?\|(?:[0-9A-F]{8}…[0-9A-F]{4})?$/iu.test(row)) throw new Error('OUTPUT_SHAPE_INVALID');
  process.stdout.write(`CandidateCount|OperationId|CreationRequestId|ConversationId|ViewId\n${row}\n`);
} catch(error) {
  if(childEnv) delete childEnv.SQLCMDPASSWORD;
  outputText='';
  if(stage==='OUTPUT_SHAPE') {
    process.stderr.write('READ_ONLY_QUERY_FAILED STAGE=OUTPUT_SHAPE CODE=OUTPUT_SHAPE_INVALID\n');
  } else if(stage==='SQLCMD') {
    const exitCode=Number.isInteger(error?.code)&&error.code>=0&&error.code<=255?error.code:'NONE';
    const errno=Number.isInteger(error?.errno)&&error.errno>=-4095&&error.errno<=4095?error.errno:'NONE';
    const nodeCode=safeNodeCodes.has(error?.code)?error.code:'NONE';
    const syscall=safeSyscalls.has(error?.syscall)?error.syscall.replaceAll(' ','_'):'NONE';
    process.stderr.write(`READ_ONLY_QUERY_FAILED STAGE=SQLCMD EXIT=${exitCode} ERRNO=${errno} SYSCALL=${syscall} NODE_CODE=${nodeCode}\n`);
  } else {
    const readerCode=safeReaderCodes.has(error?.message)?error.message:'READER_FAILED';
    process.stderr.write(`READ_ONLY_QUERY_FAILED STAGE=SECRET_READ CODE=${readerCode}\n`);
  }
  process.exitCode=1;
} finally { if(credential) credential.password=''; }

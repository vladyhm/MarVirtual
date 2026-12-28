import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const root = resolve(process.cwd());
const api = 'D:/Proyectos/API_dev';
const sources = [
  ['handoffs/011-alta-rol-guiada/evidence/api-source/RoleRegistrationContracts.cs', `${api}/Mantarraya.Auth.Api/Models/RagMarVirtual/RoleRegistrationContracts.cs`],
  ['handoffs/011-alta-rol-guiada/evidence/api-source/RoleRegistrationRepository.cs', `${api}/Mantarraya.Auth.Api/Data/RoleRegistrationRepository.cs`],
  ['handoffs/011-alta-rol-guiada/evidence/api-source/RagMarVirtualRoleRegistrationController.cs', `${api}/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualRoleRegistrationController.cs`],
  ['handoffs/011-alta-rol-guiada/evidence/api-source/Spec011RoleRegistrationContractTests.cs', `${api}/Mantarraya.Auth.Api.Tests/Spec011RoleRegistrationContractTests.cs`],
  ['handoffs/011-alta-rol-guiada/evidence/001_RoleRegistration.sql', `${api}/DataBase/RAG-MarVirtual/SPEC011/001_RoleRegistration.sql`],
  ['handoffs/011-alta-rol-guiada/evidence/002_RoleRegistration_Rollback.sql', `${api}/DataBase/RAG-MarVirtual/SPEC011/002_RoleRegistration_Rollback.sql`],
];
for (const [source, target] of sources) {
  const absoluteTarget = resolve(target);
  await mkdir(dirname(absoluteTarget), { recursive: true });
  await copyFile(resolve(root, source), absoluteTarget);
}
const programPath = `${api}/Mantarraya.Auth.Api/Program.cs`;
let program = await readFile(programPath, 'utf8');
const registration = 'builder.Services.AddScoped<RoleRegistrationRepository>();';
if (!program.includes(registration)) {
  const anchor = 'builder.Services.AddScoped<ScreenRegistrationRepository>();';
  if (program.split(anchor).length !== 2) throw new Error('PROGRAM_ANCHOR_NOT_UNIQUE');
  program = program.replace(anchor, `${anchor}\n${registration}`);
  await writeFile(programPath, program, 'utf8');
}
const testsProgramPath = `${api}/Mantarraya.Auth.Api.Tests/Program.cs`;
let testsProgram = await readFile(testsProgramPath, 'utf8');
const testDispatch = 'if (args.Length == 2 && args[0] == "--spec011-role-registration-contract")\n{\n    Environment.ExitCode = Spec011RoleRegistrationContractTests.Run(args[1]);\n    return;\n}\n';
testsProgram = testsProgram.replace(testDispatch, '');
const firstDispatch = testsProgram.indexOf('if (args.Length');
if (firstDispatch < 0) throw new Error('TEST_PROGRAM_DISPATCH_NOT_FOUND');
testsProgram = testsProgram.slice(0, firstDispatch) + testDispatch + testsProgram.slice(firstDispatch);
await writeFile(testsProgramPath, testsProgram, 'utf8');
process.stdout.write('SPEC011_SOURCE_COPIED=6 PROGRAM_AND_TEST_HARNESS=UPDATED\n');

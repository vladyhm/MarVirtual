import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readDatabaseCredential, readIdentity } from '../src/secret-reader.mjs';

async function withSyntheticSecret(contents, action) {
  const directory = await mkdtemp(join(tmpdir(), 'faro-secret-reader-'));
  const path = join(directory, 'synthetic.env');
  try {
    await writeFile(path, contents, { encoding: 'utf8', flag: 'wx' });
    return await action(path);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('A-MFRIOS selects one exact synthetic userName and returns only its block fields', async () => {
  await withSyntheticSecret([
    '# unrelated synthetic section',
    'userName=other-canary@example.test',
    'password=OTHER_PASSWORD_CANARY',
    'applicationCode=ELFARO',
    '# target section',
    'userName=mfrios@gmail.com',
    'password=TARGET_PASSWORD_CANARY',
    'applicationCode=ELFARO',
  ].join('\n'), async (path) => {
    const result = await readIdentity(path, 'A-MFRIOS');
    assert.equal(result.userName, 'mfrios@gmail.com');
    assert.equal(result.password, 'TARGET_PASSWORD_CANARY');
    assert.equal(result.applicationCode, 'ELFARO');
    assert.equal(JSON.stringify(result).includes('OTHER_PASSWORD_CANARY'), false);
  });
});

test('A-MFRIOS fails closed when the exact synthetic userName is absent or duplicated', async () => {
  await withSyntheticSecret('# only section\nuserName=other@example.test\npassword=x\napplicationCode=ELFARO', async (path) => {
    await assert.rejects(readIdentity(path, 'A-MFRIOS'), { message: 'SECRET_IDENTITY_NOT_FOUND' });
  });
  await withSyntheticSecret([
    '# first', 'userName=mfrios@gmail.com', 'password=ONE', 'applicationCode=ELFARO',
    '# duplicate', 'userName=mfrios@gmail.com', 'password=TWO', 'applicationCode=ELFARO',
  ].join('\n'), async (path) => {
    await assert.rejects(readIdentity(path, 'A-MFRIOS'), { message: 'SECRET_IDENTITY_NOT_UNIQUE' });
  });
});

test('existing QA aliases still require their exact unique headers', async () => {
  await withSyntheticSecret([
    '# Usuario ADMIN portal FARO (QA)', 'userName=chat@example.test', 'password=CHAT_CANARY', 'applicationCode=ELFARO',
    '# Usuario SIN ACCEOS portal FARO (QA)', 'userName=negative@example.test', 'password=NEGATIVE_CANARY', 'applicationCode=ELFARO',
  ].join('\n'), async (path) => {
    assert.equal((await readIdentity(path, 'A-CHAT')).userName, 'chat@example.test');
    assert.equal((await readIdentity(path, 'A-SIN-CHAT')).userName, 'negative@example.test');
  });
});

test('DB-DEV reads only the unique exact development section with the approved username', async () => {
  await withSyntheticSecret([
    '# unrelated section', 'userName=other', 'password=UNRELATED_CANARY',
    '#DB development', 'userName=marvirtual_dev', 'password=DB_PASSWORD_CANARY',
    '# later section', 'userName=other', 'password=LATER_CANARY',
  ].join('\n'), async (path) => {
    const result = await readDatabaseCredential(path, 'DB-DEV');
    assert.deepEqual({ userName: result.userName, hasPassword: Boolean(result.password) }, { userName: 'marvirtual_dev', hasPassword: true });
    result.userName = '';
    result.password = '';
  });
});

test('DB-DEV rejects missing or duplicate sections and wrong/missing fields without exposing values', async () => {
  await withSyntheticSecret('#other\nuserName=marvirtual_dev\npassword=CANARY', async (path) => {
    await assert.rejects(readDatabaseCredential(path, 'DB-DEV'), { message: 'DATABASE_SECTION_NOT_FOUND' });
  });
  await withSyntheticSecret('#DB development\nuserName=marvirtual_dev\npassword=ONE\n#other\n#DB development\nuserName=marvirtual_dev\npassword=TWO', async (path) => {
    await assert.rejects(readDatabaseCredential(path, 'DB-DEV'), { message: 'DATABASE_SECTION_NOT_UNIQUE' });
  });
  await withSyntheticSecret('#DB development\nuserName=wrong_user\npassword=WRONG_USER_CANARY', async (path) => {
    await assert.rejects(readDatabaseCredential(path, 'DB-DEV'), { message: 'DATABASE_FIELDS_INVALID' });
  });
  await withSyntheticSecret('#DB development\nuserName=marvirtual_dev\npassword=', async (path) => {
    await assert.rejects(readDatabaseCredential(path, 'DB-DEV'), { message: 'DATABASE_FIELDS_INVALID' });
  });
  await withSyntheticSecret('#DB development\nuserName=marvirtual_dev\npassword=ONE\npassword=TWO', async (path) => {
    await assert.rejects(readDatabaseCredential(path, 'DB-DEV'), { message: 'DATABASE_DUPLICATE_FIELD' });
  });
});

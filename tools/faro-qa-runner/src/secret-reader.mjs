import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export const identitySelectors = Object.freeze({
  'A-CHAT': Object.freeze({ header: '# Usuario ADMIN portal FARO (QA)' }),
  'A-SIN-CHAT': Object.freeze({ header: '# Usuario SIN ACCEOS portal FARO (QA)' }),
  'A-MFRIOS': Object.freeze({ userName: 'mfrios@gmail.com' }),
});

const databaseSelectors = Object.freeze({
  'DB-DEV': Object.freeze({ header: '#DB development', userName: 'marvirtual_dev' }),
});

async function findUniqueSection(path, selector) {
  const stream = createReadStream(path, { encoding: 'utf8', highWaterMark: 1024 });
  const lines = createInterface({ input: stream, crlfDelay: Infinity });
  let section = 0;
  const matches = [];
  try {
    for await (const rawLine of lines) {
      const line = rawLine.trim();
      let selected = false;
      if (line.startsWith('#')) {
        section += 1;
        selected = selector.header ? line === selector.header : false;
      } else if (selector.userName) {
        const separator = line.indexOf('=');
        if (separator > 0 && line.slice(0, separator).trim() === 'userName') {
          let userName = line.slice(separator + 1).trim();
          if (userName.length >= 2 && userName[0] === userName.at(-1) && ['"', "'"].includes(userName[0])) {
            userName = userName.slice(1, -1);
          }
          selected = userName === selector.userName;
          userName = '';
        }
      }
      if (selected) matches.push(section);
      if (matches.length > 1) break;
    }
  } catch {
    throw new Error('SECRET_READER_FAILED');
  } finally {
    lines.close();
    stream.destroy();
  }
  if (matches.length !== 1) throw new Error(matches.length ? 'SECRET_IDENTITY_NOT_UNIQUE' : 'SECRET_IDENTITY_NOT_FOUND');
  return matches[0];
}

export async function readIdentity(secretPath, alias) {
  const selector = identitySelectors[alias];
  if (!selector) throw new Error('IDENTITY_ALIAS_INVALID');
  const targetSection = await findUniqueSection(secretPath, selector);
  const stream = createReadStream(secretPath, { encoding: 'utf8', highWaterMark: 1024 });
  const lines = createInterface({ input: stream, crlfDelay: Infinity });
  const fields = Object.create(null);
  let section = 0;
  let inTarget = false;
  try {
    for await (const rawLine of lines) {
      const line = rawLine.trim();
      if (line.startsWith('#')) {
        section += 1;
        if (inTarget && section > targetSection) break;
        inTarget = section === targetSection;
        continue;
      }
      if (!inTarget) continue;
      const separator = line.indexOf('=');
      if (separator < 1) continue;
      const key = line.slice(0, separator).trim();
      if (!['userName', 'password', 'applicationCode'].includes(key)) continue;
      if (Object.hasOwn(fields, key)) throw new Error('SECRET_DUPLICATE_FIELD');
      let value = line.slice(separator + 1).trim();
      if (value.length >= 2 && value[0] === value.at(-1) && ['"', "'"].includes(value[0])) {
        value = value.slice(1, -1);
      }
      fields[key] = value;
      value = '';
    }
  } catch (error) {
    fields.userName = '';
    fields.password = '';
    fields.applicationCode = '';
    throw error.message === 'SECRET_DUPLICATE_FIELD' ? error : new Error('SECRET_READER_FAILED');
  } finally {
    lines.close();
    stream.destroy();
  }
  const expectedUserName = selector.userName;
  if (!fields.userName || !fields.password || fields.applicationCode !== 'ELFARO' || (expectedUserName && fields.userName !== expectedUserName)) {
    fields.userName = '';
    fields.password = '';
    fields.applicationCode = '';
    throw new Error('SECRET_FIELDS_INVALID');
  }
  return fields;
}

export async function readDatabaseCredential(secretPath, alias) {
  const selector = databaseSelectors[alias];
  if (!selector) throw new Error('DATABASE_ALIAS_INVALID');

  const stream = createReadStream(secretPath, { encoding: 'utf8', highWaterMark: 1024 });
  const lines = createInterface({ input: stream, crlfDelay: Infinity });
  let inTarget = false;
  let sectionCount = 0;
  const fields = Object.create(null);
  try {
    for await (const rawLine of lines) {
      const line = rawLine.trim();
      if (line.startsWith('#')) {
        if (line === selector.header) {
          sectionCount += 1;
          if (sectionCount > 1) throw new Error('DATABASE_SECTION_NOT_UNIQUE');
          inTarget = true;
          continue;
        }
        inTarget = false;
        continue;
      }
      if (!inTarget) continue;
      const separator = line.indexOf('=');
      if (separator < 1) continue;
      const key = line.slice(0, separator).trim();
      if (!['userName', 'password'].includes(key)) continue;
      if (Object.hasOwn(fields, key)) throw new Error('DATABASE_DUPLICATE_FIELD');
      let value = line.slice(separator + 1).trim();
      if (value.length >= 2 && value[0] === value.at(-1) && ['"', "'"].includes(value[0])) {
        value = value.slice(1, -1);
      }
      fields[key] = value;
      value = '';
    }
  } catch (error) {
    fields.userName = '';
    fields.password = '';
    if (error.message === 'DATABASE_SECTION_NOT_UNIQUE' || error.message === 'DATABASE_DUPLICATE_FIELD') throw error;
    throw new Error('SECRET_READER_FAILED');
  } finally {
    lines.close();
    stream.destroy();
  }

  if (sectionCount !== 1) {
    fields.userName = '';
    fields.password = '';
    throw new Error(sectionCount ? 'DATABASE_SECTION_NOT_UNIQUE' : 'DATABASE_SECTION_NOT_FOUND');
  }
  if (fields.userName !== selector.userName || !fields.password) {
    fields.userName = '';
    fields.password = '';
    throw new Error('DATABASE_FIELDS_INVALID');
  }
  return fields;
}

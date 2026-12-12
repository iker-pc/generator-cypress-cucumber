import { describe, expect, it } from 'vitest';
import { baseUrlQuestion } from '../src/const/questions/baseUrl';
import { consulConnectionQuestion } from '../src/const/questions/consulConnection';
import {
  consulHostQuestion,
  consulPortQuestion,
  consulTokenQuestion,
} from '../src/const/questions/consulHost';
import { descriptionQuestion } from '../src/const/questions/description';
import { descriptionConfirmQuestion } from '../src/const/questions/descriptionConfirm';
import { envConfirmQuestion } from '../src/const/questions/envConfirmQuestion';
import { envUrlQuestion } from '../src/const/questions/envUrlQuestion';
import {
  mySqlDatabaseQuestion,
  mySqlHostQuestion,
  mySqlPasswordQuestion,
  mySqlPortQuestion,
  mySqlUsernameQuestion,
} from '../src/const/questions/mySqlConfig';
import { mySqlConnectionQuestion } from '../src/const/questions/mySqlConnection';
import { nameQuestion } from '../src/const/questions/name';
import { validateConsulToken } from '../src/validators/consulToken';
import { validateDescription } from '../src/validators/description';
import { validateHost } from '../src/validators/host';
import { validateMySqlDatabase } from '../src/validators/mySqlDatabase';
import { validateMySqlPassword } from '../src/validators/mySqlPassword';
import { validateMySqlUsername } from '../src/validators/mySqlUsername';
import { validatePort } from '../src/validators/port';
import { validateProjectName } from '../src/validators/projectName';
import { trimInput } from '../src/validators/trimInput';
import { validateUrl } from '../src/validators/url';

describe('trimInput', () => {
  it('removes leading and trailing whitespace', () => {
    expect(trimInput('  my-project  ')).toBe('my-project');
    expect(trimInput('\tmy-project\n')).toBe('my-project');
    expect(trimInput('   ')).toBe('');
  });
});

describe('validateProjectName', () => {
  it.each([
    'my-project',
    'cypress_e2e.tests',
    'project123',
    '@my-org/e2e-tests',
    '@scope1/pkg.name_2',
    '  trimmed-project  ',
    'a'.repeat(214),
  ])('accepts valid npm package name "%s"', (input) => {
    expect(validateProjectName(input)).toBe(true);
  });

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateProjectName(input)).toBe('Project name is required.');
  });

  it('rejects names longer than 214 characters', () => {
    expect(validateProjectName('a'.repeat(215))).toBe(
      'Project name must be 214 characters or fewer.'
    );
  });

  it.each([
    'MyProject',
    'my project',
    '.hidden-project',
    '_private-project',
    '-leading-hyphen',
    '@MyOrg/project',
    '@scope/',
    '@/project',
    'scope/project',
    'project@1',
    'project!',
  ])('rejects invalid npm package name "%s"', (input) => {
    const result = validateProjectName(input);
    expect(typeof result).toBe('string');
    expect(result).toContain('valid npm package name');
  });
});

describe('nameQuestion', () => {
  it('configures message, filter, validate, and no default value', () => {
    expect(nameQuestion.message).toBe('What is the name of your project?');
    expect(nameQuestion.default).toBeUndefined();
    expect(nameQuestion.filter).toBe(trimInput);
    expect(nameQuestion.validate).toBe(validateProjectName);
  });
});

describe('descriptionQuestion', () => {
  it('configures message, filter, validate, and no default value', () => {
    expect(descriptionQuestion.message).toBe('What is the description of your project?');
    expect(descriptionQuestion.default).toBeUndefined();
    expect(descriptionQuestion.filter).toBe(trimInput);
    expect(descriptionQuestion.validate).toBe(validateDescription);
  });
});

describe('validateDescription', () => {
  it.each(['End-to-end Cypress test suite', '  Trimmed description  ', 'a'.repeat(500)])(
    'accepts valid description "%s"',
    (input) => {
      expect(validateDescription(input)).toBe(true);
    }
  );

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateDescription(input)).toBe('Project description is required.');
  });

  it('rejects descriptions longer than 500 characters', () => {
    expect(validateDescription('a'.repeat(501))).toBe(
      'Project description must be 500 characters or fewer.'
    );
  });
});

describe('validateUrl', () => {
  it.each([
    'https://example.com',
    'http://example.com',
    'https://app.example.com/portal/login',
    'http://localhost:3000',
    'http://localhost:4200/app',
    'http://127.0.0.1:8080',
    'http://[::1]:3000',
    'https://prod.example.com/',
    '  https://trimmed.example.com  ',
  ])('accepts valid http/https URL "%s"', (input) => {
    expect(validateUrl(input)).toBe(true);
  });

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateUrl(input)).toBe('URL is required.');
  });

  it.each(['https://example.com/my path', 'https://exa mple.com'])(
    'rejects URLs containing spaces "%s"',
    (input) => {
      expect(validateUrl(input)).toBe('URL must not contain spaces.');
    }
  );

  it.each([
    'example.com',
    'localhost:3000',
    'www.example.com/app',
    'http://',
    'https://:8080',
    'not-a-url',
  ])('rejects malformed or protocol-less URL "%s"', (input) => {
    const result = validateUrl(input);
    expect(typeof result).toBe('string');
  });

  it.each(['ftp://files.example.com', 'ws://localhost:8080', 'file:///etc/hosts'])(
    'rejects non-http(s) protocol URL "%s"',
    (input) => {
      const result = validateUrl(input);
      expect(typeof result).toBe('string');
      expect(result).toContain('http:// or https://');
    }
  );
});

describe('URL questions', () => {
  it('configures baseUrlQuestion with message, filter, validate, and no default', () => {
    expect(baseUrlQuestion.message).toBe('What is the base URL of your project?');
    expect(baseUrlQuestion.default).toBeUndefined();
    expect(baseUrlQuestion.filter).toBe(trimInput);
    expect(baseUrlQuestion.validate).toBe(validateUrl);
  });

  it('configures envUrlQuestion for dev and pre with message, filter, validate, and no default', () => {
    const devQuestion = envUrlQuestion('dev');
    const preQuestion = envUrlQuestion('pre');

    expect(devQuestion.message).toBe('What is the dev environment URL of your project?');
    expect(devQuestion.default).toBeUndefined();
    expect(devQuestion.filter).toBe(trimInput);
    expect(devQuestion.validate).toBe(validateUrl);

    expect(preQuestion.message).toBe('What is the pre environment URL of your project?');
    expect(preQuestion.default).toBeUndefined();
    expect(preQuestion.filter).toBe(trimInput);
    expect(preQuestion.validate).toBe(validateUrl);
  });
});

describe('validateHost', () => {
  it.each([
    'localhost',
    'consul',
    'consul-dev',
    'consul.example.com',
    'consul-01.internal.company.io',
    '127.0.0.1',
    '10.0.1.25',
    '::1',
    '2001:db8::1',
    '  consul.example.com  ',
  ])('accepts valid hostname or IP "%s"', (input) => {
    expect(validateHost(input)).toBe(true);
  });

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateHost(input)).toBe('Host is required.');
  });

  it.each(['consul host', 'my consul.local'])('rejects hosts containing spaces "%s"', (input) => {
    expect(validateHost(input)).toBe('Host must not contain spaces.');
  });

  it.each([
    'http://consul.example.com',
    'https://localhost',
    'localhost:8500',
    '127.0.0.1:8500',
    'consul.example.com/v1',
    '999.999.999.999',
    '127.0.0.256',
    '12345',
    '-consul.example.com',
    'consul-.example.com',
    '.consul.example.com',
    'consul.example.com.',
    'consul..example.com',
    'consul_host.example.com',
    `${'a'.repeat(64)}.example.com`,
    `${'a'.repeat(50)}.${'b'.repeat(50)}.${'c'.repeat(50)}.${'d'.repeat(50)}.${'e'.repeat(50)}.com`,
  ])('rejects invalid host "%s"', (input) => {
    const result = validateHost(input);
    expect(typeof result).toBe('string');
    expect(result).toContain('valid hostname or IP address');
  });
});

describe('consulHostQuestion', () => {
  it.each(['prod', 'dev', 'pre'] as const)(
    'configures %s consulHostQuestion with filter, validate, and no default',
    (env) => {
      const question = consulHostQuestion(env);
      expect(question.default).toBeUndefined();
      expect(question.filter).toBe(trimInput);
      expect(question.validate).toBe(validateHost);
    }
  );
});

describe('validatePort', () => {
  it.each(['1', '80', '443', '8500', '65535', '  8500  '])(
    'accepts valid TCP port "%s"',
    (input) => {
      expect(validatePort(input)).toBe(true);
    }
  );

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validatePort(input)).toBe('Port is required.');
  });

  it.each(['0', '-1', '65536', '99999', '08500', '8500.5', '8500abc', 'abc', '85 00', '+8500'])(
    'rejects invalid port "%s"',
    (input) => {
      expect(validatePort(input)).toBe('Port must be a valid integer between 1 and 65535.');
    }
  );
});

describe('consulPortQuestion', () => {
  it.each(['prod', 'dev', 'pre'] as const)(
    'configures %s consulPortQuestion with default 8500, filter, and validate',
    (env) => {
      const question = consulPortQuestion(env);
      expect(question.default).toBe('8500');
      expect(question.filter).toBe(trimInput);
      expect(question.validate).toBe(validatePort);
    }
  );
});

describe('validateConsulToken', () => {
  it.each([
    '',
    '   ',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'custom-secret-token_123',
    '  trimmed-token  ',
  ])('accepts empty or valid token "%s"', (input) => {
    expect(validateConsulToken(input)).toBe(true);
  });

  it.each(['token with spaces', 'token\twith-tab', 'token\nwith-newline', 'token\r\nwith-crlf'])(
    'rejects token containing spaces or line breaks "%s"',
    (input) => {
      expect(validateConsulToken(input)).toBe(
        'Consul token must not contain spaces or line breaks.'
      );
    }
  );
});

describe('consulTokenQuestion', () => {
  it.each(['prod', 'dev', 'pre'] as const)(
    'configures %s consulTokenQuestion as masked password with optional message, filter, validate, and no default',
    (env) => {
      const question = consulTokenQuestion(env);
      expect(question.type).toBe('password');
      expect('mask' in question && question.mask).toBe('*');
      expect(question.message).toMatch(/\(optional\):$/);
      expect(question.default).toBeUndefined();
      expect(question.filter).toBe(trimInput);
      expect(question.validate).toBe(validateConsulToken);
    }
  );
});

describe('confirm questions', () => {
  it('defaults descriptionConfirmQuestion to true with explicit default in message', () => {
    expect(descriptionConfirmQuestion.default).toBe(true);
    expect(descriptionConfirmQuestion.message).toContain('(default: Yes)');
  });

  it('defaults envConfirmQuestion for dev and pre to true with explicit default in message', () => {
    const devQuestion = envConfirmQuestion('dev');
    const preQuestion = envConfirmQuestion('pre');

    expect(devQuestion.default).toBe(true);
    expect(devQuestion.message).toContain('(default: Yes)');
    expect(preQuestion.default).toBe(true);
    expect(preQuestion.message).toContain('(default: Yes)');
  });

  it('defaults consulConnectionQuestion to false with explicit default in message', () => {
    expect(consulConnectionQuestion.default).toBe(false);
    expect(consulConnectionQuestion.message).toContain('(default: No)');
  });

  it('defaults mySqlConnectionQuestion to false with explicit default in message', () => {
    expect(mySqlConnectionQuestion.default).toBe(false);
    expect(mySqlConnectionQuestion.message).toContain('(default: No)');
  });
});

describe('validateMySqlUsername', () => {
  it.each(['root', 'app_user', 'user@server.mysql.database.azure.com', '  trimmed_user  '])(
    'accepts valid MySQL username "%s"',
    (input) => {
      expect(validateMySqlUsername(input)).toBe(true);
    }
  );

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateMySqlUsername(input)).toBe('MySQL username is required.');
  });

  it.each(['user name', 'user\tname', 'user\nname'])(
    'rejects username containing spaces or line breaks "%s"',
    (input) => {
      expect(validateMySqlUsername(input)).toBe(
        'MySQL username must not contain spaces or line breaks.'
      );
    }
  );
});

describe('validateMySqlPassword', () => {
  it.each(['', 'secret123', 'p@ss word with spaces!'])(
    'accepts empty or single-line MySQL password "%s"',
    (input) => {
      expect(validateMySqlPassword(input)).toBe(true);
    }
  );

  it.each(['pass\nword', 'pass\r\nword', 'pass\rword'])(
    'rejects password containing line breaks "%s"',
    (input) => {
      expect(validateMySqlPassword(input)).toBe('MySQL password must not contain line breaks.');
    }
  );
});

describe('validateMySqlDatabase', () => {
  it.each(['my_app_db', 'testing-db', '  trimmed_db  ', 'a'.repeat(64)])(
    'accepts valid MySQL database name "%s"',
    (input) => {
      expect(validateMySqlDatabase(input)).toBe(true);
    }
  );

  it.each(['', '   ', '\t\n'])('rejects empty or whitespace-only input "%s"', (input) => {
    expect(validateMySqlDatabase(input)).toBe('MySQL database name is required.');
  });

  it.each(['my db', 'my\tdb', 'my\ndb'])(
    'rejects database name containing spaces or line breaks "%s"',
    (input) => {
      expect(validateMySqlDatabase(input)).toBe(
        'MySQL database name must not contain spaces or line breaks.'
      );
    }
  );

  it('rejects database names longer than 64 characters', () => {
    expect(validateMySqlDatabase('a'.repeat(65))).toBe(
      'MySQL database name must be 64 characters or fewer.'
    );
  });
});

describe('MySQL config questions', () => {
  it.each(['prod', 'dev', 'pre'] as const)(
    'configures %s MySQL questions with expected names, defaults, filters, and validators',
    (env) => {
      const host = mySqlHostQuestion(env);
      const port = mySqlPortQuestion(env);
      const username = mySqlUsernameQuestion(env);
      const password = mySqlPasswordQuestion(env);
      const database = mySqlDatabaseQuestion(env);

      expect(host.name).toBe(env === 'prod' ? 'mySqlHost' : `${env}EnvMySqlHost`);
      expect(host.default).toBeUndefined();
      expect(host.filter).toBe(trimInput);
      expect(host.validate).toBe(validateHost);

      expect(port.name).toBe(env === 'prod' ? 'mySqlPort' : `${env}EnvMySqlPort`);
      expect(port.default).toBe('3306');
      expect(port.filter).toBe(trimInput);
      expect(port.validate).toBe(validatePort);

      expect(username.name).toBe(env === 'prod' ? 'mySqlUsername' : `${env}EnvMySqlUsername`);
      expect(username.default).toBeUndefined();
      expect(username.filter).toBe(trimInput);
      expect(username.validate).toBe(validateMySqlUsername);

      expect(password.name).toBe(env === 'prod' ? 'mySqlPassword' : `${env}EnvMySqlPassword`);
      expect(password.type).toBe('password');
      expect('mask' in password && password.mask).toBe('*');
      expect(password.message).toMatch(/\(optional\):$/);
      expect(password.default).toBeUndefined();
      expect(password.validate).toBe(validateMySqlPassword);

      expect(database.name).toBe(env === 'prod' ? 'mySqlDatabase' : `${env}EnvMySqlDatabase`);
      expect(database.default).toBeUndefined();
      expect(database.filter).toBe(trimInput);
      expect(database.validate).toBe(validateMySqlDatabase);
    }
  );
});

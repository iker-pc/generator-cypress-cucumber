import Generator from 'yeoman-generator';
import { globbySync } from 'globby';

const generateCypressBaseCode = (
  generator: Generator,
  devEnv: boolean,
  preEnv: boolean,
  consulConnection: boolean,
  mySqlConnection: boolean
): void => {
  generator.fs.copyTpl(
    generator.templatePath('cypress.config.common.ts.ejs'),
    generator.destinationPath('projects/cypress.config.common.ts'),
    {
      consulConnection,
      mySqlConnection,
    }
  );

  generator.fs.copyTpl(
    generator.templatePath('cypress.config.prod.ts.ejs'),
    generator.destinationPath('projects/cypress.config.prod.ts')
  );

  if (devEnv) {
    generator.fs.copyTpl(
      generator.templatePath('cypress.config.dev.ts.ejs'),
      generator.destinationPath('projects/cypress.config.dev.ts')
    );
  }

  if (preEnv) {
    generator.fs.copyTpl(
      generator.templatePath('cypress.config.pre.ts.ejs'),
      generator.destinationPath('projects/cypress.config.pre.ts')
    );
  }

  const cypressFiles = globbySync('cypress/**', {
    cwd: generator.templatePath(),
  });

  cypressFiles.forEach((relative) => {
    const isConsulFile = relative.includes('consul');
    const isMySqlFile = relative.includes('mysql');

    if ((!isConsulFile || consulConnection) && (!isMySqlFile || mySqlConnection)) {
      const target = relative.replace(/\.ts\.ejs$/, '.ts');
      generator.fs.copy(
        generator.templatePath(relative),
        generator.destinationPath('projects', target)
      );
    }
  });
};

export default generateCypressBaseCode;

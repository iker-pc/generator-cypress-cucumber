import Generator from 'yeoman-generator';

interface GeneratedPackageJson {
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}

const generateMySqlConfiguration = (
  generator: Generator,
  packageJson: GeneratedPackageJson
): void => {
  packageJson.devDependencies = {
    ...(packageJson.devDependencies ?? {}),
    mysql2: '^3.14.0',
  };

  const mySqlManagerTemplatePath = generator.templatePath('mysql/MySqlManager.ts.ejs');

  generator.fs.copyTpl(
    mySqlManagerTemplatePath,
    generator.destinationPath('projects/mysql/MySqlManager.ts')
  );
};

export default generateMySqlConfiguration;

import Generator from 'yeoman-generator';

interface GeneratedPackageJson {
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}

const generateConsulConfiguration = (
  generator: Generator,
  packageJson: GeneratedPackageJson
): void => {
  packageJson.devDependencies = {
    ...(packageJson.devDependencies ?? {}),
    consul: '^2.0.1',
  };

  const consulManagerTemplatePath = generator.templatePath('consul/ConsulManager.ts.ejs');

  generator.fs.copyTpl(
    consulManagerTemplatePath,
    generator.destinationPath('projects/consul/ConsulManager.ts')
  );
};

export default generateConsulConfiguration;

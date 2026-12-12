import Generator from 'yeoman-generator';
import ConsulConfiguration from '../../../types/consul/ConsulConfiguration';

interface BaseUrls {
  production: string;
  dev?: string;
  pre?: string;
}

interface ConsulConfigsByEnv {
  production?: Partial<ConsulConfiguration>;
  dev?: Partial<ConsulConfiguration>;
  pre?: Partial<ConsulConfiguration>;
}

const generateEnvFiles = (
  generator: Generator,
  baseUrls: BaseUrls,
  consulConnection: boolean,
  consulConfig: ConsulConfigsByEnv
): void => {
  const envPropertiesTemplatePath = generator.templatePath('.env.properties');

  generator.fs.copyTpl(envPropertiesTemplatePath, generator.destinationPath('projects/.env'), {
    baseUrl: baseUrls.production,
    consulConnection,
    consulHost: consulConfig.production?.consulHost,
    consulPort: consulConfig.production?.consulPort,
    consulToken: consulConfig.production?.consulToken,
  });

  if (baseUrls.dev !== undefined) {
    generator.fs.copyTpl(
      envPropertiesTemplatePath,
      generator.destinationPath('projects/.env.dev'),
      {
        baseUrl: baseUrls.dev,
        consulConnection,
        consulHost: consulConfig.dev?.consulHost,
        consulPort: consulConfig.dev?.consulPort,
        consulToken: consulConfig.dev?.consulToken,
      }
    );
  }

  if (baseUrls.pre !== undefined) {
    generator.fs.copyTpl(
      envPropertiesTemplatePath,
      generator.destinationPath('projects/.env.pre'),
      {
        baseUrl: baseUrls.pre,
        consulConnection,
        consulHost: consulConfig.pre?.consulHost,
        consulPort: consulConfig.pre?.consulPort,
        consulToken: consulConfig.pre?.consulToken,
      }
    );
  }
};

export default generateEnvFiles;

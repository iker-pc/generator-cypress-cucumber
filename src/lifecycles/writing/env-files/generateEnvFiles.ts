import Generator from 'yeoman-generator';
import ConsulConfiguration from '../../../types/consul/ConsulConfiguration';
import MySqlConfiguration from '../../../types/mysql/MySqlConfiguration';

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

interface MySqlConfigsByEnv {
  production?: Partial<MySqlConfiguration>;
  dev?: Partial<MySqlConfiguration>;
  pre?: Partial<MySqlConfiguration>;
}

const generateEnvFiles = (
  generator: Generator,
  baseUrls: BaseUrls,
  consulConnection: boolean,
  consulConfig: ConsulConfigsByEnv,
  mySqlConnection: boolean,
  mySqlConfig: MySqlConfigsByEnv
): void => {
  const envPropertiesTemplatePath = generator.templatePath('.env.properties');

  generator.fs.copyTpl(envPropertiesTemplatePath, generator.destinationPath('projects/.env'), {
    baseUrl: baseUrls.production,
    consulConnection,
    consulHost: consulConfig.production?.consulHost ?? '',
    consulPort: consulConfig.production?.consulPort ?? '',
    consulToken: consulConfig.production?.consulToken ?? '',
    mySqlConnection,
    mySqlHost: mySqlConfig.production?.mySqlHost ?? '',
    mySqlPort: mySqlConfig.production?.mySqlPort ?? '',
    mySqlUsername: mySqlConfig.production?.mySqlUsername ?? '',
    mySqlPassword: mySqlConfig.production?.mySqlPassword ?? '',
    mySqlDatabase: mySqlConfig.production?.mySqlDatabase ?? '',
  });

  if (baseUrls.dev !== undefined) {
    generator.fs.copyTpl(
      envPropertiesTemplatePath,
      generator.destinationPath('projects/.env.dev'),
      {
        baseUrl: baseUrls.dev,
        consulConnection,
        consulHost: consulConfig.dev?.consulHost ?? '',
        consulPort: consulConfig.dev?.consulPort ?? '',
        consulToken: consulConfig.dev?.consulToken ?? '',
        mySqlConnection,
        mySqlHost: mySqlConfig.dev?.mySqlHost ?? '',
        mySqlPort: mySqlConfig.dev?.mySqlPort ?? '',
        mySqlUsername: mySqlConfig.dev?.mySqlUsername ?? '',
        mySqlPassword: mySqlConfig.dev?.mySqlPassword ?? '',
        mySqlDatabase: mySqlConfig.dev?.mySqlDatabase ?? '',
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
        consulHost: consulConfig.pre?.consulHost ?? '',
        consulPort: consulConfig.pre?.consulPort ?? '',
        consulToken: consulConfig.pre?.consulToken ?? '',
        mySqlConnection,
        mySqlHost: mySqlConfig.pre?.mySqlHost ?? '',
        mySqlPort: mySqlConfig.pre?.mySqlPort ?? '',
        mySqlUsername: mySqlConfig.pre?.mySqlUsername ?? '',
        mySqlPassword: mySqlConfig.pre?.mySqlPassword ?? '',
        mySqlDatabase: mySqlConfig.pre?.mySqlDatabase ?? '',
      }
    );
  }
};

export default generateEnvFiles;

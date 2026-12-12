import Generator from 'yeoman-generator';

interface AgentDocsOptions {
  name: string;
  description?: string;
  devEnv: boolean;
  preEnv: boolean;
  consulConnection: boolean;
  mySqlConnection: boolean;
}

const generateAgentDocs = (generator: Generator, options: AgentDocsOptions): void => {
  generator.fs.copyTpl(
    generator.templatePath('AGENTS.md.ejs'),
    generator.destinationPath('projects/AGENTS.md'),
    options
  );

  generator.fs.copy(
    generator.templatePath('CLAUDE.md'),
    generator.destinationPath('projects/CLAUDE.md')
  );
};

export default generateAgentDocs;
